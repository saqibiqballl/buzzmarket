const CollectionModel = require("../../Models/Collections");
const SourceModel = require("../../Models/Sources");
const { ObjectId } = require('mongodb');
const { Client } = require("@elastic/elasticsearch");
const fs = require('fs');
const path = require("path")

const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
});


const fetchArticles = async (req, res, next) => {
    try {
        const { collection_id, source_id, category, searchValue, filters = {}, itemsPerPage, page, keyword } = req.body;
        const from = (page - 1) * itemsPerPage;

        let must = [];
        let filterArr = [];
        if (keyword) {
            must.push({
                bool: {
                    should: [
                        { match: { keywords: { query: keyword, operator: "and" } } }
                    ]
                }
            });
        }

        // Collection filter
        if (collection_id) {
            const collection = await CollectionModel.findById(collection_id);
            if (collection && Array.isArray(collection.sources)) {
                const source_ids = collection.sources.map((item) => new ObjectId(item.source_id));
                const fetchSources1 = await SourceModel.aggregate([
                    { $match: { _id: { $in: source_ids } } },
                    { $group: { _id: "$_id", domain_name: { $first: "$domain_name" } } },
                    { $sort: { domain_name: 1 } },
                ]);
                const domain_names = fetchSources1.map((item) => item.domain_name);
                if (domain_names.length > 0) {
                    filterArr.push({ terms: { "domain_name.keyword": domain_names } });
                }
            }
        }

        if (source_id) {
            const source = await SourceModel.findById(source_id);
            if (source && source.domain_name) {
                filterArr.push({ term: { "domain_name.keyword": source.domain_name } });
            }
        }

        if (category) {
            if (category === "Uncategorized") {
                must.push({
                    bool: {
                        should: [
                            { term: { "category.keyword": "" } },
                            { bool: { must_not: { exists: { field: "category" } } } }
                        ]
                    }
                });
            } else {
                must.push({ term: { "category.keyword": category } });
            }
        }

        if (searchValue) {
            must.push({
                bool: {
                    should: [
                        { match_phrase: { title: searchValue } },
                        { match_phrase: { description: searchValue } }
                    ]
                }
            });
        }

        // filters ['categories', 'pub_country', 'pub_state', 'media_type']

        if (filters) {
            Object.keys(filters).forEach((key) => {
                if (key === "categories") return;
                const value = filters[key];
                if (Array.isArray(value)) {
                    if (value.length > 0) {
                        filterArr.push({ terms: { [`${key}.keyword`]: value } });
                    }
                } else if (typeof value === "string") {
                    if (value === "") {
                        filterArr.push({
                            bool: {
                                should: [
                                    { term: { [`${key}.keyword`]: "" } },
                                    { bool: { must_not: { exists: { field: key } } } }
                                ]
                            }
                        });
                    } else {
                        filterArr.push({ term: { [`${key}.keyword`]: value } });
                    }
                }
            });
        }

        let query = { bool: {} };
        if (must.length > 0 || filterArr.length > 0) {
            query.bool.must = [...must, ...filterArr];
        }
        if (Object.keys(query.bool).length === 0) query = { match_all: {} };

        // console.log("Elasticsearch Query:", JSON.stringify(query, null, 2));

        const response = await client.search({
            index: "mediacloud_content",
            from,
            size: itemsPerPage,
            body: {
                query,
                sort: [
                    { "pubDate": { "order": "desc" } }
                ]
            },
            track_total_hits: true
        });

        const articles = response.hits.hits.map(doc => doc._source);
        // const total = response.hits.total?.value || articles.length;
        const total = articles.length;

        res.status(200).json({
            success: true,
            articles,
            total,
            page,
            itemsPerPage,
        });
    } catch (error) {
        console.error("Error in fetchArticles:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

const urlEmbeddable = async (req, res) => {
    const { url } = req.query;
    if (!url) {
        return res.status(400).json({ error: "Missing url param" });
    }

    try {
        const response = await fetch(url, { method: "HEAD" }); 
        const xfo = response.headers.get("x-frame-options");
        const csp = response.headers.get("content-security-policy");

        let embeddable = true;

        if (xfo && (xfo.toLowerCase().includes("sameorigin") || xfo.toLowerCase().includes("deny"))) {
            embeddable = false;
        }
        if (csp && csp.toLowerCase().includes("frame-ancestors")) {
            embeddable = false;
        }

        res.json({ embeddable });
    } catch (err) {
        console.error("Fetch failed:", err);
        res.json({ embeddable: false });
    }
}

const fetchSingleArticleByDomain = async (domain) => {
   
    try {
        const response = await client.search({
            index: "mediacloud_content",
            body: {
                query: {
                    term: { "link.keyword": domain }
                }
            }
        });

        const article = response.hits.hits[0]?._source;
      
        console.log("Fetched article:", article);

    } catch (error) {
        console.error("Error in fetchSingleArticleByDomain:", error);
    }
};

module.exports = { fetchArticles, urlEmbeddable, fetchSingleArticleByDomain };