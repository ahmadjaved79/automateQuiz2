const express = require('express');
const router = express.Router();
const { getAvailableExams, getExamQuestions, submitExam, getResult, getMyResults, getLeaderboard } = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/exams', protect, getAvailableExams);
router.get('/exam/:examId', protect, getExamQuestions);
router.post('/exam/:examId/submit', protect, submitExam);
router.get('/result/:resultId', protect, getResult);
router.get('/results', protect, getMyResults);
router.get('/leaderboard', protect, getLeaderboard);

module.exports = router;
