const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  score: { type: Number, required: true },
  percentage: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  correctAnswersCount: { type: Number, required: true },
  answers: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    selectedOption: { type: String },
    isCorrect: { type: Boolean }
  }],
  aiFeedback: {
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    suggestions: { type: String }
  },
  antiCheatLogs: {
    tabSwitches: { type: Number, default: 0 },
    fullscreenExits: { type: Number, default: 0 },
    wasAutoSubmitted: { type: Boolean, default: false }
  }
}, { timestamps: true });

module.exports = mongoose.model('Result', resultSchema);
