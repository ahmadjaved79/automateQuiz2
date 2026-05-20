import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Trophy, FileText, Play, LogOut, TrendingUp, Users,
  LayoutDashboard, Star, Zap, Target, CheckCircle, Clock,
  ArrowRight, Medal, BarChart2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, RadialBarChart, RadialBar, Cell
} from 'recharts';

/* ─── helpers ─────────────────────────────────────────── */
const scoreClass = (p) => p >= 80 ? 'score-high' : p >= 50 ? 'score-mid' : 'score-low';
const rankClass  = (i) => ['rank-1','rank-2','rank-3'][i] ?? 'rank-n';
const rankEmoji  = (i) => ['🥇','🥈','🥉'][i] ?? `#${i+1}`;

const fadeUp = {
  hidden:  { opacity: 0, y: 18 },
  visible: (i=0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.35, ease: 'easeOut' } })
};

/* ─── Sidebar ──────────────────────────────────────────── */
const NAV = [
  { id: 'dashboard',   icon: LayoutDashboard, label: 'Dashboard'       },
  { id: 'exams',       icon: FileText,         label: 'Available Exams' },
  { id: 'results',     icon: Trophy,           label: 'My Results'      },
  { id: 'leaderboard', icon: TrendingUp,       label: 'Leaderboard'    },
];

function Sidebar({ active, setActive, user, logout }) {
  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="px-5 pt-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-slate-900 text-base">
            Neuro<span className="text-indigo-600">Student</span>
          </span>
        </div>
      </div>

      {/* User pill */}
      <div className="px-4 py-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <span className="text-indigo-700 font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 text-sm truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.batch?.name || 'No batch'}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <div className="flex-1 bg-slate-50 rounded-lg px-2.5 py-1.5 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">XP</p>
            <p className="font-bold text-indigo-600 text-sm">{user?.xp ?? 0}</p>
          </div>
          <div className="flex-1 bg-slate-50 rounded-lg px-2.5 py-1.5 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">Badges</p>
            <p className="font-bold text-amber-500 text-sm">{user?.badges?.length ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActive(id)}
            className={`nav-item ${active === id ? 'active' : ''}`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-5 pt-2 border-t border-slate-100">
        <button
          onClick={logout}
          className="nav-item text-rose-500 hover:!bg-rose-50 hover:!text-rose-600 w-full"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </div>
    </div>
  );
}

/* ─── Dashboard Tab ────────────────────────────────────── */
function DashboardTab({ user, results }) {
  const examsCount  = results.length;
  const avgScore    = examsCount ? Math.round(results.reduce((s,r) => s + r.percentage, 0) / examsCount) : 0;
  const bestScore   = examsCount ? Math.max(...results.map(r => r.percentage)) : 0;
  const xpEarned    = user?.xp ?? 0;

  // chart data: last 6 attempts
  const chartData = [...results].slice(-6).map((r, i) => ({
    name: r.exam?.title?.slice(0, 10) || `Exam ${i+1}`,
    score: r.percentage,
  }));

  const radialData = [{ value: avgScore, fill: '#4f46e5' }];

  const STATS = [
    { label: 'Exams Taken',    value: examsCount,     icon: FileText,    color: 'bg-indigo-50 text-indigo-600'  },
    { label: 'Average Score',  value: `${avgScore}%`, icon: BarChart2,   color: 'bg-emerald-50 text-emerald-600'},
    { label: 'Best Score',     value: `${bestScore}%`,icon: Trophy,      color: 'bg-amber-50 text-amber-600'   },
    { label: 'XP Earned',      value: xpEarned,       icon: Zap,         color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible"
        className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold font-display">Hello, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-indigo-200 text-sm">Welcome back to your learning dashboard.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="badge bg-white/20 text-white">
            <Star className="w-3 h-3" /> {user?.batch?.name || 'No Batch'}
          </span>
          <span className="badge bg-white/20 text-white">
            <Medal className="w-3 h-3" /> Level {Math.floor((xpEarned / 200)) + 1}
          </span>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} custom={i} variants={fadeUp} initial="hidden" animate="visible"
            className="stat-card flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Bar chart - recent scores */}
        <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible"
          className="section-card lg:col-span-2">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-indigo-500" /> Recent Performance
          </h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                  formatter={(v) => [`${v}%`, 'Score']}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.score >= 80 ? '#10b981' : entry.score >= 50 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex flex-col items-center justify-center text-slate-300">
              <BarChart2 className="w-10 h-10 mb-2" />
              <p className="text-sm">Take exams to see your progress chart</p>
            </div>
          )}
        </motion.div>

        {/* Overall performance radial */}
        <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible"
          className="section-card flex flex-col items-center justify-center">
          <h3 className="font-semibold text-slate-800 mb-4 self-start flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-500" /> Overall Score
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%"
              startAngle={90} endAngle={-270} data={[{ value: avgScore, fill: '#4f46e5' }]}>
              <RadialBar dataKey="value" cornerRadius={8} background={{ fill: '#f1f5f9' }} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="-mt-10 text-center">
            <p className="text-3xl font-bold text-indigo-600">{avgScore}%</p>
            <p className="text-xs text-slate-400 mt-1">Average across {examsCount} exam{examsCount !== 1 ? 's' : ''}</p>
          </div>

          {/* Mini stats */}
          <div className="mt-6 w-full space-y-2.5">
            {[
              { label: 'Best',    val: bestScore, color: '#10b981' },
              { label: 'Average', val: avgScore,  color: '#4f46e5' },
            ].map(({ label, val, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>{label}</span><span className="font-semibold">{val}%</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${val}%` }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    style={{ height: '100%', background: color, borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent results */}
      {results.length > 0 && (
        <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="section-card">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-500" /> Recent Attempts
          </h3>
          <div className="space-y-2">
            {results.slice(0, 4).map((r, i) => (
              <div key={r._id} className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${scoreClass(r.percentage)}`}>
                    {r.percentage}%
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 text-sm truncate">{r.exam?.title || 'Exam'}</p>
                    <p className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`badge flex-shrink-0 ${scoreClass(r.percentage)}`}>
                  {r.score}/{r.totalQuestions}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

/* ─── Exams Tab ────────────────────────────────────────── */
function ExamsTab({ exams, navigate }) {
  if (exams.length === 0) {
    return (
      <div className="section-card text-center py-16">
        <FileText className="w-12 h-12 text-slate-200 mx-auto mb-3" />
        <h3 className="font-semibold text-slate-600">No Exams Available</h3>
        <p className="text-slate-400 text-sm mt-1">Check back later for new exams.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {exams.map((exam, idx) => {
        const now   = new Date();
        const start = new Date(exam.startTime);
        const end   = new Date(exam.endTime);
        const isLive     = now >= start && now <= end;
        const isUpcoming = now < start;
        const isExpired  = now > end;

        const status = isLive ? 'live' : isUpcoming ? 'upcoming' : 'expired';
        const statusConfig = {
          live:     { label: 'Live Now',  cls: 'bg-emerald-50 text-emerald-700' },
          upcoming: { label: 'Upcoming',  cls: 'bg-blue-50 text-blue-700'       },
          expired:  { label: 'Ended',     cls: 'bg-slate-100 text-slate-500'    },
        };

        return (
          <motion.div key={exam._id} custom={idx} variants={fadeUp} initial="hidden" animate="visible"
            className="exam-card flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <span className={`badge ${statusConfig[status].cls}`}>
                {isLive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                {statusConfig[status].label}
              </span>
              <span className={`badge ${
                exam.difficulty === 'Easy'   ? 'bg-green-50 text-green-700'  :
                exam.difficulty === 'Hard'   ? 'bg-red-50 text-red-700'      :
                'bg-amber-50 text-amber-700'
              }`}>{exam.difficulty}</span>
            </div>

            {/* Title */}
            <h3 className="font-bold text-slate-900 mb-1">{exam.title}</h3>
            <p className="text-slate-500 text-sm mb-4 line-clamp-2">{exam.description}</p>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-2 mb-4 text-xs text-slate-500">
              <div className="bg-slate-50 rounded-lg p-2.5">
                <p className="font-semibold text-slate-700 mb-0.5">Start</p>
                <p>{start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5">
                <p className="font-semibold text-slate-700 mb-0.5">End</p>
                <p>{end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto flex items-center justify-between">
              <span className="text-xs text-slate-400">{exam.totalQuestions} Qs • {exam.durationMinutes}m</span>
              <button
                onClick={() => navigate(`/student/exam/${exam._id}`)}
                disabled={!isLive}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isLive
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                {isLive ? 'Start' : isUpcoming ? 'Locked' : 'Ended'}
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ─── Results Tab ──────────────────────────────────────── */
function ResultsTab({ results, navigate, loading }) {
  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  if (results.length === 0) return (
    <div className="section-card text-center py-16">
      <Trophy className="w-12 h-12 text-slate-200 mx-auto mb-3" />
      <h3 className="font-semibold text-slate-600">No Results Yet</h3>
      <p className="text-slate-400 text-sm mt-1">Take an exam to see your performance.</p>
    </div>
  );

  return (
    <div className="space-y-3">
      {results.map((res, idx) => {
        const hasViolations = res.antiCheatLogs?.tabSwitches > 0 || res.antiCheatLogs?.fullscreenExits > 0;
        return (
          <motion.div key={res._id} custom={idx} variants={fadeUp} initial="hidden" animate="visible"
            className="section-card !p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Score circle */}
            <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 font-bold ${scoreClass(res.percentage)}`}>
              <span className="text-lg leading-none">{res.percentage}%</span>
              <span className="text-[10px] opacity-70">score</span>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="font-bold text-slate-900 truncate">{res.exam?.title || 'Exam'}</h3>
                <span className="badge bg-slate-100 text-slate-600">{res.exam?.domain}</span>
              </div>
              <p className="text-xs text-slate-400 mb-2">
                Submitted {new Date(res.createdAt).toLocaleString()}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {res.antiCheatLogs?.tabSwitches > 0 && (
                  <span className="badge bg-rose-50 text-rose-600">🗂 {res.antiCheatLogs.tabSwitches} Tab Switches</span>
                )}
                {res.antiCheatLogs?.fullscreenExits > 0 && (
                  <span className="badge bg-rose-50 text-rose-600">📴 {res.antiCheatLogs.fullscreenExits} Fullscreen Exits</span>
                )}
                {res.antiCheatLogs?.wasAutoSubmitted && (
                  <span className="badge bg-amber-50 text-amber-600">⏱ Auto Submitted</span>
                )}
                {!hasViolations && (
                  <span className="badge bg-emerald-50 text-emerald-600"><CheckCircle className="w-3 h-3" /> Clean Attempt</span>
                )}
              </div>
            </div>

            {/* Score & button */}
            <div className="flex items-center gap-4 sm:flex-col sm:items-end flex-shrink-0">
              <div className="text-right">
                <p className="text-xl font-bold text-slate-900">{res.score} / {res.totalQuestions}</p>
              </div>
              <button
                onClick={() => navigate(`/student/result/${res._id}`)}
                className="btn-ghost !py-2 !px-3 text-xs whitespace-nowrap"
              >
                Feedback <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ─── Leaderboard Tab ──────────────────────────────────── */
function LeaderboardTab({ data, loading, user }) {
  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  const global = data?.globalLeaderboard || [];
  const batch  = data?.batchLeaderboard  || [];
  const topScorers = data?.topScorers    || [];

  // Bar chart data from global top
  const barData = global.slice(0, 8).map(e => ({
    name: e.name?.split(' ')[0] || 'User',
    avg:  e.avgPercentage,
    best: e.bestPercentage,
  }));

  const myId = user?.id || user?._id;

  return (
    <div className="space-y-6">
      {/* Rank cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Global Rank', value: data?.currentGlobalRank ? `#${data.currentGlobalRank}` : '—', icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Batch Rank',  value: data?.currentBatchRank  ? `#${data.currentBatchRank}`  : '—', icon: Users,      color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Total XP',    value: data?.userStats?.xp ?? user?.xp ?? 0,                         icon: Zap,        color: 'text-amber-600 bg-amber-50' },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} custom={i} variants={fadeUp} initial="hidden" animate="visible"
            className="stat-card flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">{label}</p>
              <p className="text-2xl font-bold text-slate-900">{value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bar chart — avg vs best */}
      {barData.length > 0 && (
        <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible" className="section-card">
          <h3 className="font-semibold text-slate-800 mb-1 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-indigo-500" /> Top Performers — Avg vs Best Score
          </h3>
          <p className="text-xs text-slate-400 mb-4">Comparison of average and best scores for top-ranked students</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} barGap={4} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} unit="%" />
              <Tooltip
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 12 }}
                formatter={(v, n) => [`${v}%`, n === 'avg' ? 'Average' : 'Best']}
              />
              <Bar dataKey="avg"  name="avg"  radius={[4,4,0,0]} fill="#4f46e5" />
              <Bar dataKey="best" name="best" radius={[4,4,0,0]} fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            <span className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-3 rounded bg-indigo-500 inline-block" /> Average</span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Best</span>
          </div>
        </motion.div>
      )}

      {/* Tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Global */}
        <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="section-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">🌐 Global Rankings</h3>
            <span className="badge bg-indigo-50 text-indigo-600">Top 10</span>
          </div>
          {global.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No ranking data yet.</p>
          ) : (
            <div className="space-y-2">
              {global.slice(0, 10).map((e, i) => {
                const isMe = e.userId === myId;
                return (
                  <motion.div key={e.userId || i}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isMe ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'bg-slate-50 hover:bg-slate-100'}`}
                  >
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${rankClass(i)}`}>
                      {rankEmoji(i)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${isMe ? 'text-indigo-700' : 'text-slate-800'}`}>
                        {e.name} {isMe && <span className="text-[10px] font-normal">(you)</span>}
                      </p>
                      <p className="text-[11px] text-slate-400">Best: {e.bestPercentage}%</p>
                    </div>
                    <span className="font-bold text-sm text-slate-700 flex-shrink-0">{e.avgPercentage}%</span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Batch */}
        <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="section-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">🏫 Batch Rankings</h3>
            <span className="badge bg-emerald-50 text-emerald-600">Your Batch</span>
          </div>
          {batch.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">No batch ranking yet.</p>
          ) : (
            <div className="space-y-2">
              {batch.slice(0, 10).map((e, i) => {
                const isMe = e.userId === myId;
                return (
                  <motion.div key={e.userId || i}
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isMe ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'bg-slate-50 hover:bg-slate-100'}`}
                  >
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${rankClass(i)}`}>
                      {rankEmoji(i)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${isMe ? 'text-indigo-700' : 'text-slate-800'}`}>
                        {e.name} {isMe && <span className="text-[10px] font-normal">(you)</span>}
                      </p>
                      <p className="text-[11px] text-slate-400">Avg: {e.avgPercentage}%</p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <span className="font-bold text-sm text-slate-700">{e.avgPercentage}%</span>
                      <div className="w-16 h-1 bg-slate-200 rounded-full mt-1 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${e.avgPercentage}%` }} />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Top scorers */}
      {topScorers.length > 0 && (
        <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="section-card">
          <h3 className="font-semibold text-slate-800 mb-4">⭐ Recent High Achievers</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {topScorers.slice(0, 6).map((item, i) => (
              <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-xl p-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {i + 1}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate">{item.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{item.exam} • {item.batch}</p>
                </div>
                <span className={`badge ml-auto flex-shrink-0 ${scoreClass(item.percentage)}`}>{item.percentage}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

/* ─── Page header ──────────────────────────────────────── */
const PAGE_TITLES = {
  dashboard:   { title: 'Dashboard',       sub: 'Your learning overview' },
  exams:       { title: 'Available Exams', sub: 'Pick a challenge and start'  },
  results:     { title: 'My Results',      sub: 'Review your past attempts'   },
  leaderboard: { title: 'Leaderboard',     sub: 'See how you rank globally'   },
};

/* ─── Main component ───────────────────────────────────── */
export default function StudentDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [exams, setExams]         = useState([]);
  const [results, setResults]     = useState([]);
  const [leaderboard, setLeaderboard] = useState(null);

  const [loadingExams, setLoadingExams]         = useState(false);
  const [loadingResults, setLoadingResults]     = useState(false);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  /* fetch exams */
  useEffect(() => {
    if (activeTab !== 'exams' && activeTab !== 'dashboard') return;
    setLoadingExams(true);
    api.get('/student/exams')
      .then(r => setExams(r.data))
      .catch(() => {})
      .finally(() => setLoadingExams(false));
  }, [activeTab]);

  /* fetch results */
  useEffect(() => {
    if (activeTab !== 'results' && activeTab !== 'dashboard') return;
    setLoadingResults(true);
    api.get('/student/results')
      .then(r => setResults(r.data))
      .catch(() => {})
      .finally(() => setLoadingResults(false));
  }, [activeTab]);

  /* fetch leaderboard */
  useEffect(() => {
    if (activeTab !== 'leaderboard') return;
    setLoadingLeaderboard(true);
    api.get('/student/leaderboard')
      .then(r => setLeaderboard(r.data))
      .catch(() => {})
      .finally(() => setLoadingLeaderboard(false));
  }, [activeTab]);

  const { title, sub } = PAGE_TITLES[activeTab];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Fixed sidebar */}
      <Sidebar active={activeTab} setActive={setActiveTab} user={user} logout={logout} />

      {/* Scrollable main area */}
      <div className="main-content">
        {/* Top bar */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 30,
          background: 'rgba(248,250,252,0.95)', backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #e2e8f0', padding: '14px 28px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <div>
            <h2 style={{ margin: 0, fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#0f172a' }}>{title}</h2>
            <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>{sub}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.75rem', background: '#eef2ff', color: '#4f46e5', padding: '4px 12px', borderRadius: 99, fontWeight: 600 }}>
              ⚡ {user?.xp ?? 0} XP
            </span>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.85rem' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '28px', maxWidth: 1100, margin: '0 auto' }}>
          <AnimatePresence mode="wait">
            <motion.div key={activeTab}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}>
              {activeTab === 'dashboard' && (
                <DashboardTab user={user} results={results} />
              )}
              {activeTab === 'exams' && (
                <ExamsTab exams={exams} navigate={navigate} />
              )}
              {activeTab === 'results' && (
                <ResultsTab results={results} navigate={navigate} loading={loadingResults} />
              )}
              {activeTab === 'leaderboard' && (
                <LeaderboardTab data={leaderboard} loading={loadingLeaderboard} user={user} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}