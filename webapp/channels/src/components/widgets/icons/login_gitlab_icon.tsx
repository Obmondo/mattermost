// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {useIntl} from 'react-intl';

// Obmondo: the GitLab login provider is our Keycloak (auth.obmondo.com), so
// the button shows the Obmondo icon instead of GitLab's. The component keeps
// its name so login.tsx and signup.tsx stay as upstream has them.
export default function LoginGitlabIcon(props: React.HTMLAttributes<HTMLSpanElement>) {
    const {formatMessage} = useIntl();

    return (
        <span {...props}>
            <svg
                width='24'
                height='24'
                viewBox='127 814 56 56'
                xmlns='http://www.w3.org/2000/svg'
                aria-label={formatMessage({id: 'generic_icons.login.gitlab', defaultMessage: 'Obmondo Icon'})}
            >
                <path
                    d='m 175.616,825.891 c 3.612,4.518 5.773,10.246 5.773,16.475 0,14.577 -11.835,26.412 -26.412,26.412 -14.577,0 -26.412,-11.835 -26.412,-26.412 0,-14.578 11.835,-26.412 26.412,-26.412 6.229,0 11.957,2.16 16.475,5.773 l -3.382,3.573 c -3.628,-2.788 -8.169,-4.446 -13.093,-4.446 -11.873,0 -21.512,9.639 -21.512,21.512 0,11.872 9.639,21.512 21.512,21.512 11.873,0 21.512,-9.64 21.512,-21.512 0,-4.925 -1.659,-9.465 -4.447,-13.093 z m -5.789,5.479 c 2.28,3.073 3.63,6.878 3.63,10.996 0,10.199 -8.281,18.48 -18.48,18.48 -10.2,0 -18.48,-8.281 -18.48,-18.48 0,-10.2 8.28,-18.48 18.48,-18.48 4.117,0 7.922,1.349 10.996,3.63 l -3.401,3.593 c -2.168,-1.466 -4.783,-2.323 -7.595,-2.323 -7.495,0 -13.58,6.085 -13.58,13.58 0,7.495 6.085,13.58 13.58,13.58 7.495,0 13.58,-6.085 13.58,-13.58 0,-2.813 -0.857,-5.427 -2.324,-7.596 z m -6.116,5.787 c 0.911,1.524 1.435,3.306 1.435,5.209 0,5.612 -4.557,10.169 -10.169,10.169 -5.613,0 -10.169,-4.557 -10.169,-10.169 0,-5.613 4.556,-10.169 10.169,-10.169 1.903,0 3.684,0.523 5.208,1.435 l -2.626,2.774 c -0.791,-0.344 -1.665,-0.534 -2.582,-0.534 -3.584,0 -6.494,2.909 -6.494,6.494 0,0.56 0.071,1.103 0.204,1.622 l 3.569,-3.568 4.667,4.667 -3.569,3.568 c 0.519,0.134 1.063,0.205 1.623,0.205 3.584,0 6.494,-2.91 6.494,-6.494 0,-0.918 -0.191,-1.791 -0.535,-2.583 z'
                    fill='#326de6'
                />
            </svg>
        </span>
    );
}
