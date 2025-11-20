const { Client } = require("@elastic/elasticsearch");
const xlsx = require('xlsx');
const client = new Client({
    node: process.env.ELASTICSEARCH_URL,
});

const sourceFilterList = async (req, res, next) => {
    try {

        const body = {
            query: {
                bool: {
                    must: [],
                    filter: [],
                },
            },
        };

        const total = await client.count({
            index: "mediacloud_media_connections",
            body: body,
        });


        const hits = await client.search({
            index: "mediacloud_media_connections",
            body: body,
            size: total.count,
        });

        const analysis_content = hits.hits.hits.map((hit) => hit._source);

        const uniqueEntities = new Set();
        const filteredAnalysisContent = analysis_content.filter(item => {

            if (item.Source_Ext === 'Person') {
                return false;
            }

            if (uniqueEntities.has(item.entity1_id)) {
                return false;
            }

            uniqueEntities.add(item.entity1_id);
            return true;
        });

        return res.status(200).json({
            success: true,
            message: "Sources List fetched successfully",
            source_list: filteredAnalysisContent,
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

const AnalysisContentElastic = async (req, res, next) => {
    try {
        const { sources } = req.body;
        const sourcesSet = new Set(sources);

        const total = await client.count({
            index: "mediacloud_media_connections",
            body: { query: { match_all: {} } },
        });

        const hits = await client.search({
            index: "mediacloud_media_connections",
            body: { query: { match_all: {} } },
            size: total.count,
        });

        const analysis_content = hits.hits.hits.map((hit) => hit._source);

        const filteredContent = sources.length > 0
            ? analysis_content.filter(item => sourcesSet.has(item.entity1_id) || sourcesSet.has(item.entity2_id))
            : analysis_content;

        return res.status(200).json({
            success: true,
            message: "Filtered content for analysis fetched successfully",
            total_Content: total.count,
            Fetched_Content: filteredContent.length,
            analysis_content: filteredContent,
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

const generatNetwork = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = xlsx.utils.sheet_to_json(sheet);

        const network = data.map(item => ({
            entity1_id: item.entity1_id,
            Source: item.Source,
            Source_Ext: item.Source_Ext,
            entity2_id: item.entity2_id,
            Target: item.Target,
            Target_Ext: item.Target_Ext
        }));

        const uniqueEntities = new Set();
        const orgFilters = network.filter(item => {

            if (item.Source_Ext === 'Person') {
                return false;
            }

            if (uniqueEntities.has(item.entity1_id)) {
                return false;
            }

            uniqueEntities.add(item.entity1_id);
            return true;
        });


        res.status(200).json({ message: 'Network generated successfully', data: { network, orgFilters } });
    } catch (error) {
        console.error('Processing Error:', error);
        res.status(500).json({ message: 'Failed to process the Excel file', error });
    }
};

const saveNetwork = async (req, res) => {
    try {
        const projectName = req.body.projectName;
        const network = req.body.networkData || [];

        // const uniqueEntities = new Set();
        // const orgFilter = network.filter(item => {

        //     if (item.Source_Ext === 'Person') {
        //         return false;
        //     }

        //     if (uniqueEntities.has(item.entity1_id)) {
        //         return false;
        //     }

        //     uniqueEntities.add(item.entity1_id);
        //     return true;
        // });

        const projectData = {
            projectName,
            createdAt: new Date().toISOString(),
            network
        };

        const searchResult = await client.search({
            index: 'mediacloud_content_network_visualization',
            body: {
                query: {
                    term: {
                        projectName: {
                            value: projectName
                        }
                    }
                }
            }
        });

        if (searchResult.hits.total.value > 0) {
            return res.status(400).json({ message: 'Project name already exists, please choose a different name.' });
        }

        await client.index({
            index: 'mediacloud_content_network_visualization',
            document: projectData,
            refresh: 'true'
        });

        res.status(200).json({ message: 'Network project created successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to save project', error });
    }
}

// const saveNetwork = async (req, res) => {
//     try {
//         const projectName = req.body.projectName;
//         const network = req.body.networkData || [];

//         const uniqueEntities = new Set();
//         const orgFilter = network.filter(item => {

//             if (item.Source_Ext === 'Person') {
//                 return false;
//             }

//             if (uniqueEntities.has(item.entity1_id)) {
//                 return false;
//             }

//             uniqueEntities.add(item.entity1_id);
//             return true;
//         });

//         const projectData = {
//             projectName,
//             createdAt: new Date().toISOString(),
//             network,
//             orgFilter
//         };

//         const searchResult = await client.search({
//             index: 'mediacloud_content_network_visualization',
//             body: {
//                 query: {
//                     term: {
//                         projectName: {
//                             value: projectName
//                         }
//                     }
//                 }
//             }
//         });

//         if (searchResult.hits.total.value > 0) {
//             return res.status(400).json({ message: 'Project name already exists, please choose a different name.' });
//         }

//         await client.index({
//             index: 'mediacloud_content_network_visualization',
//             document: projectData,
//             refresh: 'true'
//         });

//         res.status(200).json({ message: 'Network project created successfully' });
//     } catch (error) {
//         res.status(500).json({ message: 'Failed to save project', error });
//     }
// }

const getAllNetworks = async (req, res) => {
    const { pageSize, page, searchValue } = req.body;
    const from = (page - 1) * pageSize;

    const body = {
        from: from,
        size: pageSize,
    }; 
    
    if (searchValue) {
        body.query = {
            bool: {
                should: [
                    {
                        match_phrase: {
                            "projectName.keyword": {
                                query: searchValue
                            }
                        }
                    },
                    {
                        wildcard: {
                            "projectName.keyword": {
                                value: `*${searchValue.toLowerCase()}*`
                            }
                        }
                    }
                ]
            }
        };
    }


    try {
        await client.indices.refresh({ index: 'mediacloud_content_network_visualization' });

        const response = await client.search({
            index: 'mediacloud_content_network_visualization',
            body: body,
        });

        const data = response.hits.hits;
        const total = response.hits.total.value;

        res.status(200).json({
            message: 'Network fetched successfully',
            total,
            data,
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve project', error });
    }
};

const deleteNetworks = async (req, res) => {
    const { IDS } = req.body;

    try {
        const bulkDeleteBody = IDS.map(id => ({
            delete: {
                _index: 'mediacloud_content_network_visualization',
                _id: id
            }
        }))

        await client.bulk({
            body: bulkDeleteBody,
            refresh: 'true'
        });

        res.status(200).json({ message: 'Project deleted successfully' })

    } catch (error) {
        res.status(500).json({ message: 'Failed to delete project', error });
    }
}

module.exports = {
    // sourceFilterList,
    // AnalysisContentElastic,

    saveNetwork,
    generatNetwork,
    getAllNetworks,
    deleteNetworks
};