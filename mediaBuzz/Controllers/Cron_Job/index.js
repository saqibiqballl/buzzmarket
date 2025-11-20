const CronJobModel = require('../../Models/Cron_Job');

// const getAllCronJobs = async (req, res) => {
//     try {
//         const { pageSize, page, searchValue } = req.body;
//         const skip = (page - 1) * pageSize;
//         const limit = Math.min(pageSize, 100);

//         const searchQuery = searchValue?.length > 1 ? {
//             $text: { $search: searchValue }
//         } : {};

//         const aggregationPipeline = [
//             { $match: searchQuery },
//             { $sort: { createdAt: -1 } },
//             { $facet: {
//                 cronJobs: [
//                     { $skip: skip },
//                     { $limit: limit }
//                 ],
//                 totalCount: [
//                     { $count: "count" }
//                 ]
//             }}
//         ];

//         const result = await CronJobModel.aggregate(aggregationPipeline);

//         const cronJobs = result[0]?.cronJobs || [];
//         const totalCount = result[0]?.totalCount[0]?.count || 0;

//         return res.status(200).json({
//             success: true,
//             message: "Cron Jobs Fetched Successfully",
//             cronJobs,
//             total: totalCount,
//         });
//     } catch (error) {
//         console.error(error);
//         return res.status(500).json({
//             success: false,
//             message: error.message
//         });
//     }
// };


const getAllCronJobs = async (req, res, next) => {
    try {
        const { pageSize = 10, page = 1, searchValue = '', fields = '' } = req.body;
        const skip = (page - 1) * pageSize;
        
        const projection = fields ? 
            fields.split(',').reduce((acc, field) => ({ ...acc, [field.trim()]: 1 }), {}) : 
            { __v: 0 };

        const searchQuery = searchValue ? {
            $or: [
                { name: { $regex: new RegExp(searchValue, 'i') } },
                { description: { $regex: new RegExp(searchValue, 'i') } }
            ]
        } : {};

        const [totalCount, cronJobs] = await Promise.all([
            CronJobModel.countDocuments(searchQuery).hint({ createdAt: -1 }).exec(),
            
            CronJobModel.find(searchQuery)
                .sort({ createdAt: -1 })
                .select(projection)
                .skip(skip)
                .limit(parseInt(pageSize))
                .lean()
                .exec()
        ]);

        return res.status(200).json({
            success: true,
            message: "Cron Jobs Fetched Successfully",
            cronJobs,
            total: totalCount,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getCronJob = async (req, res) => {
    const { id } = req.params;

    try {
        const cronJob = await CronJobModel.findOne({ _id: id })
            .select('-__v');

        if (!cronJob) {
            return res.status(404).json({
                success: false,
                message: `No cron job found with id: ${id}`
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cron Job Fetched Successfully",
            cronJob: cronJob
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateCronJob = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        const dataToUpdate = { schedule: updateData }
        const cronJob = await CronJobModel.findByIdAndUpdate(
            id,
            { $set: dataToUpdate },
            { new: true, runValidators: true }
        ).select('-__v');

        if (!cronJob) {
            return res.status(404).json({
                success: false,
                message: `No cron job found with id: ${id}`
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cron Job Updated Successfully",
            cronJob
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllCronJobs,
    getCronJob,
    updateCronJob
};