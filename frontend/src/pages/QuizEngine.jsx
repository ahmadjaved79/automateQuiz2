import { useState, useEffect, useCallback, useRef, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ChevronRight, ChevronLeft, ShieldAlert, Brain } from 'lucide-react';
import clsx from 'clsx';
import { AuthContext } from '../context/AuthContext';

const QuizEngine = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useContext(AuthContext);
  
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOption }
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [antiCheatLogs, setAntiCheatLogs] = useState({
    tabSwitches: 0,
    fullscreenExits: 0,
    wasAutoSubmitted: false
  });
  const [showWarning, setShowWarning] = useState(null);
  const [submissionStep, setSubmissionStep] = useState(0);
  const [showRules, setShowRules] = useState(true);
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const videoRef = useRef(null);

  const submitExam = useCallback(async (autoSubmit = false) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmissionStep(0);
    
    // Format answers
    const formattedAnswers = Object.keys(answers).map(qId => ({
      questionId: qId,
      selectedOption: answers[qId]
    }));

    const finalLogs = { ...antiCheatLogs, wasAutoSubmitted: autoSubmit };

    // Advance submissionStep automatically to guide user visually
    const stepInterval = setInterval(() => {
      setSubmissionStep(prev => (prev < 3 ? prev + 1 : prev));
    }, 1000);

    try {
      const res = await api.post(`/student/exam/${examId}/submit`, {
        answers: formattedAnswers,
        antiCheatLogs: finalLogs
      });
      
      clearInterval(stepInterval);
      setSubmissionStep(4); // Success step

      if (refreshUser) {
        await refreshUser();
      }
      
      // Delay navigation slightly so they see the success checkmark animation
      setTimeout(() => {
        document.exitFullscreen().catch(() => {});
        navigate(`/student/result/${res.data.resultId}`);
      }, 1500);

    } catch (err) {
      console.error('Exam submission failed', err);
      clearInterval(stepInterval);
      alert('Failed to submit exam. Please try again.');
      setIsSubmitting(false);
    }
  }, [answers, antiCheatLogs, examId, isSubmitting, navigate, refreshUser]);

  useEffect(() => {
    const fetchQuizData = async () => {
      try {
        const res = await api.get(`/student/exam/${examId}`);
        setExam(res.data.exam);
        setQuestions(res.data.questions);
        setTimeLeft(res.data.exam.durationMinutes * 60);
      } catch (err) {
        console.error('Failed to load exam', err);
        alert('Failed to load exam. It might not be started yet.');
        navigate('/student/dashboard');
      }
    };
    fetchQuizData();
  }, [examId, navigate]);

  const startExam = () => {
    setShowRules(false);
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  useEffect(() => {
    if (!showRules) return;

    let localStream = null;
    const openCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera preview is not supported in this browser.');
        return;
      }
      try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: false });
        setCameraStream(localStream);
        setCameraError(null);
      } catch (err) {
        console.error('Camera preview unavailable', err);
        setCameraError('Camera preview unavailable or permission denied.');
      }
    };

    openCamera();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      setCameraStream(null);
    };
  }, [showRules]);

  // Anti-Cheating & Timer Effects
  useEffect(() => {
    if (!exam || showRules) return;

    // Timer
    const timerId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId);
          submitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Tab Switch Detection (Visibility API)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setAntiCheatLogs(prev => {
          const newSwitches = prev.tabSwitches + 1;
          setShowWarning(`Warning! You switched tabs. (${newSwitches}/3)`);
          if (newSwitches >= 3) {
            submitExam(true);
          }
          return { ...prev, tabSwitches: newSwitches };
        });
      }
    };

    // Fullscreen Detection
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setAntiCheatLogs(prev => {
          const newExits = prev.fullscreenExits + 1;
          setShowWarning(`Warning! You exited fullscreen. (${newExits}/3)`);
          if (newExits >= 3) {
            submitExam(true);
          }
          return { ...prev, fullscreenExits: newExits };
        });
      }
    };

    // Prevent Copy/Paste/Context Menu
    const preventDefault = (e) => e.preventDefault();

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('contextmenu', preventDefault);
    document.addEventListener('copy', preventDefault);

    // Try to enter fullscreen automatically
    document.documentElement.requestFullscreen().catch(() => {
      // Browsers usually require user interaction for fullscreen. 
      // This might fail if the user navigates directly without a click.
    });

    return () => {
      clearInterval(timerId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('contextmenu', preventDefault);
      document.removeEventListener('copy', preventDefault);
    };
  }, [exam, submitExam, showRules]);

  if (!exam || questions.length === 0) return <div className="min-h-screen flex items-center justify-center text-xl font-bold">Loading Exam Environment...</div>;

  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (option) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion._id]: option
    }));
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col select-none">
      {/* Top Bar */}
      <header className="bg-white px-6 py-4 border-b border-slate-200 flex justify-between items-center shadow-sm z-10">
        <div className="font-bold font-display text-lg text-slate-800">{exam.title}</div>
        <div className={clsx("flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-lg", timeLeft < 300 ? "bg-red-100 text-red-600 animate-pulse" : "bg-slate-100 text-slate-700")}>
          <Clock className="w-5 h-5" />
          {formatTime(timeLeft)}
        </div>
        <button 
          onClick={() => submitExam(false)}
          className="btn-primary py-2 px-6 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
        >
          Submit Exam
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Question Area */}
        <div className="flex-1 p-8 overflow-y-auto flex flex-col items-center">
          <div className="w-full max-w-3xl">
            <div className="flex justify-between items-end mb-8">
              <span className="text-slate-500 font-medium tracking-widest uppercase text-sm">
                Question {currentIdx + 1} of {questions.length}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-8"
              >
                <h2 className="text-2xl font-medium text-slate-800 mb-8 leading-relaxed">
                  {currentQuestion.questionText}
                </h2>

                <div className="space-y-4">
                  {currentQuestion.options.map((opt, i) => {
                    const isSelected = answers[currentQuestion._id] === opt;
                    return (
                      <div 
                        key={i}
                        onClick={() => handleSelectOption(opt)}
                        className={clsx(
                          "p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center gap-4",
                          isSelected 
                            ? "border-primary bg-primary/5 shadow-md shadow-primary/10" 
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        )}
                      >
                        <div className={clsx(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                          isSelected ? "border-primary" : "border-slate-300"
                        )}>
                          {isSelected && <div className="w-3 h-3 bg-primary rounded-full"></div>}
                        </div>
                        <span className={clsx("text-lg", isSelected ? "text-slate-900 font-medium" : "text-slate-700")}>{opt}</span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <button 
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 font-medium text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" /> Previous
              </button>
              <button 
                onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                disabled={currentIdx === questions.length - 1}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 font-medium text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
              >
                Next <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Side Palette */}
        <div className="w-72 bg-white border-l border-slate-200 p-6 flex flex-col hidden lg:flex">
          <h3 className="font-bold text-slate-800 mb-4 font-display">Question Palette</h3>
          <div className="grid grid-cols-4 gap-3 overflow-y-auto pb-4">
            {questions.map((q, i) => {
              const isAttempted = !!answers[q._id];
              const isCurrent = currentIdx === i;
              return (
                <button
                  key={q._id}
                  onClick={() => setCurrentIdx(i)}
                  className={clsx(
                    "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm transition-all",
                    isCurrent ? "ring-4 ring-primary/30" : "",
                    isAttempted 
                      ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20" 
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  )}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          
          <div className="mt-auto space-y-3 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <div className="w-4 h-4 rounded bg-emerald-500"></div> Attempted
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <div className="w-4 h-4 rounded bg-slate-200"></div> Unattempted
            </div>
          </div>
        </div>
      </div>

      {/* Rules & Camera Preview Overlay */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6"
          >
            <div className="w-full max-w-6xl max-h-[calc(100vh-2rem)] overflow-hidden rounded-[32px] bg-white shadow-2xl border border-slate-200">
              <div className="max-h-[calc(100vh-2rem)] overflow-y-auto p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-[1.7fr_1.1fr] gap-6">
                  <div className="space-y-8">
                    <div className="max-w-2xl">
                      <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-indigo-700">Exam Readiness</span>
                      <h1 className="mt-6 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">Prepare for a secure, professional assessment</h1>
                      <p className="mt-4 text-slate-600 text-sm sm:text-base leading-7">Review the exam guidelines before you begin. This secure experience is designed to match modern remote hiring assessments: clear rules, focus on full-screen use, and optional camera preview for your confidence.</p>

                      <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Ready to start</p>
                          <p className="text-sm text-slate-500">The primary action is available at the top of the exam readiness panel.</p>
                        </div>
                        <button
                          onClick={startExam}
                          className="inline-flex items-center justify-center rounded-3xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700"
                        >
                          Start Exam
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        { title: 'Stay in fullscreen', desc: 'Keep the exam visible. Leaving fullscreen may trigger warnings or auto-submit.' },
                        { title: 'No tab switching', desc: 'Keep the exam tab active. Switching tabs is treated as a rule violation.' },
                        { title: 'No copy/paste', desc: 'Right-click, copy, and paste are disabled to protect integrity.' },
                        { title: 'Professional setup', desc: 'Use a quiet, well-lit environment and focus only on the exam.' }
                      ].map((rule) => (
                        <div key={rule.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                          <h3 className="font-semibold text-slate-900 mb-2">{rule.title}</h3>
                          <p className="text-sm leading-6 text-slate-600">{rule.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-4 sm:p-5">
                      <h2 className="text-base font-semibold text-slate-900 mb-4">Exam details</h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-3xl bg-white border border-slate-200 p-4">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Duration</p>
                          <p className="mt-2 text-lg font-semibold text-slate-900">{exam.durationMinutes} minutes</p>
                        </div>
                        <div className="rounded-3xl bg-white border border-slate-200 p-4">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Questions</p>
                          <p className="mt-2 text-lg font-semibold text-slate-900">{questions.length}</p>
                        </div>
                        <div className="rounded-3xl bg-white border border-slate-200 p-4">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Type</p>
                          <p className="mt-2 text-lg font-semibold text-slate-900">Timed assessment</p>
                        </div>
                        <div className="rounded-3xl bg-white border border-slate-200 p-4">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Monitoring</p>
                          <p className="mt-2 text-lg font-semibold text-slate-900">Soft proctoring</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <button
                        onClick={startExam}
                        className="w-full sm:w-auto inline-flex items-center justify-center rounded-3xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700"
                      >
                        Start Exam
                      </button>
                      <button
                        onClick={() => setShowRules(false)}
                        className="w-full sm:w-auto rounded-3xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        Continue without camera preview
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6 rounded-[28px] bg-slate-950 p-4 sm:p-5 text-slate-100">
                    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
                      <div className="flex items-start gap-3">
                        <ShieldAlert className="w-5 h-5 text-indigo-400" />
                        <div>
                          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Secure assessment</p>
                          <p className="mt-1 text-lg font-semibold text-white">Modern remote exam workflow</p>
                        </div>
                      </div>
                      <p className="mt-4 text-sm leading-6 text-slate-400">Follow the guidelines and stay in the exam session. This preview is only for your reference, and no audio is being captured.</p>
                    </div>

                    <div className="rounded-[28px] border border-slate-800 bg-slate-900 overflow-hidden">
                      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Camera preview</p>
                          <p className="text-sm text-slate-200">Optional live feedback</p>
                        </div>
                        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">Live only</span>
                      </div>
                      {cameraError ? (
                        <div className="p-5 text-sm text-rose-300 bg-slate-950">{cameraError}</div>
                      ) : (
                        <video
                          ref={videoRef}
                          autoPlay
                          muted
                          playsInline
                          className="h-72 w-full object-cover bg-slate-900"
                        />
                      )}
                      <div className="border-t border-slate-800 px-4 py-4 text-xs text-slate-500">If the video does not appear, enable camera permissions or continue without preview.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Warning Toast */}
      <AnimatePresence>
        {showWarning && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-10 left-1/2 bg-red-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 font-medium"
          >
            <ShieldAlert className="w-6 h-6" />
            {showWarning}
            <button onClick={() => setShowWarning(null)} className="ml-4 underline">Dismiss</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Submission Overlay */}
      <AnimatePresence>
        {isSubmitting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center z-50 p-6 select-none pointer-events-auto"
          >
            <div className="w-full max-w-md text-center space-y-8">
              {/* Futuristic Spinner */}
              <div className="relative flex justify-center items-center">
                {submissionStep < 4 ? (
                  <>
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                      className="w-24 h-24 rounded-full border-4 border-t-indigo-500 border-r-indigo-400 border-b-transparent border-l-transparent shadow-[0_0_30px_rgba(99,102,241,0.3)]"
                    />
                    <motion.div 
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                      className="absolute w-16 h-16 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-full flex items-center justify-center text-white"
                    >
                      <Brain className="w-8 h-8 animate-pulse text-indigo-100" />
                    </motion.div>
                  </>
                ) : (
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-[0_0_40px_rgba(16,185,129,0.4)]"
                  >
                    <svg className="w-12 h-12 stroke-current" viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </motion.div>
                )}
              </div>

              {/* Steps Progress Information */}
              <div className="space-y-3">
                <motion.h3 
                  key={submissionStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xl font-bold font-display text-white tracking-wide"
                >
                  {submissionStep === 0 && "Securing Quiz Paper"}
                  {submissionStep === 1 && "Analyzing Anti-Cheat Violations"}
                  {submissionStep === 2 && "Synthesizing AI Diagnostics"}
                  {submissionStep === 3 && "Finalizing Performance Credentials"}
                  {submissionStep === 4 && "Exam Submitted Successfully!"}
                </motion.h3>
                <p className="text-slate-400 text-sm max-w-xs mx-auto">
                  {submissionStep === 0 && "Saving your locked responses securely to NeuroServer..."}
                  {submissionStep === 1 && "Verifying tab visibility records and full-screen constraints..."}
                  {submissionStep === 2 && "Interrogating model algorithms to construct diagnostics feedback..."}
                  {submissionStep === 3 && "Recalculating XP indicators and badge accomplishments..."}
                  {submissionStep === 4 && "Generating results sheet... navigating to diagnostic page."}
                </p>
              </div>

              {/* Progress Steps Indicators */}
              <div className="flex justify-center gap-2 pt-2">
                {[0, 1, 2, 3].map((step) => {
                  const isCompleted = submissionStep > step;
                  const isActive = submissionStep === step;
                  return (
                    <div 
                      key={step} 
                      className={clsx(
                        "h-2 w-8 rounded-full transition-all duration-300",
                        isCompleted ? "bg-emerald-500" :
                        isActive ? "bg-indigo-500 w-12" :
                        "bg-slate-800"
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizEngine;
