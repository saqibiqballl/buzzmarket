const router = require("express").Router();
const { socialBuzzDashboardAnalytics, engagementMetrics } = require("../../Controller/DashboardAnalytics")

router.get('/', socialBuzzDashboardAnalytics)
router.post('/engagementMetrics', engagementMetrics)

module.exports = router;