const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
    validateLogin,
    validateRegister,
    validateProfileUpdate,
    validateForgotTeacherPassword,
    validateForgotStudentPassword
} = require('../validators/authValidator');

router.post('/register', validate(validateRegister), authController.register);
router.post('/login', validate(validateLogin), authController.login);
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, validate(validateProfileUpdate), authController.updateProfile);
router.post(
    '/teacher/forgot-password',
    protect,
    authorize('teacher'),
    validate(validateForgotTeacherPassword),
    authController.forgotTeacherPassword
);
router.post(
    '/student/forgot-password',
    protect,
    authorize('student'),
    validate(validateForgotStudentPassword),
    authController.forgotStudentPassword
);
router.post(
    '/forgot-password/teacher',
    validate(validateForgotTeacherPassword),
    authController.forgotTeacherPassword
);

router.get('/admin-dashboard', protect, authorize('admin'), (req, res) => {
    res.status(200).json({ success: true, message: 'Welcome to the Admin Dashboard' });
});

router.get('/teacher-dashboard', protect, authorize('teacher'), (req, res) => {
    res.status(200).json({ success: true, message: 'Welcome to the Teacher Dashboard' });
});

router.get('/student-dashboard', protect, authorize('student'), (req, res) => {
    res.status(200).json({ success: true, message: 'Welcome to the Student Dashboard' });
});

router.get('/classes', protect, authorize('admin', 'teacher'), (req, res) => {
    res.status(200).json({ success: true, message: 'Classes list accessed by Admin/Teacher' });
});

module.exports = router;
