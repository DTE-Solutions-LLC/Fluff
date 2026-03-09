import React, { useState } from 'react';
import { Loader2, Mail, Lock, User, ArrowRight, AlertCircle, Eye, EyeOff, Zap, CheckCircle2 } from 'lucide-react';

import { auth, googleProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword } from '../firebase';
import { updateProfile, AuthError } from 'firebase/auth';

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Removed direct initialization since we import it from ../firebase

  // Improved error message handler
  const getErrorMessage = (error: AuthError): string => {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please sign in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/operation-not-allowed':
        return 'Email/password accounts are not enabled. Please contact support.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Please contact support.';
      case 'auth/user-not-found':
        return 'No account found with this email. Please sign up first.';
      case 'auth/wrong-password':
        return 'Incorrect password. Please try again.';
      case 'auth/invalid-credential':
        return 'Invalid email or password. Please check your credentials.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      case 'auth/popup-closed-by-user':
        return 'Sign-in popup was closed. Please try again.';
      default:
        return error.message || 'Authentication failed. Please try again.';
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    setSuccess(false);
    
    try {
      await signInWithPopup(auth, googleProvider);
      setSuccess(true);
      setTimeout(() => onLoginSuccess(), 800);
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError));
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);
    
    // Client-side validation
    if (!isLogin && name.trim().length < 2) {
      setError('Please enter your full name.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }
    
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (userCredential.user && name.trim()) {
          await updateProfile(userCredential.user, {
            displayName: name.trim()
          });
        }
      }
      setSuccess(true);
      setTimeout(() => onLoginSuccess(), 800);
    } catch (err) {
      const authError = err as AuthError;
      setError(getErrorMessage(authError));
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setSuccess(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-start sm:items-center justify-center p-6 pt-20 sm:pt-12 relative overflow-hidden selection:bg-[#30C476]/30 font-sans">
      
      {/* Background Ambience */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] rounded-full opacity-20 blur-[160px] animate-pulse-slow"
          style={{
            background: 'radial-gradient(circle, rgba(48,196,118,0.2) 0%, rgba(48,196,118,0.05) 45%, transparent 75%)'
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[420px] flex flex-col gap-12 sm:gap-16 animate-entrance-container items-center mb-12">
        
        {/* LOGO CENTERPIECE */}
        <header className="flex flex-col items-center gap-10 text-center group w-full pt-4">
          <div className="relative flex items-center justify-center scale-[1.3] sm:scale-150">
            <div className="relative z-10 w-24 h-24 bg-zinc-900 border-2 border-[#30C476] rounded-[28px] flex items-center justify-center shadow-2xl shadow-[#30C476]/30 transition-all duration-500 group-hover:scale-105">
              <Zap className="text-[#30C476] w-12 h-12 fill-[#30C476]/10" aria-hidden="true" />
            </div>
          </div>

          <div className="space-y-4 mt-10">
            <h1 className="text-6xl sm:text-8xl font-serif italic text-[#FCF6EB] tracking-tighter drop-shadow-[0_8px_24px_rgba(0,0,0,0.6)] leading-none">
              Fluff
            </h1>
            <div className="h-[1px] w-24 bg-[#30C476]/20 mx-auto" aria-hidden="true"></div>
            <p className="text-[10px] text-[#FCF6EB]/40 uppercase tracking-[0.5em] font-black">
              Elite AI Assistant
            </p>
          </div>
        </header>

        {/* Auth Card */}
        <div className="relative group/card w-full">
          <div 
            className="absolute -inset-[1px] rounded-[28px] bg-gradient-to-b from-[#30C476]/40 via-transparent to-[#4B9EE8]/20 blur-[2px] opacity-40 group-hover/card:opacity-100 transition-opacity duration-1000" 
            aria-hidden="true"
          />

          <div className="relative bg-[#141418] backdrop-blur-3xl rounded-[28px] p-8 sm:p-10 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] border border-white/[0.05]">

            {/* ── Segmented Pill Toggle ── */}
            <div className="flex rounded-2xl bg-black/40 p-1 mb-8 relative">
              <button
                type="button"
                onClick={() => { if (!isLogin) toggleMode(); }}
                className={`flex-1 py-2.5 text-[10px] uppercase font-black tracking-[0.2em] rounded-xl transition-all duration-300 ${
                  isLogin
                    ? 'bg-[#30C476] text-[#0A0A0A] shadow-[0_4px_16px_-4px_rgba(48,196,118,0.5)]'
                    : 'text-white/30 hover:text-white/60'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { if (isLogin) toggleMode(); }}
                className={`flex-1 py-2.5 text-[10px] uppercase font-black tracking-[0.2em] rounded-xl transition-all duration-300 ${
                  !isLogin
                    ? 'bg-[#30C476] text-[#0A0A0A] shadow-[0_4px_16px_-4px_rgba(48,196,118,0.5)]'
                    : 'text-white/30 hover:text-white/60'
                }`}
              >
                Join
              </button>
            </div>
            
            {/* Error Alert */}
            {error && (
              <div 
                className="flex items-center gap-3 mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl animate-in fade-in"
                role="alert"
                aria-live="assertive"
              >
                <AlertCircle size={18} className="text-red-500 shrink-0" aria-hidden="true" />
                <p className="text-xs text-red-500 font-semibold tracking-tight">{error}</p>
              </div>
            )}

            {/* Success Alert */}
            {success && (
              <div 
                className="flex items-center gap-3 mb-6 p-4 bg-[#30C476]/10 border border-[#30C476]/20 rounded-2xl animate-in fade-in"
                role="alert"
                aria-live="polite"
              >
                <CheckCircle2 size={18} className="text-[#30C476] shrink-0" aria-hidden="true" />
                <p className="text-xs text-[#30C476] font-semibold tracking-tight">
                  {isLogin ? 'Welcome back!' : 'Account created successfully!'}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
              <div className="space-y-6">
                {/* Name Field - Only for Sign Up */}
                {!isLogin && (
                  <div className="flex flex-col gap-3 group/name">
                    <label 
                      htmlFor="name-input"
                      className="text-[9px] font-black uppercase tracking-[0.3em] text-[#FCF6EB]/20 px-2 transition-colors group-focus-within/name:text-[#30C476]"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User 
                        size={16} 
                        className="absolute left-5 top-1/2 -translate-y-1/2 text-[#FCF6EB]/10 group-focus-within/name:text-[#30C476] transition-colors pointer-events-none" 
                        aria-hidden="true"
                      />
                      <input
                        id="name-input"
                        type="text"
                        placeholder="Player Handle"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading || success}
                        className="w-full bg-black/50 rounded-2xl py-4 pl-12 pr-6 text-sm text-[#FCF6EB] border border-white/[0.05] outline-none transition-all focus:border-[#30C476]/50 focus:ring-1 focus:ring-[#30C476]/25 disabled:opacity-50 disabled:cursor-not-allowed"
                        autoComplete="name"
                      />
                    </div>
                  </div>
                )}

                {/* Email Field */}
                <div className="flex flex-col gap-3 group/email">
                  <label 
                    htmlFor="email-input"
                    className="text-[9px] font-black uppercase tracking-[0.3em] text-[#FCF6EB]/20 px-2 transition-colors group-focus-within/email:text-[#30C476]"
                  >
                    Player ID
                  </label>
                  <div className="relative">
                    <Mail 
                      size={16} 
                      className="absolute left-5 top-1/2 -translate-y-1/2 text-[#FCF6EB]/10 group-focus-within/email:text-[#30C476] transition-colors pointer-events-none" 
                      aria-hidden="true"
                    />
                    <input
                      id="email-input"
                      type="email"
                      placeholder="pro@fluffgolf.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading || success}
                      className="w-full bg-black/50 rounded-2xl py-4 pl-12 pr-6 text-sm text-[#FCF6EB] border border-white/[0.05] outline-none transition-all focus:border-[#30C476]/50 focus:ring-1 focus:ring-[#30C476]/25 disabled:opacity-50 disabled:cursor-not-allowed"
                      autoComplete="email"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="flex flex-col gap-3 group/password">
                  <label 
                    htmlFor="password-input"
                    className="text-[9px] font-black uppercase tracking-[0.3em] text-[#FCF6EB]/20 px-2 transition-colors group-focus-within/password:text-[#30C476]"
                  >
                    Security Key
                  </label>
                  <div className="relative">
                    <Lock 
                      size={16} 
                      className="absolute left-5 top-1/2 -translate-y-1/2 text-[#FCF6EB]/10 group-focus-within/password:text-[#30C476] transition-colors pointer-events-none" 
                      aria-hidden="true"
                    />
                    <input
                      id="password-input"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading || success}
                      className="w-full bg-black/50 rounded-2xl py-4 pl-12 pr-12 text-sm text-[#FCF6EB] border border-white/[0.05] outline-none transition-all focus:border-[#30C476]/50 focus:ring-1 focus:ring-[#30C476]/25 disabled:opacity-50 disabled:cursor-not-allowed"
                      autoComplete={isLogin ? 'current-password' : 'new-password'}
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={loading || success}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-[#FCF6EB]/20 hover:text-[#30C476] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || success}
                className="mt-2 w-full h-14 flex items-center justify-center gap-4 bg-[#30C476] hover:bg-[#6EEEA8] text-[#0A0907] rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-[0_8px_32px_-4px_rgba(48,196,118,0.45)] hover:shadow-[0_12px_40px_-4px_rgba(48,196,118,0.6)] transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <>
                    <span>{isLogin ? 'Enter Clubhouse' : 'Join the Tour'}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {/* Divider & Google Login */}
            <div className="mt-8 pt-6 border-t border-white/[0.05] space-y-6">
              <button
                onClick={handleGoogleLogin}
                disabled={loading || success}
                className="w-full h-12 bg-white/5 border border-white/10 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-white/10 transition-all opacity-80 hover:opacity-100 disabled:opacity-30 disabled:cursor-not-allowed"
                type="button"
              >
                <img 
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                  className="w-4 h-4" 
                  alt="" 
                  aria-hidden="true"
                />
                Google Sync
              </button>

              {/* Toggle Login/Signup */}
              <div className="text-center">
                <button
                  onClick={toggleMode}
                  disabled={loading || success}
                  type="button"
                  className="text-[9px] font-black uppercase tracking-widest text-[#FCF6EB]/20 hover:text-[#30C476] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLogin ? "Need a member ID? Join Now" : "Already a member? Sign In"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] font-mono uppercase tracking-[0.5em] text-[#FCF6EB]/10 mt-4">
          © {new Date().getFullYear()} DTE Solutions // Fluff V2.4
        </p>
      </div>

      <style>{`
        @keyframes entrance-container {
          0% { opacity: 0; transform: scale(0.98) translateY(20px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.25; }
        }

        .animate-entrance-container { 
          animation: entrance-container 1.5s cubic-bezier(0.2, 0.8, 0.2, 1) both; 
        }
        
        .animate-pulse-slow { 
          animation: pulse-slow 8s ease-in-out infinite; 
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-in.fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
