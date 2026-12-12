import React, { useState, useEffect } from 'react';
import { Customer, Device, PaymentFrequency } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { X, Smartphone, User, Calculator, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface NewContractModalProps {
  onClose: () => void;
  onCreated: () => void;
}

export const NewContractModal: React.FC<NewContractModalProps> = ({ onClose, onCreated }) => {
  const { addToast } = useApp();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [cashPrice, setCashPrice] = useState(0);
  const [financingPrice, setFinancingPrice] = useState(0);
  const [depositAmount, setDepositAmount] = useState(0);
  const [totalInstallments, setTotalInstallments] = useState(6);
  const [paymentFrequency, setPaymentFrequency] = useState<PaymentFrequency>('MONTHLY');
  const [firstDueDate, setFirstDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10)
  );

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [cRes, dRes] = await Promise.all([
          api.getCustomers({ status: 'ACTIVE' }),
          api.getInventory({ status: 'IN_STOCK' }),
        ]);
        setCustomers(cRes.customers || []);
        setDevices(dRes.devices || []);

        if (cRes.customers && cRes.customers.length > 0) {
          setSelectedCustomerId(cRes.customers[0].id);
        }
        if (dRes.devices && dRes.devices.length > 0) {
          const firstDev = dRes.devices[0];
          setSelectedDeviceId(firstDev.id);
          setCashPrice(firstDev.cashPrice);
          setFinancingPrice(firstDev.financingPrice);
          setDepositAmount(Math.round(firstDev.financingPrice * 0.2));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingOptions(false);
      }
    };
    fetchOptions();
  }, []);

  const handleDeviceChange = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    const dev = devices.find(d => d.id === deviceId);
    if (dev) {
      setCashPrice(dev.cashPrice);
      setFinancingPrice(dev.financingPrice);
      setDepositAmount(Math.round(dev.financingPrice * 0.2));
    }
  };

  // Calculations
  const amountFinanced = Math.max(0, financingPrice - depositAmount);
  const installmentAmount =
    totalInstallments > 0 ? Math.round((amountFinanced / totalInstallments) * 100) / 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !selectedDeviceId || amountFinanced <= 0) {
      addToast({
        type: 'error',
        title: 'Invalid Parameters',
        message: 'Please ensure customer, phone, and valid deposit are configured.',
      });
      return;
    }

    try {
      const res = await api.createContract({
        customerId: selectedCustomerId,
        deviceId: selectedDeviceId,
        cashPrice,
        financingPrice,
        depositAmount,
        totalInstallments,
        paymentFrequency,
        firstDueDate,
      });

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Financing Contract Created',
          message: `Contract ${res.contract?.contractId} activated. Initial deposit credited and MDM provisioned.`,
        });
        onCreated();
        onClose();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Contract Creation Failed',
        message: 'Unable to initialize financing contract.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Create Phone Financing Contract</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Set up installment terms, calculate monthly payments, and provision transparent DPC.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loadingOptions ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Customer & Phone Select */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Customer (KYC) *</label>
                <select
                  required
                  value={selectedCustomerId}
                  onChange={e => setSelectedCustomerId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} ({c.phoneNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Smartphone in Stock *</label>
                <select
                  required
                  value={selectedDeviceId}
                  onChange={e => handleDeviceChange(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {devices.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.brand} {d.model} ({d.storage}) - ₦{d.financingPrice.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Financial Parameters */}
            <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/60 space-y-4">
              <p className="text-xs font-semibold text-emerald-400">Financing Structure & Deposit</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Total Financed Price (₦)</label>
                  <input
                    type="number"
                    required
                    value={financingPrice}
                    onChange={e => setFinancingPrice(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Initial Deposit (₦)</label>
                  <input
                    type="number"
                    required
                    value={depositAmount}
                    onChange={e => setDepositAmount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Net Financed Amount (₦)</label>
                  <input
                    type="text"
                    disabled
                    value={`₦${amountFinanced.toLocaleString()}`}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Frequency</label>
                  <select
                    value={paymentFrequency}
                    onChange={e => setPaymentFrequency(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="BIWEEKLY">Biweekly (Every 2 wks)</option>
                    <option value="MONTHLY">Monthly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Total Installment Periods</label>
                  <input
                    type="number"
                    min={1}
                    max={36}
                    required
                    value={totalInstallments}
                    onChange={e => setTotalInstallments(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">First Due Date</label>
                  <input
                    type="date"
                    required
                    value={firstDueDate}
                    onChange={e => setFirstDueDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Live Calculation Preview Banner */}
            <div className="p-4 bg-emerald-950/40 border border-emerald-800/40 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs text-emerald-300 block font-medium">Calculated Installment Plan:</span>
                <div className="text-lg font-bold text-white mt-0.5">
                  ₦{installmentAmount.toLocaleString()}{' '}
                  <span className="text-xs text-slate-400 font-normal">/ {paymentFrequency.toLowerCase()}</span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {totalInstallments} total installments totaling ₦{amountFinanced.toLocaleString()}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                <Calculator className="w-5 h-5" />
              </div>
            </div>

            {/* Compliance & Consent Statement */}
            <div className="flex items-start gap-2.5 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p>
                By creating this contract, the customer explicitly acknowledges the financing terms and transparent Android Enterprise management policy via digital consent.
              </p>
            </div>

            {/* Actions */}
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
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950"
              >
                Activate Financing Plan
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
