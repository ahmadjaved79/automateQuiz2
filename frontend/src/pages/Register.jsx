import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [emojiFace, setEmojiFace] = useState('✨');
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const handleCursorMove = (event) => {
    const { clientX, currentTarget } = event;
    const rect = currentTarget.getBoundingClientRect();
    const position = (clientX - rect.left) / rect.width;
    setPointer({ x: clientX, y: event.clientY });
    if (position < 0.33) setEmojiFace('😊');
    else if (position < 0.66) setEmojiFace('🤩');
    else setEmojiFace('🚀');
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData.name, formData.email, formData.password, formData.role);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-100 via-white to-emerald-100 p-4 relative overflow-hidden" onMouseMove={handleCursorMove}>
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/20 blur-[100px] rounded-full"></div>
      <div className="absolute top-16 right-8 hidden md:block w-44 h-44 rounded-3xl overflow-hidden shadow-2xl">
        <img src="https://media.giphy.com/media/RP6Qz8XGlem0g/giphy.gif" alt="Signup animation" className="w-full h-full object-cover" />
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
          <h2 className="text-3xl font-bold font-display text-slate-800">Create Account</h2>
          <p className="text-slate-500 mt-2">Join the next-gen AI learning platform</p>
        </div>

        {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-6 text-sm text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input 
              type="email" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
            <select 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all bg-white"
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option> {/* Normally hidden or secured with secret code */}
            </select>
          </div>
          <button type="submit" className="w-full btn-primary py-3 text-lg mt-4">
            Sign Up
          </button>
        </form>

        <p className="text-center mt-6 text-slate-600">
          Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Log in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
