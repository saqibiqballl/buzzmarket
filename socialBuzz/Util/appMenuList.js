const menuItems = (pathname) => ([
    {
        id: "module_dashboard",
        title: 'Home',
        pathInclude: 'home',
        navLink: '/home',
        submenu: [
            //     {
            //     id: "submodule_dashboard_main",
            //     title: 'Main',
            //     navLink: '/dashboard',
            // }
        ],
    },
    {
        id: "module_socialRadar",
        title: 'Social Buzz',
        pathInclude: 'socialradar',
        submenu: [
            {
                id: "submodule_socialRadar_main",
                title: 'Dashboard',
                navLink: '/socialradar/dashboard',
            },
            {
                id: "submodule_socialRadar_projects",
                title: 'Projects',
                navLink: '/socialradar/projects',
            },
            {
                id: "submodule_socialRadar_fetchPosts",
                title: 'Fetch Posts',
                navLink: '/socialradar/settings/fetch',
            },
            {
                id: "submodule_socialRadar_fetchHistory",
                title: 'Fetch History',
                navLink: '/socialradar/settings/fetchhistory',
            },
            // {
            //     id: "submodule_socialRadar_tweetsCountsGraph",
            //     title: 'Tweet Counts Graph',
            //     navLink: '/socialradar/settings/tweetcounts',
            // },
            // {
            //     id: "submodule_socialRadar_tweetsCountsQuery",
            //     title: 'Tweet Counts Query',
            //     navLink: '/socialradar/settings/tweetcountskeywords',
            // },
        ],
    },
    {
        id: "module_videoBuzz",
        title: 'Video Buzz',
        pathInclude: 'videobuzz',
        submenu: [
            {
                id: "submodule_videoBuzz_main",
                title: 'Dashboard',
                navLink: '/videobuzz/dashboard',
            },
            {
                id: "submodule_videoBuzz_projects",
                title: 'Projects',
                navLink: '/videobuzz/projects',
            },
            {
                id: "submodule_videoBuzz_fetchPosts",
                title: 'Fetch Posts',
                navLink: '/videobuzz/fetchposts',
            },
            {
                id: "submodule_videoBuzz_fetchhistory",
                title: 'Fetch History',
                navLink: '/videobuzz/fetchhistory',
            }
        ]
    },
    {
        id: "module_mediaCloud",
        title: 'Media Buzz',
        pathInclude: 'mediacloud',
        submenu: [
            {
                id: "submodule_mediaCloud_main",
                title: 'Dashboard',
                navLink: '/mediacloud/dashboard',
            },
            {
                id: "submodule_mediaCloud_advanceSources",
                title: 'Sources',
                navLink: '/mediacloud/sources',
            },
            {
                id: "submodule_mediaCloud_advanceCollections",
                title: 'Collections',
                navLink: '/mediacloud/collections',
            },
            {
                id: "submodule_mediaCloud_advanceStory",
                title: 'Articles',
                navLink: '/mediacloud/articles/all',
            },
            {
                id: "submodule_mediaCloud_search",
                title: 'Search',
                navLink: '/mediacloud/search',
            },
            // {
            //     id: "submodule_mediaCloud_reports",
            //     title: 'Reports',
            //     navLink: '/mediacloud/reports',
            // },
            // {
            //     id: "submodule_mediaCloud_userRss",
            //     title: 'Use RSS',
            //     switch: true
            // },
            {
                id: "submodule_mediaCloud_cronJobs",
                title: 'Crons',
                navLink: '/mediacloud/crons',
            }
        ]
    },
    {
        id: "module_webshotBuzz",
        title: 'WebShot Buzz',
        pathInclude: 'webshot',
        submenu: [
            {
                id: "submodule_webshotBuzz_main",
                title: 'Dashboard',
                navLink: '/webshot/dashboard',

            },
            {
                id: "submodule_webshotBuzz_sources",
                title: 'Sources',
                navLink: '/webshot/sources',

            },
            {
                id: "submodule_webshotBuzz_collections",
                title: 'Collections',
                navLink: '/webshot/collections',

            },
            {
                id: "submodule_webshotBuzz_takeShot",
                title: 'TakeShot',
                navLink: '/webshot/take-shot',

            },
            {
                id: "submodule_webshotBuzz_ViewShot",
                title: 'ViewShot',
                navLink: '/webshot/view-shot',
            },
            {
                id: "submodule_webshotBuzz_cronJob",
                title: 'CronJob',
                navLink: '/webshot/cron-job',
            },
        ],
    },
    {
        id: "module_linkAnalytics",
        title: 'Link Analytics',
        pathInclude: 'link-analytics',
        submenu: [
            {
                id: "submodule_linkAnalytics_network_visualization",
                title: 'Network Visualization',
                navLink: '/link-analytics/network-visualization',
            },
            {
                id: "submodule_linkAnalytics_tree_draw_project",
                title: 'Tree Draw Project',
                navLink: '/link-analytics/tree-draw-project',
            }
        ]
    },
    {
        id: "module_unifiedCampaignBuilder",
        title: 'Unified Campaign Builder',
        pathInclude: 'unified-campaign-builder',
        submenu: [
            {
                id: "submodule_unifiedCampaignBuilder_retailCulinary",
                title: 'Retail Culinary',
                navLink: '/unified-campaign-builder/retail-culinary',
                menu: [
                    {
                        id: "submodule_unifiedCampaignBuilder_retailCulinary_templates",
                        title: 'Templates',
                        navLink: '/unified-campaign-builder/retail-culinary/templates',
                    },
                    {
                        id: "submodule_unifiedCampaignBuilder_retailCulinary_campaigns",
                        title: 'Campaigns',
                        navLink: '/unified-campaign-builder/retail-culinary/campaigns',
                    }
                ]
            },
            {
                id: "submodule_unifiedCampaignBuilder_mediaDIR",
                title: 'MediaDIR',
                navLink: '/unified-campaign-builder/media-dir',
                menu: [
                    {
                        id: "submodule_unifiedCampaignBuilder_mediaDIR_templates",
                        title: 'Templates',
                        navLink: '/unified-campaign-builder/media-dir/templates',
                    },
                    {
                        id: "submodule_unifiedCampaignBuilder_mediaDIR_campaigns",
                        title: 'Campaigns',
                        navLink: '/unified-campaign-builder/media-dir/campaigns',
                    }
                ]
            }
        ]
    },
    {
        id: "module_radarSettings",
        title: 'Radar Settings',
        pathInclude: 'radarsettings',
        submenu: [
            {
                id: "submodule_radarSettings_radarUsers",
                title: 'Radar Users',
                navLink: '/radar-settings/radar-users',
            },
            {
                id: "submodule_radarSettings_rolesPermissions",
                title: 'Roles & Permissions',
                navLink: '/radar-settings/roles-permissions',
            },
        ],
    }
])

module.exports = {
    menuItems
}