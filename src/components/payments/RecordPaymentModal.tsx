import React, { useState, useEffect } from 'react';
import { FinancingContract, PaymentMethod } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { X, CreditCard, ShieldCheck, CheckCircle2, DollarSign, Smartphone } from 'lucide-react';

interface RecordPaymentModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({ onClose, onSuccess }) => {
  const { addToast, currentUser, openDocumentModal } = useApp();
  const [contracts, setContracts] = useState<FinancingContract[]>([]);
  const [loadingContracts, setLoadingContracts] = useState(true);

  const [selectedContractId, setSelectedContractId] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BANK_TRANSFER');
  const [gatewayTxId, setGatewayTxId] = useState('');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const fetchActiveContracts = async () => {
      try {
        const res = await api.getContracts({ status: 'ALL' });
        const uncompleted = (res.contracts || []).filter(c => c.contractStatus !== 'PAID_OFF');
        setContracts(uncompleted);
        if (uncompleted.length > 0) {
          setSelectedContractId(uncompleted[0].id);
          setAmount(uncompleted[0].installmentAmount);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingContracts(false);
      }
    };
    fetchActiveContracts();
  }, []);

  const selectedContract = contracts.find(c => c.id === selectedContractId);

  const handleContractChange = (contractId: string) => {
    setSelectedContractId(contractId);
    const cont = contracts.find(c => c.id === contractId);
    if (cont) {
      setAmount(cont.installmentAmount);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractId || amount <= 0) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please select a contract and enter a valid positive payment amount.',
      });
      return;
    }

    setIsProcessing(true);
    try {
      const res = await api.recordPayment({
        contractId: selectedContractId,
        amount,
        paymentMethod,
        collectorStaffId: currentUser?.id,
        collectorStaffName: currentUser?.name,
        gatewayTransactionId: gatewayTxId || undefined,
        notes,
      });

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Payment Recorded Successfully',
          message: `₦${amount.toLocaleString()} credited to Contract ${res.contract?.contractId}. Receipt: ${res.payment?.receiptNumber}`,
        });

        // Trigger Receipt Modal
        if (res.payment) {
          openDocumentModal('RECEIPT', { payment: res.payment, contract: res.contract });
        }

        onSuccess();
        onClose();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Payment Processing Failed',
        message: 'Unable to commit payment to ledger.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Record Installment Payment</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Credits payment, automatically allocates across installments, and reconciles MDM.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loadingContracts ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Contract Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Select Financing Contract *</label>
              <select
                required
                value={selectedContractId}
                onChange={e => handleContractChange(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {contracts.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.contractId} - {c.customerName} ({c.deviceModel}) - Bal: ₦{c.outstandingBalance.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {selectedContract && (
              <div className="p-3 bg-slate-800/40 border border-slate-700/60 rounded-xl grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Standard Installment:</span>
                  <span className="font-semibold text-white">₦{selectedContract.installmentAmount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Outstanding Balance:</span>
                  <span className="font-semibold text-amber-300">₦{selectedContract.outstandingBalance.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Contract Status:</span>
                  <span className="font-semibold text-emerald-400 uppercase">{selectedContract.contractStatus}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amount Paid (₦) *</label>
                <input
                  type="number"
                  required
                  min={100}
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  placeholder="e.g. 50000"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Method *</label>
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="BANK_TRANSFER">Bank Transfer (NIBSS/Instant)</option>
                  <option value="CASH">Cash (In-Store Collector)</option>
                  <option value="PAYSTACK">Paystack Card/Direct Debit</option>
                  <option value="FLUTTERWAVE">Flutterwave</option>
                  <option value="POS">In-Shop POS Terminal</option>
                  <option value="USSD">USSD Banking Code</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Bank / Gateway Transaction Reference (Optional)
              </label>
              <input
                type="text"
                value={gatewayTxId}
                onChange={e => setGatewayTxId(e.target.value)}
                placeholder="e.g. PSTK_TX_849201948 or NIBSS/FT/0029"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Notes / Remark</label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. Month 2 installment paid via Zenith Bank transfer"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-xl flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Payment will automatically clear overdue installments and unrestrict the Android device immediately.
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950 flex items-center gap-1.5 disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                {isProcessing ? 'Processing...' : 'Confirm & Credit Payment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
