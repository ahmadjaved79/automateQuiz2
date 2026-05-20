import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { Brain, Users, FileText, CheckCircle, Plus, LogOut, LayoutDashboard, Calendar, Clock, Award, ShieldAlert, Search, Trophy, Mail, Layers } from 'lucide-react';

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
      fetchBatches(); // Keep batches fetched to assign in student rows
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
        fetchStudents(); // Fetch students to show correct batch enrolment counts
      } else if (activeTab === 'dashboard') {
        fetchAnalytics();
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    
    // Form Validation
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

  // Filtering students
  const filteredStudents = students.filter(st => 
    st.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
    st.email.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
    st.skills.some(skill => skill.toLowerCase().includes(studentSearchQuery.toLowerCase()))
  );

  // Map student count per batch
  const getBatchStudentCount = (batchId) => {
    return students.filter(s => s.batch?._id?.toString() === batchId?.toString()).length;
  };

  const pieData = analytics?.batchPerformance?.map(item => ({
    name: item.name,
    value: item.attempts || item.averageScore || 1
  })) || [];

  const pieColors = ['#8b5cf6', '#38bdf8', '#22c55e', '#fb7185', '#f59e0b', '#a855f7'];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex overflow-hidden" style={{ backgroundImage: 'radial-gradient(circle at top left, rgba(99,102,241,0.16), transparent 26%), radial-gradient(circle at bottom right, rgba(34,197,94,0.14), transparent 25%)' }}>
      {/* Sidebar */}
      <div className="w-72 bg-slate-900/95 border-r border-slate-800 p-6 flex flex-col justify-between shadow-2xl shadow-slate-950/20">
        <div>
          <div className="flex items-center gap-2 text-xl font-display font-bold text-slate-800 mb-10">
            <Brain className="text-primary w-6 h-6" />
            <span>Neuro<span className="text-primary">Admin</span></span>
          </div>
          <nav className="space-y-2">
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'dashboard' ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" /> Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('exams')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'exams' ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-5 h-5" /> Manage Exams
            </button>
            <button 
              onClick={() => setActiveTab('students')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'students' ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Trophy className="w-5 h-5" /> Students & Ranks
            </button>
            <button 
              onClick={() => setActiveTab('batches')} 
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'batches' ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Users className="w-5 h-5" /> Batches
            </button>
          </nav>
        </div>
        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-medium transition-colors">
          <LogOut className="w-5 h-5" /> Log Out
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-10 overflow-y-auto max-h-screen">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-800">Welcome, {user?.name}</h1>
            <p className="text-slate-500">NeuroQuiz AI-Powered Admin Portal.</p>
          </div>
          <div className="flex gap-3">
            {activeTab === 'batches' && (
              <button onClick={() => setShowBatchModal(true)} className="btn-primary bg-indigo-500 hover:bg-indigo-600 flex items-center gap-2">
                <Plus className="w-5 h-5" /> Create Batch
              </button>
            )}
            <button onClick={() => setShowExamModal(true)} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" /> Create AI Exam
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              {/* Stats Cards */}
              {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                  {[
                    { label: 'Total Students', value: analytics.totalStudents, icon: <Users className="text-cyan-400" /> },
                    { label: 'Total Exams', value: analytics.totalExams, icon: <FileText className="text-violet-400" /> },
                    { label: 'Total Attempts', value: analytics.totalAttempts, icon: <CheckCircle className="text-emerald-400" /> },
                    { label: 'Avg Score', value: `${analytics.averageScore}%`, icon: <Trophy className="text-amber-400" /> },
                  ].map((stat, i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, y: 14 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      transition={{ delay: i * 0.07 }} 
                      className="bg-slate-900/85 p-6 rounded-[28px] border border-slate-800 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.9)] flex items-center gap-4"
                    >
                      <div className="p-4 bg-slate-800 rounded-2xl ring-1 ring-slate-700">{stat.icon}</div>
                      <div>
                        <p className="text-slate-400 text-sm uppercase tracking-[0.22em] mb-2">{stat.label}</p>
                        <p className="text-3xl font-bold text-white tracking-tight">{stat.value}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Charts & Analytics */}
              <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_0.9fr] gap-6 mb-8">
                <div className="bg-slate-900/85 border border-slate-800 rounded-[28px] p-6 shadow-[0_30px_60px_-35px_rgba(15,23,42,0.9)]">
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div>
                      <p className="text-sm uppercase tracking-[0.25em] text-cyan-300 font-semibold">Leaderboard Pulse</p>
                      <h2 className="text-2xl font-bold text-white">Batch Performance</h2>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" /> Live insights
                    </span>
                  </div>
                  <div className="h-80 w-full min-w-0">
                    {isMounted && (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 12 }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1', fontSize: 12 }} />
                          <Tooltip cursor={{ fill: 'rgba(148,163,184,0.15)' }} contentStyle={{ backgroundColor: '#0f172a', borderRadius: '14px', border: '1px solid rgba(148,163,184,0.18)', color: '#e2e8f0' }} />
                          <Bar dataKey="averageScore" fill="#38bdf8" radius={[10, 10, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="bg-slate-900/85 border border-slate-800 rounded-[28px] p-6 shadow-[0_30px_60px_-35px_rgba(15,23,42,0.9)]">
                  <div className="mb-6">
                    <p className="text-sm uppercase tracking-[0.25em] text-violet-300 font-semibold">Exam Distribution</p>
                    <h2 className="text-2xl font-bold text-white">Attempts by Batch</h2>
                  </div>
                  <div className="h-80 w-full min-w-0 flex flex-col justify-center">
                    {isMounted && pieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                          <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={56} outerRadius={96} paddingAngle={4} stroke="transparent">
                            {pieData.map((entry, idx) => (
                              <Cell key={`slice-${idx}`} fill={pieColors[idx % pieColors.length]} />
                            ))}
                          </Pie>
                          <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ color: '#cbd5e1', fontSize: '12px', paddingTop: '16px' }} />
                          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '14px', border: '1px solid rgba(148,163,184,0.18)', color: '#e2e8f0' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-slate-400 text-sm">No batch attempt data available yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: MANAGE EXAMS */}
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
                <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 w-72 focus-within:border-primary transition-colors">
                  <Search className="w-5 h-5 text-slate-400" />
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
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : filteredExams.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                  <ShieldAlert className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Exams Found</h3>
                  <p className="text-slate-500 mb-6">Create a new exam using our smart AI Generator to get started.</p>
                  <button onClick={() => setShowExamModal(true)} className="btn-primary inline-flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Create First Exam
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredExams.map((exam) => (
                    <motion.div 
                      key={exam._id} 
                      layout
                      onClick={() => handleViewExamDetails(exam._id)}
                      className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-primary/50 transition-all relative overflow-hidden group cursor-pointer"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-bl-full pointer-events-none transition-transform group-hover:scale-110 duration-300" />
                      <div>
                        <div className="flex justify-between items-start gap-4 mb-3">
                          <div>
                            <span className="text-xs font-semibold px-2.5 py-1 bg-primary/10 text-primary rounded-full">
                              {exam.domain}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                              exam.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600' :
                              exam.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600' :
                              'bg-rose-50 text-rose-600'
                            }`}>
                              {exam.difficulty}
                            </span>
                            <span className={`w-2.5 h-2.5 rounded-full ${exam.isPublished ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} title={exam.isPublished ? "Published" : "Draft"} />
                          </div>
                        </div>

                        <h3 className="text-xl font-bold text-slate-800 mb-2 leading-snug group-hover:text-primary transition-colors">
                          {exam.title}
                        </h3>
                        <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed">
                          {exam.description || 'No description provided.'}
                        </p>
                      </div>

                      <div className="border-t border-slate-50 pt-4 mt-2">
                        <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 font-medium">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span>{exam.durationMinutes} Minutes</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-slate-400" />
                            <span>{exam.totalQuestions} AI Questions</span>
                          </div>
                          <div className="flex items-center gap-2 col-span-2">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <span className="truncate">
                              {new Date(exam.startTime).toLocaleDateString()} - {new Date(exam.endTime).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'exams' && selectedExamId && (
            <motion.div
              key="exam-details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Back Header */}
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
                      <span className="text-xs font-semibold px-2.5 py-0.5 bg-primary/10 text-primary rounded-full">
                        {examDetails?.exam?.domain}
                      </span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                        examDetails?.exam?.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600' :
                        examDetails?.exam?.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600' :
                        'bg-rose-50 text-rose-600'
                      }`}>
                        {examDetails?.exam?.difficulty}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Active Indicator */}
                {examDetails?.exam?.isPublished && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl font-semibold text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Live & Published</span>
                  </div>
                )}
              </div>

              {loadingExamDetails ? (
                <div className="flex items-center justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : examDetails && (
                <>
                  {/* Detailed Stats Row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Live Takers */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
                      <div className="absolute top-4 right-4 flex items-center gap-1">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
                        <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider">Live</span>
                      </div>
                      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Writing Right Now</p>
                      <p className="text-3xl font-extrabold text-slate-800">{examDetails.liveWritersCount}</p>
                      <p className="text-slate-400 text-[10px] mt-1.5 font-medium">Active pending candidates</p>
                    </div>

                    {/* Total Submitted */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Submissions</p>
                      <p className="text-3xl font-extrabold text-slate-800">{examDetails.takers?.length}</p>
                      <p className="text-slate-400 text-[10px] mt-1.5 font-medium">Completed attempts</p>
                    </div>

                    {/* Avg Score */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Average Score</p>
                      <p className="text-3xl font-extrabold text-slate-800">
                        {examDetails.takers?.length > 0 
                          ? `${Math.round(examDetails.takers.reduce((acc, curr) => acc + curr.percentage, 0) / examDetails.takers.length)}%`
                          : 'N/A'
                        }
                      </p>
                      <p className="text-slate-400 text-[10px] mt-1.5 font-medium">Cohort achievement level</p>
                    </div>

                    {/* Duration & Time */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Duration & Time</p>
                      <p className="text-xl font-extrabold text-slate-800">{examDetails.exam?.durationMinutes} Mins</p>
                      <p className="text-slate-400 text-[10px] mt-1 truncate font-medium">
                        Window: {new Date(examDetails.exam?.startTime).toLocaleDateString()} - {new Date(examDetails.exam?.endTime).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Sub Tab Navigation */}
                  <div className="flex border-b border-slate-200">
                    <button 
                      onClick={() => setDetailsSubTab('questions')}
                      className={`px-6 py-3 font-semibold text-sm transition-all border-b-2 ${
                        detailsSubTab === 'questions' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      AI Questions & Answers ({examDetails.questions?.length})
                    </button>
                    <button 
                      onClick={() => setDetailsSubTab('takers')}
                      className={`px-6 py-3 font-semibold text-sm transition-all border-b-2 ${
                        detailsSubTab === 'takers' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Attempted Students ({examDetails.takers?.length})
                    </button>
                  </div>

                  {/* Sub Tab A: Questions & Answers */}
                  {detailsSubTab === 'questions' && (
                    <div className="space-y-4">
                      {examDetails.questions?.map((q, idx) => (
                        <div key={q._id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                          <div className="flex items-start justify-between gap-4 mb-4">
                            <span className="inline-flex items-center justify-center bg-slate-100 text-slate-800 text-xs font-extrabold w-7 h-7 rounded-full shrink-0">
                              {idx + 1}
                            </span>
                            <p className="font-bold text-slate-800 text-lg leading-relaxed flex-1">{q.questionText}</p>
                          </div>
                          
                          {/* Options grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-11 mb-4">
                            {q.options?.map((opt, oIdx) => {
                              const isCorrect = opt === q.correctAnswer;
                              return (
                                <div 
                                  key={oIdx} 
                                  className={`flex items-center justify-between p-3.5 rounded-xl border font-medium text-sm transition-all ${
                                    isCorrect 
                                      ? 'bg-emerald-50/50 border-emerald-300 text-emerald-800 shadow-sm' 
                                      : 'border-slate-100 bg-slate-50/30 text-slate-700'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {isCorrect && (
                                    <span className="text-emerald-600 bg-emerald-100/80 px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide">Correct Option</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Explanation Accordion */}
                          {q.explanation && (
                            <div className="pl-11 mt-3">
                              <div className="p-4 bg-indigo-50/30 border border-indigo-100/50 rounded-xl text-xs leading-relaxed text-slate-600">
                                <span className="font-bold text-indigo-700 block mb-1">AI Explanation:</span>
                                {q.explanation}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Sub Tab B: Student Takers */}
                  {detailsSubTab === 'takers' && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                      {examDetails.takers?.length === 0 ? (
                        <div className="p-12 text-center text-slate-500 italic">
                          No students have attempted this exam yet.
                        </div>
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
                                    <td className="py-4 px-6 text-sm">
                                      {new Date(tk.submittedAt).toLocaleString()}
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                      <span className={`inline-block font-extrabold px-3 py-1 rounded-full text-xs ${
                                        tk.percentage >= 80 ? 'bg-emerald-50 text-emerald-600' :
                                        tk.percentage >= 50 ? 'bg-amber-50 text-amber-600' :
                                        'bg-rose-50 text-rose-600'
                                      }`}>
                                        {tk.score} / {tk.totalQuestions} ({tk.percentage}%)
                                      </span>
                                    </td>
                                    <td className="py-4 px-6">
                                      {hasViolations ? (
                                        <div className="flex flex-wrap gap-1.5">
                                          {tk.antiCheat?.tabSwitches > 0 && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 rounded">
                                              🗂️ {tk.antiCheat.tabSwitches} Tab Switches
                                            </span>
                                          )}
                                          {tk.antiCheat?.fullscreenExits > 0 && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100 rounded">
                                              📴 {tk.antiCheat.fullscreenExits} Fullscreen Exits
                                            </span>
                                          )}
                                          {tk.antiCheat?.wasAutoSubmitted && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-600 border border-amber-100 rounded">
                                              ⏱️ Auto Submitted
                                            </span>
                                          )}
                                        </div>
                                      ) : (
                                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                                          ✓ No violations detected
                                        </span>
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

          {/* TAB 3: STUDENTS & RANKS */}
          {activeTab === 'students' && (
            <motion.div 
              key="students"
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 w-72 focus-within:border-primary transition-colors">
                  <Search className="w-5 h-5 text-slate-400" />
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
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                  <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Students Registered</h3>
                  <p className="text-slate-500">Students will appear here once they register and take quizzes.</p>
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
                            {/* Rank Column */}
                            <td className="py-4 px-6 text-center">
                              {st.rank === 1 ? (
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 text-amber-600 font-bold" title="Gold Medal">🥇</span>
                              ) : st.rank === 2 ? (
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-200 text-slate-600 font-bold" title="Silver Medal">🥈</span>
                              ) : st.rank === 3 ? (
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 font-bold" title="Bronze Medal">🥉</span>
                              ) : (
                                <span className="font-bold text-slate-400">#{st.rank}</span>
                              )}
                            </td>
                            {/* Student Info */}
                            <td className="py-4 px-6">
                              <div className="font-semibold text-slate-800">{st.name}</div>
                              <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><Mail className="w-3.5 h-3.5" /> {st.email}</div>
                            </td>
                            {/* Batch Assignment Dropdown */}
                            <td className="py-4 px-6">
                              <select 
                                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-primary font-medium text-slate-700 w-48 transition-colors cursor-pointer"
                                value={st.batch ? st.batch._id : ''}
                                onChange={(e) => handleAssignBatch(st._id, e.target.value)}
                              >
                                <option value="">Unassigned / Public</option>
                                {batches.map(b => (
                                  <option key={b._id} value={b._id}>{b.name}</option>
                                ))}
                              </select>
                            </td>
                            {/* XP Score */}
                            <td className="py-4 px-6 text-center font-bold text-slate-800">
                              {st.xp} <span className="text-slate-400 text-xs font-medium">XP</span>
                            </td>
                            {/* Average Score */}
                            <td className="py-4 px-6 text-center">
                              <span className={`inline-block font-semibold px-2.5 py-1 rounded-full text-xs ${
                                st.averageScore >= 80 ? 'bg-emerald-50 text-emerald-600 font-bold' :
                                st.averageScore >= 50 ? 'bg-amber-50 text-amber-600 font-medium' :
                                'bg-rose-50 text-rose-600 font-medium'
                              }`}>
                                {st.totalExams > 0 ? `${st.averageScore}%` : 'N/A'}
                              </span>
                              <div className="text-[10px] text-slate-400 mt-1">{st.totalExams} quiz attempts</div>
                            </td>
                            {/* Acquired Skills */}
                            <td className="py-4 px-6">
                              <div className="flex flex-wrap gap-1.5 max-w-sm">
                                {st.skills && st.skills.length > 0 ? st.skills.map((skill, idx) => (
                                  <span key={idx} className="text-[10px] font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                                    {skill}
                                  </span>
                                )) : (
                                  <span className="text-xs text-slate-400 italic">No skills acquired yet</span>
                                )}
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

          {/* TAB 4: BATCHES */}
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
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : batches.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                  <Layers className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Batches Found</h3>
                  <p className="text-slate-500 mb-6">Create a batch to place and group registered students.</p>
                  <button onClick={() => setShowBatchModal(true)} className="btn-primary bg-indigo-500 hover:bg-indigo-600 inline-flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Create First Batch
                  </button>
                </div>
              ) : selectedBatch ? (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">{selectedBatch.name}</h3>
                      <p className="text-slate-500 text-sm mt-2">{selectedBatch.description || 'No description provided for this batch.'}</p>
                    </div>
                    <button
                      onClick={() => setSelectedBatch(null)}
                      className="text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl font-medium transition-colors"
                    >
                      ← Back to Batches
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <p className="text-slate-500 text-xs uppercase tracking-[0.2em] font-semibold mb-3">Batch members</p>
                      <p className="text-3xl font-bold text-slate-800">{selectedBatchMembers.length}</p>
                      <p className="text-slate-400 text-xs mt-2">Total students assigned to this batch</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <p className="text-slate-500 text-xs uppercase tracking-[0.2em] font-semibold mb-3">Average score</p>
                      <p className="text-3xl font-bold text-slate-800">{selectedBatchAverageScore}%</p>
                      <p className="text-slate-400 text-xs mt-2">Average across batch members</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                      <p className="text-slate-500 text-xs uppercase tracking-[0.2em] font-semibold mb-3">Total quiz attempts</p>
                      <p className="text-3xl font-bold text-slate-800">{selectedBatchTotalAttempts}</p>
                      <p className="text-slate-400 text-xs mt-2">Attempts recorded by batch members</p>
                    </div>
                  </div>

                  {selectedBatchMembers.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
                      <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-bold text-slate-800 mb-1">No students assigned yet</h3>
                      <p className="text-slate-500">Assign students to this batch to see their performance data.</p>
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
                                  <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${
                                    student.averageScore >= 80 ? 'bg-emerald-50 text-emerald-600' :
                                    student.averageScore >= 50 ? 'bg-amber-50 text-amber-600' :
                                    'bg-rose-50 text-rose-600'
                                  }`}>
                                    {student.totalExams > 0 ? `${student.averageScore}%` : 'N/A'}
                                  </span>
                                </td>
                                <td className="py-4 px-6 text-center">{student.totalExams}</td>
                                <td className="py-4 px-6">
                                  <div className="flex flex-wrap gap-1.5">
                                    {student.skills?.length > 0 ? student.skills.map((skill, idx) => (
                                      <span key={idx} className="text-[10px] font-medium bg-slate-100 text-slate-600 rounded-full px-2 py-1">
                                        {skill}
                                      </span>
                                    )) : (
                                      <span className="text-xs text-slate-400 italic">No skills yet</span>
                                    )}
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {batches.map(batch => {
                    const studentCount = getBatchStudentCount(batch._id);
                    return (
                      <div
                        key={batch._id}
                        onClick={() => setSelectedBatch(batch)}
                        className="cursor-pointer bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
                      >
                        <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-50/20 rounded-bl-full pointer-events-none group-hover:scale-110 duration-300" />
                        
                        <h3 className="text-lg font-bold text-slate-800 mb-2 truncate group-hover:text-primary transition-colors">
                          {batch.name}
                        </h3>
                        <p className="text-slate-500 text-xs line-clamp-2 min-h-[32px] mb-4 leading-relaxed">
                          {batch.description || 'No description provided.'}
                        </p>
                        
                        <div className="space-y-3 pt-4 border-t border-slate-50 text-xs text-slate-500 font-medium">
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-slate-400" /> Students Enrolled:</span>
                            <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">{studentCount} Students</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-slate-400" /> Created On:</span>
                            <span className="text-slate-400 font-normal">{new Date(batch.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Create Exam Modal */}
      {showExamModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-8 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold font-display text-slate-800 flex items-center gap-2">
                <Brain className="text-primary w-6 h-6 animate-pulse" /> AI Exam Generator
              </h2>
              <button onClick={() => setShowExamModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
            </div>
            
            <form onSubmit={handleCreateExam} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                  <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary transition-colors text-slate-700" value={examForm.title} onChange={e => setExamForm({...examForm, title: e.target.value})} placeholder="e.g., Data Structures Quiz" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Domain</label>
                  <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary transition-colors text-slate-700" value={examForm.domain} onChange={e => setExamForm({...examForm, domain: e.target.value})} placeholder="e.g., Computer Science" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description (for AI Context)</label>
                <textarea required rows="3" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary resize-none transition-colors text-slate-700" value={examForm.description} onChange={e => setExamForm({...examForm, description: e.target.value})} placeholder="Describe key topics and areas for the AI to generate questions on..." />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
                  <select className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary text-slate-700 transition-colors" value={examForm.difficulty} onChange={e => setExamForm({...examForm, difficulty: e.target.value})}>
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Duration (mins)</label>
                  <input required type="number" min="1" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary text-slate-700 transition-colors" value={examForm.durationMinutes} onChange={e => setExamForm({...examForm, durationMinutes: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">AI Questions (Max 50)</label>
                  <input required type="number" min="1" max="50" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary text-slate-700 transition-colors" value={examForm.totalQuestions} onChange={e => setExamForm({...examForm, totalQuestions: Number(e.target.value)})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                  <input required type="datetime-local" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary text-slate-700 transition-colors" value={examForm.startTime} onChange={e => setExamForm({...examForm, startTime: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                  <input required type="datetime-local" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary text-slate-700 transition-colors" value={examForm.endTime} onChange={e => setExamForm({...examForm, endTime: e.target.value})} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Target Batch (Audience)</label>
                <select 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white outline-none focus:border-primary text-slate-700 transition-colors cursor-pointer font-medium"
                  value={examForm.batches && examForm.batches.length > 0 ? examForm.batches[0] : ''}
                  onChange={e => setExamForm({ ...examForm, batches: e.target.value ? [e.target.value] : [] })}
                >
                  <option value="">Public / All Students</option>
                  {batches.map(b => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowExamModal(false)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={isGenerating} className="btn-primary disabled:opacity-50 flex items-center gap-2 px-6 py-2.5">
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Generating AI Questions...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span>Generate & Create Exam</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Create Batch Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-8 rounded-2xl w-full max-w-md shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold font-display text-slate-800 flex items-center gap-2">
                <Users className="text-indigo-500 w-6 h-6" /> Create New Cohort
              </h2>
              <button onClick={() => setShowBatchModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
            </div>
            
            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Batch Name</label>
                <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary transition-colors text-slate-700" value={batchForm.name} onChange={e => setBatchForm({...batchForm, name: e.target.value})} placeholder="e.g., Full Stack Cohort 2026" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea rows="3" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-primary resize-none transition-colors text-slate-700" value={batchForm.description} onChange={e => setBatchForm({...batchForm, description: e.target.value})} placeholder="Give a short overview about the batch students and topics..." />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowBatchModal(false)} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={isCreatingBatch} className="btn-primary bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 flex items-center gap-2 px-6 py-2.5">
                  {isCreatingBatch ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Creating Cohort...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span>Create Cohort</span>
                    </>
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
