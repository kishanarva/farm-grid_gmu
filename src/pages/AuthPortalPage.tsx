import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HERO_TRACTOR_IMAGE } from '../data/mockData';
import { hydrateAuthenticatedUserProfile } from '../utils/session';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { supabase } from '../lib/supabase';

type AuthMode = 'login' | 'register' | 'forgot' | 'update_password';
type UserRole = 'farmer' | 'owner' | 'admin';

export const AuthPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<UserRole>('farmer');

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Registration fields
  const [registerName, setRegisterName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [primaryCropOrBusiness, setPrimaryCropOrBusiness] = useState('');
  const [farmAreaOrRadius, setFarmAreaOrRadius] = useState('');

  // Password reset fields
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const roleDest: Record<UserRole, string> = {
    farmer: '/farmer-dashboard',
    owner: '/owner-dashboard',
    admin: '/admin-dashboard',
  };

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('update_password');
        setInfoMsg('Enter your new password below to complete recovery.');
      }
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const redirectByProfile = async (
    _userId: string,
    fallbackRole: UserRole,
    enforceRoleMatch = false
  ) => {
    const hydrated = await hydrateAuthenticatedUserProfile(fallbackRole, enforceRoleMatch);
    if (hydrated.blocked) {
      setErrorMsg('This account has been suspended. Please contact an Administrator.');
      return;
    }
    if (hydrated.roleMismatch) {
      const cap = (r: string) => r.charAt(0).toUpperCase() + r.slice(1);
      setErrorMsg(
        `This account is registered as a ${cap(hydrated.role)}, not an ${cap(fallbackRole)}. Please select the ${cap(hydrated.role)} tab or sign in with an ${cap(fallbackRole)} account.`
      );
      return;
    }
    navigate(roleDest[hydrated.role]);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      if (data.user) {
        await redirectByProfile(data.user.id, role, true);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const signupRole: 'farmer' | 'owner' = role === 'owner' ? 'owner' : 'farmer';
    if (!email.trim() || !password || !registerName.trim()) {
      setErrorMsg('Please fill in Full Name, Email, and Password (min 6 characters).');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: {
            role: signupRole,
            full_name: registerName.trim(),
            phone: phone.trim(),
            location: location.trim(),
            village: location.trim(),
            farm_name: signupRole === 'farmer' ? `${registerName.trim()} Farm` : '',
            farm_size_acres: signupRole === 'farmer' ? farmAreaOrRadius.trim() : '',
            primary_crop: signupRole === 'farmer' ? primaryCropOrBusiness.trim() : '',
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.user && data.session) {
        // Ensure owner extra details are persisted if owner role was selected
        if (signupRole === 'owner') {
          await supabase
            .from('user_profiles')
            .update({
              business_name: primaryCropOrBusiness.trim(),
              service_radius_km: Number(farmAreaOrRadius) || 25,
            })
            .eq('id', data.user.id);
        }
        await redirectByProfile(data.user.id, signupRole);
      } else {
        setInfoMsg(
          'Account created! Please check your email inbox to confirm your address, then sign in.'
        );
        setAuthMode('login');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!resetEmail.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setInfoMsg('Password reset link sent to your email address.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setInfoMsg('Password updated successfully.');
      if (data.user) {
        await redirectByProfile(data.user.id, role, true);
      } else {
        setAuthMode('login');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface text-light-on-surface">
      <aside className="lg:col-span-5 relative bg-light-primary text-light-on-primary p-10 flex flex-col justify-between overflow-hidden">
        <img
          src={HERO_TRACTOR_IMAGE}
          alt="FarmGrid field operations"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-container-lowest text-light-primary">
              <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden="true">
                eco
              </span>
            </span>
            <span className="font-headline text-headline-sm text-light-on-primary">{t('brand')}</span>
          </Link>
          <LanguageSwitcher />
        </div>

        <div className="relative z-10 flex flex-col gap-3 my-4 lg:my-12">
          <h1 className="font-display text-[1.5rem] sm:text-display-md text-light-on-primary text-balance">
            Smarter Farming Starts With Shared Resources.
          </h1>
          <p className="hidden sm:block text-body-lg text-light-on-primary/90 max-w-md">
            Sign in as a Farmer, Equipment Owner, or Regional Administrator to manage machinery
            bookings, AI priority queues, and live field schedules.
          </p>
        </div>

        <div className="relative z-10 hidden sm:flex flex-wrap items-center gap-4 lg:gap-6 text-label-md text-light-on-primary/90">
          <span>Supabase Auth &amp; RBAC</span>
          <span>Verified Owners</span>
          <span>13 Indian Languages</span>
        </div>
      </aside>

      <main className="lg:col-span-7 flex items-center justify-center p-4 sm:p-6 md:p-12">
        <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-5 sm:p-8 flex flex-col gap-5 sm:gap-gutter-lg">
          <div className="flex items-center gap-2 p-1 rounded-full bg-light-surface-container-low">
            {(
              [
                { id: 'login', label: t('signIn') },
                { id: 'register', label: t('createAccount') },
                { id: 'forgot', label: t('reset') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAuthMode(tab.id);
                  setErrorMsg('');
                  setInfoMsg('');
                  if (tab.id === 'register' && role === 'admin') {
                    setRole('farmer');
                  }
                }}
                className={`flex-1 py-2.5 rounded-full font-label text-label-lg transition-colors ${
                  authMode === tab.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-medium">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 rounded-lg bg-success-container text-on-success-container text-[13px] font-medium">
              {infoMsg}
            </div>
          )}

          {authMode !== 'forgot' && authMode !== 'update_password' && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                {t('selectRole')}
              </span>
              <div className={`grid ${authMode === 'register' ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                {(
                  [
                    { id: 'farmer', icon: 'agriculture', label: 'Farmer' },
                    { id: 'owner', icon: 'handyman', label: 'Owner' },
                    ...(authMode === 'login'
                      ? ([{ id: 'admin', icon: 'admin_panel_settings', label: 'Admin' }] as const)
                      : []),
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`p-3 rounded-lg flex flex-col items-center gap-1 transition-colors ${
                      role === r.id
                        ? 'border-2 border-light-primary bg-success-container/40 text-light-primary'
                        : 'border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                      {r.icon}
                    </span>
                    <span className="font-label text-label-md">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-email" className="font-label text-label-md text-light-on-surface">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@farmgrid.coop"
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-pass" className="font-label text-label-md text-light-on-surface">
                  Password
                </label>
                <input
                  id="login-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
              >
                <span>{loading ? 'Signing in...' : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    placeholder={role === 'owner' ? 'Rajesh Patel' : 'Ramesh Gowda'}
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 77889"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-md">Village / District</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Mandya, Karnataka"
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">
                    {role === 'owner' ? 'Fleet / Business Name' : 'Primary Crop'}
                  </label>
                  <input
                    type="text"
                    value={primaryCropOrBusiness}
                    onChange={(e) => setPrimaryCropOrBusiness(e.target.value)}
                    placeholder={role === 'owner' ? 'Patel Agri Rentals' : 'Paddy & Sugarcane'}
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">
                    {role === 'owner' ? 'Service Radius (km)' : 'Land Area (Acres)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={farmAreaOrRadius}
                    onChange={(e) => setFarmAreaOrRadius(e.target.value)}
                    placeholder={role === 'owner' ? '25' : '12.5'}
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
              >
                <span>
                  {loading
                    ? 'Creating Account...'
                    : `Create ${role === 'owner' ? 'Owner' : 'Farmer'} Account`}
                </span>
              </button>
            </form>
          )}

          {authMode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
              <p className="text-body-md text-light-on-surface-variant">
                Enter your registered email address to receive a password reset link.
              </p>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@example.com"
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}

          {authMode === 'update_password' && (
            <form onSubmit={handleUpdatePassword} className="flex flex-col gap-4">
              <p className="text-body-md text-light-on-surface-variant">
                Enter your new password below.
              </p>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 6 characters)"
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg disabled:opacity-60"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
