import React, { useState, useEffect } from 'react';
import {
  Siren,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Radio,
  Stethoscope,
  User,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Ambulance,
  Route,
  Activity,
  LockKeyhole,
} from 'lucide-react';
import type { AuthUser, UserRole } from '../../types';
import { authApi, setAuthToken } from '../../utils/api';

interface LoginPageProps {
  onLoginSuccess: (user: AuthUser) => void;
}

const REMEMBERED_EMAIL_KEY = 'ems_remembered_email';

type AuthView = 'signin' | 'signup' | 'bootstrap';

const SIGNUP_ROLES: Array<{
  id: UserRole;
  label: string;
  description: string;
  icon: React.ReactNode;
  locked?: boolean;
}> = [
  {
    id: 'Dispatcher',
    label: 'Dispatcher',
    description: 'Emergency triage & ambulance dispatch',
    icon: <Radio className="w-4 h-4" />,
  },
  {
    id: 'Hospital Staff',
    label: 'Hospital Staff',
    description: 'Patient intake & medical records',
    icon: <Stethoscope className="w-4 h-4" />,
  },
  {
    id: 'Admin',
    label: 'Admin',
    description: 'First-Run Setup only',
    icon: <ShieldCheck className="w-4 h-4" />,
    locked: true,
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [view, setView] = useState<AuthView>('signin');

  // Shared & Sign-In fields
  const [email, setEmail] = useState<string>(() => {
    try {
      return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState<string>('');
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Sign-Up & Bootstrap fields
  const [name, setName] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [signupRole, setSignupRole] = useState<UserRole>('Dispatcher');

  // Server auth configuration status
  const [hasAdmin, setHasAdmin] = useState<boolean>(true);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState<boolean>(false);
  const [requireStaffApproval, setRequireStaffApproval] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState<boolean>(true);

  // Submission & Feedback states
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [notice, setNotice] = useState<{
    type: 'success' | 'pending';
    title: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    authApi
      .getStatus()
      .then((status) => {
        if (!active) return;
        setHasAdmin(status.hasAdmin);
        setEnvPasscodeConfigured(status.envPasscodeConfigured);
        setRequireStaffApproval(status.requireStaffApproval);
      })
      .catch(() => {
        // Leave safe defaults if status request cannot complete
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const switchView = (nextView: AuthView, keepNotice = false) => {
    setView(nextView);
    setError('');
    if (!keepNotice) {
      setNotice(null);
    }
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    if (nextView === 'signup') {
      setSignupRole('Dispatcher');
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.login({
        email: cleanEmail,
        password,
        rememberMe,
      });

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, cleanEmail);
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors in restricted contexts
      }

      setAuthToken(response.token);
      onLoginSuccess(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name (minimum 2 characters).');
      return;
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    if (signupRole === 'Admin') {
      setError('Public Admin registration is disabled. Please choose Dispatcher or Hospital Staff.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.register({
        name: cleanName,
        email: cleanEmail,
        password,
        confirmPassword,
        role: signupRole,
      });

      setEmail(res.user.email);
      setName('');
      setPassword('');
      setConfirmPassword('');

      if (res.approvalRequired || res.user.status === 'Pending') {
        setNotice({
          type: 'pending',
          title: 'Account Created — Pending Approval',
          message: res.message,
        });
        setView('signin');
      } else {
        setNotice({
          type: 'success',
          title: 'Account Created Successfully',
          message: res.message,
        });
        setView('signin');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name (minimum 2 characters).');
      return;
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.bootstrapAdmin({
        name: cleanName,
        email: cleanEmail,
        password,
        confirmPassword,
      });

      setHasAdmin(true);
      setEmail(res.user.email);
      setName('');
      setPassword('');
      setConfirmPassword('');
      setNotice({
        type: 'success',
        title: 'First-Run Admin Account Created',
        message: res.message,
      });
      setView('signin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initialize Admin account.');
    } finally {
      setSubmitting(false);
    }
  };

  const showFirstRunSetupOption = !loadingStatus && !hasAdmin && !envPasscodeConfigured;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Brand & System Overview Panel */}
      <div className="lg:w-5/12 bg-[#0A192F] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-blue-900/60">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 shrink-0">
              <Siren className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                Smart Ambulance & EMS
              </h1>
              <p className="text-xs text-sky-200/80">
                Emergency Dispatch & Hospital Triage System
              </p>
            </div>
          </div>

          <div className="space-y-3 max-w-md">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug text-white">
              Coordinated Emergency Response & Priority Dispatch
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sign in or register an authorized staff account to manage emergency calls, allocate ambulances, compute shortest routes, and maintain patient records.
            </p>
          </div>

          <div className="space-y-3.5 pt-2 max-w-md">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-[#0F2042] border border-blue-900/50">
              <Activity className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">Priority Queue Triage (Min-Heap)</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Automatically prioritizes P1 critical emergencies ahead of lower-acuity cases.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-[#0F2042] border border-blue-900/50">
              <Ambulance className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">Fleet Dispatch & Status Sync</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Real-time ambulance status tracking backed by persistent SQLite storage.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg bg-[#0F2042] border border-blue-900/50">
              <Route className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">Dijkstra Shortest-Path Routing</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Interactive weighted city road network calculating optimal trauma transfers.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-blue-900/50 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Role-Based Access Control Enabled</span>
          <span>SQLite Persistent Backend</span>
        </div>
      </div>

      {/* Right Authentication Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          {/* Two Clearly Visible Primary Tabs: Sign In / Sign Up */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg text-xs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'signin'}
              onClick={() => switchView('signin')}
              className={`py-2.5 px-3 rounded-md font-bold transition-colors ${
                view === 'signin'
                  ? 'bg-[#0F2042] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F2042]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'signup'}
              onClick={() => switchView('signup')}
              className={`py-2.5 px-3 rounded-md font-bold transition-colors ${
                view === 'signup'
                  ? 'bg-[#0F2042] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F2042]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Header Copy */}
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight">
              {view === 'bootstrap'
                ? 'First-Run Admin Setup'
                : view === 'signup'
                ? 'Create Staff Account'
                : 'Sign In to Command Console'}
            </h2>
            <p className="text-xs text-slate-500">
              {view === 'bootstrap'
                ? 'No Administrator account exists yet. Create the initial Admin account to manage the system.'
                : view === 'signup'
                ? 'Register as a Dispatcher or Hospital Staff member.'
                : 'Enter your email address and password to access the dashboard.'}
            </p>
          </div>

          {/* First-Run Admin Setup Banner (visible only before first Admin exists & when ADMIN_PASSCODE is unset) */}
          {showFirstRunSetupOption && view !== 'bootstrap' && (
            <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Initial Administrator Setup Available</p>
                <p className="text-[11px] text-sky-800 leading-relaxed">
                  No Admin account is configured yet.{' '}
                  <button
                    type="button"
                    onClick={() => switchView('bootstrap')}
                    className="font-bold underline text-[#0F2042] hover:text-sky-700"
                  >
                    Complete First-Run Admin Setup
                  </button>{' '}
                  before registering staff accounts.
                </p>
              </div>
            </div>
          )}

          {/* Server Passcode Active Banner (visible when ADMIN_PASSCODE is configured in env and no Admin row exists yet) */}
          {!loadingStatus && !hasAdmin && envPasscodeConfigured && view === 'signin' && (
            <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Server Admin Passcode Active</p>
                <p className="text-[11px] text-sky-800 leading-relaxed">
                  <code className="font-mono bg-sky-100 px-1 rounded">ADMIN_PASSCODE</code> is configured in server settings. Sign in with your Admin email and that passcode, or switch to{' '}
                  <button
                    type="button"
                    onClick={() => switchView('signup')}
                    className="font-bold underline text-[#0F2042] hover:text-sky-700"
                  >
                    Sign Up
                  </button>{' '}
                  to register a Dispatcher or Hospital Staff account.
                </p>
              </div>
            </div>
          )}

          {/* Registration / Setup Confirmation Banner */}
          {notice && (
            <div
              role="status"
              className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                notice.type === 'pending'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {notice.type === 'pending' ? (
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold">{notice.title}</p>
                <p className="text-[11px] mt-0.5 leading-relaxed">{notice.message}</p>
              </div>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* ==================== VIEW A: SIGN IN ==================== */}
          {view === 'signin' && (
            <form onSubmit={handleSignInSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="signin-email" className="block font-bold text-slate-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="signin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="operator@hospital-ems.org"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signin-password" className="block font-bold text-slate-700 mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-700 rounded transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-[#0F2042] focus:ring-sky-500"
                  />
                  <span className="font-medium">Remember me</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#0F2042] hover:bg-blue-900 disabled:opacity-60 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 text-xs"
              >
                <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4 text-sky-400" />
              </button>

              <p className="text-center text-[11px] text-slate-500 pt-1">
                Don&apos;t have a staff account?{' '}
                <button
                  type="button"
                  onClick={() => switchView('signup')}
                  className="font-bold text-sky-700 hover:text-[#0F2042] underline"
                >
                  Sign Up
                </button>
              </p>
            </form>
          )}

          {/* ==================== VIEW B: SIGN UP ==================== */}
          {view === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="space-y-3.5 text-xs">
              <div>
                <label htmlFor="signup-name" className="block font-bold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jordan Patel"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-email" className="block font-bold text-slate-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="staff@hospital-ems.org"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="signup-password" className="block font-bold text-slate-700 mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full pl-9 pr-9 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-700 rounded"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-confirm-password" className="block font-bold text-slate-700 mb-1">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-9 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-700 rounded"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Role Selection <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {SIGNUP_ROLES.map((item) => {
                    const isSelected = signupRole === item.id;
                    const isLocked = Boolean(item.locked);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isLocked}
                        onClick={() => setSignupRole(item.id)}
                        className={`p-2.5 rounded-lg border text-left transition-all flex flex-col gap-1 ${
                          isLocked
                            ? 'bg-slate-50 border-slate-200 text-slate-400 opacity-65 cursor-not-allowed'
                            : isSelected
                            ? 'bg-sky-50 border-sky-600 text-[#0F2042] ring-2 ring-sky-500/20'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                        title={item.description}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={isSelected && !isLocked ? 'text-sky-600' : 'text-slate-400'}>
                            {item.icon}
                          </span>
                          {isLocked && <LockKeyhole className="w-3 h-3 text-slate-400" />}
                        </div>
                        <span className="font-bold text-[11px] leading-tight">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  {SIGNUP_ROLES.find((r) => r.id === signupRole)?.description}. Admin accounts are only initialized via First-Run Admin Setup.
                </p>
                {requireStaffApproval && (
                  <p className="text-[11px] text-amber-700 mt-1 font-medium">
                    Note: Approval policy is active — new accounts require Admin approval before sign-in.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#0F2042] hover:bg-blue-900 disabled:opacity-60 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 text-xs"
              >
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4 text-sky-400" />
              </button>

              <p className="text-center text-[11px] text-slate-500 pt-1">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchView('signin')}
                  className="font-bold text-sky-700 hover:text-[#0F2042] underline"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          {/* ==================== VIEW C: FIRST-RUN ADMIN SETUP ==================== */}
          {view === 'bootstrap' && (
            <form onSubmit={handleBootstrapSubmit} className="space-y-3.5 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2 text-slate-700">
                <ShieldCheck className="w-4 h-4 text-[#0F2042] shrink-0" />
                <span className="font-semibold text-[11px]">
                  Role: <strong className="text-[#0F2042]">Admin</strong> (one-time initial setup)
                </span>
              </div>

              <div>
                <label htmlFor="bootstrap-name" className="block font-bold text-slate-700 mb-1">
                  Administrator Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="bootstrap-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Sarah Jenkins"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bootstrap-email" className="block font-bold text-slate-700 mb-1">
                  Administrator Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="bootstrap-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@hospital-ems.org"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bootstrap-password" className="block font-bold text-slate-700 mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="bootstrap-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full pl-9 pr-9 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-700 rounded"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="bootstrap-confirm" className="block font-bold text-slate-700 mb-1">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      id="bootstrap-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-9 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 focus:outline-none text-xs"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-700 rounded"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-[#0F2042] hover:bg-blue-900 disabled:opacity-60 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 text-xs"
              >
                <span>{submitting ? 'Setting Up Admin...' : 'Initialize Admin Account'}</span>
                <ArrowRight className="w-4 h-4 text-sky-400" />
              </button>

              <p className="text-center text-[11px] text-slate-500 pt-1">
                Return to{' '}
                <button
                  type="button"
                  onClick={() => switchView('signin')}
                  className="font-bold text-sky-700 hover:text-[#0F2042] underline"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
