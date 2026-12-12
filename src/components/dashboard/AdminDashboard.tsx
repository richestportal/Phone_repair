import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../lib/api';
import {
  Users,
  Smartphone,
  CreditCard,
  AlertTriangle,
  Clock,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  ArrowUpRight,
  ShieldAlert,
  Radio,
  FileSpreadsheet,
  Zap,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { setActiveTab } = useApp();
  const [data, setData] = useState<{
    kpis: any;
    monthlyRevenue: any[];
    dailyCollections: any[];
    agingAnalysis: any;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await api.getReportsSummary();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-400 font-medium">Loading Financing Analytics...</p>
        </div>
      </div>
    );
  }

  const { kpis, monthlyRevenue, dailyCollections, agingAnalysis } = data;

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-emerald-800/40 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Live Production Metrics
              </span>
              <span className="text-xs text-slate-400 font-mono">Lagos, NG (WAT)</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Financing Operations & Fleet Management
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Track customer installments, real-time NIBSS/Paystack settlements, overdue contracts, and transparent Android Enterprise device compliance.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('contracts')}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950 transition-all flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              New Financing Contract
            </button>
            <button
              onClick={() => setActiveTab('android-simulator')}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition-all flex items-center gap-2"
            >
              <Smartphone className="w-4 h-4 text-amber-400" />
              Live Companion Phone
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Financed */}
        <div
          onClick={() => setActiveTab('contracts')}
          className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-lg hover:shadow-emerald-950/20 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Financed Value</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 group-hover:scale-105 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-white tracking-tight">
              ₦{kpis.totalAmountFinanced.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
              <span className="text-emerald-400 font-semibold">{kpis.activeContractsCount} active plans</span>
              <span>•</span>
              <span>{kpis.completedContractsCount} completed</span>
            </div>
          </div>
        </div>

        {/* Total Collected */}
        <div
          onClick={() => setActiveTab('payments')}
          className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-lg hover:shadow-emerald-950/20 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Collected</span>
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 group-hover:scale-105 transition-transform">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-emerald-400 tracking-tight">
              ₦{kpis.totalAmountCollected.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
              <span className="text-slate-300 font-medium">Success Rate:</span>
              <span className="text-emerald-400 font-semibold">{kpis.paymentSuccessRate}%</span>
            </div>
          </div>
        </div>

        {/* Outstanding Balance */}
        <div
          onClick={() => setActiveTab('contracts')}
          className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-lg hover:shadow-amber-950/20 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Outstanding Balance</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 group-hover:scale-105 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-amber-300 tracking-tight">
              ₦{kpis.totalOutstandingBalance.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
              <span>Today's Collections:</span>
              <span className="text-emerald-400 font-semibold">₦{kpis.todayCollections.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Overdue Amount & Count */}
        <div
          onClick={() => setActiveTab('contracts')}
          className="bg-slate-900 border border-slate-800 hover:border-rose-500/40 p-5 rounded-2xl cursor-pointer transition-all hover:shadow-lg hover:shadow-rose-950/20 group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Overdue Contracts</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20 group-hover:scale-105 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-rose-400 tracking-tight">
              {kpis.overdueContractsCount} Overdue
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
              <span>Overdue Value:</span>
              <span className="text-rose-400 font-semibold">₦{kpis.totalOverdueAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Highlights Grid (Due Today + MDM Fleet Status + Quick Triage) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Due Today & This Week */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-white text-sm">Installments Triage</h3>
            </div>
            <button
              onClick={() => setActiveTab('contracts')}
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
              <span className="text-xs text-slate-400 block">Due Today</span>
              <span className="text-xl font-bold text-white mt-1 block">{kpis.dueTodayCount} contracts</span>
              <span className="text-[11px] text-amber-400 mt-1 block font-medium">Requires follow-up</span>
            </div>
            <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
              <span className="text-xs text-slate-400 block">Due Next 7 Days</span>
              <span className="text-xl font-bold text-white mt-1 block">{kpis.dueThisWeekCount} contracts</span>
              <span className="text-[11px] text-emerald-400 mt-1 block font-medium">Reminders queued</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80">
            <p className="text-xs font-semibold text-slate-400 mb-2">Overdue Aging Buckets</p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center text-slate-300">
                <span>1 - 7 Days Grace:</span>
                <span className="font-mono font-semibold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded">
                  {agingAnalysis['1-7 days'] || 0} phones
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>8 - 14 Days (Warning Banner):</span>
                <span className="font-mono font-semibold bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded">
                  {agingAnalysis['8-14 days'] || 0} phones
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>15+ Days (Restricted Mode):</span>
                <span className="font-mono font-semibold bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded">
                  {(agingAnalysis['15-30 days'] || 0) + (agingAnalysis['30+ days'] || 0)} phones
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Android Fleet & MDM Health */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-amber-400" />
              <h3 className="font-semibold text-white text-sm">Android DPC Fleet Health</h3>
            </div>
            <button
              onClick={() => setActiveTab('devices')}
              className="text-xs text-amber-400 hover:underline flex items-center gap-1"
            >
              Command Center <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-slate-400">Online & Syncing</span>
              </div>
              <span className="text-xl font-bold text-emerald-400 mt-1 block">{kpis.devicesOnline}</span>
            </div>
            <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-slate-500" />
                <span className="text-xs text-slate-400">Offline / Released</span>
              </div>
              <span className="text-xl font-bold text-slate-400 mt-1 block">{kpis.devicesOffline}</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-800/80 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-300 flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Normal Active Policy:
              </span>
              <span className="font-semibold text-slate-200">
                {kpis.devicesOnline - kpis.devicesRestricted - kpis.devicesWarning} devices
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-300 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Reminder Banner Active:
              </span>
              <span className="font-semibold text-amber-400">{kpis.devicesWarning} devices</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-300 flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Non-Essential Restricted:
              </span>
              <span className="font-semibold text-rose-400">{kpis.devicesRestricted} devices</span>
            </div>
          </div>
        </div>

        {/* Column 3: Inventory & Customers Stats */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-teal-400" />
              <h3 className="font-semibold text-white text-sm">Inventory & Customers</h3>
            </div>
            <button
              onClick={() => setActiveTab('inventory')}
              className="text-xs text-teal-400 hover:underline flex items-center gap-1"
            >
              Inventory <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400">Total Registered Customers</span>
              <span className="text-xl font-bold text-white mt-0.5 block">{kpis.totalCustomers}</span>
            </div>
            <button
              onClick={() => setActiveTab('customers')}
              className="px-3 py-1.5 rounded-lg text-xs bg-slate-700 hover:bg-slate-600 text-slate-200"
            >
              View KYC
            </button>
          </div>

          <div className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400">In-Stock Smartphones</span>
              <span className="text-xl font-bold text-emerald-400 mt-0.5 block">{kpis.inventoryInStock} units</span>
            </div>
            <span className="text-xs text-slate-500 font-mono">Available for financing</span>
          </div>

          <div className="p-3 bg-emerald-950/40 border border-emerald-800/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Emergency dialer (112) is permanently unlocked across 100% of managed devices.</span>
          </div>
        </div>
      </div>

      {/* Visual Collections and Revenue Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Financed vs Collected */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white text-sm">Monthly Financing Growth</h3>
              <p className="text-xs text-slate-400">Financed Value vs Cash Collected (₦)</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Collected
              </span>
              <span className="flex items-center gap-1 text-slate-400 font-medium">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-600 inline-block" /> Financed
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {monthlyRevenue.map(m => {
              const maxVal = 5500000;
              const financedPct = Math.min(100, Math.round((m.financed / maxVal) * 100));
              const collectedPct = Math.min(100, Math.round((m.collected / maxVal) * 100));

              return (
                <div key={m.month} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span className="font-medium text-slate-200">{m.month}</span>
                    <span className="font-mono text-emerald-400">
                      ₦{m.collected.toLocaleString()} / ₦{m.financed.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex gap-1">
                    <div
                      style={{ width: `${collectedPct}%` }}
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    />
                    <div
                      style={{ width: `${Math.max(0, financedPct - collectedPct)}%` }}
                      className="h-full bg-slate-600 rounded-full transition-all duration-500 opacity-60"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Collections This Week */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-white text-sm">Daily Collections Run Rate</h3>
              <p className="text-xs text-slate-400">Current Week Inflow by Day (₦)</p>
            </div>
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              Target: ₦500k / day
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-6 pb-2">
            {dailyCollections.map(d => {
              const maxDay = 800000;
              const heightPct = Math.min(100, Math.max(15, Math.round((d.amount / maxDay) * 100)));
              const isTargetMet = d.amount >= 500000;

              return (
                <div key={d.day} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                  <div className="text-[10px] font-mono text-slate-400 group-hover:text-emerald-300 transition-colors">
                    ₦{(d.amount / 1000).toFixed(0)}k
                  </div>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      isTargetMet
                        ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-md shadow-emerald-950'
                        : 'bg-gradient-to-t from-slate-700 to-slate-500'
                    }`}
                  />
                  <span className="text-[11px] font-semibold text-slate-300 mt-1">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
