import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [emojiFace, setEmojiFace] = useState('🕹️'); // Added emoji face state
  const [pointer, setPointer] = useState({ x: 0, y: 0 }); // Added pointer state

  const handleCursorMove = (event) => {
    const { clientX, currentTarget } = event;
    const rect = currentTarget.getBoundingClientRect();
    const position = (clientX - rect.left) / rect.width;
    setPointer({ x: clientX, y: event.clientY });
    if (position < 0.33) setEmojiFace('😄');
    else if (position < 0.66) setEmojiFace('😎');
    else setEmojiFace('🤩');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-100 via-white to-emerald-100 p-4 relative overflow-hidden" onMouseMove={handleCursorMove}>
      {/* Decorative blobs */}
      <div className="absolute top-[-24%] left-[-12%] w-[52%] h-[52%] bg-sky-300/30 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-22%] right-[-14%] w-[48%] h-[48%] bg-emerald-300/30 blur-[110px] rounded-full"></div>
      <div className="absolute top-16 right-10 hidden md:block w-44 h-44 rounded-3xl overflow-hidden shadow-2xl">
        <img src="https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif" alt="Quiz animation" className="w-full h-full object-cover" />
      </div>
      <motion.div
        animate={{ x: pointer.x - 24, y: pointer.y - 24 }}
        transition={{ type: 'spring', stiffness: 250, damping: 20 }}
        className="floating-emoji fixed z-50"
        style={{ width: 48, height: 48 }}
      >
        {emojiFace}
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card w-full max-w-md p-8 rounded-2xl relative z-10"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold font-display text-slate-800">Welcome Back</h2>
          <p className="text-slate-500 mt-2">Log in to your account to continue</p>
        </div>

        {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-6 text-sm text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input 
              type="email" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="w-full btn-primary py-3 text-lg mt-2">
            Sign In
          </button>
        </form>

        <p className="text-center mt-6 text-slate-600">
          Don't have an account? <Link to="/register" className="text-primary font-semibold hover:underline">Register</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
