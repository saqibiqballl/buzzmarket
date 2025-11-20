const { Client } = require("@elastic/elasticsearch");
const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
});

async function setupTreeClassificationIndex() {
    try {
        const indexExists = await client.indices.exists({
            index: 'mediacloud_content_tree_classification'
        });

        if (!indexExists) {
            await client.indices.create({
                index: 'mediacloud_content_tree_classification',
                body: {
                    mappings: {
                        properties: {
                            projectName: {
                                type: "text",
                                fields: {
                                    keyword: {
                                        type: "keyword",
                                        ignore_above: 256
                                    }
                                }
                            },
                            createdAt: { type: "date" },
                            tree: { type: "object" },
                        }
                    }
                }
            });
            console.log('Index created with mapping');
        }
    } catch (error) {
        console.error('Error setting up index:', error);
    }
}

async function deleteTreeClassificationIndex() {
    try {
        const indexExists = await client.indices.exists({
            index: 'mediacloud_content_tree_classification'
        });

        if (indexExists) {
            await client.indices.delete({
                index: 'mediacloud_content_tree_classification'
            });
            console.log('Index deleted successfully');
        } else {
            console.log('Index does not exist');
        }
    } catch (error) {
        console.error('Error deleting index:', error);
    }
}

async function updateTreeClassificationMapping(newProperties) {
    try {
        await client.indices.putMapping({
            index: 'mediacloud_content_tree_classification',
            body: {
                properties: newProperties
            }
        });
        console.log('Mapping updated successfully');
    } catch (error) {
        console.error('Error updating mapping:', error);
    }
}

module.exports = {
    deleteTreeClassificationIndex,
    setupTreeClassificationIndex,
    updateTreeClassificationMapping
};
