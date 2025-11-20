const CronJobModal = require('../../Models/CronJob');
const WebshotbuzzScreenshots = require("../../Models/Takeshot");
const Joi = require('joi');

const generateUniqueName = async () => {
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 1000);
    return `cronJob_${timestamp}_${randomSuffix}`;
};

const cronJobValidationSchema = Joi.object({
    frequency: Joi.object().required(),
    lastRun: Joi.date().optional(),
    captureOptions: Joi.object().required(),
});
const validateCronJob = (data) => cronJobValidationSchema.validate(data, { abortEarly: false });

const createCronJob = async (req, res) => {
    const { error } = validateCronJob(req.body);
    if (error) {
        return res.status(400).json({
            message: 'Validation error',
            details: error.details.map((e) => e.message),
        });
    }
    const { frequency, captureOptions } = req.body

    const cronJob = {
        name: await generateUniqueName(),
        frequency,
        captureOptions,
    }

    try {
        const newCronJob = new CronJobModal(cronJob);
        await newCronJob.save();
        return res.status(200).json({
            status: 200,
            message: "Cron job created successfully!",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllCronJobs = async (req, res) => {
    try {
        const { page = 1, pageSize = 5, searchValue } = req.body;

        const searchFilter = searchValue ? { name: { $regex: searchValue, $options: 'i' } } : {};

        const cronJobs = await CronJobModal.find(searchFilter)
            .skip((page - 1) * pageSize)
            .limit(Number(pageSize))
            .exec();

        const total = await CronJobModal.countDocuments(searchFilter);
        res.status(200).json({
            data: cronJobs,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(total / pageSize),
                totalItems: total,
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'An error occurred while fetching cron jobs' });
    }
};

const getCronJobById = async (req, res) => {
    try {
        const cronJob = await CronJobModal.findById(req.params.id);
        if (!cronJob) {
            return res.status(404).json({ message: 'Cron job not found' });
        }
        res.status(200).json(cronJob);
    } catch (error) {
        res.status(500).json({ message: 'An error occurred while fetching the cron job' });
    }
};

const updateCronJob = async (req, res) => {
    try {
        const { error } = validateCronJob(req.body);
        if (error) {
            return res.status(400).json({
                message: 'Validation error',
                details: error.details.map((e) => e.message),
            });
        }
        const { frequency, captureOptions } = req.body
        const cronJob = {
            frequency,
            captureOptions,
        }

        const updatedCronJob = await CronJobModal.findByIdAndUpdate(req.params.id, cronJob, {
            new: true,
        });

        if (!updatedCronJob) {
            return res.status(404).json({ message: 'Cron job not found' });
        }
        return res.status(200).json({
            status: 200,
            message: "Cron job updated successfully!",
        });
    } catch (error) {
        res.status(500).json({ message: 'An error occurred while updating the cron job' });
    }
};

const deleteCronJob = async (req, res) => {
    try {
        const { cronIds } = req.body;
        if (!cronIds || !Array.isArray(cronIds)) {
            return res.status(400).json({ message: 'Invalid input: cronIds must be an array' });
        }

        const deletedCronJobs = await CronJobModal.deleteMany({ _id: { $in: cronIds } });

        if (deletedCronJobs.deletedCount === 0) {
            return res.status(404).json({ message: 'No cron jobs found for the provided IDs' });
        }

        res.status(200).send({ message: 'Cron job deleted successfully!' });
    } catch (error) {
        res.status(500).json({ message: 'An error occurred while deleting the cron jobs' });
    }
};
// overview
const getScreenshotStats = async (req, res) => {
    try {
        const { from, to } = req.body;

        const dateFilter = {};
        if (from) dateFilter["$gte"] = new Date(from);
        if (to) dateFilter["$lte"] = new Date(to);

        const query = Object.keys(dateFilter)?.length ? { publish_date: dateFilter } : {};

        const totalScreenshots = await WebshotbuzzScreenshots.countDocuments(query);
        const successfulCaptures = await WebshotbuzzScreenshots.countDocuments({ ...query, success: true });
        const failedCaptures = await WebshotbuzzScreenshots.countDocuments({ ...query, success: false });

        const successRate = totalScreenshots > 0
            ? ((successfulCaptures / totalScreenshots) * 100).toFixed(2)
            : 0;

        res.status(200).json({
            stats: {
                totalScreenshots,
                successfulCaptures,
                failedCaptures,
                successRate: `${successRate}%`,
            }
        });
    } catch (error) {
        console.error("Error fetching screenshot stats:", error);
        res.status(500).json({
            message: "Failed to fetch screenshot statistics",
            error: error.message
        });
    }
};

const getCronOverViewTableData = async (req, res) => {
    try {
        const { page = 1, limit = 10, from, to } = req.body;

        const dateFilter = {};
        if (from) dateFilter.$gte = new Date(from);
        if (to) dateFilter.$lte = new Date(to);

        const filter = {
            success: true,
            ...(from || to ? { publish_date: dateFilter } : {})
        };

        const screenshotOveriewTable = await WebshotbuzzScreenshots.find(filter)
            .select("original_url screenshot_url success screenshot_details -_id")
            .skip((page - 1) * limit)
            .limit(limit);

        const totalRecords = await WebshotbuzzScreenshots.countDocuments(filter);

        res.status(200).json({
            data: screenshotOveriewTable,
            totalRecords,
            currentPage: page,
            totalPages: Math.ceil(totalRecords / limit)
        });
    } catch (error) {
        console.error("Error fetching screenshot stats:", error);
        res.status(500).json({
            message: "Failed to fetch screenshot statistics",
            error: error.message
        });
    }
};

const getCronOverViewGraphs = async (req, res) => {
    try {
        const { date } = req.body; // format: "2025-05"
        
        if (!date) {
            return res.status(400).json({ message: "Date parameter is required" });
        }

        const [year, month] = date.split('-').map(Number);
        const startDate = new Date(year, month - 1, 1); 
        const endDate = new Date(year, month, 0);

        const query = { 
            publish_date: { 
                $gte: startDate,
                $lte: endDate
            } 
        };

        const successfulCaptures = await WebshotbuzzScreenshots.countDocuments({ ...query, success: true });
        const failedCaptures = await WebshotbuzzScreenshots.countDocuments({ ...query, success: false });

        const daysInMonth = endDate.getDate();
        const labels = Array.from({ length: daysInMonth }, (_, i) => `Day ${i + 1}`);
        
        let successfulData = Array(daysInMonth).fill(0);
        let failedData = Array(daysInMonth).fill(0);
        let totalData = Array(daysInMonth).fill(0);

        const aggregation = [
            { $match: query },
            {
                $group: {
                    _id: { $dayOfMonth: "$publish_date" },
                    successful: {
                        $sum: {
                            $cond: ["$success", 1, 0]
                        }
                    },
                    failed: {
                        $sum: {
                            $cond: ["$success", 0, 1]
                        }
                    },
                    total: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ];

        const dailyData = await WebshotbuzzScreenshots.aggregate(aggregation);

        dailyData.forEach((item) => {
            const index = item._id - 1;
            successfulData[index] = item.successful;
            failedData[index] = item.failed;
            totalData[index] = item.total;
        });

        const lineChartData = {
            labels,
            datasets: {
                successfulData,
                failedData
            }
        };

        const allCaptures = {
            labels,
            datasets: {
                successfulData,
                failedData
            }
        };

        const successFailureRatio = {
            labels: ["Successful", "Failed"],
            datasets: [successfulCaptures, failedCaptures]
        };

        res.status(200).json({
            graphs: {
                lineChartData,
                allCaptures,
                successFailureRatio
            },
        });

    } catch (error) {
        console.error("Error fetching overview graphs:", error);
        res.status(500).json({
            message: "Failed to fetch overview graphs",
            error: error.message
        });
    }
}
// logs
const getDetailedLogs = async (req, res) => {
    try {
        const {
            from,
            to,
            domain_name,
            page = 1,
            limit = 10,
        } = req.body;

        const skip = (page - 1) * limit;


        const query = {};
        if (from || to) {
            query.publish_date = {};
            if (from) query.publish_date.$gte = new Date(from);
            if (to) query.publish_date.$lte = new Date(to);
        }
        if (domain_name) {
            query.domain_name = {
                $regex: domain_name.trim()
                    .replace(/^https?:\/\/(www\.)?/, '')
                    .split('/')[0],
                $options: 'i'
            };
        }

        const [logs, totalRecords] = await Promise.all([
            WebshotbuzzScreenshots.find(query)
                .sort({ publish_date: 1 })
                .skip(skip)
                .limit(limit)
                .select("original_url publish_date success error"),
            WebshotbuzzScreenshots.countDocuments(query)
        ]);

        const formattedLogs = logs.map(log => ({
            website_label: log.original_url,
            timestamp: log.publish_date,
            status: log.success ? "success" : "failed",
            error_message: log.error || null
        }));

        res.status(200).json({
            logs: formattedLogs,
            totalRecords
        });
    } catch (error) {
        console.error("Error fetching detailed logs:", error);
        res.status(500).json({
            message: "Failed to fetch detailed logs",
            error: error.message,
        });
    }
};

const getDetailedLogsCsvData = async (req, res) => {
    try {
        const { from, to, domain_name } = req.body;

        const query = {};
        if (from || to) {
            query.publish_date = {};
            if (from) query.publish_date.$gte = new Date(from);
            if (to) query.publish_date.$lte = new Date(to);
        }

        if (domain_name) {
            query.domain_name = {
                $regex: domain_name.trim()
                    .replace(/^https?:\/\/(www\.)?/, '')
                    .split('/')[0],
                $options: 'i'
            };
        }

        const [logs, totalRecords] = await Promise.all([
            WebshotbuzzScreenshots.find(query)
                .sort({ publish_date: 1 })
                .select("original_url publish_date success error"),
            WebshotbuzzScreenshots.countDocuments(query)
        ]);

        const formattedLogs = logs.map(log => ({
            website_label: log.original_url,
            timestamp: log.publish_date,
            status: log.success ? "success" : "failed",
            error_message: log.error || null
        }));

        res.status(200).json({
            logs: formattedLogs,
            totalRecords,
        });
    } catch (error) {
        console.error("Error fetching detailed logs:", error);
        res.status(500).json({
            message: "Failed to fetch detailed logs",
            error: error.message,
        });
    }
};

module.exports = {
    createCronJob,
    getAllCronJobs,
    getCronJobById,
    updateCronJob,
    deleteCronJob,
    getScreenshotStats,
    getCronOverViewTableData,
    getDetailedLogs,
    getDetailedLogsCsvData,
    getCronOverViewGraphs
};
