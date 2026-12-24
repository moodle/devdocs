/**
 * Copyright (c) Moodle Pty Ltd.
 *
 * Moodle is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Moodle is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with Moodle.  If not, see <http://www.gnu.org/licenses/>.
 */

import { config as dotEnvConfig } from 'dotenv';
import Versions from './versions.json';
import MoodleBannerRemark from './src/remark/moodleBanner.js';
import TrackerLinksRemark from './src/remark/trackerLinks.js';
import UnversionedDocsLinksRemark from './src/remark/unversionedDocsLinks.js';
import * as nextVersion from './nextVersion.js';

// eslint-disable global-require

dotEnvConfig();

const versionConfig = Object.fromEntries(Versions.map((version) => [version, {
    label: version,
    banner: 'none',
}]));
versionConfig.current = {
    label: `main (${nextVersion.nextVersion})`,
    banner: 'none',
    path: nextVersion.nextVersion,
};

// Share the remarkPlugins between all presets.
const remarkPlugins = [
    MoodleBannerRemark,
    TrackerLinksRemark,
    UnversionedDocsLinksRemark,
];

// See https://docs.netlify.com/configure-builds/environment-variables/
const isDeployPreview = !!process.env.NETLIFY && process.env.CONTEXT === 'deploy-preview';
const isNetlifyProductionDeployment = process.env.NETLIFY && process.env.CONTEXT === 'production';
const isProductionDeployment = isNetlifyProductionDeployment;

const getBaseUrl = () => {
    if (typeof process.env.BASEURL !== 'undefined') {
        // Respect the env.
        return process.env.BASEURL;
    }

    return '/';
};

/** @type {import('@docusaurus/types').Config} */
const config = {
    title: 'Moodle Developer Resources',
    tagline: 'Nurturing Moodle Developers',
    future: {
        faster: true,
        v4: true,
        experimental_vcs: 'default-v2',
    },

    // url: 'https://develop.moodle.org',
    url: process.env?.URL || 'https://moodledev.io',
    baseUrl: getBaseUrl(),
    trailingSlash: false,
    onBrokenLinks: 'throw',
    favicon: 'img/favicon.ico',
    organizationName: 'moodle', // Usually your GitHub org/user name.
    projectName: 'devdocs', // Usually your repo name.
    i18n: {
        locales: [
            'en-AU',
        ],
        defaultLocale: 'en-AU',
    },

    markdown: {
        mermaid: true,
        hooks: {
            onBrokenMarkdownLinks: 'warn',
        },
    },

    themes: ['@docusaurus/theme-mermaid', 'docusaurus-theme-openapi-docs'],

    presets: [
        [
            'classic',
            /** @type {import('@docusaurus/preset-classic').Options} */
            ({
                docs: {
                    sidebarPath: require.resolve('./sidebars/docs.js'),
                    editUrl: 'https://github.com/moodle/devdocs/edit/main/',
                    showLastUpdateAuthor: true,
                    showLastUpdateTime: true,
                    remarkPlugins,
                    lastVersion: 'current',
                    versions: versionConfig,

                },
                blog: false,
                theme: {
                    customCss: require.resolve('./src/css/custom.css'),
                },
                gtag: !isDeployPreview
                    ? {
                        trackingID: 'G-L9EE8RW5B1',
                    }
                    : undefined,
                sitemap: {
                    lastmod: 'date',
                    priority: null,
                    changefreq: null,
                },
            }),
        ],
    ],

    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    themeConfig: ({
        navbar: require('./config/navbar.js'),

        footer: require('./config/footer.js'),
        prism: require('./config/prism.js'),
        imageZoom: require('./config/imageZoom.js'),
        algolia: require('./config/algolia.js'),
        docs: {
            sidebar: {
                // Customisation for the left sidebar:
                autoCollapseCategories: true,
                hideable: true,
            },
        },
        // Languages offered for the code samples of the Marketplace API reference
        // (docusaurus-theme-openapi-docs). The first one is shown by default.
        // The PHP and Python variants left out generate samples without the multipart form fields
        // (a limitation of the theme's sample generator), so only the complete ones are offered.
        languageTabs: [
            {
                highlight: 'php',
                language: 'php',
                logoClass: 'php',
                variant: 'Guzzle',
                variants: ['Guzzle'],
            },
            { highlight: 'bash', language: 'curl', logoClass: 'curl' },
            { highlight: 'javascript', language: 'javascript', logoClass: 'javascript' },
            { highlight: 'javascript', language: 'nodejs', logoClass: 'nodejs' },
            {
                highlight: 'python',
                language: 'python',
                logoClass: 'python',
                variant: 'http.client',
                variants: ['http.client'],
            },
        ],
    }),
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    plugins: [
        function disableExpensiveBundlerOptimizationPlugin() {
            // As documented in https://github.com/facebook/docusaurus/discussions/11199.
            return {
                name: 'disable-expensive-bundler-optimizations',
                configureWebpack(_config, isServer) {
                    return {
                        optimization: {
                            concatenateModules: isProductionDeployment ? !isServer : false,
                        },
                    };
                },
            };
        },
        [
            '@docusaurus/plugin-content-docs',
            {
                id: 'general',
                path: 'general',
                routeBasePath: 'general',
                sidebarPath: require.resolve('./sidebars/general.js'),
                editUrl: 'https://github.com/moodle/devdocs/edit/main/',
                showLastUpdateAuthor: true,
                showLastUpdateTime: true,
                remarkPlugins,
                editCurrentVersion: true,
            },
        ],

        // docusaurus-plugin-openapi-docs: generates reference docs for the Moodle
        // Marketplace API from its OpenAPI spec, straight into the 'general' docs
        // instance so they're picked up by the existing 'community' autogenerated
        // sidebar like any other doc. The generated MDX relies on the components
        // provided by docusaurus-theme-openapi-docs (registered in `themes`
        // above); src/theme/DocItem renders the generated API pages with its
        // ApiItem component and every other page as usual.
        // The spec snapshot in data/ is prepared for the target environment by
        // scripts/marketplace-openapi.mjs. Regenerate everything with: yarn openapi
        [
            'docusaurus-plugin-openapi-docs',
            {
                id: 'marketplace-openapi',
                docsPluginId: 'general',
                config: {
                    marketplace: {
                        specPath: '.openapi/marketplace.json',
                        outputDir: 'general/community/plugincontribution/marketplace-api',
                        // The reference is read-only: this hides the send button, and
                        // src/theme/ApiExplorer/Request blocks the form submission.
                        hideSendButton: true,
                        sidebarOptions: {
                            groupPathsBy: 'tag',
                        },
                    },
                },
            },
        ],
        [
            'docusaurus-plugin-openapi-docs',
            {
                id: 'restapi-users-openapi',
                docsPluginId: 'general',
                config: {
                    marketplace: {
                        specPath: 'static/projects/restapi/users/openapi.json',
                        outputDir: 'general/projects/restapi/users/openapi',
                        // The reference is read-only: this hides the send button, and
                        // src/theme/ApiExplorer/Request blocks the form submission.
                        hideSendButton: true,
                        showInfoPage: false,
                    },
                },
            },
        ],
        [
            'docusaurus-plugin-openapi-docs',
            {
                id: 'restapi-oauth2-clients-openapi',
                docsPluginId: 'general',
                config: {
                    marketplace: {
                        specPath: 'static/projects/restapi/oauth2-clients/openapi.json',
                        outputDir: 'general/projects/restapi/oauth2-clients/openapi',
                        hideSendButton: true,
                        showInfoPage: false,
                    },
                },
            },
        ],

        // This is the GA-4 tag for all Moodle properties.
        [
            '@docusaurus/plugin-google-gtag',
            {
                id: 'central-analytics',
                trackingID: 'G-QWYJYEY9P5',
            },
        ],

        [
            '@docusaurus/plugin-pwa',
            {
                debug: isDeployPreview,
                offlineModeActivationStrategies: [
                    'appInstalled',
                    'standalone',
                    'queryString',
                ],
                pwaHead: [
                    {
                        tagName: 'link',
                        rel: 'icon',
                        href: '/img/icons/orange_m.svg',
                    },
                    {
                        tagName: 'link',
                        rel: 'manifest',
                        href: '/manifest.json',
                    },
                    {
                        tagName: 'meta',
                        name: 'theme-color',
                        content: 'rgb(208, 99, 0)',
                    },
                    {
                        tagName: 'meta',
                        name: 'apple-mobile-web-app-capable',
                        content: 'yes',
                    },
                    {
                        tagName: 'meta',
                        name: 'apple-mobile-web-app-status-bar-style',
                        content: '#000',
                    },
                    {
                        tagName: 'link',
                        rel: 'apple-touch-icon',
                        href: '/img/icons/maskable_icon.png',
                    },
                    {
                        tagName: 'link',
                        rel: 'mask-icon',
                        href: '/img/icons/maskable_icon.png',
                        color: 'rgb(208, 99, 0)',
                    },
                    {
                        tagName: 'meta',
                        name: 'msapplication-TileImage',
                        content: '/img/icons/maskable_icon.png',
                    },
                    {
                        tagName: 'meta',
                        name: 'msapplication-TileColor',
                        content: '#000',
                    },
                ],
            },
        ],
    ],
};

export default config;
