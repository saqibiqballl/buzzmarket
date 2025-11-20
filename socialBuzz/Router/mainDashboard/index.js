const router = require("express").Router();
const { mainDashboardAnalytics } = require("../../Controller/mainDashboard")

router.get('/', mainDashboardAnalytics)
module.exports = router;