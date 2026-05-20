import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Brain, Shield, BarChart3, Clock, ArrowRight, CheckCircle2, 
  ChevronDown, Compass, Target, Send, Users, Sparkles, Award
} from 'lucide-react';

const LandingPage = () => {
  const [activeFaq, setActiveFaq] = useState(null);
  
  // MCQ Dynamic Live Demo Simulation
  const [demoIdx, setDemoIdx] = useState(0);
  const [demoPhase, setDemoPhase] = useState('generating'); // generating | options | evaluating | resolved
  
  const demoQuestions = [
    {
      domain: "Computer Science",
      difficulty: "Medium",
      q: "Which data structure operates on a Last In First Out (LIFO) model?",
      opts: ["Queue", "Stack", "Array", "Linked List"],
      ans: "Stack",
      exp: "A stack operates on LIFO because the last element inserted is the first one retrieved (like a stack of plates)."
    },
    {
      domain: "Web Development",
      difficulty: "Easy",
      q: "Which HTML5 element is used to display autonomous vector graphics?",
      opts: ["<image>", "<canvas>", "<svg>", "<paint>"],
      ans: "<svg>",
      exp: "<svg> is an XML-based element used to define 2D vector graphics that scale infinitely without pixelation."
    },
    {
      domain: "Machine Learning",
      difficulty: "Hard",
      q: "Which optimization method updates parameters after every single training example?",
      opts: ["Batch Gradient Descent", "Stochastic Gradient Descent", "Adam Optimizer", "RMSProp"],
      ans: "Stochastic Gradient Descent",
      exp: "Stochastic Gradient Descent (SGD) calculates gradients and updates weights per individual training specimen."
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      // Step through mock lifecycle phases
      setDemoPhase(current => {
        if (current === 'generating') return 'options';
        if (current === 'options') return 'evaluating';
        if (current === 'evaluating') return 'resolved';
        // If resolved, cycle to next question after delay
        setTimeout(() => {
          setDemoIdx(prev => (prev + 1) % demoQuestions.length);
          setDemoPhase('generating');
        }, 1500);
        return 'resolved';
      });
    }, 2500);

    return () => clearInterval(timer);
  }, []);

  const faqs = [
    {
      q: "How does the AI generate questions?",
      a: "Our system integrates directly with state-of-the-art Large Language Models via secure APIs. Once you input a topic, domain, and description, our intelligent agent drafts unique multiple-choice questions, options, and comprehensive logical explanations in seconds."
    },
    {
      q: "What anti-cheating mechanisms are active?",
      a: "We maintain highly strict quiz environments. The platform locks students into active full-screen environments, tracks and counts browser tab-switching events in real-time, disables copy-paste shortcuts, and auto-submits assessments if persistent violations occur."
    },
    {
      q: "Can I assign exams to specific cohorts?",
      a: "Absolutely! Admins can create distinct batches (cohorts) and assign enrolled students to them. During exam generation, you select the target audience batch so only authorized students can retrieve and complete that paper."
    },
    {
      q: "Is there instant feedback for students?",
      a: "Yes! As soon as the student submits their exam, our AI pipeline calculates achievements and aggregates customized diagnostics feedback (strengths, weaknesses, suggestions) to promote rapid student growth."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden relative font-sans">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[130px] rounded-full pointer-events-none"></div>
      <div className="absolute top-[40%] right-[-10%] w-[45%] h-[45%] bg-purple-500/10 blur-[130px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/70 border-b border-white/5">
        <div className="flex items-center justify-between px-6 md:px-12 py-5 max-w-7xl mx-auto">
          <div className="flex items-center gap-2.5 text-2xl font-display font-black tracking-tight">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-600/30">
              <Brain className="text-white w-6 h-6 animate-pulse" />
            </div>
            <span>Neuro<span className="text-indigo-500">Quiz</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#mission" className="hover:text-white transition-colors">Our Mission</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#faqs" className="hover:text-white transition-colors">FAQs</a>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="px-5 py-2 text-sm font-bold text-slate-300 hover:text-white transition-colors">Log In</Link>
            <Link to="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-1.5 hover:scale-105 duration-200">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Hero Copy */}
        <div className="lg:col-span-7 space-y-8 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Next-Generation Assessment Engine
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-black leading-[1.08] tracking-tight">
            The Future of <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 drop-shadow-[0_2px_10px_rgba(99,102,241,0.2)]">
              AI-Powered Exams
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl leading-relaxed">
            Secure, cohort-targeted, and intelligent examination suite. Instantly generate robust MCQ assessments using state-of-the-art models, protect testing integrity with anti-cheat tools, and supercharge growth with instant, personalized feedback.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link to="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold shadow-xl shadow-indigo-600/35 transition-all flex items-center gap-2 text-base hover:scale-105 duration-200">
              Start Free Today <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#how-it-works" className="px-6 py-4 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white rounded-xl font-bold text-base transition-colors">
              See How It Works
            </a>
          </div>
        </div>

        {/* Hero Interactive Simulation (Antigravity-style MCQ Visual Demo) */}
        <div className="lg:col-span-5 flex justify-center z-10">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-md bg-slate-900/80 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-md relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
            
            {/* Header */}
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Live Demo Engine</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded-md">
                {demoQuestions[demoIdx].domain}
              </span>
            </div>

            {/* Question Card */}
            <div className="space-y-4">
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Question Preview</p>
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={demoIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4 min-h-[220px] flex flex-col justify-between"
                >
                  <p className="text-lg font-bold text-white leading-relaxed">
                    {demoPhase === 'generating' ? (
                      <span className="italic text-indigo-400 animate-pulse flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" /> Generating original MCQ question...
                      </span>
                    ) : (
                      demoQuestions[demoIdx].q
                    )}
                  </p>

                  {/* Options */}
                  <div className="space-y-2 pt-2">
                    {demoQuestions[demoIdx].opts.map((opt, oIdx) => {
                      const isCorrect = opt === demoQuestions[demoIdx].ans;
                      const showAsEvaluating = demoPhase === 'evaluating' && isCorrect;
                      const showAsResolved = demoPhase === 'resolved' && isCorrect;
                      
                      return (
                        <div 
                          key={oIdx}
                          className={`p-3.5 rounded-xl border text-sm font-medium transition-all duration-300 ${
                            demoPhase === 'generating' ? 'opacity-20 border-white/5' :
                            showAsResolved ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' :
                            showAsEvaluating ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 animate-pulse' :
                            'border-white/5 bg-slate-950/40 text-slate-400'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span>{opt}</span>
                            {showAsResolved && (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Status footer inside card */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-500 font-semibold">
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> 60s
                </div>
                <div>
                  {demoPhase === 'generating' && "Preparing dataset..."}
                  {demoPhase === 'options' && "Publishing distractors..."}
                  {demoPhase === 'evaluating' && "AI Evaluating Key..."}
                  {demoPhase === 'resolved' && "Verification complete!"}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* HOW OUR SYSTEM GIVES MCQS SECTION */}
      <section id="how-it-works" className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24 border-t border-white/5">
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-20">
          <h2 className="text-indigo-400 text-xs font-bold uppercase tracking-widest">MCQ Automation Pipeline</h2>
          <h3 className="text-4xl md:text-5xl font-display font-black leading-tight">
            How Our System Generates and Delivers MCQs
          </h3>
          <p className="text-slate-400 text-base leading-relaxed">
            From raw descriptions to secure, instant exam results. Here is the step-by-step pipeline of how our platform facilitates cohort-based, cheating-proof automated examinations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            {
              step: "01",
              title: "AI Question Generation",
              desc: "Provide a simple topic description. Our AI processes the concept and instantly drafts high-grade multiple choice questions with realistic options and complete logical keys.",
              color: "text-indigo-400",
              bgColor: "bg-indigo-500/10"
            },
            {
              step: "02",
              title: "Cohort Restrictions",
              desc: "Assign the generated paper specifically to dedicated batches. Students outside of the selected batch are immediately locked out on the database layer to ensure tight scope security.",
              color: "text-purple-400",
              bgColor: "bg-purple-500/10"
            },
            {
              step: "03",
              title: "Full-Lock Environment",
              desc: "Our student interface locks the testing page. It detects and increments browser tab-switching, tab visibility breaches, fullscreen exits, and blocks copy-paste commands.",
              color: "text-pink-400",
              bgColor: "bg-pink-500/10"
            },
            {
              step: "04",
              title: "Instant AI Diagnostics",
              desc: "Upon submission, our AI scans performance metrics, drafts tailored reports detailing strengths and weaknesses, awards badge accomplishments, and computes new ranks.",
              color: "text-emerald-400",
              bgColor: "bg-emerald-500/10"
            }
          ].map((pipeline, i) => (
            <div key={i} className="bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6 hover:border-white/10 hover:bg-slate-900/60 transition-all group relative">
              <span className={`text-4xl font-extrabold ${pipeline.color} block`}>{pipeline.step}</span>
              <h4 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors">{pipeline.title}</h4>
              <p className="text-sm text-slate-400 leading-relaxed">{pipeline.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* VISION & MISSION SECTION */}
      <section id="mission" className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24 border-t border-white/5 bg-slate-900/20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Mission */}
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
              <Compass className="w-8 h-8" />
            </div>
            <h3 className="text-3xl font-display font-black tracking-tight">Our Mission</h3>
            <h4 className="text-xl font-semibold text-slate-200">
              Empowering educators, eliminating assessment administrative friction, and fostering deep student self-awareness.
            </h4>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              Traditional testing is broken. High friction in generating papers, massive administration complexity, and boring generic scores that offer zero path for student development. Our mission is to automate the overhead, enforce strict, fair testing security, and output dynamic educational diagnostics that act as structured learning guidelines.
            </p>
          </div>

          {/* Vision */}
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center justify-center p-3 bg-purple-500/10 rounded-2xl text-purple-400">
              <Target className="w-8 h-8" />
            </div>
            <h3 className="text-3xl font-display font-black tracking-tight">Our Vision</h3>
            <h4 className="text-xl font-semibold text-slate-200">
              Democratizing cohort-level student analytics and building autonomous, growth-oriented classrooms.
            </h4>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              We envision a future where exams are no longer feared as high-stakes stress traps, but rather integrated as smart check-points for personal growth. By combining automated generative engines, anti-cheating, and XP gamification, we help institutions manage distinct batches and provide every student with personalized, gamified milestones to reach their full potential.
            </p>
          </div>
        </div>
      </section>

      {/* PLATFORM FEATURES */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-24 border-t border-white/5">
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-20">
          <h2 className="text-indigo-400 text-xs font-bold uppercase tracking-widest">Premium Features</h2>
          <h3 className="text-4xl md:text-5xl font-display font-black leading-tight">
            Comprehensive Suite for Academic Integrity
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: <Brain className="w-8 h-8 text-indigo-400"/>, 
              title: "AI Generation", 
              desc: " educators describe key topics and concepts. The generator handles options creation and builds rich logical answer explanations automatically." 
            },
            { 
              icon: <Shield className="w-8 h-8 text-purple-400"/>, 
              title: "Cohort Level Restrictions", 
              desc: "Organize students into distinct cohorts and target exams strictly to specific batches. Prevents outer candidates from retrieving protected papers." 
            },
            { 
              icon: <Award className="w-8 h-8 text-pink-400"/>, 
              title: "Gamified XP Leaderboard", 
              desc: "Students receive points, acquire gold/silver/bronze ranks, and earn skills achievements. Healthy competition driving engagement." 
            }
          ].map((feature, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -5 }}
              className="bg-slate-900/60 border border-white/5 rounded-3xl p-8 text-left hover:border-white/10 transition-all shadow-sm"
            >
              <div className="bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQS SECTION */}
      <section id="faqs" className="relative z-10 max-w-4xl mx-auto px-6 py-24 border-t border-white/5">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-indigo-400 text-xs font-bold uppercase tracking-widest">Support Core</h2>
          <h3 className="text-4xl font-display font-black">Frequently Asked Questions</h3>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = activeFaq === i;
            return (
              <div 
                key={i} 
                className="bg-slate-900/40 border border-white/5 rounded-2xl overflow-hidden transition-all duration-300"
              >
                <button 
                  onClick={() => setActiveFaq(isOpen ? null : i)}
                  className="w-full p-6 text-left flex justify-between items-center font-bold text-slate-100 hover:text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180 text-indigo-400' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-6 text-slate-400 text-sm leading-relaxed border-t border-white/5 pt-4">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* PRE-FOOTER CTA SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/5 text-center">
        <div className="bg-gradient-to-r from-indigo-900/40 via-purple-900/20 to-indigo-900/40 border border-indigo-500/20 rounded-[40px] p-12 md:p-20 space-y-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-indigo-600/[0.03] pointer-events-none" />
          <h3 className="text-4xl md:text-6xl font-display font-black leading-tight max-w-4xl mx-auto">
            Ready to Supercharge Academic Performance?
          </h3>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            Create automated AI examinations, enforce tight cheating regulations, and provide detailed growth insights instantly.
          </p>
          <div className="flex justify-center pt-4">
            <Link to="/register" className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold shadow-xl shadow-indigo-600/35 transition-all text-base flex items-center gap-1.5 hover:scale-105 duration-200">
              Get Started for Free <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/5 bg-slate-950 py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-12 text-left">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-display font-bold">
              <Brain className="text-indigo-500 w-6 h-6" />
              <span>Neuro<span className="text-indigo-500">Quiz</span></span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Automated AI assessments, multi-batch constraints, real-time cheat warnings, and instant gamified rankings. Built with premium educational methodologies.
            </p>
          </div>

          {/* Quick links */}
          <div className="space-y-4">
            <h5 className="font-bold text-white text-sm tracking-wider uppercase">Navigation</h5>
            <ul className="space-y-2 text-slate-400 text-xs font-semibold">
              <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              <li><a href="#mission" className="hover:text-white transition-colors">Our Mission</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#faqs" className="hover:text-white transition-colors">FAQs</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h5 className="font-bold text-white text-sm tracking-wider uppercase">Platform Scope</h5>
            <ul className="space-y-2 text-slate-400 text-xs font-semibold">
              <li><Link to="/login" className="hover:text-white transition-colors">Student Log In</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Academic Sign Up</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Integrity</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Shield</a></li>
            </ul>
          </div>

          {/* Newsletter / Contact */}
          <div className="space-y-4">
            <h5 className="font-bold text-white text-sm tracking-wider uppercase">Stay Updated</h5>
            <p className="text-slate-400 text-xs leading-relaxed">
              Subscribe to get details about new security algorithms, AI model integrations, and performance statistics.
            </p>
            <form onSubmit={e => e.preventDefault()} className="flex gap-2">
              <input required type="email" placeholder="Enter your email" className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl outline-none focus:border-indigo-500 text-xs transition-colors" />
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 p-2.5 rounded-xl transition-colors shrink-0">
                <Send className="w-4 h-4 text-white" />
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-12 mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 font-semibold gap-4">
          <p>© 2026 NeuroQuiz Platform. Developed with advanced AI pipelines.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-white transition-colors">Discord</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
