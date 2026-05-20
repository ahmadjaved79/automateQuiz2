const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');
const User = require('../models/User');
const Batch = require('../models/Batch');
const { generateQuestions } = require('../utils/openRouter');

exports.createExamWithAI = async (req, res) => {
  try {
    const { title, domain, description, difficulty, durationMinutes, totalQuestions, startTime, endTime, batches } = req.body;

    // 1. Create Exam Record
    const newExam = new Exam({
      title, domain, description, difficulty, durationMinutes, totalQuestions, startTime, endTime, batches
    });
    await newExam.save();

    // 2. Generate Questions via AI
    const generatedQuestions = await generateQuestions(title, domain, description, difficulty, totalQuestions);

    // 3. Save Questions to DB
    const questionsToInsert = generatedQuestions.map(q => ({
      exam: newExam._id,
      questionText: q.questionText,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation
    }));

    await Question.insertMany(questionsToInsert);

    // 4. Mark exam as published
    newExam.isPublished = true;
    await newExam.save();

    res.status(201).json({ message: 'Exam and AI questions created successfully', exam: newExam });
  } catch (error) {
    console.error('Error creating exam:', error);
    res.status(500).json({ message: error.message || 'Error creating exam with AI' });
  }
};

exports.getExams = async (req, res) => {
  try {
    const exams = await Exam.find().populate('batches');
    res.json(exams);
  } catch (error) {
    console.error('Error fetching exams:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getDashboardAnalytics = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalExams = await Exam.countDocuments();
    const results = await Result.find().populate({ path: 'user', populate: 'batch' }).populate('exam');
    const batches = await Batch.find();

    let totalScore = 0;
    const batchMetrics = new Map();

    batches.forEach(batch => {
      batchMetrics.set(batch._id.toString(), { name: batch.name, scoreSum: 0, count: 0 });
    });

    results.forEach(r => {
      totalScore += r.percentage;
      const batchId = r.user?.batch?._id?.toString();
      if (batchId && batchMetrics.has(batchId)) {
        const metric = batchMetrics.get(batchId);
        metric.scoreSum += r.percentage;
        metric.count += 1;
      }
    });

    const averageScore = results.length > 0 ? (totalScore / results.length).toFixed(2) : 0;
    const allAverageScore = results.length > 0 ? Math.round(totalScore / results.length) : 0;
    const batchPerformance = [
      { name: 'All Batches', averageScore: allAverageScore, attempts: results.length },
      ...Array.from(batchMetrics.values()).map(metric => ({
        name: metric.name,
        averageScore: metric.count > 0 ? Math.round(metric.scoreSum / metric.count) : 0,
        attempts: metric.count
      }))
    ];

    res.json({
      totalStudents,
      totalExams,
      totalAttempts: results.length,
      averageScore,
      batchPerformance,
      recentResults: results.slice(-5) // Basic latest 5
    });
  } catch (error) {
    console.error('Error fetching dashboard analytics:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getStudentsForAdmin = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).populate('batch');
    const results = await Result.find().populate('exam');

    const userResultsMap = {};
    results.forEach(r => {
      if (!r.user) return;
      const userId = r.user.toString();
      if (!userResultsMap[userId]) {
        userResultsMap[userId] = [];
      }
      userResultsMap[userId].push(r);
    });

    const studentsWithPerf = students.map(student => {
      const studentId = student._id.toString();
      const studentResults = userResultsMap[studentId] || [];

      let totalPercentage = 0;
      const domainsMap = {};
      
      studentResults.forEach(r => {
        totalPercentage += r.percentage;
        if (r.exam && r.exam.domain) {
          const dom = r.exam.domain.trim();
          domainsMap[dom] = (domainsMap[dom] || 0) + 1;
        }
      });

      const averageScore = studentResults.length > 0 
        ? Math.round(totalPercentage / studentResults.length) 
        : 0;

      const attemptSkills = Object.keys(domainsMap);
      const skills = Array.from(new Set([...student.badges, ...attemptSkills]));

      return {
        _id: student._id,
        name: student.name,
        email: student.email,
        xp: student.xp,
        badges: student.badges,
        batch: student.batch,
        totalExams: studentResults.length,
        averageScore,
        skills
      };
    });

    // Rank by XP descending
    studentsWithPerf.sort((a, b) => b.xp - a.xp);
    
    const studentsWithRank = studentsWithPerf.map((s, index) => ({
      ...s,
      rank: index + 1
    }));

    res.json(studentsWithRank);
  } catch (error) {
    console.error('Error fetching students list:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.assignStudentBatch = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { batchId } = req.body;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.batch = batchId || null;
    await student.save();

    const updatedStudent = await User.findById(studentId).populate('batch');
    res.json({ message: 'Batch assigned successfully', student: updatedStudent });
  } catch (error) {
    console.error('Error assigning batch to student:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getExamDetailsForAdmin = async (req, res) => {
  try {
    const { examId } = req.params;
    
    const exam = await Exam.findById(examId).populate('batches');
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    const questions = await Question.find({ exam: examId });
    const results = await Result.find({ exam: examId }).populate('user');

    const takers = results.map(r => ({
      _id: r._id,
      studentId: r.user?._id,
      name: r.user?.name || 'Unknown Student',
      email: r.user?.email || 'Unknown Email',
      score: r.score,
      percentage: Math.round(r.percentage),
      totalQuestions: r.totalQuestions,
      antiCheat: r.antiCheatLogs,
      submittedAt: r.createdAt
    }));

    const now = new Date();
    const isOngoing = now >= new Date(exam.startTime) && now <= new Date(exam.endTime);
    let liveWritersCount = 0;

    if (isOngoing) {
      let eligibleStudentsQuery = { role: 'student' };
      if (exam.batches && exam.batches.length > 0) {
        eligibleStudentsQuery.batch = { $in: exam.batches.map(b => b._id) };
      }
      
      const eligibleCount = await User.countDocuments(eligibleStudentsQuery);
      const submittedCount = results.length;
      
      liveWritersCount = Math.max(0, eligibleCount - submittedCount);
    }

    res.json({
      exam,
      questions,
      takers,
      liveWritersCount
    });

  } catch (error) {
    console.error('Error fetching exam details:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


