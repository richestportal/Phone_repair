import React, { useState, useEffect } from 'react';
import { FinancingContract } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { NewContractModal } from './NewContractModal';
import {
  FileSpreadsheet,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  Calendar,
  CreditCard,
  ExternalLink,
  ChevronRight,
  Smartphone,
  Eye,
} from 'lucide-react';

export const ContractManager: React.FC = () => {
  const { globalSearch, openDocumentModal, setActiveTab } = useApp();
  const [contracts, setContracts] = useState<FinancingContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  const fetchContracts = async () => {
    try {
      const res = await api.getContracts({
        status: selectedStatus,
        search: searchQuery || globalSearch,
      });
      setContracts(res.contracts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, [selectedStatus, searchQuery, globalSearch]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" /> Financing Contracts & Installment Schedules
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitor active credit agreements, automated installment schedules, and overdue accounts.
          </p>
        </div>
        <button
          onClick={() => setIsNewModalOpen(true)}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> New Financing Plan
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search contract ID, customer, phone..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['ALL', 'ACTIVE', 'OVERDUE', 'PAID_OFF', 'DEFAULTED'].map(st => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                selectedStatus === st
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Contract Cards Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        </div>
      ) : contracts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <FileSpreadsheet className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-300">No Financing Contracts Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Create a new contract for an in-stock smartphone to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {contracts.map(contract => {
            const paidPct = Math.min(
              100,
              Math.round((contract.amountPaid / contract.financingPrice) * 100)
            );

            return (
              <div
                key={contract.id}
                className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 shadow-lg transition-all space-y-4"
              >
                {/* Header info */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {contract.contractId}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          contract.contractStatus === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : contract.contractStatus === 'OVERDUE'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : contract.contractStatus === 'PAID_OFF'
                            ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {contract.contractStatus}
                        {contract.daysOverdue > 0 && ` (${contract.daysOverdue}d Overdue)`}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-1.5">{contract.deviceModel}</h3>
                    <p className="text-xs text-slate-400">
                      Customer: <strong className="text-slate-200">{contract.customerName}</strong> ({contract.customerPhone})
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Total Financed</span>
                    <span className="text-base font-extrabold text-white font-mono">
                      ₦{contract.financingPrice.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Repayment Progress Bar */}
                <div className="space-y-1.5 bg-slate-950/50 p-3 rounded-xl border border-slate-800/80">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-emerald-400 font-mono">Paid: ₦{contract.amountPaid.toLocaleString()}</span>
                    <span className="text-slate-400 font-mono">{paidPct}%</span>
                    <span className="text-amber-300 font-mono">
                      Balance: ₦{contract.outstandingBalance.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${paidPct}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        contract.contractStatus === 'PAID_OFF'
                          ? 'bg-teal-400'
                          : contract.contractStatus === 'OVERDUE'
                          ? 'bg-rose-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Key Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-300 pt-1">
                  <div className="p-2 bg-slate-800/50 rounded-lg">
                    <span className="text-[10px] text-slate-400 block">Installment:</span>
                    <span className="font-semibold text-white">
                      ₦{contract.installmentAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-2 bg-slate-800/50 rounded-lg">
                    <span className="text-[10px] text-slate-400 block">Frequency:</span>
                    <span className="font-semibold text-white capitalize">
                      {contract.paymentFrequency.toLowerCase()}
                    </span>
                  </div>
                  <div className="p-2 bg-slate-800/50 rounded-lg">
                    <span className="text-[10px] text-slate-400 block">Next Due:</span>
                    <span className={`font-semibold ${contract.contractStatus === 'OVERDUE' ? 'text-rose-400' : 'text-slate-200'}`}>
                      {contract.nextDueDate?.substring(0, 10)}
                    </span>
                  </div>
                  <div className="p-2 bg-slate-800/50 rounded-lg">
                    <span className="text-[10px] text-slate-400 block">IMEI:</span>
                    <span className="font-mono text-slate-300 text-[11px]">
                      {contract.deviceImeiMasked}
                    </span>
                  </div>
                </div>

                {/* Actions Bar */}
                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openDocumentModal('AGREEMENT', { contract })}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Legal Agreement
                    </button>
                    <button
                      onClick={() => openDocumentModal('SCHEDULE', { contract })}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Full Schedule
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {contract.contractStatus !== 'PAID_OFF' && (
                      <button
                        onClick={() => setActiveTab('payments')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm flex items-center gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Record Payment
                      </button>
                    )}
                    <button
                      onClick={() => setActiveTab('devices')}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                      title="View MDM Device"
                    >
                      <Smartphone className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Contract Wizard Modal */}
      {isNewModalOpen && (
        <NewContractModal
          onClose={() => setIsNewModalOpen(false)}
          onCreated={() => fetchContracts()}
        />
      )}
    </div>
  );
};
