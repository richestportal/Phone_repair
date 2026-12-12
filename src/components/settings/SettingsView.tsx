import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../lib/api';
import {
  Settings,
  ShieldCheck,
  CreditCard,
  Bell,
  Building,
  Save,
  CheckCircle2,
  Lock,
  Globe,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { systemSettings, addToast, refreshData } = useApp();
  const [formData, setFormData] = useState({ ...systemSettings });
  const [isSaving, setIsSaving] = useState(false);

  React.useEffect(() => {
    if (systemSettings) {
      setFormData(prev => ({ ...prev, ...systemSettings }));
    }
  }, [systemSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await api.updateSettings(formData);
      if (res.settings) {
        addToast({
          type: 'success',
          title: 'System Settings Updated',
          message: 'Shop preferences and MDM enforcement policies saved.',
        });
        refreshData();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: 'Could not update system configuration.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-emerald-400" /> Platform Configuration & MDM Thresholds
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure shop profile, payment gateway credentials, grace periods, and escalation policies.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Shop Branding */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building className="w-4 h-4 text-emerald-400" /> Shop Profile & Currency
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Phone Shop Legal Name</label>
              <input
                type="text"
                value={formData.shopName}
                onChange={e => setFormData({ ...formData, shopName: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Currency Symbol & Code</label>
              <input
                type="text"
                value={formData.currency}
                onChange={e => setFormData({ ...formData, currency: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Primary Store Phone / Support Helpline</label>
              <input
                type="text"
                value={formData.supportHelplinePhone}
                onChange={e => setFormData({ ...formData, supportHelplinePhone: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Store Address / Lagos Headquarters</label>
              <input
                type="text"
                value={formData.storeAddress}
                onChange={e => setFormData({ ...formData, storeAddress: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
              />
            </div>
          </div>
        </div>

        {/* MDM Overdue Thresholds */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" /> Automated MDM Escalation Policy
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Grace Period (Days)</label>
              <input
                type="number"
                min={0}
                value={formData.gracePeriodDays}
                onChange={e => setFormData({ ...formData, gracePeriodDays: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
              />
              <span className="text-[10px] text-slate-500">Days before account flagged overdue</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Reminder Banner Trigger (Days Overdue)</label>
              <input
                type="number"
                min={1}
                value={formData.reminderBannerDaysOverdue}
                onChange={e => setFormData({ ...formData, reminderBannerDaysOverdue: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
              />
              <span className="text-[10px] text-slate-500">Activates lock-screen notification</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Restricted Mode Trigger (Days Overdue)</label>
              <input
                type="number"
                min={1}
                value={formData.restrictionModeDaysOverdue}
                onChange={e => setFormData({ ...formData, restrictionModeDaysOverdue: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
              />
              <span className="text-[10px] text-slate-500">Locks non-essential apps (112 unlocked)</span>
            </div>
          </div>
        </div>

        {/* Payment Gateways */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-teal-400" /> Payment Gateway Integration (Paystack / Monnify)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Paystack Public Key</label>
              <input
                type="text"
                value={formData.paystackPublicKey}
                onChange={e => setFormData({ ...formData, paystackPublicKey: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Termii SMS Sender ID</label>
              <input
                type="text"
                value={formData.termiiSenderId}
                onChange={e => setFormData({ ...formData, termiiSenderId: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950 flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
};
