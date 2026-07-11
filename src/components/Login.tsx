/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Lock, 
  KeyRound, 
  Eye, 
  EyeOff, 
  Sparkles, 
  ShieldAlert, 
  ArrowRight,
  ShieldCheck,
  UserCheck,
  User,
  Fingerprint
} from 'lucide-react';
import { Employee } from '../types';
import { swiftDB } from '../lib/db';

interface LoginProps {
  onLoginSuccess: (emp: Employee) => void;
  employees: Employee[];
}

export default function Login({ onLoginSuccess, employees }: LoginProps) {
  // Mode: 'credentials' (username/password) or 'pin' (fast PIN login)
  const [loginMode, setLoginMode] = useState<'credentials' | 'pin'>('credentials');
  
  // Credentials Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberUsername, setRememberUsername] = useState(true);

  // PIN Login State
  const [pin, setPin] = useState('');
  const [fastLoginEmployee, setFastLoginEmployee] = useState<Employee | null>(null);

  // Status State
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Security & Brute Force protection
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTime, setLockoutTime] = useState(0); // seconds remaining

  // Play synthetic scan/success beep using AudioContext
  const playBeep = (type: 'success' | 'error' | 'click') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      if (type === 'success') {
         oscillator.type = 'sine';
         oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
         gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
         oscillator.start();
         oscillator.stop(audioCtx.currentTime + 0.15);
         
         // Second higher beep for confirmation
         setTimeout(() => {
           const osc2 = audioCtx.createOscillator();
           const gain2 = audioCtx.createGain();
           osc2.connect(gain2);
           gain2.connect(audioCtx.destination);
           osc2.type = 'sine';
           osc2.frequency.setValueAtTime(1320, audioCtx.currentTime); // E6
           gain2.gain.setValueAtTime(0.15, audioCtx.currentTime);
           osc2.start();
           osc2.stop(audioCtx.currentTime + 0.15);
         }, 120);
      } else if (type === 'error') {
         oscillator.type = 'sawtooth';
         oscillator.frequency.setValueAtTime(120, audioCtx.currentTime); // low buzz
         gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
         oscillator.start();
         oscillator.stop(audioCtx.currentTime + 0.3);
      } else {
         // quiet tap
         oscillator.type = 'sine';
         oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
         gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
         oscillator.start();
         oscillator.stop(audioCtx.currentTime + 0.05);
      }
    } catch (e) {
      // Fallback
    }
  };

  // Lockout Countdown Timer
  useEffect(() => {
    if (lockoutTime > 0) {
      const timer = setInterval(() => {
        setLockoutTime((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setFailedAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [lockoutTime]);

  // NumPad / Keyboard controls
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if (lockoutTime > 0 || success || isLoading) return;

      if (loginMode === 'pin') {
        if (/^\d$/.test(e.key)) {
          e.preventDefault();
          handlePinKeyPress(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          setPin(prev => prev.slice(0, -1));
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setPin('');
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [pin, loginMode, lockoutTime, success, isLoading, fastLoginEmployee]);

  // Load remembered username or enable PIN fast login on mount
  useEffect(() => {
    const lastUsername = localStorage.getItem('SWIFT_POS_LAST_LOGIN_USERNAME');
    if (lastUsername) {
      setUsername(lastUsername);
      
      // Look up if this employee is active and has a PIN to allow fast PIN login option
      const foundEmp = employees.find(
        e => e.username?.toLowerCase() === lastUsername.toLowerCase() && e.active && e.status === 'Active'
      );
      if (foundEmp) {
        setFastLoginEmployee(foundEmp);
        setLoginMode('pin'); // Default to convenient PIN pad if they have logged in before
      }
    }
  }, [employees]);

  const triggerError = (msg: string) => {
    setError(msg);
    playBeep('error');
    setFailedAttempts(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setLockoutTime(30); // Lockout for 30s
        setError('SECURITY COOLDOWN ACTIVE: Multiple authentication failures. Terminal locked for 30 seconds.');
      }
      return next;
    });
    setTimeout(() => {
      if (failedAttempts < 4) setError(null);
    }, 4000);
  };

  const handlePinKeyPress = (digit: string) => {
    if (lockoutTime > 0 || !fastLoginEmployee) return;
    playBeep('click');
    setError(null);
    const newPin = (pin + digit).slice(0, 4);
    setPin(newPin);

    // Evaluate instantly when full 4-digit PIN is entered
    if (newPin.length === 4) {
      setIsLoading(true);
      setTimeout(() => {
        // Validate PIN matches for the currently displayed fast login user
        if (fastLoginEmployee.pin === newPin) {
          const emp = swiftDB.loginWithPin(newPin);
          if (emp) {
            playBeep('success');
            setSuccess(true);
            setFailedAttempts(0);
            
            // Re-confirm username remembrance
            if (rememberUsername) {
              localStorage.setItem('SWIFT_POS_LAST_LOGIN_USERNAME', emp.username || '');
            } else {
              localStorage.removeItem('SWIFT_POS_LAST_LOGIN_USERNAME');
            }

            setTimeout(() => {
              onLoginSuccess(emp);
            }, 800);
          } else {
            setIsLoading(false);
            setPin('');
            triggerError('Internal validation error. Contact administrator.');
          }
        } else {
          setIsLoading(false);
          setPin('');
          triggerError('Incorrect security PIN. Access denied.');
        }
      }, 500);
    }
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || lockoutTime > 0) return;
    setError(null);

    const cleanUser = username.trim();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      triggerError('Please enter both your Username and Password.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const emp = swiftDB.loginWithUsernamePassword(cleanUser, cleanPass);
      if (emp) {
        playBeep('success');
        setSuccess(true);
        setFailedAttempts(0);

        if (rememberUsername) {
          localStorage.setItem('SWIFT_POS_LAST_LOGIN_USERNAME', emp.username || '');
        } else {
          localStorage.removeItem('SWIFT_POS_LAST_LOGIN_USERNAME');
        }

        setTimeout(() => {
          onLoginSuccess(emp);
        }, 800);
      } else {
        setIsLoading(false);
        triggerError('Invalid username or security password.');
      }
    }, 600);
  };

  const handleSwitchMode = () => {
    setError(null);
    setPin('');
    if (loginMode === 'pin') {
      setLoginMode('credentials');
    } else {
      // Only allow switching to PIN if we have a remembered employee
      if (fastLoginEmployee) {
        setLoginMode('pin');
      } else {
        triggerError('PIN Login requires a previous successful username/password login.');
      }
    }
  };

  return (
    <div className="h-screen w-screen relative flex items-center justify-center bg-slate-950 overflow-hidden select-none font-sans" id="login-container">
      {/* Premium background dynamic animation (glowing mesh gradients) */}
      <div className="absolute inset-0 z-0 bg-slate-950">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/15 blur-[120px] animate-pulse duration-[8000ms]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/15 blur-[120px] animate-pulse duration-[10000ms]"></div>
        <div className="absolute top-[30%] right-[20%] w-[35%] h-[35%] rounded-full bg-violet-600/10 blur-[100px] animate-pulse duration-[6000ms]"></div>
      </div>

      {/* Floating physical geometry outlines */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute top-12 left-1/4 h-24 w-24 rounded-2xl border border-slate-800/40 bg-slate-900/10 backdrop-blur-md rotate-12 animate-bounce duration-[6000ms]"></div>
        <div className="absolute bottom-20 right-1/4 h-32 w-32 rounded-full border border-slate-800/40 bg-slate-900/10 backdrop-blur-md animate-bounce duration-[8000ms]"></div>
      </div>

      {/* Main Glassmorphic Wrapper */}
      <div className="relative z-10 w-full max-w-md px-6 animate-fadeIn">
        
        {/* Top Branding Section */}
        <div className="text-center mb-6 space-y-2">
          <div className="inline-flex p-3 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl shadow-xl shadow-blue-500/20 border border-blue-400/20">
            <Sparkles className="h-6 w-6 text-white animate-pulse" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-widest uppercase">SWIFT POS</h1>
          <p className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase">Enterprise Secure Gateway</p>
        </div>

        {/* Auth Card Container */}
        <div className="bg-slate-900/70 border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden" id="login-card">
          
          {/* Header Bar */}
          <div className="flex justify-between items-center mb-5 pb-4 border-b border-white/5">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-blue-400" />
              {loginMode === 'pin' ? 'FAST PIN AUTHENTICATION' : 'ENTERPRISE SYSTEM LOGIN'}
            </span>
            {fastLoginEmployee && (
              <button 
                onClick={handleSwitchMode}
                className="text-[10px] text-blue-400 font-black uppercase tracking-wider hover:text-blue-300 transition-colors cursor-pointer flex items-center gap-1"
                id="auth-mode-toggle"
                type="button"
              >
                {loginMode === 'pin' ? 'Use Password' : 'Use Fast PIN'}
              </button>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 bg-red-500/15 border border-red-500/20 rounded-xl p-3 flex gap-2 text-red-300 text-xs font-semibold animate-shake" id="login-error-alert">
              <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-red-400" />
              <p className="leading-tight">{error}</p>
            </div>
          )}

          {/* Success Animation overlay */}
          {success && (
            <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center space-y-3 z-50 animate-fadeIn" id="login-success-overlay">
              <div className="h-12 w-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-emerald-400 animate-bounce" />
              </div>
              <h3 className="text-sm font-bold text-white tracking-widest uppercase">System Gate Cleared</h3>
              <p className="text-[11px] text-slate-400">Restoring terminal environment...</p>
            </div>
          )}

          {/* Lockout Screen */}
          {lockoutTime > 0 ? (
            <div className="py-12 text-center space-y-4" id="lockout-screen">
              <div className="relative h-16 w-16 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-red-500/10 border-t-red-500 animate-spin"></div>
                <span className="font-mono text-base font-black text-red-400">{lockoutTime}s</span>
              </div>
              <h4 className="text-xs font-extrabold text-red-400 uppercase tracking-wider">Gate Terminal Cooldown</h4>
              <p className="text-[11px] text-slate-400 leading-normal max-w-xs mx-auto">
                Rate limiting protocol active. Please wait for the cooldown timer to elapse before logging in.
              </p>
            </div>
          ) : loginMode === 'pin' && fastLoginEmployee ? (
            /* FAST PIN AUTHENTICATION MODE */
            <div className="space-y-5 animate-fadeIn" id="pin-auth-block">
              {/* Remembered User Profile summary */}
              <div className="flex items-center gap-3 bg-slate-950/50 p-3 rounded-2xl border border-white/5 relative">
                <div className="h-12 w-12 rounded-xl bg-slate-800 overflow-hidden border border-white/10 flex-shrink-0">
                  {fastLoginEmployee.photo ? (
                    <img src={fastLoginEmployee.photo} alt={fastLoginEmployee.name} className="h-full w-full object-cover" referrerpolicy="no-referrer" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-blue-600/20 text-blue-400 font-bold text-sm">
                      {fastLoginEmployee.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wider block">Remembered Account</span>
                  <h4 className="text-sm font-black text-white truncate leading-tight">{fastLoginEmployee.name}</h4>
                  <p className="text-[10px] text-slate-400 font-medium truncate">Role: {fastLoginEmployee.role} • {fastLoginEmployee.branch || 'Main Branch'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('SWIFT_POS_LAST_LOGIN_USERNAME');
                    setFastLoginEmployee(null);
                    setLoginMode('credentials');
                  }}
                  className="text-[9px] text-slate-500 hover:text-red-400 underline font-bold absolute top-3 right-3 cursor-pointer"
                >
                  Forget Account
                </button>
              </div>

              {/* PIN circles */}
              <div className="text-center space-y-1.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Enter 4-digit fast security PIN</span>
                <div className="flex items-center justify-center gap-4 py-2">
                  {[0, 1, 2, 3].map((idx) => (
                    <div 
                      key={idx} 
                      className={`h-3 w-3 rounded-full border-2 transition-all duration-150 ${
                        pin.length > idx 
                          ? 'bg-blue-500 border-blue-400 scale-110 shadow shadow-blue-500' 
                          : 'border-slate-700 bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-3 gap-2 py-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handlePinKeyPress(digit)}
                    className="h-12 bg-slate-800/30 hover:bg-slate-800/50 active:scale-95 text-sm font-extrabold text-white rounded-xl border border-white/5 flex items-center justify-center transition-all cursor-pointer shadow-sm"
                  >
                    {digit}
                  </button>
                ))}
                
                <button
                  type="button"
                  onClick={() => { playBeep('click'); setPin(''); }}
                  className="h-12 bg-slate-800/30 hover:bg-slate-800/50 active:scale-95 text-xs font-bold text-slate-400 hover:text-white rounded-xl border border-white/5 flex items-center justify-center transition-all cursor-pointer"
                >
                  Clear
                </button>

                <button
                  type="button"
                  onClick={() => handlePinKeyPress('0')}
                  className="h-12 bg-slate-800/30 hover:bg-slate-800/50 active:scale-95 text-sm font-extrabold text-white rounded-xl border border-white/5 flex items-center justify-center transition-all cursor-pointer shadow-sm"
                >
                  0
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPin('');
                    setLoginMode('credentials');
                  }}
                  className="h-12 bg-slate-800/30 hover:bg-slate-800/50 active:scale-95 text-xs font-bold text-blue-400 hover:text-blue-300 rounded-xl border border-white/5 flex items-center justify-center transition-all cursor-pointer"
                >
                  Switch User
                </button>
              </div>
            </div>
          ) : (
            /* USERNAME + PASSWORD AUTHENTICATION BLOCK */
            <form onSubmit={handleCredentialsSubmit} className="space-y-4 animate-fadeIn" id="credentials-form">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block" htmlFor="login-username-input">Enterprise Username *</label>
                <div className="relative">
                  <User className="absolute inset-y-0 left-3 h-4 w-4 text-slate-500 my-auto" />
                  <input
                    id="login-username-input"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter security username"
                    className="w-full bg-slate-950/80 border border-white/5 hover:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl py-2 pl-10 pr-4 text-xs font-medium text-white placeholder-slate-500 focus:outline-none transition-all font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block" htmlFor="login-password-input">Security Password *</label>
                <div className="relative">
                  <KeyRound className="absolute inset-y-0 left-3 h-4 w-4 text-slate-500 my-auto" />
                  <input
                    id="login-password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter security password"
                    className="w-full bg-slate-950/80 border border-white/5 hover:border-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-xl py-2 pl-10 pr-12 text-xs font-medium text-white placeholder-slate-500 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => { playBeep('click'); setShowPassword(!showPassword); }}
                    className="absolute inset-y-0 right-3 flex items-center p-1 text-slate-500 hover:text-slate-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between py-1 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-400 font-medium">
                  <input
                    type="checkbox"
                    checked={rememberUsername}
                    onChange={(e) => setRememberUsername(e.target.checked)}
                    className="rounded border-slate-700 text-blue-600 focus:ring-0 bg-slate-800"
                  />
                  <span>Remember Username</span>
                </label>
                {fastLoginEmployee && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setPin('');
                      setLoginMode('pin');
                    }}
                    className="text-blue-400 font-bold hover:underline cursor-pointer flex items-center gap-1 text-[10px] uppercase"
                  >
                    <Fingerprint className="h-3 w-3" /> Quick PIN Login
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full text-center py-2.5 rounded-xl font-bold text-xs shadow-lg transition-all cursor-pointer bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/15 flex items-center justify-center gap-1.5 active:translate-y-0.5 ${
                  isLoading ? 'opacity-70 cursor-not-allowed' : ''
                }`}
                id="login-submit-button"
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <span>Verifying Security Clearance...</span>
                  </>
                ) : (
                  <>
                    <ArrowRight className="h-4 w-4" />
                    <span>Authorize Secure Access</span>
                  </>
                )}
              </button>
            </form>
          )}

        </div>

        {/* Footer version and disclaimer info */}
        <div className="text-center mt-6 space-y-1">
          <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">SWIFT SECURE GATEWAY v1.5.0</p>
          <p className="text-[8px] text-slate-600 font-medium leading-normal">
            Secure offline-authoritative POS vault. Unauthorized access attempts are monitored and recorded into the persistent enterprise audit log.
          </p>
        </div>

      </div>
    </div>
  );
}
