const TestRouter = require("express").Router();
const { Client } = require('@elastic/elasticsearch');

const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
    log: 'trace'
});

// Fetch document by uniqueID
TestRouter.get('/', async (req, res, next) => {
    const { uniqueID } = req.query; // Get uniqueID from query params

    if (!uniqueID) {
        return res.status(400).json({ message: "uniqueID parameter is required" });
    }

    try {
        const response = await client.search({
            index: 'mediacloud_content',
            query: {
                term: {
                    'uniqueID.keyword': uniqueID // Use .keyword for exact match
                }
            }
        });

        if (response.hits.hits.length === 0) {
            return res.status(404).json({ message: "No document found with the given uniqueID" });
        }

        return res
            .status(200)
            .json({ message: "Document Successfully Fetched", document: response.hits.hits });
    } catch (error) {
        console.error('Elasticsearch Error:', error);
        return res.status(500).json({ message: "An error occurred while fetching the document" });
    }
});

module.exports = TestRouter;
