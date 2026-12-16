---
name: upgrade-mattermost
description: Use when upstream Mattermost publishes a new release or security fix, when this fork needs a rebuild or a new obmondo-v tag, when an upstream merge conflicts, when a release build fails, or when moving the fork to a new ESR.
---

# Upgrade Mattermost

This fork is an upstream release tag plus a few small commits. An upgrade merges the next upstream tag and publishes a build. GitHub Actions builds; nothing is built locally.

## Names

| Thing | Example |
|---|---|
| `OLD`: upstream tag the base branch contains | `v11.7.16` |
| `NEW`: upstream tag to ship | `v11.7.17` |
| `BASE`: base branch | `obmondo-11.7` |
| Work branch | `update-v11.7.17` |
| `REV`: `1`, then one higher for each rebuild of the same upstream tag | `1` |
| Release tag, image | `obmondo-v11.7.17-1`, `ghcr.io/obmondo/mattermost-server:v11.7.17-1` |

Shell state may not persist between calls: start every block with the line below. Pass `-R Obmondo/mattermost` to every `gh` command; it can default to upstream.

```bash
set -euo pipefail; OLD=v11.7.16 NEW=v11.7.17 BASE=obmondo-11.7 REV=1 R=Obmondo/mattermost
```

## 1. Check upstream

Every Sunday the `Upstream check` workflow looks for a newer upstream tag in the base branch's release line. If it merges cleanly, the workflow opens a draft pull request from `update-$NEW` with a GitHub-signed merge commit and starts its build: check out that branch and continue at step 3. If it fails with a merge conflict, merge by hand from step 1.

```bash
test -z "$(git status --porcelain)"
git remote get-url upstream   # if missing: git remote add upstream https://github.com/mattermost/mattermost.git
git ls-remote --exit-code upstream refs/tags/$NEW
git fetch origin
git fetch --no-tags upstream refs/tags/$OLD:refs/tags/$OLD refs/tags/$NEW:refs/tags/$NEW
test "$(gh api repos/mattermost/mattermost/commits/$NEW --jq .commit.verification.verified)" = true
test "$(gh api repos/mattermost/mattermost/commits/$NEW --jq .sha)" = "$(git rev-parse $NEW^{commit})"
git merge-base --is-ancestor $OLD origin/$BASE
test -n "$(git diff --name-only $OLD origin/$BASE)"   # the fork's commits are on the base
git diff --stat $OLD $NEW -- server/config/client.go server/build server/Makefile server/cmd server/enterprise server/channels/app/oauthproviders server/channels/db/migrations server/go.mod .nvmrc LICENSE.txt
```

If the tag does not exist, stop: an untagged `release-*` head is not a release. Within one release line also require `git merge-base --is-ancestor $OLD $NEW`. Read the [changelogs](https://docs.mattermost.com/product-overview/mattermost-server-releases.html) and tell the user about migrations and breaking changes.

## 2. Merge

```bash
git switch -c update-$NEW origin/$BASE
git merge --no-ff -S $NEW -m "Update to upstream $NEW"
```

On a conflict, keep upstream's change and reapply ours around it. If upstream removed the GitLab provider, stop and ask.

## 3. Check the fork's changes

```bash
git diff $NEW HEAD
git grep -l 'server/v8/enterprise' -- 'server/*.go' | grep -vE '^server/enterprise/|_test\.go$' | xargs -r grep -L '^//go:build enterprise$'
```

The diff holds only the fork's changes. The grep prints nothing. Confirm that:

- `EnableSignUpWithGitLab`, `GitLabButtonColor` and `GitLabButtonText` are set outside the license check in `server/config/client.go`.
- `server/cmd/mattermost/main.go` imports `oauthproviders/gitlab` and not `enterprise`.
- `server/build/release.mk` packages `LICENSE.txt`.
- `maxUsersLimit` and `maxUsersHardLimit` are `0` in `server/channels/app/limits.go`, which turns off the user limit for unlicensed servers.
- `server/Makefile` still sets `model.MattermostGiphySdkKey` from `MM_GIPHY_SDK_KEY`, and the Build step of `obmondo-release.yml` passes the repository secret of that name. Without it the GIF picker shows "Error loading GIFs".
- The first entry in `server/public/model/version.go` is the new version.

Tell the user if `PLUGIN_PACKAGES` in `server/Makefile` changed: those plugins ship in the package under their own licenses.

Upstream's own workflows need Mattermost's secrets and are disabled in this repository; only `Obmondo release` runs. A workflow file added by the merge starts enabled. List the enabled ones and disable all but `Obmondo release`, after telling the user which:

```bash
gh api repos/$R/actions/workflows --paginate --jq '.workflows[]|select(.state=="active" and .name!="Obmondo release")|[.id,.name]|@tsv'
gh workflow disable <id> -R $R
```

## 4. Open a draft pull request

```bash
git push -u origin update-$NEW
gh pr create -R $R --draft --base $BASE --head update-$NEW --title "Update to upstream $NEW" --body "Merges upstream $NEW."
gh pr checks update-$NEW -R $R --watch
```

The `Obmondo release` build must pass. Upstream's Server CI needs secrets this fork lacks, so it fails at setup and runs no tests; say so. The user reviews and merges with **Create a merge commit**. Squash or rebase drops upstream's history and breaks the next merge.

## 5. Tag

Tell the user the merge commit and get their go-ahead for that commit: the tag publishes a public release and image.

```bash
SHA=<merge commit the user approved>
git fetch origin
git merge-base --is-ancestor $SHA origin/$BASE
git merge-base --is-ancestor $NEW $SHA
git ls-remote --tags origin "obmondo-$NEW-*"   # pick the next unused REV
git tag -s obmondo-$NEW-$REV $SHA -m "$NEW-$REV"
git push origin refs/tags/obmondo-$NEW-$REV
```

Push that single tag, never `--tags`. For a rebuild of the same upstream tag, start here with the next `REV`.

## 6. Verify and hand over

```bash
gh run list -R $R --workflow obmondo-release.yml --branch obmondo-$NEW-$REV -L 1
gh run watch <id> -R $R --exit-status
gh release view obmondo-$NEW-$REV -R $R
docker buildx imagetools inspect ghcr.io/obmondo/mattermost-server:$NEW-$REV
```

Report the image and digest. If the image is not readable, the package may be private; the user sets its visibility. Deployment, database backup and login testing happen outside this repository.

If the run failed for a transient reason, `gh run rerun <id> --failed` is safe. If the code must change, fix it on the base branch and tag the next `REV`. Never move or reuse a published tag. When the license check fails, fix the code, not the check.

## New ESR

The ESR list is in the [release policy](https://docs.mattermost.com/product-overview/release-policy.html). `OLD` is the latest upstream tag in the old base; `NEW` is the ESR tag. Run step 1 without the `$OLD` to `$NEW` ancestor test, then:

```bash
OLDBASE=obmondo-11.7 BASE=obmondo-12.4
git push origin $NEW^{commit}:refs/heads/$BASE      # ask the user first
git switch -c update-$NEW $NEW
git log --reverse --no-merges --format='%h %s' $OLD..origin/$OLDBASE   # cherry-pick these with -S, in order
git diff $OLD origin/$OLDBASE                       # compare: also shows fixes made inside merges
```

Continue at step 3. Check plugin and login changes, and the minimum PostgreSQL version (`minimumRequiredPostgresVersion` in `server/channels/store/sqlstore/store.go`). After the merge, ask the user before changing the default branch.

## Common mistakes

| Mistake | Result |
|---|---|
| Building with `BUILD_NUMBER` unset | A development build with source-available code |
| Checking only the server binary | `mmctl` can import enterprise code too |
| Leaving a new upstream workflow enabled | Red checks on every pull request, from secrets the fork lacks |
| Tagging the branch head instead of the approved commit | Publishes something nobody reviewed |
| Naming customers, internal hosts or AI tools in commits or PRs | This repository is public |
