const SourceRouter = require("./Sources/index");
const CollectionRouter = require("./Collections/index");
const TakeshotRouter = require("./Takeshot");
const ViewShotRouter = require("./ViewShot");
const CronJobRouter = require("./CronJob");
const DashboardRouter = require("./DashboardAnalytics");

const routes = [
    {
        path: "/Collection",
        handler: CollectionRouter,
    },
    {
        path: "/Source",
        handler: SourceRouter,
    },
    {
        path: "/Takeshot",
        handler: TakeshotRouter,
    },
    {
        path: "/ViewShot",
        handler: ViewShotRouter,
    },
    {
        path: "/CronJob",
        handler: CronJobRouter,
    },
    {
        path: "/Dashboard",
        handler: DashboardRouter,
    },
];

exports.connectRoute = (app) => {
    routes.forEach((route) => {
        app.use("/api/webshotbuzz" + route.path, route.handler);
    });

    app.get("/api/webshotbuzz/", (req, res) => {
        res.send("Hey, don't worry. WebShotBuzz is working.");
    });

    app.use('/api/webshotbuzz/', (req, res) => {
        res.status(404).send({ message: 'No such URL found' });
    });
};
