const SourceRouter = require("./Sources/index.js");
const CollectionRouter = require("./Collections/index.js");
const ContentRouter = require("./Content/index.js");
const AnalysisRouter = require("./Analysis/index.js");
const ResourcesRouter = require("./Resources/index.js");
const NetworkVisRouter = require("./NetworkVis/index.js");
const CronJobRouter = require("./Cron_Job/index.js");
const DashboardRouter = require("./DashboardAnalytics/index.js");
const TDPRouter = require("./TreeDrawProject")
const ArticlesRouter = require("./Articles")
const ImageResizeRouter = require("./ImageResize")

const routes = [
    {
        path: "/Source",
        handler: SourceRouter,
    },
    {
        path: "/Content",
        handler: ContentRouter,
    },
    {
        path: "/Collection",
        handler: CollectionRouter,
    },
    {
        path: '/Analysis',
        handler: AnalysisRouter
    },
    {
        path: '/Resources',
        handler: ResourcesRouter
    },
    {
        path: '/Network-vis',
        handler: NetworkVisRouter
    },
    {
        path: '/Cron_Job',
        handler: CronJobRouter
    },
    {
        path: '/Dashboard',
        handler: DashboardRouter
    },
    {
        path: '/tdp',
        handler: TDPRouter
    },
    {
        path: '/articles',
        handler: ArticlesRouter
    },
    {
        path: '/image',
        handler: ImageResizeRouter
    }
];

exports.connectRoute = (app) => {
    routes.forEach((route) => {
        app.use("/api/mediacloud" + route.path, route.handler);
    });

    app.get("/api/mediacloud/", (req, res) => {
        res.send("Hey, don't worry. MediaCloud is working.");
    });

    app.use('/api/mediacloud/', (req, res) => {
        res.status(404).send({ message: 'No such URL found' });
    });
};
