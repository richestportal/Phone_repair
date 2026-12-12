import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../lib/api';
import {
  UserCircle,
  Smartphone,
  CreditCard,
  Calendar,
  Download,
  LifeBuoy,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Receipt,
  FileSpreadsheet,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const CustomerPortalView: React.FC = () => {
  const {
    selectedCustomerIdForPortal,
    setSelectedCustomerIdForPortal,
    allCustomers,
    openDocumentModal,
    addToast,
    refreshData,
    setActiveTab,
  } = useApp();

  const [details, setDetails] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [isPaying, setIsPaying] = useState(false);

  // New Support Ticket Modal inside portal
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);
  const [disputeSubject, setDisputeSubject] = useState('');
  const [disputeMessage, setDisputeMessage] = useState('');

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomerDetails(selectedCustomerIdForPortal);
      setDetails(res);
      const activeContract = res.contracts.find(c => c.contractStatus !== 'PAID_OFF') || res.contracts[0];
      if (activeContract) {
        setPayAmount(activeContract.installmentAmount);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [selectedCustomerIdForPortal]);

  const handleMakePayment = async () => {
    const contract = details?.contracts?.find((c: any) => c.contractStatus !== 'PAID_OFF') || details?.contracts?.[0];
    if (!contract || payAmount <= 0) return;

    setIsPaying(true);
    try {
      const res = await api.recordPayment({
        contractId: contract.id,
        amount: payAmount,
        paymentMethod: 'PAYSTACK',
        gatewayTransactionId: `PSTK_PORTAL_${Date.now()}`,
        notes: 'Online self-service portal installment payment',
      });

      if (res.success) {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
        });

        addToast({
          type: 'success',
          title: 'Payment Credited Successfully',
          message: `₦${payAmount.toLocaleString()} paid towards ${contract.deviceModel}. Receipt: ${res.payment?.receiptNumber}`,
        });

        if (res.payment) {
          openDocumentModal('RECEIPT', { payment: res.payment, contract });
        }

        await fetchDetails();
        await refreshData();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Payment Failed',
        message: 'Could not process online card transaction.',
      });
    } finally {
      setIsPaying(false);
    }
  };

  const handleOpenDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputeSubject || !disputeMessage || !details?.customer) return;

    const activeContract = details.contracts?.[0];
    try {
      const res = await api.createTicket({
        customerId: details.customer.id,
        contractId: activeContract?.id,
        category: 'DISPUTE',
        subject: disputeSubject,
        message: disputeMessage,
        senderName: details.customer.fullName,
        senderType: 'CUSTOMER',
      });

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Dispute Ticket Opened',
          message: `Ticket #${res.ticket?.ticketNumber} opened. Automatic device restriction freeze is ACTIVE.`,
        });
        setIsDisputeOpen(false);
        setDisputeSubject('');
        setDisputeMessage('');
        fetchDetails();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Could not submit dispute ticket.',
      });
    }
  };

  if (loading || !details) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  const { customer, contracts, payments, enrolledDevices } = details;
  const activeContract = contracts.find((c: any) => c.contractStatus !== 'PAID_OFF') || contracts[0];
  const mdm = enrolledDevices[0];

  const paidPct = activeContract
    ? Math.min(100, Math.round((activeContract.amountPaid / activeContract.financingPrice) * 100))
    : 100;

  const isCompleted = activeContract?.contractStatus === 'PAID_OFF';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Customer Switcher Banner (for demo testing) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <UserCircle className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-300">
            Viewing Portal as: <strong>{customer.fullName}</strong> ({customer.phoneNumber})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400">Switch Customer:</span>
          <select
            value={selectedCustomerIdForPortal}
            onChange={e => setSelectedCustomerIdForPortal(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1 text-xs text-slate-200"
          >
            {allCustomers.map(c => (
              <option key={c.id} value={c.id}>
                {c.fullName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Financing Overview Card */}
      {activeContract ? (
        <div className="bg-gradient-to-br from-slate-900 via-emerald-950/70 to-slate-900 border border-emerald-800/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {activeContract.contractId}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                    isCompleted
                      ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                      : activeContract.contractStatus === 'OVERDUE'
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}
                >
                  {activeContract.contractStatus}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">{activeContract.deviceModel}</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                IMEI: {activeContract.deviceImeiMasked} • Frequency: {activeContract.paymentFrequency.toLowerCase()}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs text-slate-400 block">Remaining Balance</span>
              <div className="text-2xl font-black text-amber-300 font-mono mt-0.5">
                ₦{activeContract.outstandingBalance.toLocaleString()}
              </div>
              <span className="text-[11px] text-slate-400">
                Total Plan: ₦{activeContract.financingPrice.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-emerald-400 font-mono">Paid: ₦{activeContract.amountPaid.toLocaleString()}</span>
              <span className="text-slate-300 font-mono">{paidPct}% Completed</span>
              <span className="text-amber-300 font-mono">
                Bal: ₦{activeContract.outstandingBalance.toLocaleString()}
              </span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${paidPct}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  isCompleted ? 'bg-teal-400' : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                }`}
              />
            </div>
          </div>

          {/* Quick Pay Box */}
          {!isCompleted ? (
            <div className="bg-slate-950/90 p-5 rounded-2xl border border-emerald-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-xs text-slate-400 block">Next Installment Due</span>
                <div className="text-lg font-bold text-white font-mono mt-0.5">
                  ₦{activeContract.installmentAmount.toLocaleString()}{' '}
                  <span className="text-xs text-slate-400 font-normal">
                    (Due {activeContract.nextDueDate?.substring(0, 10)})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <input
                  type="number"
                  value={payAmount}
                  onChange={e => setPayAmount(Number(e.target.value))}
                  className="w-32 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-emerald-400 text-center"
                />
                <button
                  onClick={handleMakePayment}
                  disabled={isPaying}
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-950 flex items-center justify-center gap-2 disabled:opacity-50 transition-transform active:scale-95"
                >
                  <CreditCard className="w-4 h-4" />
                  {isPaying ? 'Processing...' : 'Pay via Paystack'}
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-teal-950/50 border border-teal-800/50 rounded-2xl flex items-center gap-3 text-teal-200 text-xs">
              <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
              <span>
                Congratulations! You have completed all installment payments. Your smartphone is 100% unlocked and owned.
              </span>
            </div>
          )}

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => openDocumentModal('AGREEMENT', { contract: activeContract, customer })}
              className="px-3 py-1.5 rounded-xl text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download Financing Agreement
            </button>
            <button
              onClick={() => openDocumentModal('SCHEDULE', { contract: activeContract, customer })}
              className="px-3 py-1.5 rounded-xl text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5" /> Installment Schedule
            </button>
            <button
              onClick={() => setIsDisputeOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 ml-auto"
            >
              <LifeBuoy className="w-3.5 h-3.5" /> Report Issue / Open Dispute
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-400">
          <Smartphone className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p>No active financing contracts found for this account.</p>
        </div>
      )}

      {/* Payment History */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Receipt className="w-4 h-4 text-emerald-400" /> Your Payment History
        </h3>

        {payments.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No payment receipts yet.</p>
        ) : (
          <div className="divide-y divide-slate-800">
            {payments.map((p: any) => (
              <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-emerald-400 font-mono">₦{p.amount.toLocaleString()}</span>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                      {p.paymentMethod}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {p.receiptNumber} • {new Date(p.paymentDate).toLocaleDateString()}
                  </span>
                </div>
                <button
                  onClick={() => openDocumentModal('RECEIPT', { payment: p, customer })}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1"
                >
                  <Download className="w-3 h-3" /> Receipt
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Open Dispute Modal */}
      {isDisputeOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div>
              <h3 className="text-base font-bold text-white">Open Payment Dispute or Support Ticket</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Submitting a dispute automatically activates a temporary restriction freeze on your phone while our team investigates.
              </p>
            </div>

            <form onSubmit={handleOpenDispute} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Subject / Issue Summary *</label>
                <input
                  type="text"
                  required
                  value={disputeSubject}
                  onChange={e => setDisputeSubject(e.target.value)}
                  placeholder="e.g. Payment made on Saturday not reflecting"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Detailed Explanation & Bank Ref *</label>
                <textarea
                  rows={4}
                  required
                  value={disputeMessage}
                  onChange={e => setDisputeMessage(e.target.value)}
                  placeholder="Please describe the issue, provide transfer reference or session ID..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsDisputeOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950"
                >
                  Submit Dispute & Freeze Restrictions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
