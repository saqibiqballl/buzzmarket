const { Client } = require("@elastic/elasticsearch");
const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
});

async function setupNetworkVisualizationIndex() {
    try {
        // Check if index exists
        const indexExists = await client.indices.exists({
            index: 'mediacloud_content_network_visualization'
        });

        if (!indexExists) {
            // Create index with mapping
            await client.indices.create({
                index: 'mediacloud_content_network_visualization',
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
                            network: { type: "object", enabled: false },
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

async function deleteNetworkVisualizationIndex() {
    try {
        // Check if index exists
        const indexExists = await client.indices.exists({
            index: 'mediacloud_content_network_visualization'
        });

        if (indexExists) {
            // Delete the index
            await client.indices.delete({
                index: 'mediacloud_content_network_visualization'
            });
            console.log('Index deleted successfully');
        } else {
            console.log('Index does not exist');
        }
    } catch (error) {
        console.error('Error deleting index:', error);
    }
}

async function updateNetworkVisualizationMapping(newProperties) {
    try {
        // Update mapping with new properties
        await client.indices.putMapping({
            index: 'mediacloud_content_network_visualization',
            body: {
                properties: newProperties
            }
        });
        console.log('Mapping updated successfully');
    } catch (error) {
        console.error('Error updating mapping:', error);
    }
}

// New function to clear read-only block on indices
async function clearReadOnlyBlock() {
    try {
        // Clear read-only block on specific index
        const response = await client.indices.putSettings({
            index: 'mediacloud_content_network_visualization',
            body: {
                "index.blocks.read_only_allow_delete": null
            }
        });
        
        console.log('Read-only block cleared successfully');
        return response;
    } catch (error) {
        console.error('Error clearing read-only block:', error);
        throw error;
    }
}

// Function to prune old documents to free up space
async function pruneOldNetworkVisualizations(daysToKeep = 30) {
    try {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        const response = await client.deleteByQuery({
            index: 'mediacloud_content_network_visualization',
            body: {
                query: {
                    range: {
                        createdAt: {
                            lt: cutoffDate.toISOString()
                        }
                    }
                }
            }
        });
        
        console.log(`Pruned ${response.deleted} old network visualizations`);
        return response;
    } catch (error) {
        console.error('Error pruning old network visualizations:', error);
        throw error;
    }
}

// Function to get current index stats
async function getIndexStats() {
    try {
        const stats = await client.indices.stats({
            index: 'mediacloud_content_network_visualization'
        });
        
        console.log('Index stats:', {
            docs: stats.indices.mediacloud_content_network_visualization.total.docs,
            size: `${Math.round(stats.indices.mediacloud_content_network_visualization.total.store.size_in_bytes / (1024 * 1024))} MB`
        });
        
        return stats;
    } catch (error) {
        console.error('Error getting index stats:', error);
        throw error;
    }
}

module.exports = {
    deleteNetworkVisualizationIndex, 
    setupNetworkVisualizationIndex,
    updateNetworkVisualizationMapping,
    clearReadOnlyBlock,
    pruneOldNetworkVisualizations,
    getIndexStats
};