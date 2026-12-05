// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

package oauthgitlab

import (
	"testing"

	"github.com/stretchr/testify/assert"

	"github.com/mattermost/mattermost/server/public/model"
	"github.com/mattermost/mattermost/server/v8/config"
)

// The login page and the mobile app show the GitLab button only when the
// client config carries these settings, so they must not depend on a license.
func TestLoginButtonWithoutLicense(t *testing.T) {
	cfg := &model.Config{}
	cfg.SetDefaults()
	cfg.GitLabSettings.Enable = model.NewPointer(true)
	cfg.GitLabSettings.ButtonText = model.NewPointer("Company SSO")
	cfg.GitLabSettings.ButtonColor = model.NewPointer("#14216F")

	clientConfigs := map[string]map[string]string{
		"limited": config.GenerateLimitedClientConfig(cfg, "", nil),
		"full":    config.GenerateClientConfig(cfg, "", nil),
	}
	for name, props := range clientConfigs {
		t.Run(name, func(t *testing.T) {
			assert.Equal(t, "true", props["EnableSignUpWithGitLab"])
			assert.Equal(t, "Company SSO", props["GitLabButtonText"])
			assert.Equal(t, "#14216F", props["GitLabButtonColor"])
		})
	}

	t.Run("disabled", func(t *testing.T) {
		disabled := &model.Config{}
		disabled.SetDefaults()
		props := config.GenerateLimitedClientConfig(disabled, "", nil)
		assert.Equal(t, "false", props["EnableSignUpWithGitLab"])
	})
}
