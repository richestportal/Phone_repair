import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Moon,
  Sun,
  Clock,
  KeyRound,
  Fingerprint,
  Smartphone,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface MdmSettingsScreenProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onBack: () => void;
  deviceDetails: any;
}

export interface LocalMdmPreferences {
  autoLockTimeout: number; // in seconds: 15, 30, 60, 120, 300, 600
  requireComplexPin: boolean;
  minPinLength: number;
  allowBiometrics: boolean;
  lockOnScreenOff: boolean;
  maxFailedAttemptsBeforeLockout: number;
  blockUnknownSources: boolean;
  usbDataTransferRestricted: boolean;
}

export const MdmSettingsScreen: React.FC<MdmSettingsScreenProps> = ({
  isDarkMode,
  onToggleDarkMode,
  onBack,
  deviceDetails,
}) => {
  const { addToast } = useApp();

  const [preferences, setPreferences] = useState<LocalMdmPreferences>({
    autoLockTimeout: 60, // 1 minute
    requireComplexPin: true,
    minPinLength: 6,
    allowBiometrics: true,
    lockOnScreenOff: true,
    maxFailedAttemptsBeforeLockout: 5,
    blockUnknownSources: true,
    usbDataTransferRestricted: true,
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const handleToggle = (key: keyof LocalMdmPreferences) => {
    setPreferences(prev => {
      const next = { ...prev, [key]: !prev[key] };
      setHasUnsavedChanges(true);
      return next;
    });
  };

  const handleTimeoutChange = (seconds: number) => {
    setPreferences(prev => ({ ...prev, autoLockTimeout: seconds }));
    setHasUnsavedChanges(true);
  };

  const handleSavePolicies = () => {
    setHasUnsavedChanges(false);
    addToast({
      type: 'success',
      title: 'MDM Preferences Saved',
      message: `Updated local auto-lock (${preferences.autoLockTimeout}s) & security PIN policy.`,
    });
  };

  const mdm = deviceDetails?.mdm;

  return (
    <div
      id="mdm-settings-screen"
      className="flex-1 flex flex-col justify-between py-1 animate-in fade-in duration-150 text-xs"
    >
      {/* Top App Header */}
      <div className="flex items-center justify-between border-b border-slate-700/40 pb-2 mb-2">
        <div className="flex items-center gap-1.5">
          <button
            id="settings-back-btn"
            onClick={onBack}
            className={`p-1 rounded-lg transition-colors ${
              isDarkMode ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-200 text-slate-700'
            }`}
            title="Go Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h3 className="font-bold text-xs flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            <span>MDM & Security Settings</span>
          </h3>
        </div>

        {/* System-wide Dark Mode Toggle Button */}
        <button
          id="toggle-simulator-dark-mode-btn"
          onClick={onToggleDarkMode}
          className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all shadow-sm ${
            isDarkMode
              ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30'
              : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-900/30'
          }`}
          title="Toggle System Dark/Light Mode on Phone Screen"
        >
          {isDarkMode ? (
            <>
              <Sun className="w-3 h-3 text-amber-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-3 h-3 text-indigo-200" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Scrollable Settings Form */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-0.5 text-[11px]">
        {/* System Theme Adaptive Banner */}
        <div
          className={`p-2.5 rounded-2xl border flex items-center justify-between ${
            isDarkMode
              ? 'bg-slate-950/80 border-slate-800 text-slate-300'
              : 'bg-indigo-50/90 border-indigo-200 text-indigo-950'
          }`}
        >
          <div className="flex items-center gap-2">
            {isDarkMode ? (
              <Moon className="w-4 h-4 text-purple-400 shrink-0" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500 shrink-0" />
            )}
            <div>
              <span className="font-bold block text-[10px]">
                Theme: {isDarkMode ? 'Android Dark Theme' : 'Android Light Theme'}
              </span>
              <span className="text-[9px] opacity-75">Demonstrates UI dynamic responsiveness</span>
            </div>
          </div>
          <button
            onClick={onToggleDarkMode}
            className={`text-[9px] font-semibold px-2 py-0.5 rounded-lg border ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            Switch
          </button>
        </div>

        {/* Section 1: Auto-Lock Timeouts */}
        <div
          className={`p-3 rounded-2xl border space-y-2 ${
            isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold flex items-center gap-1.5 text-emerald-500">
              <Clock className="w-3.5 h-3.5" /> Auto-Lock Timeout
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">
              {preferences.autoLockTimeout >= 60
                ? `${preferences.autoLockTimeout / 60}m`
                : `${preferences.autoLockTimeout}s`}
            </span>
          </div>
          <p className="text-[10px] text-slate-400">
            Enforced maximum idle delay before device automatically engages secure screen lock.
          </p>

          <div className="grid grid-cols-4 gap-1 pt-1 font-mono text-[9px]">
            {[
              { label: '30s', val: 30 },
              { label: '1 min', val: 60 },
              { label: '2 min', val: 120 },
              { label: '5 min', val: 300 },
            ].map(t => (
              <button
                key={t.val}
                onClick={() => handleTimeoutChange(t.val)}
                className={`py-1.5 rounded-lg font-bold transition-all text-center ${
                  preferences.autoLockTimeout === t.val
                    ? 'bg-emerald-500 text-slate-950 font-black shadow-sm'
                    : isDarkMode
                    ? 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1 text-[10px]">
            <span className="text-slate-400">Lock immediately on power button</span>
            <button
              onClick={() => handleToggle('lockOnScreenOff')}
              className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                preferences.lockOnScreenOff ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  preferences.lockOnScreenOff ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Section 2: Security PIN & Password Policy */}
        <div
          className={`p-3 rounded-2xl border space-y-2.5 ${
            isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold flex items-center gap-1.5 text-purple-400">
              <KeyRound className="w-3.5 h-3.5" /> Security PIN & Auth Policies
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 font-mono font-bold">
              Enforced
            </span>
          </div>

          {/* Policy Toggles */}
          <div className="space-y-2 text-[10px]">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium block">Require Complex PIN</span>
                <span className="text-[9px] text-slate-400">Minimum 6 digits, non-sequential</span>
              </div>
              <button
                onClick={() => handleToggle('requireComplexPin')}
                className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                  preferences.requireComplexPin ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    preferences.requireComplexPin ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-800/40">
              <div>
                <span className="font-medium block">Biometric Authentication</span>
                <span className="text-[9px] text-slate-400">Allow Fingerprint & Face Unlock</span>
              </div>
              <button
                onClick={() => handleToggle('allowBiometrics')}
                className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                  preferences.allowBiometrics ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    preferences.allowBiometrics ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-800/40">
              <div>
                <span className="font-medium block">Block Unknown Sources (APK)</span>
                <span className="text-[9px] text-slate-400">Restricts sideloading malicious apps</span>
              </div>
              <button
                onClick={() => handleToggle('blockUnknownSources')}
                className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                  preferences.blockUnknownSources ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    preferences.blockUnknownSources ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-800/40">
              <div>
                <span className="font-medium block">Lockout on 5 Failed PIN Tries</span>
                <span className="text-[9px] text-slate-400">Enforces 30s exponential cooldown</span>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                ACTIVE
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Android Enterprise Compliance */}
        <div
          className={`p-3 rounded-2xl border space-y-1.5 ${
            isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold flex items-center gap-1.5 text-teal-400">
              <ShieldCheck className="w-3.5 h-3.5" /> DPC Agent Policy Status
            </span>
            <span className="text-[9px] font-mono text-teal-300 font-bold">COMPLIANT</span>
          </div>
          <p className="text-[10px] text-slate-400">
            DPC Package: <span className="font-mono text-slate-300">com.wizardfinance.dpc.agent</span>
          </p>
          <div className="text-[9px] text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Policy sync verified with Wizard MDM Cloud</span>
          </div>
        </div>
      </div>

      {/* Save / Apply Footer Button */}
      <div className="pt-2 border-t border-slate-700/40 space-y-1.5">
        <button
          id="save-mdm-policies-btn"
          onClick={handleSavePolicies}
          className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 ${
            hasUnsavedChanges
              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 animate-pulse'
              : isDarkMode
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          {hasUnsavedChanges ? 'Save & Apply MDM Preferences' : 'Preferences Up to Date'}
        </button>
      </div>
    </div>
  );
};
