const { processAllProjects } = require("../../crons");
const ProjectFetchHistoryModel = require('../../models/fetchHistory');

const fetchProjectPosts = async (req, res) => {
    const projectId = req.params.projectId;
    const { daysAgo } = req.body

    const publishedAfterDate = new Date(daysAgo.start_time);
    const publishedAfter = publishedAfterDate.toISOString();
    try {
        const result = await processAllProjects(projectId, daysAgo);
        const latestFetchHistory = await ProjectFetchHistoryModel.findOne({ projectid: projectId })
            .sort({ createdAt: -1 })
            .exec();
            
        if (!result.success) {
            return res.status(404).json({
                message: result.message || 'No videos found for the project',
            });
        }

        res.status(200).json({
            message: 'Project posts fetch successfully',
            latestFetchHistory: result.videos ? latestFetchHistory : null,
            fetchedVideos: result.videos || [],
        });

    } catch (error) {
        console.error("Error fetching project fetch posts:", error);
        res.status(500).json({ message: 'Failed to fetch project posts', error: error.message });
    }
};

module.exports = {
    fetchProjectPosts
};