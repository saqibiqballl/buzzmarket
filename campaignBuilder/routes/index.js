
const contactRoutes = require('./contacts');
const templatesRoutes = require('./templates');
const resourcesRoutes = require('./resources');
const samlRoutes = require('./saml');
const mauticSSOTokenRoutes = require('./mauticSSOToken');

const routes = [
    {
        path: "/contacts",
        handler: contactRoutes,
    },
    {
        path: "/templates",
        handler: templatesRoutes,
    },
    {
        path: "/resources",
        handler: resourcesRoutes,
    },
    {
        path: "/saml",
        handler: samlRoutes,
    },
    {
        path: "/mautic-sso-token",
        handler: mauticSSOTokenRoutes,
    }
];

exports.connectRoute = (app) => {
    routes.forEach((route) => {
        app.use("/api/campaignbuilder" + route.path, route.handler);
    });

    app.get("/api/campaignbuilder/", (req, res) => {
        res.send("Hey, don't worry. Campaign Builder is working.");
    });

    app.use('/api/campaignbuilder/', (req, res) => {
        res.status(404).send({ message: 'No such URL found' });
    });
};
