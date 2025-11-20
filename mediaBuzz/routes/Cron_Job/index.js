const CronJobRouter = require("express").Router();
const {
    getAllCronJobs,
    getCronJob,
    updateCronJob
} = require("../../Controllers/Cron_Job");

CronJobRouter.post('/getAll', getAllCronJobs);
CronJobRouter.get('/get/:id', getCronJob);
CronJobRouter.put('/update/:id', updateCronJob);

module.exports = CronJobRouter;