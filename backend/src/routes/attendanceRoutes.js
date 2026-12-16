const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
    validateMarkAttendance,
    validateUpdateAttendance,
    validateHistoryQuery
} = require('../validators/attendanceValidator');
const attendanceController = require('../controllers/attendanceController');

router.use(protect);

router.get('/teacher/assignments', authorize('teacher'), attendanceController.getTeacherAssignments);
router.get('/class/:class_id/students', authorize('teacher', 'admin'), attendanceController.getClassStudents);
router.post('/mark', authorize('teacher'), validate(validateMarkAttendance), attendanceController.markAttendance);
router.put('/update', authorize('teacher', 'admin'), validate(validateUpdateAttendance), attendanceController.updateAttendance);

router.get('/history', authorize('teacher', 'admin'), validate(validateHistoryQuery), attendanceController.getAttendanceHistory);
router.get('/report/student/:student_id', authorize('admin', 'teacher', 'student'), attendanceController.getStudentReport);
router.get('/report/subject/:subject_id/class/:class_id', authorize('admin', 'teacher'), attendanceController.getSubjectReport);

module.exports = router;
