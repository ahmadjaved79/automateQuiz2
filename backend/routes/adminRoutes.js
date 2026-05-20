const express = require('express');
const router = express.Router();
const { createExamWithAI, getExams, getDashboardAnalytics, getStudentsForAdmin, assignStudentBatch, getExamDetailsForAdmin } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/exam', protect, admin, createExamWithAI);
router.get('/exams', protect, admin, getExams);
router.get('/analytics', protect, admin, getDashboardAnalytics);
router.get('/students', protect, admin, getStudentsForAdmin);
router.put('/student/:studentId/batch', protect, admin, assignStudentBatch);
router.get('/exam/:examId/details', protect, admin, getExamDetailsForAdmin);

module.exports = router;
