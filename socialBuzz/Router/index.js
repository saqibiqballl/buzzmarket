// const playgroundRouter = require("../playgound/router");
const authRouter = require("./authRouter/index.js");
const tagRouter = require("./tagRouter/index.js");
// const profileRouter = require("./profileRouter");
// const profileTemplateRouter = require("./ProfileTemplateRouter");
// const uploadRouter = require("./uploadRouter");
// const userRouter = require("./userRouter");
const postRouter = require("./postRouter/index.js");
const proxyRouter = require("./proxyRouter/index.js")
const resourceRouter = require("./resourceRouter/index.js")
const fetchHistoryRouter = require("./fetchHistoryRouter/index.js")
const fetchRouter = require("./fetchRouter/index.js")
const tinfoLeakRouter = require("./tinfoLeak/index.js");
const SourceRouter = require("./SourceRouter/index.js");
const CollectionRouter = require("./CollectionRouter/index.js");
const modifyAndMigrationRouter = require("./mAndMRouter/index.js")
const tweetCountsRouter = require('./tweetCountsRouter/index.js');
const tweetCountsKeywordsRouter = require('./tweetCountsKeywordsRouter/index.js');
const rolesRouter = require(`./roles`)
const radarUsersRouter = require('./radarUsers')
const appPermissionRouter = require('./app_permission')
const socialRadarMain = require(`./DashboardAnalytics`)
const mainDashboard = require('./mainDashboard')

// const analyticsRouter = require("./analyticsRouter");

const routes = [
    {
        path: "/api/auth",
        handler: authRouter,
    },
    {
        path: "/api/Source",
        handler: SourceRouter,
    },
    {
        path: "/api/Collection",
        handler: CollectionRouter,
    },
    {
        path: "/api/account",
        handler: tinfoLeakRouter,
    },
    {
        path: "/api/post",
        handler: postRouter,
    },
    {
        path: "/api/tag",
        handler: tagRouter,
    },
    {
        path: "/api/proxy",
        handler: proxyRouter
    },
    {
        path: "/api/resource",
        handler: resourceRouter,
    },
    {
        path: "/api/fetch",
        handler: fetchRouter,
    },
    {
        path: "/api/fetchhistory",
        handler: fetchHistoryRouter,
    },
    {
        path: "/api/modifyandmigration",
        handler: modifyAndMigrationRouter,
    },
    {
        path: "/api/tweetcounts",
        handler: tweetCountsRouter,
    },
    {
        path: "/api/tweetcountskeywords",
        handler: tweetCountsKeywordsRouter,
    },
    {
        path: "/api/roles",
        handler: rolesRouter,
    },
    {
        path: "/api/radarUsers",
        handler: radarUsersRouter,
    },
    {
        path: "/api/app_permission",
        handler: appPermissionRouter,
    },
    {
        path: "/api/social_main",
        handler: socialRadarMain,
    },
    {
        path: "/api/main",
        handler: mainDashboard,
    },


];

exports.connectRoute = (app) => {
    routes.forEach((route) => {
        app.use(route.path, route.handler);
    });
};
