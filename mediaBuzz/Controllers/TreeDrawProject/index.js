const xlsx = require('xlsx');
const { Client } = require('@elastic/elasticsearch');
const { deleteTreeClassificationIndex } = require('./setupIndex');

const esClient = new Client({
    node: process.env.ELASTICSEARCH_URL,
    log: 'error'
});

const drawTDP = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = xlsx.utils.sheet_to_json(sheet);


        const companyMap = new Map();
        const tree = [];

        const getRandomColor = () => {
            return `hsl(${Math.random() * 360}, 100%, 50%)`;
        };

        const rootNodes = data
            .map(row => parseInt(row['ID(P)'], 10))
            .filter(id => !isNaN(id) && id > 0);

        let minParentID = rootNodes.length ? Math.min(...rootNodes) : null;

        let rooNodeName = null;
        if (minParentID !== null) {
            let entity = data.find(row => parseInt(row['ID(P)'], 10) === minParentID);
            if (entity) {
                rooNodeName = entity['SUBSIDIARY OF WHAT ENTITY (PARENT COMPANY)'];
            }
        }

        data.forEach(({ ID, 'NAME OF ENTITY': name }) => {
            if (ID) {
                companyMap.set(ID, {
                    id: ID,
                    name,
                    color: getRandomColor(),
                    children: []
                });
            }
        });

        data.forEach(({ ID, 'ID(P)': parentID }) => {
            if (ID && parentID && companyMap.has(parentID)) {
                companyMap.get(parentID).children.push(companyMap.get(ID));
            } else if (ID) {
                tree.push(companyMap.get(ID));
            }
        });

        res.status(200).json({
            message: 'Tree diagram generated successfully',
            tree: {
                id: minParentID,
                color: getRandomColor(),
                name: rooNodeName,
                children: tree,
            },
        });

    } catch (error) {
        console.error('Processing Error:', error);
        res.status(500).json({ message: 'Failed to process the Excel file', error });
    }
};



const saveTDP = async (req, res) => {
    try {
        const projectName = req.body.projectName || `TDP_Project_${Date.now()}`;
        const tree = req.body.treeData || [];

        const projectData = {
            projectName,
            createdAt: new Date().toISOString(),
            tree
        };

        const searchResult = await esClient.search({
            index: 'mediacloud_content_tree_classification',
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

        await esClient.index({
            index: 'mediacloud_content_tree_classification',
            document: projectData,
            refresh: 'true'
        });

        res.status(200).json({ message: 'Tree diagram created successfully' });
    } catch (error) {
        console.log('error', error)
        res.status(500).json({ message: 'Failed to save TDP project', error });
    }
}

const getAllTDP = async (req, res) => {
    const { pageSize, page, searchValue } = req.body;
    const from = (page - 1) * pageSize;

    const body = {
        from: from,
        size: pageSize,
    };

    if (searchValue) {
        body.query = {
            wildcard: {
                "projectName.keyword": {
                    value: `*${searchValue.toLowerCase()}*`,
                    case_insensitive: true
                }
            }
        };
    }

    try {
        const response = await esClient.search({
            index: 'mediacloud_content_tree_classification',
            body: body,
        });

        const data = response.hits.hits;
        const total = response.hits.total.value;

        res.status(200).json({
            message: 'Tree diagram fetched successfully',
            total,
            data,
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve TDP project', error });
    }
};

const deleteTDPS = async (req, res) => {
    const { TDPIDS } = req.body;

    try {
        const bulkDeleteBody = TDPIDS.map(id => ({
            delete: {
                _index: 'mediacloud_content_tree_classification',
                _id: id
            }
        }))

        await esClient.bulk({
            body: bulkDeleteBody,
            refresh: 'true'
        });

        res.status(200).json({ message: 'TDP project deleted successfully' })

    } catch (error) {
        res.status(500).json({ message: 'Failed to delete TDP project', error });
    }
}

async function clearElasticsearchIndex() {
    try {
        // const response = await esClient.indices.delete({
        //     index: 'mediacloud_content_network_visualization'
        // });

        // await esClient.indices.create({
        //     index: 'mediacloud_content_tree_classification',
        //     body: {
        //         mappings: {
        //             properties: {
        //                 projectName: {
        //                     type: 'keyword' 
        //                 },
        //                 createdAt: {
        //                     type: 'date'
        //                 },
        //                 tree: {
        //                     type: 'nested'  
        //                 }
        //             }
        //         }
        //     }
        // });

        // await esClient.indices.create({
        //     index: 'mediacloud_content_network_visualization',
        //     body: {
        //         mappings: {
        //             properties: {
        //                 projectName: {
        //                     type: 'keyword' 
        //                 },
        //                 createdAt: {
        //                     type: 'date'
        //                 },
        //                 network: {
        //                     type: 'nested'  
        //                 },
        //                 orgFilter: {
        //                     type: 'nested'  
        //                 }
        //             }
        //         }
        //     }
        // });

        console.log('OP Successfull index:', response);
    } catch (error) {
        console.error('Error deleting index:', error.message);
    }
}

module.exports = {
    drawTDP,
    saveTDP,
    getAllTDP,
    deleteTDPS,
    clearElasticsearchIndex
};
