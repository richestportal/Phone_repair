import React, { useState, useEffect } from 'react';
import { Payment, PaymentMethod } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { RecordPaymentModal } from './RecordPaymentModal';
import {
  CreditCard,
  Search,
  Plus,
  Filter,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Receipt,
  ExternalLink,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const PaymentManager: React.FC = () => {
  const { globalSearch, openDocumentModal, addToast } = useApp();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  const fetchPayments = async () => {
    try {
      const res = await api.getPayments({
        method: selectedMethod,
        search: searchQuery || globalSearch,
      });
      setPayments(res.payments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [selectedMethod, searchQuery, globalSearch]);

  const totalCollected = payments
    .filter(p => p.status === 'SUCCESSFUL')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" /> Payments & Transactions Ledger
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit installment inflows, Paystack/Flutterwave settlements, cash deposits, and official receipts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Record Installment Payment
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search reference, receipt, customer..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['ALL', 'BANK_TRANSFER', 'CASH', 'PAYSTACK', 'CARD', 'POS'].map(m => (
            <button
              key={m}
              onClick={() => setSelectedMethod(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                selectedMethod === m
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {m.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="px-5 py-3.5">Receipt & Reference</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Amount (₦)</th>
                <th className="px-5 py-3.5">Channel / Method</th>
                <th className="px-5 py-3.5">Date & Time</th>
                <th className="px-5 py-3.5">Collector Staff</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500">
                    No transactions matching your criteria.
                  </td>
                </tr>
              ) : (
                payments.map(payment => (
                  <tr key={payment.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-bold text-white block font-mono">{payment.receiptNumber}</span>
                      <span className="text-[11px] text-slate-400 font-mono">{payment.paymentReference}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-200 block">{payment.customerName}</span>
                      <span className="text-[11px] text-slate-400 font-mono">{payment.contractId}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-emerald-400 font-extrabold text-sm font-mono block">
                        ₦{payment.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                        {payment.paymentMethod.replace('_', ' ')}
                      </span>
                      {payment.gatewayTransactionId && (
                        <span className="block text-[10px] text-slate-500 font-mono truncate max-w-[120px] mt-0.5">
                          {payment.gatewayTransactionId}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-400 text-[11px]">
                      {new Date(payment.paymentDate).toLocaleDateString()}{' '}
                      <span className="text-slate-500">{new Date(payment.paymentDate).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-300 text-xs">
                      {payment.collectorStaffName || 'System Gateway'}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          payment.status === 'SUCCESSFUL'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => openDocumentModal('RECEIPT', { payment })}
                        className="px-2.5 py-1 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 inline-flex items-center gap-1"
                        title="Download Payment Receipt"
                      >
                        <Receipt className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Receipt</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {isRecordModalOpen && (
        <RecordPaymentModal
          onClose={() => setIsRecordModalOpen(false)}
          onSuccess={() => fetchPayments()}
        />
      )}
    </div>
  );
};
