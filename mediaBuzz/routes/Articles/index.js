const {
    fetchArticles,
    urlEmbeddable
} = require("../../Controllers/Articles");

const ArticlesRouter = require("express").Router();

ArticlesRouter.post("/fetch", fetchArticles);
ArticlesRouter.get("/url-embeddable", urlEmbeddable);

module.exports = ArticlesRouter;