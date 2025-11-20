const mongoose = require('mongoose');

const DEFAULT_PERMISSIONS = [
    {
        module: "Home",
        enable: false,
        id: "module_dashboard",
        submodules: [
            {
                submodule: "Home",
                enable: false,
                id: "submodule_dashboard_main",
                features: [
                    { id: "feature_dashboard_main_number_analytics", name: "numberAnalytics", label: "Number Analytics", enable: false },
                    { id: "feature_dashboard_main_top5Keywords_chart", name: "top5KeywordsChart", label: "Top 5 Keywords Chart", enable: false },
                    { id: "feature_dashboard_main_projectComparison_chart", name: "projectComparison", label: "Project Comparison Chart", enable: false },
                    { id: "feature_dashboard_main_engagementLastWeek_chart", name: "engagementLastWeek", label: "Engagement Last Week Chart", enable: false },
                    { id: "feature_dashboard_main_heatMap_chart", name: "heatMap", label: "Heat Map Chart", enable: false },
                ],
            }
        ],
    },
    {
        module: "Social Buzz",
        enable: false,
        id: "module_socialRadar",
        submodules: [
            {
                submodule: "Dashboard",
                enable: false,
                id: "submodule_socialRadar_main",
                features: [
                    { id: "feature_socialRadar_main_number_analytics", name: "numberAnalytics", label: "Number Analytics", enable: false },
                    { id: "feature_socialRadar_main_trending_topics_chart", name: "trendingTopics", label: "Trending Topics Chart", enable: false },
                    { id: "feature_socialRadar_main_sentiment_breakdown_chart", name: "sentimentBreakdown", label: "Sentiment Breakdown Chart", enable: false },
                    { id: "feature_socialRadar_main_trending_hashtag_chart", name: "trendingHashtag", label: "Trending Hashtag Chart", enable: false },
                    { id: "feature_socialRadar_main_trending_influencers_chart", name: "trendingInfluencers", label: "Trending Influencers Chart", enable: false },
                    { id: "feature_socialRadar_main_engagementMatrics_chart", name: "engagementMatrics", label: "Engagement Matrics Chart", enable: false },
                ],
            },
            {
                submodule: "Projects",
                enable: false,
                id: "submodule_socialRadar_projects",
                features: [
                    { id: "feature_socialRadar_main_viewCollection", name: "viewCollection", label: "View Collection", enable: false },
                    { id: "feature_socialRadar_main_resources", name: "resources", label: "Resources", enable: false },
                    { id: "feature_socialRadar_main_addCollection", name: "addCollection", label: "Add Project", enable: false },
                    { id: "feature_socialRadar_main_duplicate", name: "duplicate", label: "Duplicate", enable: false },
                    { id: "feature_socialRadar_main_editCollection", name: "editCollection", label: "Edit Collection", enable: false },
                    { id: "feature_socialRadar_main_deleteCollection", name: "deleteCollection", label: "Delete Collection", enable: false },
                    { id: "feature_socialRadar_main_deletePosts", name: "deletePosts", label: "Delete Posts", enable: false },
                ],
            },
            {
                submodule: "New Project",
                enable: false,
                id: "submodule_socialRadar_newfetchsettings",
                features: [
                    { id: "feature_socialRadar_newfetchsettings_createSettings", name: "createSettings", label: "Create Settings", enable: false },
                    { id: "feature_socialRadar_newfetchsettings_addTopics", name: "addTopics", label: "Add Topics", enable: false },
                ],
            },
            {
                submodule: "resources_view",
                enable: false,
                id: "submodule_socialRadar_resources_view",
                features: [
                    { id: "feature_socialRadar_resources_view_dateRange", name: "dateRange", label: "Date Range", enable: false },
                    { id: "feature_socialRadar_resources_view_userBasedLocation", name: "userBasedLocation", label: "User Based Location", enable: false },
                    { id: "feature_socialRadar_resources_view_userStatus", name: "userStatus", label: "User Status", enable: false },
                    { id: "feature_socialRadar_resources_view_platforms", name: "platforms", label: "Platforms", enable: false },
                    { id: "feature_socialRadar_resources_view_sortFilters", name: "sortFilters", label: "Sort Filters", enable: false },
                ],
            },
            {
                submodule: "Project View",
                enable: false,
                id: "submodule_socialRadar_projectView",
                features: [
                    { id: "feature_socialRadar_projectView_dateRange", name: "dateRange", label: "Date Range", enable: false },
                    { id: "feature_socialRadar_projectView_topics", name: "topics", label: "Topics", enable: false },
                    { id: "feature_socialRadar_projectView_keywords", name: "keywords", label: "Keywords", enable: false },
                    { id: "feature_socialRadar_projectView_userBasedLocation", name: "userBasedLocation", label: "User Based Location", enable: false },
                    { id: "feature_socialRadar_projectView_userStatus", name: "userStatus", label: "User Status", enable: false },
                    { id: "feature_socialRadar_projectView_retweets", name: "retweets", label: "Retweets", enable: false },
                    { id: "feature_socialRadar_projectView_displayGraph", name: "displayGraph", label: "Display Graph", enable: false },
                    { id: "feature_socialRadar_projectView_displayMostRepeatedWords", name: "displayMostRepeatedWords", label: "Display Most Repeated Words", enable: false },
                    { id: "feature_socialRadar_projectView_displayTweetsOnMap", name: "displayTweetsOnMap", label: "Display Tweets On Map", enable: false },
                    { id: "feature_socialRadar_projectView_displayTweetsOnNetwork", name: "displayTweetsOnNetwork", label: "Display Tweets On Network", enable: false },
                    { id: "feature_socialRadar_projectView_platforms", name: "platforms", label: "Platforms", enable: false },
                    { id: "feature_socialRadar_projectView_mostFollowers", name: "mostFollowers", label: "Most Followers", enable: false },
                    { id: "feature_socialRadar_projectView_mostLike", name: "mostLike", label: "Most Like", enable: false },
                    { id: "feature_socialRadar_projectView_verified", name: "verified", label: "Verified", enable: false },
                    { id: "feature_socialRadar_projectView_trends", name: "trends", label: "Trends", enable: false },
                    { id: "feature_socialRadar_projectView_sortFilters", name: "sortFilters", label: "Sort Filters", enable: false },
                ],
            },
            {
                submodule: "Fetch Posts",
                enable: false,
                id: "submodule_socialRadar_fetchPosts",
                features: [
                    { id: "feature_socialRadar_startFetching", name: "startFetching", label: "Start Fetching", enable: false },
                    { id: "feature_socialRadar_vewFetchPosts", name: "vewFetchPosts", label: "View Fetch Posts", enable: false },
                ],
            },
            {
                submodule: "Fetch History",
                enable: false,
                id: "submodule_socialRadar_fetchHistory",
                features: [
                    { id: "feature_socialRadar_fetchHistory_viewDetails", name: "viewDetails", label: "View Details", enable: false },
                    { id: "feature_socialRadar_fetchHistory_dropDownFilter", name: "dropDownFilter", label: "Drop Down Filter", enable: false },
                ],
            },
            {
                submodule: "Fetch History View",
                enable: false,
                id: "submodule_socialRadar_fetchHistory_view",
                features: [
                    { id: "submodule_socialRadar_fetchHistory_view_keywordsGraph", name: "keywordsGraph", label: "Keywords Graph", enable: false },
                    { id: "submodule_socialRadar_fetchHistory_view_topicsGraph", name: "topicsGraph", label: "Topics Graph", enable: false },
                ],
            },
            // {
            //     submodule: "Tweets Counts Graph",
            //     enable: false,
            //     id: "submodule_socialRadar_tweetsCountsGraph",
            //     features: [
            //         { id: "feature_socialRadar_tweetsCountsGraph_selectQuery", name: "selectQuery", label: "Select Query", enable: false },
            //         { id: "feature_socialRadar_tweetsCountsGraph_dateRange", name: "dateRange", label: "Date Range", enable: false },
            //     ],
            // },
            // {
            //     submodule: "Tweets Counts Query",
            //     enable: false,
            //     id: "submodule_socialRadar_tweetsCountsQuery",
            //     features: [
            //         { id: "feature_socialRadar_tweetsCountsQuery_addQuery", name: "addQuery", label: "Add Query", enable: false },
            //         { id: "feature_socialRadar_tweetsCountsQuery_deleteQuery", name: "deleteQuery", label: "Delete Query", enable: false },
            //     ],
            // },
        ],
    },
    {
        module: "Video Buzz",
        enable: false,
        id: "module_videoBuzz",
        submodules: [
            {
                submodule: "Dashboard",
                enable: false,
                id: "submodule_videoBuzz_main",
                features: [
                    { id: "feature_videoBuzz_main_number_analytics", name: "numberAnalytics", label: "Number Analytics", enable: false },
                    { id: "feature_videoBuzz_main_trending_topics_chart", name: "trendingTopics", label: "Trending Topics Chart", enable: false },
                    { id: "feature_videoBuzz_main_sentiment_breakdown_chart", name: "sentimentBreakdown", label: "Sentiment Breakdown Chart", enable: false },
                    { id: "feature_videoBuzz_main_engagementMatrics_chart", name: "engagementMatrics", label: "Engagement Matrics Chart", enable: false },
                    { id: "feature_videoBuzz_main_trending_hashtag_chart", name: "trendingHashtag", label: "Trending Hashtag Chart", enable: false },
                    { id: "feature_videoBuzz_main_trending_video_chart", name: "trendingVideo", label: "Trending Video Chart", enable: false },
                    { id: "feature_videoBuzz_main_top_channels_chart", name: "trendingChannels", label: "Trending Channels Chart", enable: false },
                ],
            },
            {
                submodule: "Projects",
                enable: false,
                id: "submodule_videoBuzz_projects",
                features: [
                    { id: "feature_videoBuzz_main_addProject", name: "addProject", label: "Add Project", enable: false },
                    { id: "feature_videoBuzz_main_duplicate", name: "duplicate", label: "Duplicate", enable: false },
                    { id: "feature_videoBuzz_main_editProject", name: "editProject", label: "Edit Project", enable: false },
                    { id: "feature_videoBuzz_main_viewProject", name: "viewProject", label: "View Project", enable: false },
                    { id: "feature_videoBuzz_main_deleteProject", name: "deleteProject", label: "Delete Project", enable: false },
                ],
            },
            {
                submodule: "New Project",
                enable: false,
                id: "submodule_videoBuzz_newProject",
                features: [
                    { id: "feature_videoBuzz_newProject_newProject", name: "newProject", label: "New Project", enable: false },
                    { id: "feature_videoBuzz_newProject_addTopics", name: "addTopics", label: "Add Topics", enable: false },
                ],
            },
            {
                submodule: "Project View",
                enable: false,
                id: "submodule_videoBuzz_projectsView",
                features: [
                    { id: "feature_videoBuzz_projectView_dateRange", name: "dateRange", label: "Date Range", enable: false },
                    { id: "feature_videoBuzz_projectView_topics", name: "topics", label: "Topics", enable: false },
                    { id: "feature_videoBuzz_projectView_keywords", name: "keywords", label: "Keywords", enable: false },
                    { id: "feature_videoBuzz_projectView_uploadDate", name: "uploadDate", label: "Upload Date", enable: false },
                    { id: "feature_videoBuzz_projectView_channel", name: "channel", label: "Channel", enable: false },
                    { id: "feature_videoBuzz_projectView_displayGraph", name: "displayGraph", label: "Display Graph", enable: false },
                    { id: "feature_videoBuzz_projectView_displayMostRepeatedWords", name: "displayMostRepeatedWords", label: "Display Most Repeated Words", enable: false },
                    { id: "feature_videoBuzz_projectView_displayOnMap", name: "displayOnMap", label: "Display Videos On Map", enable: false },
                    { id: "feature_videoBuzz_projectView_itemsPerPage", name: "itemsPerPage", label: "Items Per Page", enable: false },
                    { id: "feature_videoBuzz_projectView_mostViews", name: "mostViews", label: "Most Views", enable: false },
                    { id: "feature_videoBuzz_projectView_mostLike", name: "mostLike", label: "Most Like", enable: false },
                    { id: "feature_videoBuzz_projectView_comments", name: "comments", label: "Comments", enable: false },
                    { id: "feature_videoBuzz_projectView_favorites", name: "favorites", label: "Favorites", enable: false },
                    { id: "feature_videoBuzz_projectView_sortFilters", name: "sortFilters", label: "Sort Filters", enable: false },
                ],
            },
            {
                submodule: "Fetch Posts",
                enable: false,
                id: "submodule_videoBuzz_fetchPosts",
                features: [
                    { id: "feature_videoBuzz_startFetching", name: "startFetching", label: "Start Fetching", enable: false },
                    { id: "feature_videoBuzz_vewFetchPosts", name: "vewFetchPosts", label: "View Fetch Posts", enable: false },

                ],
            },
            {
                submodule: "Fetch History",
                enable: false,
                id: "submodule_videoBuzz_fetchhistory",
                features: [
                    { id: "feature_videoBuzz_fetchHistory_viewDetails", name: "viewDetails", label: "View Details", enable: false },
                    { id: "feature_videoBuzz_fetchHistory_dateFilter", name: "dateFilter", label: "Date Filter", enable: false },
                    { id: "feature_videoBuzz_fetchHistory_dropDownFilter", name: "dropDownFilter", label: "Drop Down Filter", enable: false },
                ],
            },
        ]
    },
    {
        module: "Media Buzz",
        enable: false,
        id: "module_mediaCloud",
        submodules: [
            {
                submodule: "Dashboard",
                enable: false,
                id: "submodule_mediaCloud_main",
                features: [
                    { id: "feature_mediaCloud_main_number_analytics", name: "numberAnalytics", label: "Number Analytics", enable: false },
                    { id: "feature_mediaCloud_main_last5MonthsPostCounts", name: "last5MonthsPostCounts", label: "Last 5 Months Post Counts", enable: false },
                    { id: "feature_mediaCloud_main_publicationFrequency", name: "publicationFrequency", label: "Publication Frequency", enable: false },
                    { id: "feature_mediaCloud_main_heatMap", name: "heatMap", label: "Heat Map", enable: false },
                    { id: "feature_mediaCloud_main_top5Sources", name: "top5Sources", label: "Top 5 Sources", enable: false },
                    { id: "feature_mediaCloud_main_top5Articles", name: "top5Articles", label: "Top 5 Articles", enable: false },
                    { id: "feature_mediaCloud_main_categories", name: "categories", label: "Categories", enable: false },
                ],
            },
            {
                submodule: "Articles",
                enable: false,
                id: "submodule_mediaCloud_categoryArticles",
                features: [
                    { id: "feature_mediaCloud_categoryArticles_searchArticle", name: "searchArticle", label: "Search Article", enable: false },
                    { id: "feature_mediaCloud_categoryArticles_filterArticle", name: "filterArticle", label: "Filter Article", enable: false },
                    {
                        id: "feature_mediaCloud_categoryArticles_viewArticle", name: "viewArticle", label: "View Article", otherPermissions: {
                            articlesLimit: 10,
                            copyLink: false
                        }, enable: false
                    },
                ]
            },
            {
                submodule: "Sources",
                enable: false,
                id: "submodule_mediaCloud_advanceSources",
                features: [
                    { id: "feature_mediaCloud_advanceSources_dateFilter", name: "dateFilter", label: "Date Filter", enable: false },
                    { id: "feature_mediaCloud_advanceSources_downloadCsv", name: "downloadCsv", label: "Download Csv", enable: false },
                    { id: "feature_mediaCloud_advanceSources_editSource", name: "editSource", label: "Edit Source", enable: false },
                    { id: "feature_mediaCloud_advanceSources_deleteSource", name: "deleteSource", label: "Delete Source", enable: false },
                    { id: "feature_mediaCloud_advanceSources_viewSource", name: "viewSource", label: "View Source", enable: false },
                ],
            },
            {
                submodule: "Sources View",
                enable: false,
                id: "submodule_mediaCloud_sourcesView",
                features: [
                    { id: "feature_mediaCloud_sourcesView_connectionList", name: "connectionList", label: "Connection List", enable: false },
                    { id: "feature_mediaCloud_sourcesView_coverageOverTime", name: "coverageOverTime", label: "Coverage Over Time", enable: false },
                    { id: "feature_mediaCloud_sourcesView_listFeed", name: "listFeed", label: "List Feed", enable: false },
                    { id: "feature_mediaCloud_sourcesView_articlesList", name: "articlesList", label: "Articles List", enable: false },
                    { id: "feature_mediaCloud_sourcesView_sourceInfo", name: "sourceInfo", label: "Source Info", enable: false },
                    // { id: "feature_mediaCloud_sourcesView_latestStories", name: "latestStories", label: "Latest Stories", enable: false },
                    // { id: "feature_mediaCloud_sourcesView_collectionsTable", name: "collectionsTable", label: "Collections Table", enable: false },
                    { id: "feature_mediaCloud_sourcesView_editFeed", name: "editFeed", label: "Edit Feed", enable: false },
                    { id: "feature_mediaCloud_sourcesView_deleteFeed", name: "deleteFeed", label: "Delete Feed", enable: false },
                    { id: "feature_mediaCloud_sourcesView_viewFeed", name: "viewFeed", label: "View Feed", enable: false },
                ],
            },
            {
                submodule: "Collections",
                enable: false,
                id: "submodule_mediaCloud_advanceCollections",
                features: [
                    { id: "feature_mediaCloud_advanceCollections_addCollection", name: "addCollection", label: "Add Collection", enable: false },
                    { id: "feature_mediaCloud_advanceCollections_editCollection", name: "editCollection", label: "Edit Collection", enable: false },
                    { id: "feature_mediaCloud_advanceCollections_viewCollection", name: "viewCollection", label: "View Collection", enable: false },
                    { id: "feature_mediaCloud_advanceCollections_downloadCsv", name: "downloadCsv", label: "Download Csv", enable: false },
                    { id: "feature_mediaCloud_advanceCollections_viewStories", name: "viewStories", label: "View Stories", enable: false },
                    { id: "feature_mediaCloud_advanceCollections_viewArticles", name: "viewArticles", label: "View Articles", enable: false },
                    { id: "feature_mediaCloud_advanceCollections_deleteCollection", name: "deleteCollection", label: "Delete Collection", enable: false },
                ],
            },
            {
                submodule: "Articles (Stories)",
                enable: false,
                id: "submodule_mediaCloud_advanceStory",
                features: [
                    {
                        id: "feature_mediaCloud_advanceStory_newsFeeds", name: "newsFeeds", label: "News Feeds", otherPermissions: {
                            contentWordsLimit: 20,
                            newsFeedsLimit: 20,
                            clickable: false
                        }, enable: false
                    },
                ],
            },
            {
                submodule: "Search",
                enable: false,
                id: "submodule_mediaCloud_search",
                features: [
                    { id: "feature_mediaCloud_search_location", name: "location", label: "Location", enable: false },
                    {
                        id: "feature_mediaCloud_search_search", name: "advanceSearch", label: "Advance Search/Simple Search", otherPermissions: {
                            simpleSearch: false,
                            advanceSearch: false
                        }, enable: false
                    },
                    { id: "feature_mediaCloud_search_mediaType", name: "mediaType", label: "Media Type", enable: false },
                    { id: "feature_mediaCloud_search_datesPublished", name: "datesPublished", label: "Dates Published From/To", enable: false },
                    { id: "feature_mediaCloud_search_publicationStates", name: "publicationStates", label: "Publication States", enable: false },
                    { id: "feature_mediaCloud_search_numberOfPages", name: "numberOfPages", label: "Number of Pages", enable: false },
                    { id: "feature_mediaCloud_search_limit", name: "limit", label: "Limit", enable: false },
                    { id: "feature_mediaCloud_search_addSources", name: "addSources", label: "Add Sources", enable: false },
                    { id: "feature_mediaCloud_search_searchTermsIn", name: "searchTermsIn", label: "Search Terms In", enable: false },
                    { id: "feature_mediaCloud_search_selectSource", name: "selectSource", label: "Select Source", enable: false },
                    { id: "feature_mediaCloud_search_downloadCsv", name: "downloadCsv", label: "Download Csv", enable: false },
                    { id: "feature_mediaCloud_search_simpleContent", name: "simpleContent", label: "Simple Content", enable: false },
                    { id: "feature_mediaCloud_search_topWords", name: "topWords", label: "Top Words", enable: false },
                    { id: "feature_mediaCloud_search_sentimentAnalysis", name: "sentimentAnalysis", label: "Sentiment Analysis", enable: false },
                    { id: "feature_mediaCloud_search_topSources", name: "topSources", label: "Top Sources", enable: false },
                    { id: "feature_mediaCloud_search_attention", name: "attention", label: "Attention", enable: false },
                    { id: "feature_mediaCloud_search_keywordsOverTime", name: "keywordsOverTime", label: "Keywords Over Time", enable: false },
                    { id: "feature_mediaCloud_search_keywordsCountBar", name: "keywordsCountBar", label: "Keywords Count Bar", enable: false },
                    { id: "feature_mediaCloud_search_topSourcePie", name: "topSourcePie", label: "Top Source Pie", enable: false },
                    { id: "feature_mediaCloud_search_attentionLine", name: "attentionLine", label: "Attention Line Chart", enable: false },
                ],
            },
            // {
            //     submodule: "Reports",
            //     enable: false,
            //     id: "submodule_mediaCloud_reports",
            //     features: [
            //         { id: "feature_mediaCloud_reports_year", name: "year", label: "Year", enable: false },
            //         { id: "feature_mediaCloud_reports_mediaType", name: "mediaType", label: "Media Type", enable: false },
            //         { id: "feature_mediaCloud_reports_addMedia", name: "addMedia", label: "Add Media", enable: false },
            //         { id: "feature_mediaCloud_reports_addCollection", name: "addCollection", label: "Add Collection", enable: false },
            //         { id: "feature_mediaCloud_reports_addSource", name: "addSource", label: "Add Source", enable: false },
            //         { id: "feature_mediaCloud_reports_country", name: "country", label: "Country", enable: false },
            //         { id: "feature_mediaCloud_reports_state", name: "state", label: "State", enable: false },
            //     ],
            // },
            // {
            //     submodule: "User Rss",
            //     enable: false,
            //     id: "submodule_mediaCloud_userRss",
            //     features: [],
            // },
            {
                submodule: "Crons",
                enable: false,
                id: "submodule_mediaCloud_cronJobs",
                features: [{
                    id: "feature_mediaCloud_cronJobs_editSchedule", name: "editSchedule", label: "Edit Schedule", enable: false
                }],
            }
        ],
    },
    {
        module: "Webshot Buzz",
        enable: false,
        id: "module_webshotBuzz",
        submodules: [
            {
                submodule: "Dashboard",
                enable: false,
                id: "submodule_webshotBuzz_main",
                features: [
                    { id: "feature_webshotBuzz_main_number_analytics", name: "numberAnalytics", label: "Number Analytics", enable: false },
                    { id: "feature_webshotBuzz_main_capturedScreenshotsByCountry", name: "capturedScreenshotsByCountry", label: "Captured Screenshots By Country", enable: false },
                    { id: "feature_webshotBuzz_main_capturedScreenshotsByCategory", name: "capturedScreenshotsByCategory", label: "Captured Screenshots By Category", enable: false },
                    { id: "feature_webshotBuzz_main_screenshotsPerDayOfCurrentMonth", name: "screenshotsPerDayOfCurrentMonth", label: "Screenshots Per Day of Current Month", enable: false },
                ],
            },
            {
                submodule: "Sources",
                enable: false,
                id: "submodule_webshotBuzz_sources",
                features: [
                    { id: "feature_webshotBuzz_sources_addSource", name: "addSource", label: "Add Source", enable: false },
                    { id: "feature_webshotBuzz_sources_editSource", name: "editSource", label: "Edit Source", enable: false },
                    { id: "feature_webshotBuzz_sources_viewSource", name: "viewSource", label: "View Source", enable: false },
                    { id: "feature_webshotBuzz_sources_deleteSource", name: "deleteSource", label: "Delete Source", enable: false },
                ],
            },
            {
                submodule: "viewSources",
                enable: false,
                id: "submodule_webshotBuzz_sourcesView",
                features: [
                    { id: "feature_webshotBuzz_sourcesView_connectionList", name: "connectionList", label: "Connection List", enable: false },
                    { id: "feature_webshotBuzz_sourcesView_coverageOverTime", name: "coverageOverTime", label: "Coverage Over Time", enable: false },
                    { id: "feature_webshotBuzz_sourcesView_listSS", name: "listSS", label: "List ScreenShots", enable: false },
                    { id: "feature_webshotBuzz_sourcesView_sourceInfo", name: "sourceInfo", label: "Source Info", enable: false },
                ],
            },
            {
                submodule: "Collections",
                enable: false,
                id: "submodule_webshotBuzz_collections",
                features: [
                    { id: "feature_webshotBuzz_collections_addCollection", name: "addCollection", label: "Add Collection", enable: false },
                    { id: "feature_webshotBuzz_collections_editCollection", name: "editCollection", label: "Edit Collection", enable: false },
                    { id: "feature_webshotBuzz_collections_viewCollection", name: "viewCollection", label: "View Collection", enable: false },
                    { id: "feature_webshotBuzz_collections_viewScreenshots", name: "viewScreenshots", label: "View Screenshots", enable: false },
                    { id: "feature_webshotBuzz_collections_downloadCsv", name: "downloadCsv", label: "Download CSV", enable: false },
                    { id: "feature_webshotBuzz_collections_deleteCollection", name: "deleteCollection", label: "Delete Collection", enable: false },
                ],
            },
            {
                submodule: "TakeShot",
                enable: false,
                id: "submodule_webshotBuzz_takeShot",
                features: [
                    { id: "feature_webshotBuzz_takeShot_selectSource", name: "selectSource", label: "Select Source", enable: false },
                    { id: "feature_webshotBuzz_takeShot_addScriptsStyles", name: "addScripts/Styles", label: "Add Scripts Styles", enable: false },
                    { id: "feature_webshotBuzz_takeShot_captureScreenshots", name: "captureScreenshots", label: "Capture Screenshots", enable: false },
                ],
            },
            {
                submodule: "ViewShot",
                enable: false,
                id: "submodule_webshotBuzz_ViewShot",
                features: [
                    { id: "feature_webshotBuzz_ViewShot_analytics", name: "analytics", label: "Analytics", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_sortByFilter", name: "sortByFilter", label: "Sort By Filter", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_allowFilters", name: "allowFilters", label: "Allow Filters", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_filterBySource", name: "filterBySource", label: "Filter By Source", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_dateRange", name: "dateRange", label: "Date Range", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_filterByCategory", name: "filterByCategory", label: "Filter By Category", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_filterByMediaType", name: "filterByMediaType", label: "Filter By Media Type", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_filterByCountry", name: "filterByCountry", label: "Filter By Country", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_filterByLanguage", name: "filterByLanguage", label: "Filter By Language", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_filterByCaptureType", name: "filterByCaptureType", label: "Filter By Capture Type", enable: false },
                    { id: "feature_webshotBuzz_ViewShot_itemsPerPage", name: "itemsPerPage", label: "Items Per Page", enable: false },
                ],
            },
            {
                submodule: "CronJob",
                enable: false,
                id: "submodule_webshotBuzz_cronJob",
                features: [
                    { id: "feature_webshotBuzz_cronJob_createJob", name: "createJob", label: "Create Job", enable: false },
                    { id: "feature_webshotBuzz_cronJob_editJob", name: "editJob", label: "Edit Job", enable: false },
                    { id: "feature_webshotBuzz_cronJob_deleteJob", name: "deleteJob", label: "Delete Job", enable: false },
                    { id: "feature_webshotBuzz_cronJob_detailedLogs", name: "detailedLogs", label: "Detailed Logs", enable: false },
                    { id: "feature_webshotBuzz_cronJob_overview", name: "overview", label: "Overview", enable: false },
                    { id: "feature_webshotBuzz_cronJob_downloadCsv", name: "downloadCsv", label: "Download Csv", enable: false }

                ],
            },
        ],
    },
    {
        module: "Link Analytics",
        enable: false,
        id: "module_linkAnalytics",
        submodules: [
            {
                submodule: "Network Visualization",
                enable: false,
                id: "submodule_linkAnalytics_network_visualization",
                features: [
                    { id: "feature_linkAnalytics_network_visualization_createNetwork", name: "createNetwork", label: "Create Network", enable: false },
                    { id: "feature_linkAnalytics_network_visualization_deleteNetwork", name: "deleteNetwork", label: "Delete Network", enable: false }
                ],
            },
            {
                submodule: "Tree Draw Project",
                enable: false,
                id: "submodule_linkAnalytics_tree_draw_project",
                features: [
                    { id: "feature_linkAnalytics_tree_draw_project_createTDP", name: "createTDP", label: "Create TDP", enable: false },
                    { id: "feature_linkAnalytics_tree_draw_project_loadVega", name: "loadVega", label: "Load Vega", enable: false },
                    { id: "feature_linkAnalytics_tree_draw_project_loadD3", name: "loadD3", label: "Load D3", enable: false },
                    { id: "feature_linkAnalytics_tree_draw_project_deleteTDP", name: "deleteTDP", label: "Delete TDP", enable: false }
                ],
            },
        ]
    },
    {
        module: "Unified Campaign Builder",
        enable: false,
        id: "module_unifiedCampaignBuilder",
        submodules: [
            {
                submodule: "Retail Culinary",
                enable: false,
                id: "submodule_unifiedCampaignBuilder_retailCulinary",
                features: [
                    { id: "feature_unifiedCampaignBuilder_retailCulinary_templates", name: "templates", label: "Templates", enable: false },
                    { id: "feature_unifiedCampaignBuilder_retailCulinary_campaigns", name: "campaigns", label: "Campaigns", enable: false },
                ],
            },
            {
                submodule: "MediaDIR",
                enable: false,
                id: "submodule_unifiedCampaignBuilder_mediaDIR",
                features: [
                    { id: "feature_unifiedCampaignBuilder_mediaDIR_templates", name: "templates", label: "Templates", enable: false },
                    { id: "feature_unifiedCampaignBuilder_mediaDIR_campaigns", name: "campaigns", label: "Campaigns", enable: false },
                ],
            },
        ],
    },
    {
        module: "Radar Settings",
        enable: false,
        id: "module_radarSettings",
        submodules: [
            {
                submodule: "Radar Users",
                enable: false,
                id: "submodule_radarSettings_radarUsers",
                features: [
                    { id: "feature_radarSettings_radarUsers_addUser", name: "addUser", label: "Add User", enable: false },
                    { id: "feature_radarSettings_radarUsers_editUser", name: "editUser", label: "Edit User", enable: false },
                    { id: "feature_radarSettings_radarUsers_deleteUser", name: "deleteUser", label: "Delete User", enable: false },
                ],
            },
            {
                submodule: "Roles & Permissions",
                enable: false,
                id: "submodule_radarSettings_rolesPermissions",
                features: [
                    { id: "feature_radarSettings_rolesPermissions_addRole", name: "addRole", label: "Add Role", enable: false },
                    { id: "feature_radarSettings_rolesPermissions_editRole", name: "editEdit", label: "Edit Role", enable: false },
                    { id: "feature_radarSettings_rolesPermissions_deleteRole", name: "deleteEdit", label: "Delete Role", enable: false },
                    { id: "feature_radarSettings_rolesPermissions_permissions", name: "permissions", label: "Permissions", enable: false },
                ],
            },
            {
                submodule: "Layout",
                enable: false,
                id: "submodule_radarSettings_layout",
                features: [
                    // { id: "feature_radarSettings_layout_header", name: "header", label: "Header", enable: false },
                    { id: "feature_radarSettings_layout_sidebar", name: "sidebar", label: "Sidebar", enable: false },
                    { id: "feature_radarSettings_layout_footer", name: "footer", label: "Footer", enable: false },
                ],
            },
        ],
    },
];

// Initialize or get the single permissions document
async function initializePermissions(req, res, next) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");
    console.log("Initializing permissions...");
    try {
        let permissions = await permissionsCollection.findOne({ _id: 'app_permission' });
        if (!permissions) {
            permissions = await permissionsCollection.insertOne({ _id: 'app_permission', permissions: DEFAULT_PERMISSIONS });
        }
        return res.status(200).json({ message: 'Permissions initialized successfully', permissions: permissions.permissions });

    } catch (err) {
        next(err);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while initializing the permissions',
        });
    }
}

// Module Operations
async function addModule(req, res, next) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");
    try {
        const existingModule = await permissionsCollection.findOne({
            '_id': 'app_permission',
            'permissions.id': req.body.id
        });

        if (existingModule) {
            return res.status(400).json({ message: 'Module with this ID already exists' });
        }

        await permissionsCollection.updateOne(
            { _id: 'app_permission' },
            {
                $push: {
                    permissions: {
                        module: req.body.module,
                        enable: req.body.enable || false,
                        id: req.body.id,
                        submodules: []
                    }
                }
            }
        );
        return res.status(200).json({ message: 'Module added successfully' });
    } catch (err) {
        next(err);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while adding the module',
        });
    }
}

async function updateModule(req, res, next) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");
    try {
        await permissionsCollection.updateOne(
            { _id: 'app_permission', 'permissions.id': req.params.moduleId },
            {
                $set: {
                    'permissions.$.module': req.body.module,
                    'permissions.$.enable': req.body.enable
                }
            }
        );
        return res.status(200).json({ message: 'Module updated successfully' });
    } catch (err) {
        next(err);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while updating the module',
        });
    }
}

async function removeModule(req, res, next) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");
    try {
        await permissionsCollection.updateOne(
            { _id: 'app_permission' },
            { $pull: { permissions: { id: req.params.moduleId } } }
        );
        return res.status(200).json({ message: 'Module removed successfully' });
    } catch (err) {
        next(err);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while removing the module',
        });
    }
}

// Submodule Operations
async function addSubmodule(req, res, next) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");
    try {

        const existingSubmodule = await permissionsCollection.findOne({
            '_id': 'app_permission',
            'permissions.id': req.params.moduleId,
            'permissions.submodules.id': req.body.id
        });

        if (existingSubmodule) {
            return res.status(400).json({ message: 'Submodule with this ID already exists' });
        }

        await permissionsCollection.updateOne(
            { _id: 'app_permission', 'permissions.id': req.params.moduleId },
            {
                $push: {
                    'permissions.$.submodules': {
                        submodule: req.body.submodule,
                        enable: req.body.enable || false,
                        id: req.body.id,
                        features: []
                    }
                }
            }
        );
        return res.status(200).json({ message: 'Submodule added successfully' });
    } catch (err) {
        next(err);
        return res.status(500).json({
            success: false,
            message: 'An error occurred while adding the submodule',
        });
    }
}

async function updateSubmodule(req, res, next) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");

    await permissionsCollection.updateOne(
        {
            _id: 'app_permission',
            'permissions.id': req.params.moduleId,
            'permissions.submodules.id': req.params.submoduleId
        },
        {
            $set: {
                'permissions.$[module].submodules.$[submodule].submodule': req.body.submodule,
                'permissions.$[module].submodules.$[submodule].enable': req.body.enable
            }
        },
        {
            arrayFilters: [
                { 'module.id': req.params.moduleId },
                { 'submodule.id': req.params.submoduleId }
            ]
        }
    );
    return res.status(200).json({ message: 'Submodule updated successfully' });
}

async function removeSubmodule(req, res, next) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");

    await permissionsCollection.updateOne(
        { _id: 'app_permission', 'permissions.id': req.params.moduleId },
        {
            $pull: {
                'permissions.$.submodules': { id: req.params.submoduleId }
            }
        }
    );
    return res.status(200).json({ message: 'Submodule removed successfully' });
}

async function addFeature(moduleId, submoduleId, featureData) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");

    console.log('Adding feature:', featureData);
    try {
        const existingFeature = await permissionsCollection.findOne(
            {
                _id: 'app_permission',
                'permissions.id': moduleId,
                'permissions.submodules.id': submoduleId,
                'permissions.submodules.features.id': featureData.id
            }
        );

        if (existingFeature) {
            throw new Error({ existingFeature: true, message: 'Feature with this ID already exists' });
        }

        await permissionsCollection.updateOne(
            {
                _id: 'app_permission',
                'permissions.id': moduleId,
                'permissions.submodules.id': submoduleId
            },
            {
                $push: {
                    'permissions.$[module].submodules.$[submodule].features': {
                        id: featureData.id,
                        name: featureData.name,
                        label: featureData.label,
                        project: featureData.project,
                        enable: featureData.enable || false,
                        otherPermissions: featureData.otherPermissions
                    }
                }
            },
            {
                arrayFilters: [
                    { 'module.id': moduleId },
                    { 'submodule.id': submoduleId }
                ]
            }
        );
    } catch (err) {
        throw err;
    }
}

async function updateFeature(moduleId, submoduleId, featureId, featureData) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");

    return await permissionsCollection.updateOne(
        {
            _id: 'app_permission',
            'permissions.id': moduleId,
            'permissions.submodules.id': submoduleId,
            'permissions.submodules.features.id': featureId
        },
        {
            $set: {
                'permissions.$[module].submodules.$[submodule].features.$[feature].name': featureData.name,
                'permissions.$[module].submodules.$[submodule].features.$[feature].label': featureData.label,
                'permissions.$[module].submodules.$[submodule].features.$[feature].enable': featureData.enable,
                'permissions.$[module].submodules.$[submodule].features.$[feature].otherPermissions': featureData.otherPermissions
            }
        },
        {
            arrayFilters: [
                { 'module.id': moduleId },
                { 'submodule.id': submoduleId },
                { 'feature.id': featureId }
            ]
        }
    );
}

async function removeFeature(moduleId, submoduleId, featureId) {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const permissionsCollection = database.collection("app_permissions");

    return await permissionsCollection.updateOne(
        {
            _id: 'app_permission',
            'permissions.id': moduleId,
            'permissions.submodules.id': submoduleId
        },
        {
            $pull: {
                'permissions.$[module].submodules.$[submodule].features': { id: featureId }
            }
        },
        {
            arrayFilters: [
                { 'module.id': moduleId },
                { 'submodule.id': submoduleId }
            ]
        }
    );
}

module.exports = {
    initializePermissions,
    addModule,
    updateModule,
    removeModule,
    addSubmodule,
    updateSubmodule,
    removeSubmodule,
    addFeature,
    updateFeature,
    removeFeature
};