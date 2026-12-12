import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import {
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  PieChart,
  Users,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts';

export const ReportsView: React.FC = () => {
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.getReports();
        setReportData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExportCsv = () => {
    if (!reportData) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Financed Volume', `NGN ${reportData.financialMetrics?.totalFinancingVolume}`],
      ['Total Cash Collected', `NGN ${reportData.financialMetrics?.totalCollected}`],
      ['Outstanding Portfolio Balance', `NGN ${reportData.financialMetrics?.totalOutstandingBalance}`],
      ['Active Contracts Count', reportData.operationalMetrics?.activeContractsCount],
      ['Overdue Contracts Count', reportData.operationalMetrics?.overdueContractsCount],
      ['Restricted Devices Count', reportData.operationalMetrics?.restrictedDevicesCount],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Wizard_Finance_Executive_Report_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || !reportData) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  const { financialMetrics, operationalMetrics, agingOverduePortfolio, monthlyCollections } = reportData;

  const COLORS = ['#10b981', '#f59e0b', '#f43f5e', '#14b8a6'];

  const agingChartData = [
    { name: '1-7 Days', value: agingOverduePortfolio['1_7_DAYS'].amount, count: agingOverduePortfolio['1_7_DAYS'].count },
    { name: '8-14 Days', value: agingOverduePortfolio['8_14_DAYS'].amount, count: agingOverduePortfolio['8_14_DAYS'].count },
    { name: '15-30 Days', value: agingOverduePortfolio['15_30_DAYS'].amount, count: agingOverduePortfolio['15_30_DAYS'].count },
    { name: '30+ Days', value: agingOverduePortfolio['30_PLUS_DAYS'].amount, count: agingOverduePortfolio['30_PLUS_DAYS'].count },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" /> Executive Financial & Portfolio Reports
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit portfolio aging, repayment velocity, default risks, and cash flow forecasts.
          </p>
        </div>
        <button
          onClick={handleExportCsv}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950 flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-1">
          <span className="text-xs text-slate-400">Total Financed Volume</span>
          <div className="text-xl font-bold text-white font-mono">
            ₦{financialMetrics.totalFinancingVolume.toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-400">Originated Credit</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-1">
          <span className="text-xs text-slate-400">Total Inflow Collected</span>
          <div className="text-xl font-bold text-emerald-400 font-mono">
            ₦{financialMetrics.totalCollected.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">{financialMetrics.repaymentVelocity}% Collection Rate</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-1">
          <span className="text-xs text-slate-400">Outstanding Principal</span>
          <div className="text-xl font-bold text-amber-300 font-mono">
            ₦{financialMetrics.totalOutstandingBalance.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">{operationalMetrics.activeContractsCount} Active Plans</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg space-y-1">
          <span className="text-xs text-slate-400">At-Risk Overdue Portfolio</span>
          <div className="text-xl font-bold text-rose-400 font-mono">
            ₦{financialMetrics.overdueAmount.toLocaleString()}
          </div>
          <span className="text-[11px] text-rose-400/80">{operationalMetrics.overdueContractsCount} Accounts</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Collection Performance */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> Monthly Installment Collections (₦)
            </h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyCollections}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={v => `₦${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(val: any) => [`₦${Number(val).toLocaleString()}`, 'Collected']}
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '12px' }}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Portfolio Aging Analysis */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" /> Overdue Aging Breakdown (Delinquency Tiers)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {agingChartData.map((tier, idx) => (
              <div key={tier.name} className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 block">{tier.name}</span>
                <div className="font-bold text-white font-mono">₦{tier.value.toLocaleString()}</div>
                <span className="text-[10px] text-amber-300">{tier.count} Accounts</span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="flex items-center justify-between">
              <span>Automated Background Escalation Status:</span>
              <span className="text-emerald-400 font-semibold">Active & Healthy</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Accounts overdue &gt;3 days receive automated SMS & FCM reminders. Accounts &gt;7 days activate lock-screen reminder banners. Accounts &gt;14 days enter non-essential app restriction mode with emergency 112 calls permanently preserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
