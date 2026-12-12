import React, { useState } from 'react';
import { useApp, NavTab } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  ShieldCheck,
  Search,
  Bell,
  RefreshCw,
  Smartphone,
  ChevronDown,
  UserCheck,
  Zap,
  Sparkles,
} from 'lucide-react';
import { api } from '../../lib/api';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    switchRole,
    settings,
    globalSearch,
    setGlobalSearch,
    setActiveTab,
    refreshData,
    addToast,
  } = useApp();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isRunningCron, setIsRunningCron] = useState(false);

  const roles: { role: UserRole; label: string; desc: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Admin', desc: 'Full root access & security audit' },
    { role: 'ADMIN', label: 'Admin (Operations)', desc: 'Store management & approvals' },
    { role: 'FINANCE_OFFICER', label: 'Finance Officer', desc: 'Payments, verification & settlements' },
    { role: 'SALES_STAFF', label: 'Sales Representative', desc: 'Customer KYC & financing contracts' },
    { role: 'COLLECTION_OFFICER', label: 'Collection Officer', desc: 'Overdue tracking & field reminders' },
    { role: 'SUPPORT_STAFF', label: 'Support & Disputes', desc: 'Customer tickets & restriction freeze' },
    { role: 'CUSTOMER', label: 'Customer Portal', desc: 'Self-service installments & Pay Now' },
  ];

  const handleTriggerSync = async () => {
    setIsRunningCron(true);
    try {
      const res = await api.runBackgroundJobs();
      await refreshData();
      addToast({
        type: 'success',
        title: 'Background Engine Executed',
        message: res.details?.join(' ') || 'Policy and overdue recalculation synced successfully.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Sync Failed',
        message: 'Unable to reach background cron worker.',
      });
    } finally {
      setIsRunningCron(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center shadow-md shadow-emerald-950/50 border border-emerald-500/30">
            <Smartphone className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-lg text-emerald-400">
                {settings?.companyName || 'WIZARD PHONE FINANCE'}
              </span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
                Enterprise MDM
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden md:block">
              {settings?.tagline || 'Smart Phone Financing. Simple Payments. Secure Management.'}
            </p>
          </div>
        </div>

        {/* Center: Global Quick Search */}
        <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={e => setGlobalSearch(e.target.value)}
              placeholder="Search customer, phone, IMEI, contract WF-..."
              className="w-full bg-slate-800/80 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Background Job Trigger Button */}
          <button
            onClick={handleTriggerSync}
            disabled={isRunningCron}
            title="Run Background Worker: Calculate Due Dates & Sync Policy"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/40 transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isRunningCron ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync Policy</span>
          </button>

          {/* Quick Switch to Android Phone Simulator */}
          <button
            onClick={() => setActiveTab('android-simulator')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-amber-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:to-emerald-500/30 text-amber-300 border border-amber-500/30 transition-all shadow-sm"
          >
            <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Companion Phone</span>
          </button>

          {/* Role Switcher Pill Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-xs font-medium text-slate-200 transition-all"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <div className="text-left hidden sm:block">
                <span className="block font-semibold text-slate-100 text-xs">
                  {currentUser?.name?.split(' ')[0] || 'User'}
                </span>
                <span className="block text-[10px] text-amber-400 font-mono">
                  {currentUser?.role?.replace('_', ' ')}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-4 py-2 border-b border-slate-800">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch Persona / Test Role</p>
                  <p className="text-[11px] text-slate-500">Live role-based access control simulator</p>
                </div>
                <div className="max-h-80 overflow-y-auto py-1">
                  {roles.map(r => (
                    <button
                      key={r.role}
                      onClick={() => {
                        switchRole(r.role);
                        setIsRoleDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 hover:bg-slate-800/80 transition-colors flex items-start gap-2.5 ${
                        currentUser?.role === r.role ? 'bg-emerald-950/40 text-emerald-300 border-l-2 border-emerald-400' : 'text-slate-300'
                      }`}
                    >
                      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-amber-400" />
                      <div>
                        <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                          {r.label}
                          {currentUser?.role === r.role && (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-normal">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">{r.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
