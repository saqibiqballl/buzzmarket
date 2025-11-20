const ProjectFetchHistoryModel = require("../../models/fetchHistory");

const getAllProjectFetchHistory = async (req, res) => {
    const { pageSize = 10, page = 1, date_from, date_to } = req.body;
    const projectId = req.params.projectId;
    const from = (page - 1) * pageSize;

    try {
        const query = { projectid: projectId };

        if (date_from && date_to) {
            query.createdAt = {
                $gte: new Date(date_from),
                $lte: new Date(date_to)
            };
        }

        const fetchHistory = await ProjectFetchHistoryModel.find(query)
            .skip(from)
            .limit(Number(pageSize))
            .sort({ createdAt: -1 });

        const totalCount = await ProjectFetchHistoryModel.countDocuments(query);

        res.status(200).json({
            message: 'Project fetch history retrieved successfully',
            data: fetchHistory,
            pagination: {
                total: totalCount,
                page: Number(page),
                pageSize: Number(pageSize),
                totalPages: Math.ceil(totalCount / pageSize)
            }
        });
    } catch (error) {
        console.error("Error fetching project fetch history:", error);
        res.status(500).json({ message: 'Failed to retrieve project history', error: error.message });
    }
};


module.exports = {
    getAllProjectFetchHistory
}