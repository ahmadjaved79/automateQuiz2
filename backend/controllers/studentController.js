const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const User = require('../models/User');
const { generateFeedback } = require('../utils/openRouter');

exports.getAvailableExams = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    const query = {
      isPublished: true,
      endTime: { $gte: new Date() }
    };

    if (user && user.batch) {
      // Find exams assigned to this student's batch OR public exams (empty batches array)
      query.$or = [
        { batches: user.batch },
        { batches: { $size: 0 } },
        { batches: { $exists: false } }
      ];
    } else {
      // Find public exams (empty batches array or no batches field)
      query.$or = [
        { batches: { $size: 0 } },
        { batches: { $exists: false } }
      ];
    }

    const exams = await Exam.find(query).sort({ startTime: 1 });
    res.json(exams);
  } catch (error) {
    console.error('Error in getAvailableExams:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getExamQuestions = async (req, res) => {
  try {
    const { examId } = req.params;
    
    // Check if exam is available and has started
    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    // Security Check: Verify student belongs to one of the authorized batches
    const user = await User.findById(req.user.id);
    if (exam.batches && exam.batches.length > 0) {
      const studentBatchId = user.batch ? user.batch.toString() : null;
      const isAuthorized = exam.batches.some(b => b.toString() === studentBatchId);
      if (!isAuthorized) {
        return res.status(403).json({ message: 'You are not authorized to access this exam.' });
      }
    }
    
    if (new Date() < new Date(exam.startTime)) {
      return res.status(403).json({ message: 'Exam has not started yet' });
    }

    // Don't send correct answers to the frontend
    const questions = await Question.find({ exam: examId }).select('-correctAnswer -explanation');
    res.json({ exam, questions });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.submitExam = async (req, res) => {
  try {
    const { examId } = req.params;
    const { answers, antiCheatLogs } = req.body; // answers is array of { questionId, selectedOption }

    const exam = await Exam.findById(examId);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });

    // Security Check: Verify student belongs to one of the authorized batches
    const user = await User.findById(req.user.id);
    if (exam.batches && exam.batches.length > 0) {
      const studentBatchId = user.batch ? user.batch.toString() : null;
      const isAuthorized = exam.batches.some(b => b.toString() === studentBatchId);
      if (!isAuthorized) {
        return res.status(403).json({ message: 'You are not authorized to access this exam.' });
      }
    }

    const questions = await Question.find({ exam: examId });
    
    let correctCount = 0;
    const processedAnswers = answers.map(ans => {
      const q = questions.find(q => q._id.toString() === ans.questionId);
      const isCorrect = q && q.correctAnswer === ans.selectedOption;
      if (isCorrect) correctCount++;
      return {
        questionId: ans.questionId,
        selectedOption: ans.selectedOption,
        isCorrect
      };
    });

    const percentage = (correctCount / exam.totalQuestions) * 100;

    // AI Feedback
    const aiFeedback = await generateFeedback(correctCount, percentage, processedAnswers);

    const result = new Result({
      user: req.user.id,
      exam: examId,
      score: correctCount,
      percentage,
      totalQuestions: exam.totalQuestions,
      correctAnswersCount: correctCount,
      answers: processedAnswers,
      aiFeedback,
      antiCheatLogs
    });

    await result.save();

    // Award XP and Badges (user already fetched at start of submitExam)
    user.xp += Math.round(percentage * 10); // Example XP calculation
    if (percentage === 100) {
      if (!user.badges.includes('Perfect Score')) user.badges.push('Perfect Score');
    }
    if (antiCheatLogs.tabSwitches === 0 && antiCheatLogs.fullscreenExits === 0) {
      if (!user.badges.includes('Honest Achiever')) user.badges.push('Honest Achiever');
    }
    await user.save();

    res.json({ message: 'Exam submitted successfully', resultId: result._id });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getResult = async (req, res) => {
  try {
    const result = await Result.findById(req.params.resultId).populate('exam').populate({
      path: 'answers.questionId',
      model: 'Question'
    });
    if (!result || result.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Result not found' });
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMyResults = async (req, res) => {
  try {
    const results = await Result.find({ user: req.user.id })
      .populate('exam', 'title domain difficulty totalQuestions')
      .sort({ createdAt: -1 });
    res.json(results);
  } catch (error) {
    console.error('Error fetching student results:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('batch');
    const results = await Result.find()
      .populate({ path: 'user', populate: 'batch' })
      .populate('exam');

    const userStatsMap = new Map();
    const topScorerAttempts = [];

    results.forEach((result) => {
      if (!result.user) return;
      const userId = result.user._id.toString();
      const batchName = result.user.batch?.name || 'Unassigned';
      const existing = userStatsMap.get(userId) || {
        userId,
        name: result.user.name,
        batch: batchName,
        xp: result.user.xp || 0,
        totalAttempts: 0,
        totalPercentage: 0,
        bestPercentage: 0,
        latestSubmission: result.createdAt
      };

      existing.totalAttempts += 1;
      existing.totalPercentage += result.percentage;
      existing.bestPercentage = Math.max(existing.bestPercentage, result.percentage);
      existing.latestSubmission = existing.latestSubmission > result.createdAt ? existing.latestSubmission : result.createdAt;
      userStatsMap.set(userId, existing);

      topScorerAttempts.push({
        name: result.user.name,
        batch: batchName,
        percentage: result.percentage,
        exam: result.exam?.title || 'Exam',
        date: result.createdAt
      });
    });

    const userStats = Array.from(userStatsMap.values()).map((entry) => ({
      ...entry,
      avgPercentage: Math.round(entry.totalPercentage / entry.totalAttempts)
    }));

    userStats.sort((a, b) => {
      if (b.avgPercentage !== a.avgPercentage) return b.avgPercentage - a.avgPercentage;
      if (b.bestPercentage !== a.bestPercentage) return b.bestPercentage - a.bestPercentage;
      return a.latestSubmission - b.latestSubmission;
    });

    const globalLeaderboard = userStats.map((entry, index) => ({
      ...entry,
      rank: index + 1
    })).slice(0, 10);

    const batchLeaderboard = user.batch
      ? userStats.filter((entry) => entry.batch === user.batch.name).map((entry, index) => ({
          ...entry,
          rank: index + 1
        })).slice(0, 10)
      : [];

    const currentUser = userStats.find((entry) => entry.userId === req.user.id);
    const currentGlobalRank = currentUser ? userStats.findIndex((entry) => entry.userId === req.user.id) + 1 : null;
    const currentBatchRank = user.batch && currentUser
      ? batchLeaderboard.findIndex((entry) => entry.userId === req.user.id) + 1
      : null;

    const topScorers = topScorerAttempts
      .sort((a, b) => b.percentage - a.percentage || b.date - a.date)
      .slice(0, 5);

    res.json({
      globalLeaderboard,
      batchLeaderboard,
      topScorers,
      currentGlobalRank,
      currentBatchRank,
      userStats: currentUser || { totalAttempts: 0, avgPercentage: 0, bestPercentage: 0, xp: user.xp || 0 },
      batchName: user.batch?.name || 'Unassigned'
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

