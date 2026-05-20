import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area, RadialBarChart, RadialBar } from 'recharts';
import { Brain, Users, FileText, CheckCircle, Plus, LogOut, LayoutDashboard, Calendar, Clock, Award, ShieldAlert, Search, Trophy, Mail, Layers, TrendingUp, TrendingDown, Star, Activity, Zap, Target, BarChart2, PieChart as PieChartIcon } from 'lucide-react';

// ── Tiny helper components ──────────────────────────────────────────────────

const StatCard = ({ label, value, icon, color, trend, trendLabel, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    className="relative bg-white rounded-2xl p-6 border border-slate-100 shadow-sm overflow-hidden group hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
  >
    {/* Decorative blob */}
    <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-10 blur-xl transition-all duration-500 group-hover:opacity-20 group-hover:scale-125 ${color}`} />
    <div className="relative">
      <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl mb-4 ${color} bg-opacity-10`}>
        <span className={`${color.replace('bg-', 'text-')}`}>{icon}</span>
      </div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-bold text-slate-800 font-display tracking-tight">{value}</p>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${trend >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
          {trend >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          <span>{trendLabel}</span>
        </div>
      )}
    </div>
  </motion.div>
);

const SectionHeader = ({ eyebrow, title, accent = 'text-indigo-500' }) => (
  <div className="mb-5">
    <p className={`text-xs font-bold uppercase tracking-[0.22em] ${accent} mb-1`}>{eyebrow}</p>
    <h2 className="text-xl font-bold text-slate-800 font-display">{title}</h2>
  </div>
);

// Custom tooltip for charts
const ChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3 text-sm">
        <p className="font-semibold text-slate-700 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-bold">{p.name}: {p.value}{p.name?.includes('Score') || p.name?.includes('score') ? '%' : ''}</p>
        ))}
      </div>
    );
  }
  return null;
};

// ── Main Component ───────────────────────────────────────────────────────────

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [analytics, setAnalytics] = useState(null);
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showExamModal, setShowExamModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCreatingBatch, setIsCreatingBatch] = useState(false);
  const [loadingExams, setLoadingExams] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [examSearchQuery, setExamSearchQuery] = useState('');
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  
  const [examForm, setExamForm] = useState({
    title: '', domain: '', description: '', difficulty: 'Medium', 
    durationMinutes: 60, totalQuestions: 10, startTime: '', endTime: '',
    batches: []
  });

  const [batchForm, setBatchForm] = useState({
    name: '', description: ''
  });

  const [selectedExamId, setSelectedExamId] = useState(null);
  const [examDetails, setExamDetails] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [loadingExamDetails, setLoadingExamDetails] = useState(false);
  const [detailsSubTab, setDetailsSubTab] = useState('questions');

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/admin/analytics');
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to load analytics', err);
    }
  };

  const fetchExams = async () => {
    setLoadingExams(true);
    try {
      const res = await api.get('/admin/exams');
      setExams(res.data);
    } catch (err) {
      console.error('Failed to load exams', err);
    } finally {
      setLoadingExams(false);
    }
  };

  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await api.get('/admin/students');
      setStudents(res.data);
    } catch (err) {
      console.error('Failed to load students', err);
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchBatches = async () => {
    setLoadingBatches(true);
    try {
      const res = await api.get('/batches');
      setBatches(res.data);
    } catch (err) {
      console.error('Failed to load batches', err);
    } finally {
      setLoadingBatches(false);
    }
  };

  const handleViewExamDetails = async (examId) => {
    setSelectedExamId(examId);
    setLoadingExamDetails(true);
    try {
      const res = await api.get(`/admin/exam/${examId}/details`);
      setExamDetails(res.data);
    } catch (err) {
      console.error('Failed to load exam details', err);
      alert('Failed to load exam details');
      setSelectedExamId(null);
    } finally {
      setLoadingExamDetails(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAnalytics();
      fetchBatches();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSelectedExamId(null);
      setExamDetails(null);
      setSelectedBatch(null);
      if (activeTab === 'exams') {
        fetchExams();
      } else if (activeTab === 'students') {
        fetchStudents();
        fetchBatches();
      } else if (activeTab === 'batches') {
        fetchBatches();
        fetchStudents();
      } else if (activeTab === 'dashboard') {
        fetchAnalytics();
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    
    const start = new Date(examForm.startTime);
    const end = new Date(examForm.endTime);
    if (end <= start) {
      alert('Error: End Time must be later than Start Time.');
      return;
    }
    if (examForm.durationMinutes <= 0) {
      alert('Error: Duration must be greater than 0.');
      return;
    }
    if (examForm.totalQuestions <= 0 || examForm.totalQuestions > 50) {
      alert('Error: Questions count must be between 1 and 50.');
      return;
    }

    setIsGenerating(true);
    try {
      await api.post('/admin/exam', examForm);
      setShowExamModal(false);
      alert('Exam created successfully with AI questions!');
      setExamForm({
        title: '', domain: '', description: '', difficulty: 'Medium', 
        durationMinutes: 60, totalQuestions: 10, startTime: '', endTime: '',
        batches: []
      });
      if (activeTab === 'exams') {
        fetchExams();
      } else {
        fetchAnalytics();
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to create exam';
      alert(`Failed to create exam: ${errorMsg}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    if (!batchForm.name.trim()) {
      alert('Batch Name is required.');
      return;
    }

    setIsCreatingBatch(true);
    try {
      await api.post('/batches', batchForm);
      setShowBatchModal(false);
      alert('Batch created successfully!');
      setBatchForm({ name: '', description: '' });
      fetchBatches();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to create batch';
      alert(`Failed to create batch: ${errorMsg}`);
    } finally {
      setIsCreatingBatch(false);
    }
  };

  const handleAssignBatch = async (studentId, batchId) => {
    try {
      await api.put(`/admin/student/${studentId}/batch`, { batchId: batchId || null });
      alert('Student batch assigned successfully!');
      fetchStudents();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to assign batch';
      alert(`Failed to assign batch: ${errorMsg}`);
    }
  };

  const mockChartData = [
    { name: 'Batch A', averageScore: 85 },
    { name: 'Batch B', averageScore: 72 },
    { name: 'Batch C', averageScore: 90 },
    { name: 'Batch D', averageScore: 65 },
  ];

  const chartData = analytics?.batchPerformance?.length ? analytics.batchPerformance : mockChartData;

  const selectedBatchMembers = selectedBatch
    ? students.filter(st => st.batch?._id?.toString() === selectedBatch._id?.toString())
    : [];

  const selectedBatchAverageScore = selectedBatchMembers.length > 0
    ? Math.round(selectedBatchMembers.reduce((total, student) => total + (student.averageScore || 0), 0) / selectedBatchMembers.length)
    : 0;

  const selectedBatchTotalAttempts = selectedBatchMembers.reduce((sum, student) => sum + (student.totalExams || 0), 0);

  const filteredExams = exams.filter(ex => 
    ex.title.toLowerCase().includes(examSearchQuery.toLowerCase()) ||
    ex.domain.toLowerCase().includes(examSearchQuery.toLowerCase())
  );

  const filteredStudents = students.filter(st => 
    st.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
    st.email.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
    st.skills.some(skill => skill.toLowerCase().includes(studentSearchQuery.toLowerCase()))
  );

  const getBatchStudentCount = (batchId) => {
    return students.filter(s => s.batch?._id?.toString() === batchId?.toString()).length;
  };

  const pieData = analytics?.batchPerformance?.map(item => ({
    name: item.name,
    value: item.attempts || item.averageScore || 1
  })) || [];

  const pieColors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  // Score distribution data derived from students
  const scoreDistribution = [
    { range: '0–20%', count: students.filter(s => s.averageScore <= 20 && s.totalExams > 0).length, fill: '#fca5a5' },
    { range: '21–40%', count: students.filter(s => s.averageScore > 20 && s.averageScore <= 40).length, fill: '#fcd34d' },
    { range: '41–60%', count: students.filter(s => s.averageScore > 40 && s.averageScore <= 60).length, fill: '#6ee7b7' },
    { range: '61–80%', count: students.filter(s => s.averageScore > 60 && s.averageScore <= 80).length, fill: '#67e8f9' },
    { range: '81–100%', count: students.filter(s => s.averageScore > 80).length, fill: '#a5b4fc' },
  ];

  // Top 5 students for leaderboard widget
  const topStudents = [...students].sort((a, b) => (b.xp || 0) - (a.xp || 0)).slice(0, 5);

  // Difficulty breakdown for exams pie
  const difficultyData = [
    { name: 'Easy', value: exams.filter(e => e.difficulty === 'Easy').length || 0, fill: '#10b981' },
    { name: 'Medium', value: exams.filter(e => e.difficulty === 'Medium').length || 0, fill: '#f59e0b' },
    { name: 'Hard', value: exams.filter(e => e.difficulty === 'Hard').length || 0, fill: '#ef4444' },
  ].filter(d => d.value > 0);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4.5 h-4.5" /> },
    { id: 'exams', label: 'Manage Exams', icon: <FileText className="w-4.5 h-4.5" /> },
    { id: 'students', label: 'Students & Ranks', icon: <Trophy className="w-4.5 h-4.5" /> },
    { id: 'batches', label: 'Batches', icon: <Users className="w-4.5 h-4.5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex overflow-hidden font-sans">

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="w-64 bg-white border-r border-slate-100 flex flex-col justify-between shadow-[2px_0_20px_rgba(0,0,0,0.04)] z-30">
        <div>
          {/* Logo */}
          <div className="px-6 py-6 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-200">
                <Brain className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-bold font-display text-slate-800">
                Neuro<span className="text-indigo-600">Admin</span>
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-3 pt-5 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-3 mb-3">Main Menu</p>
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <span className={activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'}>
                  {item.icon}
                </span>
                {item.label}
                {activeTab === item.id && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600" />
                )}
              </button>
            ))}
          </nav>

          {/* Quick stats strip */}
          {analytics && (
            <div className="mx-3 mt-6 p-4 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl border border-indigo-100">
              <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-3">Platform Health</p>
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">Students</span>
                  <span className="text-xs font-bold text-slate-700">{analytics.totalStudents}</span>
                </div>
                <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="h-full bg-indigo-400 rounded-full"
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">Avg Score</span>
                  <span className="text-xs font-bold text-slate-700">{analytics.averageScore}%</span>
                </div>
                <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${analytics.averageScore}%` }}
                    transition={{ delay: 0.7, duration: 0.8 }}
                    className={`h-full rounded-full ${analytics.averageScore >= 70 ? 'bg-emerald-400' : analytics.averageScore >= 50 ? 'bg-amber-400' : 'bg-rose-400'}`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto max-h-screen">

        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold font-display text-slate-800">
              Welcome back, <span className="text-indigo-600">{user?.name}</span> 👋
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">NeuroQuiz AI-Powered Admin Portal</p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'batches' && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowBatchModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-violet-200"
              >
                <Plus className="w-4 h-4" /> Create Batch
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowExamModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-indigo-200"
            >
              <Plus className="w-4 h-4" /> Create AI Exam
            </motion.button>
          </div>
        </header>

        <main className="p-8">
          <AnimatePresence mode="wait">

            {/* ── TAB 1: DASHBOARD ──────────────────────────────────────── */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* KPI Cards */}
                {analytics && (
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
                    <StatCard
                      label="Total Students"
                      value={analytics.totalStudents}
                      icon={<Users className="w-5 h-5" />}
                      color="bg-indigo-500"
                      trend={0}
                      trendLabel="Registered"
                      delay={0}
                    />
                    <StatCard
                      label="Total Exams"
                      value={analytics.totalExams}
                      icon={<FileText className="w-5 h-5" />}
                      color="bg-cyan-500"
                      trend={0}
                      trendLabel="AI Generated"
                      delay={0.06}
                    />
                    <StatCard
                      label="Total Attempts"
                      value={analytics.totalAttempts}
                      icon={<CheckCircle className="w-5 h-5" />}
                      color="bg-emerald-500"
                      trend={0}
                      trendLabel="Completed"
                      delay={0.12}
                    />
                    <StatCard
                      label="Avg Score"
                      value={`${analytics.averageScore}%`}
                      icon={<Trophy className="w-5 h-5" />}
                      color="bg-amber-500"
                      trend={analytics.averageScore >= 60 ? 1 : -1}
                      trendLabel={analytics.averageScore >= 60 ? 'Above target' : 'Needs improvement'}
                      delay={0.18}
                    />
                  </div>
                )}

                {/* Row 2: Bar chart + Pie chart */}
                <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-6">
                  {/* Batch Performance Bar */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <SectionHeader eyebrow="Leaderboard Pulse" title="Batch Performance" accent="text-indigo-500" />
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Live Insights
                      </span>
                    </div>
                    <div className="h-72">
                      {isMounted && (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }} barSize={36}>
                            <defs>
                              <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                                <stop offset="100%" stopColor="#818cf8" stopOpacity={0.7} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                            <Bar dataKey="averageScore" name="Avg Score" fill="url(#barGrad)" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </motion.div>

                  {/* Attempts by Batch Pie */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
                  >
                    <SectionHeader eyebrow="Exam Distribution" title="Attempts by Batch" accent="text-violet-500" />
                    <div className="h-72 flex items-center justify-center">
                      {isMounted && pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <defs>
                              {pieColors.map((c, i) => (
                                <radialGradient key={i} id={`pieGrad${i}`} cx="50%" cy="50%" r="50%">
                                  <stop offset="0%" stopColor={c} stopOpacity={1} />
                                  <stop offset="100%" stopColor={c} stopOpacity={0.75} />
                                </radialGradient>
                              ))}
                            </defs>
                            <Pie
                              data={pieData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={60}
                              outerRadius={95}
                              paddingAngle={3}
                              stroke="none"
                            >
                              {pieData.map((_, idx) => (
                                <Cell key={idx} fill={`url(#pieGrad${idx % pieColors.length})`} />
                              ))}
                            </Pie>
                            <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#64748b', paddingTop: '12px' }} />
                            <Tooltip content={<ChartTooltip />} />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex flex-col items-center gap-3 text-slate-400">
                          <PieChartIcon className="w-10 h-10 text-slate-200" />
                          <p className="text-sm">No batch data yet</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>

                {/* Row 3: Score Distribution + Difficulty Breakdown + Top Students */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                  {/* Score Distribution Bar */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
                  >
                    <SectionHeader eyebrow="Student Analytics" title="Score Distribution" accent="text-cyan-500" />
                    <div className="h-52">
                      {isMounted && (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={scoreDistribution} margin={{ top: 4, right: 0, left: -20, bottom: 0 }} barSize={28}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                            <Bar dataKey="count" name="Students" radius={[6, 6, 0, 0]}>
                              {scoreDistribution.map((entry, idx) => (
                                <Cell key={idx} fill={entry.fill} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </motion.div>

                  {/* Difficulty Breakdown Pie */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
                  >
                    <SectionHeader eyebrow="Exam Insights" title="Difficulty Mix" accent="text-amber-500" />
                    {isMounted && difficultyData.length > 0 ? (
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={difficultyData} dataKey="value" innerRadius={45} outerRadius={75} paddingAngle={4} stroke="none">
                              {difficultyData.map((entry, idx) => (
                                <Cell key={idx} fill={entry.fill} />
                              ))}
                            </Pie>
                            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#64748b' }} />
                            <Tooltip content={<ChartTooltip />} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-52 flex flex-col items-center justify-center gap-3 text-slate-400">
                        <BarChart2 className="w-10 h-10 text-slate-200" />
                        <p className="text-sm">Create exams to see mix</p>
                      </div>
                    )}
                  </motion.div>

                  {/* Top Students Leaderboard Widget */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
                  >
                    <SectionHeader eyebrow="Top Performers" title="XP Leaderboard" accent="text-emerald-500" />
                    {topStudents.length === 0 ? (
                      <div className="h-52 flex flex-col items-center justify-center gap-3 text-slate-400">
                        <Star className="w-10 h-10 text-slate-200" />
                        <p className="text-sm">No students yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {topStudents.map((st, idx) => (
                          <motion.div
                            key={st._id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.42 + idx * 0.06 }}
                            className="flex items-center gap-3"
                          >
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              idx === 0 ? 'bg-amber-100 text-amber-600' :
                              idx === 1 ? 'bg-slate-100 text-slate-600' :
                              idx === 2 ? 'bg-orange-100 text-orange-600' :
                              'bg-indigo-50 text-indigo-500'
                            }`}>
                              {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-center mb-0.5">
                                <p className="text-xs font-semibold text-slate-700 truncate">{st.name}</p>
                                <p className="text-xs font-bold text-indigo-600 shrink-0 ml-2">{st.xp} XP</p>
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${Math.min(100, (st.xp / (topStudents[0]?.xp || 1)) * 100)}%` }}
                                  transition={{ delay: 0.5 + idx * 0.08, duration: 0.6, ease: 'easeOut' }}
                                  className="h-full bg-gradient-to-r from-indigo-400 to-violet-400 rounded-full"
                                />
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </div>

                {/* Row 4: Recent Activity / Quick Info Cards */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                  {/* Active Exams Alert */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.44 }}
                    className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-2xl p-6 shadow-md shadow-indigo-200"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">Quick Create</p>
                        <p className="font-bold text-white">AI Exam Generator</p>
                      </div>
                    </div>
                    <p className="text-sm text-indigo-100 mb-4 leading-relaxed">
                      Generate full exam sets with AI-powered questions, explanations, and batch targeting in seconds.
                    </p>
                    <button
                      onClick={() => setShowExamModal(true)}
                      className="w-full bg-white text-indigo-700 font-bold text-sm py-2.5 rounded-xl hover:bg-indigo-50 transition-colors"
                    >
                      + Generate New Exam
                    </button>
                  </motion.div>

                  {/* Total Batches Widget */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.48 }}
                    className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 bg-cyan-50 rounded-xl flex items-center justify-center">
                        <Layers className="w-5 h-5 text-cyan-500" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Active Cohorts</p>
                        <p className="text-2xl font-bold text-slate-800 font-display">{batches.length}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {batches.slice(0, 3).map((b, i) => (
                        <div key={b._id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-cyan-400" />
                            <span className="text-xs font-medium text-slate-600 truncate max-w-[120px]">{b.name}</span>
                          </div>
                          <span className="text-xs font-semibold text-slate-400">{getBatchStudentCount(b._id)} students</span>
                        </div>
                      ))}
                      {batches.length === 0 && <p className="text-xs text-slate-400 italic">No batches yet</p>}
                    </div>
                  </motion.div>

                  {/* Platform Overview */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.52 }}
                    className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                        <Activity className="w-5 h-5 text-emerald-500" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Platform Activity</p>
                        <p className="text-sm font-bold text-slate-700">Key Metrics</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: 'Total Batches', val: batches.length, color: 'bg-cyan-400' },
                        { label: 'Published Exams', val: exams.filter(e => e.isPublished).length || analytics?.totalExams || 0, color: 'bg-violet-400' },
                        { label: 'Attempts / Student', val: analytics && analytics.totalStudents > 0 ? (analytics.totalAttempts / analytics.totalStudents).toFixed(1) : 0, color: 'bg-emerald-400' },
                      ].map((m, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${m.color}`} />
                            <span className="text-xs text-slate-500">{m.label}</span>
                          </div>
                          <span className="text-xs font-bold text-slate-700">{m.val}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* ── TAB 2: MANAGE EXAMS ───────────────────────────────────── */}
            {activeTab === 'exams' && !selectedExamId && (
              <motion.div
                key="exams"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 w-72 focus-within:border-indigo-400 transition-colors">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by title or domain..."
                      className="outline-none text-sm w-full bg-transparent text-slate-700"
                      value={examSearchQuery}
                      onChange={e => setExamSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="text-sm font-medium text-slate-500">
                    Showing {filteredExams.length} Exams
                  </div>
                </div>

                {loadingExams ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-indigo-200 border-t-indigo-600"></div>
                  </div>
                ) : filteredExams.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                    <ShieldAlert className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-800 mb-1">No Exams Found</h3>
                    <p className="text-slate-500 mb-6 text-sm">Create a new exam using our smart AI Generator to get started.</p>
                    <button onClick={() => setShowExamModal(true)} className="btn-primary inline-flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Create First Exam
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredExams.map((exam) => (
                      <motion.div
                        key={exam._id}
                        layout
                        onClick={() => handleViewExamDetails(exam._id)}
                        whileHover={{ y: -3 }}
                        className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-indigo-50 to-transparent rounded-bl-full pointer-events-none" />
                        <div>
                          <div className="flex justify-between items-start gap-4 mb-3">
                            <span className="text-xs font-bold px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full">{exam.domain}</span>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                                exam.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600' :
                                exam.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600' :
                                'bg-rose-50 text-rose-600'
                              }`}>{exam.difficulty}</span>
                              <span className={`w-2 h-2 rounded-full ${exam.isPublished ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                            </div>
                          </div>
                          <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">{exam.title}</h3>
                          <p className="text-slate-500 text-sm line-clamp-2 mb-4">{exam.description || 'No description provided.'}</p>
                        </div>
                        <div className="border-t border-slate-50 pt-4 grid grid-cols-2 gap-3 text-xs text-slate-500 font-medium">
                          <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-slate-400" />{exam.durationMinutes} mins</div>
                          <div className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-slate-400" />{exam.totalQuestions} questions</div>
                          <div className="flex items-center gap-1.5 col-span-2">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(exam.startTime).toLocaleDateString()} – {new Date(exam.endTime).toLocaleDateString()}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── TAB 2b: EXAM DETAILS ─────────────────────────────────── */}
            {activeTab === 'exams' && selectedExamId && (
              <motion.div
                key="exam-details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => { setSelectedExamId(null); setExamDetails(null); }}
                      className="px-4 py-2 rounded-xl hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors font-medium text-sm flex items-center gap-1.5"
                    >
                      ← Back to Exams
                    </button>
                    <div>
                      <h2 className="text-2xl font-bold font-display text-slate-800">{examDetails?.exam?.title}</h2>
                      <div className="flex gap-2 mt-1.5 items-center">
                        <span className="text-xs font-semibold px-2.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">{examDetails?.exam?.domain}</span>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                          examDetails?.exam?.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600' :
                          examDetails?.exam?.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600' :
                          'bg-rose-50 text-rose-600'
                        }`}>{examDetails?.exam?.difficulty}</span>
                      </div>
                    </div>
                  </div>
                  {examDetails?.exam?.isPublished && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-semibold text-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live & Published
                    </div>
                  )}
                </div>

                {loadingExamDetails ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-indigo-200 border-t-indigo-600"></div>
                  </div>
                ) : examDetails && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
                        <div className="absolute top-4 right-4 flex items-center gap-1">
                          <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                          <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider">Live</span>
                        </div>
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Writing Right Now</p>
                        <p className="text-3xl font-extrabold text-slate-800">{examDetails.liveWritersCount}</p>
                        <p className="text-slate-400 text-[10px] mt-1.5 font-medium">Active pending candidates</p>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Total Submissions</p>
                        <p className="text-3xl font-extrabold text-slate-800">{examDetails.takers?.length}</p>
                        <p className="text-slate-400 text-[10px] mt-1.5 font-medium">Completed attempts</p>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Average Score</p>
                        <p className="text-3xl font-extrabold text-slate-800">
                          {examDetails.takers?.length > 0
                            ? `${Math.round(examDetails.takers.reduce((acc, curr) => acc + curr.percentage, 0) / examDetails.takers.length)}%`
                            : 'N/A'}
                        </p>
                        <p className="text-slate-400 text-[10px] mt-1.5 font-medium">Cohort achievement level</p>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Duration & Time</p>
                        <p className="text-xl font-extrabold text-slate-800">{examDetails.exam?.durationMinutes} Mins</p>
                        <p className="text-slate-400 text-[10px] mt-1 truncate font-medium">
                          {new Date(examDetails.exam?.startTime).toLocaleDateString()} – {new Date(examDetails.exam?.endTime).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex border-b border-slate-200">
                      <button
                        onClick={() => setDetailsSubTab('questions')}
                        className={`px-6 py-3 font-semibold text-sm transition-all border-b-2 ${detailsSubTab === 'questions' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                      >
                        AI Questions & Answers ({examDetails.questions?.length})
                      </button>
                      <button
                        onClick={() => setDetailsSubTab('takers')}
                        className={`px-6 py-3 font-semibold text-sm transition-all border-b-2 ${detailsSubTab === 'takers' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                      >
                        Attempted Students ({examDetails.takers?.length})
                      </button>
                    </div>

                    {detailsSubTab === 'questions' && (
                      <div className="space-y-4">
                        {examDetails.questions?.map((q, idx) => (
                          <div key={q._id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                            <div className="flex items-start justify-between gap-4 mb-4">
                              <span className="inline-flex items-center justify-center bg-indigo-50 text-indigo-700 text-xs font-extrabold w-7 h-7 rounded-full shrink-0">{idx + 1}</span>
                              <p className="font-bold text-slate-800 text-lg leading-relaxed flex-1">{q.questionText}</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-11 mb-4">
                              {q.options?.map((opt, oIdx) => {
                                const isCorrect = opt === q.correctAnswer;
                                return (
                                  <div key={oIdx} className={`flex items-center justify-between p-3.5 rounded-xl border font-medium text-sm transition-all ${isCorrect ? 'bg-emerald-50/50 border-emerald-200 text-emerald-800' : 'border-slate-100 bg-slate-50/30 text-slate-700'}`}>
                                    <span>{opt}</span>
                                    {isCorrect && <span className="text-emerald-600 bg-emerald-100/80 px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide">Correct</span>}
                                  </div>
                                );
                              })}
                            </div>
                            {q.explanation && (
                              <div className="pl-11 mt-3">
                                <div className="p-4 bg-indigo-50/40 border border-indigo-100 rounded-xl text-xs leading-relaxed text-slate-600">
                                  <span className="font-bold text-indigo-700 block mb-1">AI Explanation:</span>
                                  {q.explanation}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {detailsSubTab === 'takers' && (
                      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        {examDetails.takers?.length === 0 ? (
                          <div className="p-12 text-center text-slate-500 italic text-sm">No students have attempted this exam yet.</div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold text-xs uppercase">
                                  <th className="py-4 px-6">Student info</th>
                                  <th className="py-4 px-6">Submitted At</th>
                                  <th className="py-4 px-6 text-center">Score achieved</th>
                                  <th className="py-4 px-6">Cheating Violations</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-slate-700">
                                {examDetails.takers.map((tk) => {
                                  const hasViolations = tk.antiCheat?.tabSwitches > 0 || tk.antiCheat?.fullscreenExits > 0;
                                  return (
                                    <tr key={tk._id} className="hover:bg-slate-50/50 transition-colors">
                                      <td className="py-4 px-6">
                                        <div className="font-semibold text-slate-800">{tk.name}</div>
                                        <div className="text-xs text-slate-400 mt-0.5">{tk.email}</div>
                                      </td>
                                      <td className="py-4 px-6 text-sm">{new Date(tk.submittedAt).toLocaleString()}</td>
                                      <td className="py-4 px-6 text-center">
                                        <span className={`inline-block font-extrabold px-3 py-1 rounded-full text-xs ${tk.percentage >= 80 ? 'bg-emerald-50 text-emerald-600' : tk.percentage >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
                                          {tk.score} / {tk.totalQuestions} ({tk.percentage}%)
                                        </span>
                                      </td>
                                      <td className="py-4 px-6">
                                        {hasViolations ? (
                                          <div className="flex flex-wrap gap-1.5">
                                            {tk.antiCheat?.tabSwitches > 0 && (
                                              <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 rounded">🗂️ {tk.antiCheat.tabSwitches} Tab Switches</span>
                                            )}
                                            {tk.antiCheat?.fullscreenExits > 0 && (
                                              <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 rounded">📴 {tk.antiCheat.fullscreenExits} Fullscreen Exits</span>
                                            )}
                                            {tk.antiCheat?.wasAutoSubmitted && (
                                              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-600 border border-amber-100 rounded">⏱️ Auto Submitted</span>
                                            )}
                                          </div>
                                        ) : (
                                          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">✓ No violations</span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}

            {/* ── TAB 3: STUDENTS & RANKS ───────────────────────────────── */}
            {activeTab === 'students' && (
              <motion.div
                key="students"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Student analytics mini-charts */}
                {students.length > 0 && isMounted && (
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                      <SectionHeader eyebrow="Performance" title="Score Distribution" accent="text-cyan-500" />
                      <div className="h-40">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={scoreDistribution} barSize={22} margin={{ top: 2, right: 0, left: -28, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 9 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                            <Bar dataKey="count" name="Students" radius={[5, 5, 0, 0]}>
                              {scoreDistribution.map((e, i) => <Cell key={i} fill={e.fill} />)}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                      <SectionHeader eyebrow="XP Rankings" title="Top 5 by XP" accent="text-amber-500" />
                      <div className="space-y-3 mt-1">
                        {topStudents.map((st, i) => (
                          <div key={st._id} className="flex items-center gap-2">
                            <span className="w-5 text-center text-xs font-bold text-slate-400">#{i + 1}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between mb-0.5">
                                <span className="text-xs font-semibold text-slate-700 truncate">{st.name}</span>
                                <span className="text-xs font-bold text-indigo-600">{st.xp}</span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all duration-700"
                                  style={{ width: `${Math.min(100, (st.xp / (topStudents[0]?.xp || 1)) * 100)}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                      <SectionHeader eyebrow="Overview" title="Student Stats" accent="text-emerald-500" />
                      <div className="space-y-4 mt-2">
                        {[
                          { label: 'Total Students', val: students.length, color: 'bg-indigo-500' },
                          { label: 'With ≥ 1 Attempt', val: students.filter(s => s.totalExams > 0).length, color: 'bg-cyan-500' },
                          { label: 'High Achievers (>80%)', val: students.filter(s => s.averageScore >= 80).length, color: 'bg-emerald-500' },
                          { label: 'Unassigned to Batch', val: students.filter(s => !s.batch).length, color: 'bg-amber-500' },
                        ].map((m, i) => (
                          <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${m.color}`} />
                              <span className="text-xs text-slate-500">{m.label}</span>
                            </div>
                            <span className="text-sm font-bold text-slate-700">{m.val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 w-72 focus-within:border-indigo-400 transition-colors">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by student, email, or skill..."
                      className="outline-none text-sm w-full bg-transparent text-slate-700"
                      value={studentSearchQuery}
                      onChange={e => setStudentSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="text-sm font-medium text-slate-500">
                    Showing {filteredStudents.length} Registered Students
                  </div>
                </div>

                {loadingStudents ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-indigo-200 border-t-indigo-600"></div>
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                    <Users className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-800 mb-1">No Students Registered</h3>
                    <p className="text-slate-500 text-sm">Students will appear here once they register and take quizzes.</p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold text-xs uppercase">
                            <th className="py-4 px-6 text-center w-20">Rank</th>
                            <th className="py-4 px-6">Student Info</th>
                            <th className="py-4 px-6">Assigned Batch</th>
                            <th className="py-4 px-6 text-center">XP Score</th>
                            <th className="py-4 px-6 text-center">Avg. Score</th>
                            <th className="py-4 px-6">Acquired Skills</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {filteredStudents.map((st) => (
                            <tr key={st._id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 px-6 text-center">
                                {st.rank === 1 ? <span title="Gold">🥇</span> : st.rank === 2 ? <span title="Silver">🥈</span> : st.rank === 3 ? <span title="Bronze">🥉</span> : <span className="font-bold text-slate-400 text-sm">#{st.rank}</span>}
                              </td>
                              <td className="py-4 px-6">
                                <div className="font-semibold text-slate-800">{st.name}</div>
                                <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" />{st.email}</div>
                              </td>
                              <td className="py-4 px-6">
                                <select
                                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-indigo-400 font-medium text-slate-700 w-48 transition-colors cursor-pointer"
                                  value={st.batch ? st.batch._id : ''}
                                  onChange={(e) => handleAssignBatch(st._id, e.target.value)}
                                >
                                  <option value="">Unassigned / Public</option>
                                  {batches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                                </select>
                              </td>
                              <td className="py-4 px-6 text-center font-bold text-slate-800">{st.xp} <span className="text-slate-400 text-xs font-medium">XP</span></td>
                              <td className="py-4 px-6 text-center">
                                <span className={`inline-block font-semibold px-2.5 py-1 rounded-full text-xs ${st.averageScore >= 80 ? 'bg-emerald-50 text-emerald-600' : st.averageScore >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
                                  {st.totalExams > 0 ? `${st.averageScore}%` : 'N/A'}
                                </span>
                                <div className="text-[10px] text-slate-400 mt-1">{st.totalExams} attempts</div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="flex flex-wrap gap-1.5 max-w-sm">
                                  {st.skills?.length > 0 ? st.skills.map((skill, idx) => (
                                    <span key={idx} className="text-[10px] font-medium px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">{skill}</span>
                                  )) : <span className="text-xs text-slate-400 italic">No skills yet</span>}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── TAB 4: BATCHES ───────────────────────────────────────── */}
            {activeTab === 'batches' && (
              <motion.div
                key="batches"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {loadingBatches ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-indigo-200 border-t-indigo-600"></div>
                  </div>
                ) : batches.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                    <Layers className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-800 mb-1">No Batches Found</h3>
                    <p className="text-slate-500 text-sm mb-6">Create a batch to place and group registered students.</p>
                    <button onClick={() => setShowBatchModal(true)} className="btn-primary bg-violet-600 hover:bg-violet-700 inline-flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Create First Batch
                    </button>
                  </div>
                ) : selectedBatch ? (
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                      <div>
                        <h3 className="text-2xl font-bold text-slate-800">{selectedBatch.name}</h3>
                        <p className="text-slate-500 text-sm mt-2">{selectedBatch.description || 'No description provided.'}</p>
                      </div>
                      <button
                        onClick={() => setSelectedBatch(null)}
                        className="text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl font-medium transition-colors text-sm"
                      >
                        ← Back to Batches
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold mb-3">Batch members</p>
                        <p className="text-3xl font-bold text-slate-800">{selectedBatchMembers.length}</p>
                        <p className="text-slate-400 text-xs mt-2">Total students in this batch</p>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold mb-3">Average score</p>
                        <p className="text-3xl font-bold text-slate-800">{selectedBatchAverageScore}%</p>
                        <p className="text-slate-400 text-xs mt-2">Average across batch members</p>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <p className="text-slate-400 text-xs uppercase tracking-widest font-semibold mb-3">Total quiz attempts</p>
                        <p className="text-3xl font-bold text-slate-800">{selectedBatchTotalAttempts}</p>
                        <p className="text-slate-400 text-xs mt-2">Attempts by batch members</p>
                      </div>
                    </div>

                    {selectedBatchMembers.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                        <Users className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-slate-800 mb-1">No students assigned yet</h3>
                        <p className="text-slate-500 text-sm">Assign students to this batch to see their performance data.</p>
                      </div>
                    ) : (
                      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold text-xs uppercase">
                                <th className="py-4 px-6">Student</th>
                                <th className="py-4 px-6 text-center">XP</th>
                                <th className="py-4 px-6 text-center">Avg Score</th>
                                <th className="py-4 px-6 text-center">Attempts</th>
                                <th className="py-4 px-6">Skills</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-slate-700">
                              {selectedBatchMembers.map(student => (
                                <tr key={student._id} className="hover:bg-slate-50/50 transition-colors">
                                  <td className="py-4 px-6">
                                    <div className="font-semibold text-slate-800">{student.name}</div>
                                    <div className="text-xs text-slate-400 mt-1">{student.email}</div>
                                  </td>
                                  <td className="py-4 px-6 text-center font-bold text-slate-800">{student.xp}</td>
                                  <td className="py-4 px-6 text-center">
                                    <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${student.averageScore >= 80 ? 'bg-emerald-50 text-emerald-600' : student.averageScore >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
                                      {student.totalExams > 0 ? `${student.averageScore}%` : 'N/A'}
                                    </span>
                                  </td>
                                  <td className="py-4 px-6 text-center">{student.totalExams}</td>
                                  <td className="py-4 px-6">
                                    <div className="flex flex-wrap gap-1.5">
                                      {student.skills?.length > 0 ? student.skills.map((skill, idx) => (
                                        <span key={idx} className="text-[10px] font-medium bg-indigo-50 text-indigo-600 rounded-full px-2 py-0.5">{skill}</span>
                                      )) : <span className="text-xs text-slate-400 italic">No skills</span>}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {batches.map(batch => {
                      const studentCount = getBatchStudentCount(batch._id);
                      return (
                        <motion.div
                          key={batch._id}
                          whileHover={{ y: -4 }}
                          onClick={() => setSelectedBatch(batch)}
                          className="cursor-pointer bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md hover:border-violet-200 transition-all group relative overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-violet-50 to-transparent rounded-bl-full pointer-events-none" />
                          <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center mb-4">
                            <Layers className="w-5 h-5 text-violet-500" />
                          </div>
                          <h3 className="text-lg font-bold text-slate-800 mb-2 truncate group-hover:text-violet-600 transition-colors">{batch.name}</h3>
                          <p className="text-slate-500 text-xs line-clamp-2 min-h-[32px] mb-4">{batch.description || 'No description provided.'}</p>
                          <div className="space-y-2.5 pt-4 border-t border-slate-50 text-xs text-slate-500 font-medium">
                            <div className="flex justify-between items-center">
                              <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-slate-400" /> Students Enrolled:</span>
                              <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">{studentCount} Students</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Created On:</span>
                              <span className="text-slate-400">{new Date(batch.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </main>
      </div>

      {/* ── Create Exam Modal ─────────────────────────────────────────────── */}
      {showExamModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.93, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold font-display text-slate-800 flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <Brain className="text-indigo-600 w-4.5 h-4.5 animate-pulse" />
                </div>
                AI Exam Generator
              </h2>
              <button onClick={() => setShowExamModal(false)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-xl font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateExam} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Title</label>
                  <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition-all text-slate-700 text-sm" value={examForm.title} onChange={e => setExamForm({ ...examForm, title: e.target.value })} placeholder="e.g., Data Structures Quiz" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Domain</label>
                  <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 transition-all text-slate-700 text-sm" value={examForm.domain} onChange={e => setExamForm({ ...examForm, domain: e.target.value })} placeholder="e.g., Computer Science" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description (for AI Context)</label>
                <textarea required rows="3" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-50 resize-none transition-all text-slate-700 text-sm" value={examForm.description} onChange={e => setExamForm({ ...examForm, description: e.target.value })} placeholder="Describe key topics and areas for the AI to generate questions on..." />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Difficulty</label>
                  <select className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 text-slate-700 transition-all text-sm" value={examForm.difficulty} onChange={e => setExamForm({ ...examForm, difficulty: e.target.value })}>
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Duration (mins)</label>
                  <input required type="number" min="1" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 text-slate-700 transition-all text-sm" value={examForm.durationMinutes} onChange={e => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">AI Questions (Max 50)</label>
                  <input required type="number" min="1" max="50" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 text-slate-700 transition-all text-sm" value={examForm.totalQuestions} onChange={e => setExamForm({ ...examForm, totalQuestions: Number(e.target.value) })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Start Time</label>
                  <input required type="datetime-local" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 text-slate-700 transition-all text-sm" value={examForm.startTime} onChange={e => setExamForm({ ...examForm, startTime: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">End Time</label>
                  <input required type="datetime-local" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-400 text-slate-700 transition-all text-sm" value={examForm.endTime} onChange={e => setExamForm({ ...examForm, endTime: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target Batch (Audience)</label>
                <select
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white outline-none focus:border-indigo-400 text-slate-700 transition-all cursor-pointer text-sm"
                  value={examForm.batches && examForm.batches.length > 0 ? examForm.batches[0] : ''}
                  onChange={e => setExamForm({ ...examForm, batches: e.target.value ? [e.target.value] : [] })}
                >
                  <option value="">Public / All Students</option>
                  {batches.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
                </select>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowExamModal(false)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors text-sm">Cancel</button>
                <button type="submit" disabled={isGenerating} className="btn-primary disabled:opacity-50 flex items-center gap-2 px-6 py-2.5">
                  {isGenerating ? (
                    <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div><span>Generating AI Questions...</span></>
                  ) : (
                    <><Plus className="w-4 h-4" /><span>Generate & Create Exam</span></>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ── Create Batch Modal ────────────────────────────────────────────── */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.93, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl border border-slate-100"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold font-display text-slate-800 flex items-center gap-2">
                <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                  <Users className="text-violet-600 w-4.5 h-4.5" />
                </div>
                Create New Cohort
              </h2>
              <button onClick={() => setShowBatchModal(false)} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-xl font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Batch Name</label>
                <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-50 transition-all text-slate-700 text-sm" value={batchForm.name} onChange={e => setBatchForm({ ...batchForm, name: e.target.value })} placeholder="e.g., Full Stack Cohort 2026" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
                <textarea rows="3" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-50 resize-none transition-all text-slate-700 text-sm" value={batchForm.description} onChange={e => setBatchForm({ ...batchForm, description: e.target.value })} placeholder="Give a short overview about the batch students and topics..." />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowBatchModal(false)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors text-sm">Cancel</button>
                <button type="submit" disabled={isCreatingBatch} className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-colors text-sm disabled:opacity-50">
                  {isCreatingBatch ? (
                    <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div><span>Creating Cohort...</span></>
                  ) : (
                    <><Plus className="w-4 h-4" /><span>Create Cohort</span></>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;