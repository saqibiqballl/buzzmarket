const ProjectsRouter = require("./projects");
const ProjectFetchHistoryRouter = require("./projectFetchHistory")
const ProjectFetchPostsRouter = require("./fetchProjectPosts")
const DashboardRouter = require("./dashboard")

const routes = [
    {
        path: "/projects",
        handler: ProjectsRouter,
    },
    {
        path: "/projectFetchHistory",
        handler: ProjectFetchHistoryRouter,
    },
    {
        path: "/projectFetchPosts",
        handler: ProjectFetchPostsRouter,
    },
    {
        path: "/dashboard",
        handler: DashboardRouter,
    },

];

exports.connectRoute = (app) => {
    routes.forEach((route) => {
        app.use("/api/videobuzz" + route.path, route.handler);
    });

    app.get("/api/videobuzz/", (req, res) => {
        res.send("Hey, don't worry. VideoBuzz is working.");
    });

    app.use('/api/videobuzz/', (req, res) => {
        res.status(404).send({ message: 'No such URL found' });
    });
};
