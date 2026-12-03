import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HERO_TRACTOR_IMAGE } from '../data/mockData';
import { setLoggedInFarmer } from '../utils/session';

type AuthMode = 'login' | 'register' | 'forgot';
type UserRole = 'farmer' | 'owner' | 'admin';

export const AuthPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<UserRole>('farmer');
  const [loginInput, setLoginInput] = useState('Ramesh Gowda');
  const [registerName, setRegisterName] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const roleDest: Record<UserRole, string> = {
    farmer: '/farmer-dashboard',
    owner: '/owner-dashboard',
    admin: '/admin-dashboard',
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'farmer') {
      const chosen =
        authMode === 'register' && registerName.trim()
          ? registerName.trim()
          : loginInput.includes('@')
          ? 'Ramesh Gowda'
          : loginInput.trim() || 'Ramesh Gowda';
      setLoggedInFarmer(chosen);
    }
    navigate(roleDest[role]);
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
            <span className="font-headline text-headline-sm text-light-on-primary">FarmGrid</span>
          </Link>
          <select
            aria-label="Preferred language"
            className="rounded-full bg-light-primary-container border border-light-on-primary/30 text-light-on-primary text-label-md px-3 py-1.5"
          >
            <option>English</option>
            <option>Kannada</option>
            <option>Hindi</option>
            <option>Telugu</option>
          </select>
        </div>

        <div className="relative z-10 flex flex-col gap-4 my-12">
          <h1 className="font-display text-display-md text-light-on-primary text-balance">
            Smarter Farming Starts With Shared Resources.
          </h1>
          <p className="text-body-lg text-light-on-primary/90 max-w-md">
            Sign in as a Farmer, Equipment Owner, or Regional Administrator to manage machinery
            bookings, AI priority queues, and live field schedules.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-label-md text-light-on-primary/90">
          <span>10K+ Farmers</span>
          <span>Verified Owners</span>
          <span>4 Languages</span>
        </div>
      </aside>

      <main className="lg:col-span-7 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-8 flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-2 p-1 rounded-full bg-light-surface-container-low">
            {(
              [
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Create Account' },
                { id: 'forgot', label: 'Reset' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAuthMode(tab.id);
                  setResetSent(false);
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

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Select Your Role
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'farmer', icon: 'agriculture', label: 'Farmer' },
                  { id: 'owner', icon: 'handyman', label: 'Owner' },
                  { id: 'admin', icon: 'admin_panel_settings', label: 'Admin' },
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

          {authMode === 'login' && (
            <form onSubmit={handleContinue} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-phone" className="font-label text-label-md text-light-on-surface">
                  Phone Number or Email
                </label>
                <input
                  id="login-phone"
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-pass" className="font-label text-label-md text-light-on-surface">
                  Password
                </label>
                <input
                  id="login-pass"
                  type="password"
                  defaultValue="••••••••••"
                  className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md"
                />
              </div>
              <button
                type="submit"
                className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                <span>Sign In as {role.charAt(0).toUpperCase() + role.slice(1)}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleContinue} className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Full Name</label>
                  <input
                    type="text"
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    placeholder="Ramesh Gowda"
                    className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Village / District</label>
                  <input
                    type="text"
                    placeholder="Mandya, Karnataka"
                    className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Primary Crop / Fleet</label>
                  <input
                    type="text"
                    placeholder="Paddy & Sugarcane"
                    className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="font-label text-label-md">Land Area (Acres)</label>
                  <input
                    type="number"
                    placeholder="12.5"
                    className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                <span>Complete Profile &amp; Register</span>
              </button>
            </form>
          )}

          {authMode === 'forgot' && (
            <div className="flex flex-col gap-4">
              <p className="text-body-md text-light-on-surface-variant">
                Enter your registered mobile number or email to receive a one-time verification code.
              </p>
              <input
                type="text"
                placeholder="+91 98450 12345"
                className="rounded-lg border-light-outline-variant bg-light-surface-container-low px-4 py-3 text-body-md"
              />
              <button
                type="button"
                onClick={() => setResetSent(true)}
                className="px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Send Verification Code
              </button>
              {resetSent && (
                <div className="p-3 rounded-lg bg-success-container text-on-success-container text-label-md font-label">
                  OTP sent to your registered mobile number.
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

