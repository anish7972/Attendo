const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const reportController = require('../controllers/reportController');
const dashboardController = require('../controllers/dashboardController');

router.get('/dashboard', protect, dashboardController.getDashboardStats);

router.use('/reports', protect, authorize('admin', 'teacher'));
router.get('/reports/student', reportController.getStudentWise);
router.get('/reports/subject', reportController.getSubjectWise);
router.get('/reports/class', reportController.getClassWise);
router.get('/reports/date', reportController.getDateWise);
router.get('/reports/monthly', reportController.getMonthly);
router.get('/reports/low-attendance', reportController.getLowAttendance);

module.exports = router;
