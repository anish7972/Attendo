const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
    validateCourse,
    validateClass,
    validateSubject,
    validateStudent,
    validateStudentUpdate,
    validateTeacher,
    validateTeacherUpdate,
    validateTeacherAssignment,
    validateStudentAssignment
} = require('../validators/adminValidator');

const courseController = require('../controllers/courseController');
const classController = require('../controllers/classController');
const subjectController = require('../controllers/subjectController');
const studentController = require('../controllers/studentController');
const teacherController = require('../controllers/teacherController');
const assignmentController = require('../controllers/assignmentController');

router.use(protect);
router.use(authorize('admin'));

// Courses
router.get('/courses', courseController.getCourses);
router.post('/courses', validate(validateCourse), courseController.createCourse);
router.put('/courses/:id', validate(validateCourse), courseController.updateCourse);
router.delete('/courses/:id', courseController.deleteCourse);

// Classes
router.get('/classes', classController.getClasses);
router.post('/classes', validate(validateClass), classController.createClass);
router.put('/classes/:id', validate(validateClass), classController.updateClass);
router.delete('/classes/:id', classController.deleteClass);

// Subjects
router.get('/subjects', subjectController.getSubjects);
router.post('/subjects', validate(validateSubject), subjectController.createSubject);
router.put('/subjects/:id', validate(validateSubject), subjectController.updateSubject);
router.delete('/subjects/:id', subjectController.deleteSubject);

// Students
router.get('/students', studentController.getStudents);
router.post('/students', validate(validateStudent), studentController.createStudent);
router.put('/students/:id', validate(validateStudentUpdate), studentController.updateStudent);
router.delete('/students/:id', studentController.deleteStudent);

// Teachers
router.get('/teachers', teacherController.getTeachers);
router.post('/teachers', validate(validateTeacher), teacherController.createTeacher);
router.put('/teachers/:id', validate(validateTeacherUpdate), teacherController.updateTeacher);
router.delete('/teachers/:id', teacherController.deleteTeacher);

// Teacher-Subject Assignments
router.get('/assign-teacher', assignmentController.getTeacherAssignments);
router.post('/assign-teacher', validate(validateTeacherAssignment), assignmentController.assignTeacherSubject);
router.put('/assign-teacher/:id', validate(validateTeacherAssignment), assignmentController.updateTeacherSubject);
router.delete('/assign-teacher/:id', assignmentController.removeTeacherSubject);

// Student-Class Assignments
router.get('/assign-student', assignmentController.getStudentAssignments);
router.post('/assign-student', validate(validateStudentAssignment), assignmentController.assignStudentClass);
router.put('/assign-student/:student_id/:class_id', validate(validateStudentAssignment), assignmentController.updateStudentClass);
router.delete('/assign-student/:student_id/:class_id', assignmentController.removeStudentClass);

module.exports = router;
