import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Trophy, Target, BrainCircuit, ArrowLeft, Star, AlertTriangle } from 'lucide-react';

const ResultPage = () => {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await api.get(`/student/result/${resultId}`);
        setResult(res.data);
        
        if (res.data.percentage >= 50) {
          triggerConfetti();
        }
      } catch (err) {
        console.error('Failed to load result', err);
      }
    };
    fetchResult();
  }, [resultId]);

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
  };

  if (!result) return <div className="min-h-screen flex items-center justify-center font-bold">Loading Results...</div>;

  const isPassed = result.percentage >= 50;
  const xpGained = Math.round(result.percentage * 10);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/student/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-8 font-medium transition-colors">
          <ArrowLeft className="w-5 h-5" /> Back to Dashboard
        </Link>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-10 border border-slate-100 shadow-xl text-center relative overflow-hidden"
        >
          {/* Decorative background */}
          <div className={`absolute top-0 left-0 w-full h-32 ${isPassed ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' : 'bg-gradient-to-r from-orange-400 to-red-500'}`}></div>

          <div className="relative z-10">
            <div className={`w-32 h-32 mx-auto rounded-full border-8 border-white bg-white flex items-center justify-center shadow-lg mb-6`}>
              <div className={`w-full h-full rounded-full flex items-center justify-center ${isPassed ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                <span className="text-4xl font-display font-bold">{Math.round(result.percentage)}%</span>
              </div>
            </div>

            <h1 className="text-4xl font-display font-bold text-slate-800 mb-2">
              {isPassed ? 'Outstanding Performance!' : 'Keep Practicing!'}
            </h1>
            <p className="text-slate-500 text-lg mb-8">You scored {result.score} out of {result.totalQuestions} questions.</p>

            <div className="flex justify-center gap-6 mb-12">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 min-w-[160px]">
                <Star className="w-8 h-8 text-yellow-500 mx-auto mb-3 fill-current" />
                <div className="text-2xl font-bold text-slate-800">+{xpGained}</div>
                <div className="text-sm font-medium text-slate-500">XP Gained</div>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 min-w-[160px]">
                <Target className="w-8 h-8 text-blue-500 mx-auto mb-3" />
                <div className="text-2xl font-bold text-slate-800">{result.score}/{result.totalQuestions}</div>
                <div className="text-sm font-medium text-slate-500">Correct Answers</div>
              </div>
              {result.percentage === 100 && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 min-w-[160px]">
                  <Trophy className="w-8 h-8 text-emerald-500 mx-auto mb-3" />
                  <div className="text-2xl font-bold text-emerald-700">Perfect</div>
                  <div className="text-sm font-medium text-emerald-600">New Badge!</div>
                </div>
              )}
            </div>

            {/* Anti-cheat alerts */}
            {(result.antiCheatLogs.tabSwitches > 0 || result.antiCheatLogs.fullscreenExits > 0) && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl flex items-start gap-4 mb-12 text-left">
                <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold">Exam Violations Detected</h4>
                  <p className="text-sm opacity-90 mt-1">
                    Tab switches: {result.antiCheatLogs.tabSwitches} | Fullscreen exits: {result.antiCheatLogs.fullscreenExits}
                    {result.antiCheatLogs.wasAutoSubmitted && ' (Exam was auto-submitted due to violations)'}
                  </p>
                </div>
              </div>
            )}

            {/* AI Feedback */}
            <div className="text-left bg-primary/5 rounded-2xl p-8 border border-primary/10">
              <h2 className="text-2xl font-bold font-display text-slate-800 flex items-center gap-3 mb-6">
                <BrainCircuit className="text-primary w-8 h-8" />
                AI Personalized Feedback
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                <div>
                  <h3 className="text-emerald-600 font-bold mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Strengths
                  </h3>
                  <ul className="space-y-2">
                    {result.aiFeedback?.strengths?.map((str, i) => (
                      <li key={i} className="text-slate-600 bg-white px-4 py-2 rounded-lg text-sm border border-slate-100">{str}</li>
                    ))}
                    {(!result.aiFeedback?.strengths || result.aiFeedback.strengths.length === 0) && <li className="text-slate-500 text-sm">No specific strengths identified.</li>}
                  </ul>
                </div>
                <div>
                  <h3 className="text-orange-500 font-bold mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-500"></span> Areas to Improve
                  </h3>
                  <ul className="space-y-2">
                    {result.aiFeedback?.weaknesses?.map((wk, i) => (
                      <li key={i} className="text-slate-600 bg-white px-4 py-2 rounded-lg text-sm border border-slate-100">{wk}</li>
                    ))}
                    {(!result.aiFeedback?.weaknesses || result.aiFeedback.weaknesses.length === 0) && <li className="text-slate-500 text-sm">You did great across the board!</li>}
                  </ul>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-primary/20 text-slate-700 font-medium">
                " {result.aiFeedback?.suggestions || "Keep up the good work and continue practicing!"} "
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ResultPage;
