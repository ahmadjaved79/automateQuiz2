import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Star, Trophy, FileText, Play, LogOut, Users, TrendingUp } from 'lucide-react';

const StudentDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [exams, setExams] = useState([]);
  const navigate = useNavigate();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const [activeTab, setActiveTab] = useState('exams'); // 'exams' | 'results' | 'leaderboard'
  const [results, setResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await api.get('/student/exams');
        setExams(res.data);
      } catch (err) {
        console.error('Failed to fetch exams', err);
      }
    };

    if (activeTab === 'exams') {
      fetchExams();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'results') return;

    const fetchResults = async () => {
      setLoadingResults(true);
      try {
        const res = await api.get('/student/results');
        setResults(res.data);
      } catch (err) {
        console.error('Failed to fetch results', err);
      } finally {
        setLoadingResults(false);
      }
    };

    fetchResults();
  }, [activeTab]);

  const handleMouseMove = (event) => {
    setPointer({ x: event.clientX, y: event.clientY });
  };

  useEffect(() => {
    if (activeTab !== 'leaderboard') return;

    const fetchLeaderboard = async () => {
      setLoadingLeaderboard(true);
      try {
        const res = await api.get('/student/leaderboard');
        setLeaderboardData(res.data);
      } catch (err) {
        console.error('Failed to fetch leaderboard', err);
      } finally {
        setLoadingLeaderboard(false);
      }
    };

    fetchLeaderboard();
  }, [activeTab]);

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-sky-100 via-white to-emerald-100 relative overflow-hidden" onMouseMove={handleMouseMove}>
      <motion.div
        animate={{ x: pointer.x - 28, y: pointer.y - 28 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="floating-emoji fixed z-50"
        style={{ width: 56, height: 56 }}
      >
        🎯
      </motion.div>
      <div className="absolute top-0 left-0 w-72 h-72 bg-cyan-200/40 blur-3xl rounded-full -z-10"></div>
      <div className="absolute bottom-10 right-0 w-80 h-80 bg-emerald-200/30 blur-3xl rounded-full -z-10"></div>
      <div className="absolute top-28 right-20 w-40 h-40 bg-fuchsia-200/30 blur-3xl rounded-full -z-10"></div>

      {/* Sidebar */}
      <div className="w-64 bg-white/90 border-r border-sky-200 p-6 flex flex-col justify-between hidden md:flex backdrop-blur-xl shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xl font-display font-bold text-slate-900 mb-10">
            <Brain className="text-sky-600 w-6 h-6" />
            <span>Neuro<span className="text-sky-600">Student</span></span>
          </div>
          <nav className="space-y-2">
            <button 
              onClick={() => setActiveTab('exams')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                activeTab === 'exams' ? 'bg-sky-100 text-sky-700' : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <FileText className="w-5 h-5" /> Available Exams
            </button>
            <button 
              onClick={() => setActiveTab('results')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                activeTab === 'results' ? 'bg-sky-100 text-sky-700' : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <Trophy className="w-5 h-5" /> My Results
            </button>
            <button 
              onClick={() => setActiveTab('leaderboard')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                activeTab === 'leaderboard' ? 'bg-sky-100 text-sky-700' : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <TrendingUp className="w-5 h-5" /> Live Leaderboard
            </button>
          </nav>
        </div>
        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-medium transition-colors">
          <LogOut className="w-5 h-5" /> Log Out
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="flex flex-col gap-6 lg:flex-row justify-between items-start mb-8">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold font-display text-slate-900 tracking-tight">Hello, {user?.name}</h1>
            <p className="mt-3 text-slate-600 text-lg md:text-xl max-w-xl">Your quest board is ready — choose a challenge, earn XP, and rise through the leaderboard.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 text-sky-700 px-4 py-2 font-semibold shadow-sm">{user?.batch ? `${user.batch.name} Batch` : 'No Batch Assigned'}</span>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 text-emerald-700 px-4 py-2 font-semibold shadow-sm">{user?.role === 'admin' ? 'Admin Access' : 'Student Arena'}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full sm:w-auto">
            <motion.div whileHover={{ y: -4 }} className="bg-white/95 p-4 rounded-3xl border border-slate-200 shadow-2xl">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">XP Collected</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{user?.xp || 0}</p>
            </motion.div>
            <motion.div whileHover={{ y: -4 }} className="bg-white/95 p-4 rounded-3xl border border-slate-200 shadow-2xl">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Badges Earned</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{user?.badges?.length || 0}</p>
            </motion.div>
          </div>
        </div>

        {activeTab === 'exams' ? (
          <>
            <h2 className="text-xl font-bold font-display text-slate-800 mb-6">Available Exams</h2>
            
            {exams.length === 0 ? (
                  <div className="text-center py-20 bg-white/95 rounded-3xl border border-slate-200 shadow-2xl">
                <div className="inline-block p-6 bg-slate-50 rounded-full mb-4">
                  <FileText className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-2">No Exams Available</h3>
                <p className="text-slate-500">You're all caught up. Check back later for new exams.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {exams.map((exam, idx) => {
                  const now = new Date();
                  const start = new Date(exam.startTime);
                  const end = new Date(exam.endTime);
                  const isUpcoming = now < start;
                  const isLive = now >= start && now <= end;
                  const buttonDisabled = !isLive;
                  const scheduleLabel = isUpcoming
                    ? `Starts ${start.toLocaleString()}`
                    : `Ends ${end.toLocaleString()}`;

                  return (
                    <motion.div 
                      key={exam._id}
                      whileHover={{ y: -4 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="game-card p-6 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-[100px] z-0"></div>
                      <div className="relative z-10 flex flex-col h-full justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-4 gap-4">
                            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-full uppercase tracking-wider">
                              {exam.difficulty}
                            </span>
                            <div className="text-right">
                              <div className="text-slate-500 text-xs uppercase tracking-[0.2em] mb-1">Schedule</div>
                              <div className="text-slate-700 text-sm font-semibold">{scheduleLabel}</div>
                            </div>
                          </div>
                          <h3 className="text-xl font-bold text-slate-800 mb-2">{exam.title}</h3>
                          <p className="text-slate-500 text-sm mb-4 line-clamp-2">{exam.description}</p>
                          <div className="grid grid-cols-2 gap-3 text-xs text-slate-500">
                            <div className="rounded-2xl bg-slate-50 p-3">
                              <div className="font-semibold text-slate-700">Start</div>
                              <div>{start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                            <div className="rounded-2xl bg-slate-50 p-3">
                              <div className="font-semibold text-slate-700">End</div>
                              <div>{end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50 gap-3 flex-col sm:flex-row">
                          <div className="text-sm font-medium text-slate-600">
                            {exam.totalQuestions} Questions • {exam.durationMinutes}m
                          </div>
                          <button 
                            onClick={() => navigate(`/student/exam/${exam._id}`)}
                            disabled={buttonDisabled}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition ${buttonDisabled ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-primary text-white hover:bg-indigo-700'}`}
                          >
                            <Play className="w-4 h-4" /> {isLive ? 'Start Exam' : 'Locked'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        ) : activeTab === 'results' ? (
          <>
            <h2 className="text-xl font-bold font-display text-slate-800 mb-6">My Past Attempts</h2>
            
            {loadingResults ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="inline-block p-6 bg-slate-50 rounded-full mb-4">
                  <Trophy className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 mb-2">No Results Yet</h3>
                <p className="text-slate-500">Take an exam first to see your performance results here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((res, idx) => {
                  const hasViolations = res.antiCheatLogs?.tabSwitches > 0 || res.antiCheatLogs?.fullscreenExits > 0;
                  return (
                    <motion.div 
                      key={res._id}
                      whileHover={{ y: -4 }}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="game-card flex flex-col md:flex-row justify-between items-start md:items-center gap-4 overflow-hidden min-w-0"
                    >
                      <div className="space-y-1 min-w-0 pb-4 md:pb-0">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <h3 className="text-lg font-bold text-slate-800 break-words max-w-full">{res.exam?.title || 'Generated Exam'}</h3>
                          <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded whitespace-normal">
                            {res.exam?.domain}
                          </span>
                        </div>
                        <p className="text-slate-400 text-xs font-medium">
                          Submitted on {new Date(res.createdAt).toLocaleString()}
                        </p>
                        
                        <div className="pt-2 flex flex-wrap gap-1.5">
                          {hasViolations ? (
                            <>
                              {res.antiCheatLogs?.tabSwitches > 0 && (
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 rounded">
                                  🗂️ {res.antiCheatLogs.tabSwitches} Tab Switches
                                </span>
                              )}
                              {res.antiCheatLogs?.fullscreenExits > 0 && (
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 rounded">
                                  📴 {res.antiCheatLogs.fullscreenExits} Fullscreen Exits
                                </span>
                              )}
                              {res.antiCheatLogs?.wasAutoSubmitted && (
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-600 border border-amber-100 rounded">
                                  ⏱️ Auto Submitted
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded">
                              ✓ Perfect Honesty
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 min-w-0">
                        <div className="text-right min-w-0">
                          <p className="text-2xl font-extrabold text-slate-800">{res.score} / {res.totalQuestions}</p>
                          <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded ${
                            res.percentage >= 80 ? 'bg-emerald-50 text-emerald-600' :
                            res.percentage >= 50 ? 'bg-amber-50 text-amber-600' :
                            'bg-rose-50 text-rose-600'
                          }`}>
                            {res.percentage}% Achieved
                          </span>
                        </div>
                        <button 
                          onClick={() => navigate(`/student/result/${res._id}`)}
                          className="flex items-center gap-1.5 bg-slate-100 hover:bg-primary hover:text-white text-slate-700 px-4 py-2.5 rounded-xl transition-all font-semibold text-sm"
                        >
                          View Diagnostic Feedback →
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="grid gap-6 mb-6 md:grid-cols-3">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm text-slate-500 uppercase tracking-[0.24em]">Global Rank</p>
                    <h3 className="text-3xl font-bold text-slate-900">{loadingLeaderboard ? '...' : leaderboardData?.currentGlobalRank ? `#${leaderboardData.currentGlobalRank}` : 'Unranked'}</h3>
                  </div>
                  <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                </div>
                <p className="text-sm text-slate-500">Your average performance across all exams.</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-sm text-slate-500 uppercase tracking-[0.24em]">Batch Rank</p>
                    <h3 className="text-3xl font-bold text-slate-900">{loadingLeaderboard ? '...' : leaderboardData?.currentBatchRank ? `#${leaderboardData.currentBatchRank}` : 'N/A'}</h3>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
                    <Users className="w-6 h-6" />
                  </div>
                </div>
                <p className="text-sm text-slate-500">How you stack up against your batch.</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-r from-slate-900 via-indigo-900 to-cyan-700 text-white rounded-3xl p-6 shadow-lg"
              >
                <p className="text-sm uppercase tracking-[0.24em] text-slate-300">XP</p>
                <h3 className="text-3xl font-bold mt-2">{leaderboardData?.userStats?.xp ?? 0}</h3>
                <p className="mt-3 text-sm text-slate-300">Keep collecting XP and climb higher on the leaderboard.</p>
              </motion.div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm text-slate-500 uppercase tracking-[0.24em]">Top Scorers</p>
                    <h3 className="text-xl font-bold text-slate-900">Recent High Achievers</h3>
                  </div>
                  <span className="text-xs font-semibold uppercase text-slate-500 tracking-[0.2em]">Top 5</span>
                </div>
                {loadingLeaderboard ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : leaderboardData?.topScorers?.length ? (
                  <div className="space-y-4">
                    {leaderboardData.topScorers.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-[auto_1fr_auto] gap-4 items-center p-4 rounded-3xl bg-slate-50 border border-slate-100">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white font-bold">{idx + 1}</div>
                        <div>
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.exam} • {item.batch}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">{item.percentage}%</p>
                          <p className="text-xs text-slate-500">{new Date(item.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500">Leaderboard data is not available yet. Complete exams to appear in the rankings.</p>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm text-slate-500 uppercase tracking-[0.24em]">Leaderboard</p>
                    <h3 className="text-xl font-bold text-slate-900">Global & Batch Rankings</h3>
                  </div>
                  <span className="text-xs font-semibold uppercase text-slate-500 tracking-[0.2em]">Live</span>
                </div>
                <div className="grid gap-4">
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                    <h4 className="text-sm font-semibold text-slate-700 mb-3">Global Top 5</h4>
                    {loadingLeaderboard ? (
                      <div className="h-24 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>
                    ) : leaderboardData?.globalLeaderboard?.length ? (
                      <div className="space-y-3">
                        {leaderboardData.globalLeaderboard.slice(0, 5).map((entry) => (
                          <div key={entry.userId} className={`flex items-center justify-between gap-3 p-3 rounded-2xl ${entry.rank <= 3 ? 'bg-primary/5' : 'bg-white'}`}>
                            <div>
                              <p className="text-sm font-semibold text-slate-900">#{entry.rank} {entry.name}</p>
                              <p className="text-xs text-slate-500">Avg {entry.avgPercentage}% • Best {entry.bestPercentage}%</p>
                            </div>
                            <span className="text-sm font-bold text-slate-900">{entry.avgPercentage}%</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500">No global ranking yet.</p>
                    )}
                  </div>
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                    <h4 className="text-sm font-semibold text-slate-700 mb-3">Batch Top 5</h4>
                    {loadingLeaderboard ? (
                      <div className="h-24 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>
                    ) : leaderboardData?.batchLeaderboard?.length ? (
                      <div className="space-y-3">
                        {leaderboardData.batchLeaderboard.slice(0, 5).map((entry) => (
                          <div key={entry.userId} className={`flex items-center justify-between gap-3 p-3 rounded-2xl ${entry.userId === user?.id || entry.userId === user?._id ? 'border border-indigo-200 bg-indigo-50' : 'bg-white'}`}>
                            <div>
                              <p className="text-sm font-semibold text-slate-900">#{entry.rank} {entry.name}</p>
                              <p className="text-xs text-slate-500">Avg {entry.avgPercentage}%</p>
                            </div>
                            <span className="text-sm font-bold text-slate-900">{entry.avgPercentage}%</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500">No batch ranking yet.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
