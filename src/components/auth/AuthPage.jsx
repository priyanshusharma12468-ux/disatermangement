import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  HeartHandshake, 
  User, 
  Lock, 
  Mail, 
  Phone, 
  MapPin, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  LockKeyhole
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser, registerUser, currentUser, logoutUser } = useAuth();
  const destination = location.state?.from?.pathname || '/';

  const [mode, setMode] = useState('login'); 
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [loginForm, setLoginForm] = useState({
    identifier: '',
    password: '',
  });

  const [signupForm, setSignupForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: 'Chandigarh',
    password: '',
    isVolunteer: true,
  });

  if (currentUser) {
    return (
      <div className="max-w-md mx-auto my-8 p-6 bg-white/95 rounded-3xl border border-slate-200/90 shadow-lg text-center space-y-4 animate-fade-up">
        <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto shadow-xs border border-red-100">
          <User size={30} />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Authenticated Profile
          </span>
          <h2 className="text-xl font-bold text-slate-900">{currentUser.name}</h2>
          <p className="text-xs text-slate-500 font-medium">{currentUser.email || currentUser.phone}</p>
          <p className="text-[11px] text-slate-400">City: {currentUser.city} · Member since {currentUser.joinedAt}</p>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <button
            onClick={() => navigate('/')}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            <span>Go to Dashboard</span>
            <ArrowRight size={14} />
          </button>
          <button
            onClick={logoutUser}
            className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            Sign Out of Account
          </button>
        </div>
      </div>
    );
  }

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!loginForm.identifier.trim()) {
      setError('Please enter your email or mobile number.');
      return;
    }
    if (!loginForm.password.trim()) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      loginUser({
        name: loginForm.identifier.includes('@') ? loginForm.identifier.split('@')[0] : 'Citizen User',
        email: loginForm.identifier.includes('@') ? loginForm.identifier : `${loginForm.identifier}@safer.gov.in`,
        phone: !loginForm.identifier.includes('@') ? loginForm.identifier : '9876543210',
        role: 'citizen',
      });
      setIsSubmitting(false);
      setSuccessMsg('Signed in successfully! Redirecting…');
      setTimeout(() => navigate(destination, { replace: true }), 400);
    }, 400);
  };

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!signupForm.name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(signupForm.phone.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (signupForm.password.length < 6) {
      setError('Password should be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      registerUser(signupForm);
      setIsSubmitting(false);
      setSuccessMsg('Account registered successfully! Redirecting…');
      setTimeout(() => navigate(destination, { replace: true }), 400);
    }, 500);
  };

  return (
    <div className="max-w-5xl mx-auto my-6 sm:my-10 animate-fade-up grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-12 items-center">

      <div className="text-center lg:text-left space-y-3">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center shadow-md shadow-red-500/20 group-hover:scale-105 transition">
            <HeartHandshake size={22} className="stroke-2" />
          </div>
          <span className="text-xl font-black text-slate-900 tracking-tight">SAFER INDIA</span>
        </Link>
        <p className="text-sm text-slate-600 font-medium max-w-md mx-auto lg:mx-0">
          A clear place to check local conditions, find nearby services and share an incident report.
        </p>
        <div className="hidden lg:block mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 leading-relaxed">In an immediate emergency, call <a href="tel:112" className="font-bold text-red-700 underline">112</a>. This site cannot dispatch emergency responders.</div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 space-y-5">
        <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">SAFER INDIA account</p><h1 className="mt-1 text-xl font-bold text-slate-950">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="mt-1 text-sm text-slate-600">Sign in to access saved reports and services.</p></div>
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">Demo sign-in stores your profile in this browser. It does not verify credentials with a server.</p>
        
        {location.state?.from && (
          <div className="p-3 bg-amber-50 border border-amber-200/70 rounded-2xl flex items-center gap-2.5 text-xs text-amber-900 font-semibold animate-slide-up">
            <LockKeyhole size={16} className="text-amber-600 shrink-0" />
            <span>Please sign in or create an account to access that feature.</span>
          </div>
        )}

        <div className="flex h-10 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/70">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 h-8 rounded-xl text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            className={`flex-1 h-8 rounded-xl text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-3.5 py-2 text-xs text-red-700 font-semibold animate-slide-up">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-xs text-emerald-700 font-bold flex items-center gap-2 animate-slide-up">
            <CheckCircle2 size={15} />
            <span>{successMsg}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                Email or Mobile Number
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                  placeholder="e.g. 9876543210 or citizen@email.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 placeholder:font-normal placeholder:text-slate-400 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Password
                </label>
                <span className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer">
                  Forgot?
                </span>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter your account password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 placeholder:font-normal placeholder:text-slate-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-500/20 active:scale-95 transition flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Authenticating…' : 'Sign In'}</span>
              <ArrowRight size={14} />
            </button>

          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignupSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                Full Name *
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={signupForm.name}
                  onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10 placeholder:font-normal placeholder:text-slate-400 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    maxLength={10}
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value.replace(/\D/g, '') })}
                    placeholder="10-digit number"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-red-500 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  City / State
                </label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={signupForm.city}
                    onChange={(e) => setSignupForm({ ...signupForm, city: e.target.value })}
                    placeholder="City name"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-red-500 transition"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                Create Password *
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={signupForm.password}
                  onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                  placeholder="At least 6 characters"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:border-red-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-red-50/50 border border-red-100 cursor-pointer text-xs select-none">
              <input
                type="checkbox"
                checked={signupForm.isVolunteer}
                onChange={(e) => setSignupForm({ ...signupForm, isVolunteer: e.target.checked })}
                className="mt-0.5 rounded text-red-600 focus:ring-red-500"
              />
              <span className="text-slate-700 font-medium">
                Register as a <strong>Community Relief Volunteer</strong> to receive disaster assist alerts nearby.
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-500/20 active:scale-95 transition flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Creating Account…' : 'Register Account'}</span>
              <ArrowRight size={14} />
            </button>
          </form>
        )}

      </div>

      <div className="text-center mt-4 lg:col-span-2">
        <Link to="/" className="text-xs font-semibold text-slate-400 hover:text-slate-700 transition">
          Continue as Guest Visitor ➔
        </Link>
      </div>

    </div>
  );
}
