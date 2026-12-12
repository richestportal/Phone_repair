import React, { useState, useEffect } from 'react';
import { EnrolledDeviceMDM, DeviceManagementState } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { AndroidEnterpriseQrModal } from './AndroidEnterpriseQrModal';
import {
  Smartphone,
  Search,
  Radio,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Bell,
  RefreshCw,
  Unlock,
  Lock,
  Battery,
  Terminal,
  Clock,
  AlertTriangle,
  X,
  ExternalLink,
} from 'lucide-react';

export const DeviceCommandCenter: React.FC = () => {
  const { globalSearch, addToast, currentUser, setActiveTab } = useApp();
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [selectedQrDevice, setSelectedQrDevice] = useState<string | null>(null);
  const [commandModalDevice, setCommandModalDevice] = useState<any | null>(null);
  const [selectedCommand, setSelectedCommand] = useState<string>('SEND_REMINDER_PUSH');
  const [commandReason, setCommandReason] = useState<string>('');
  const [customMsg, setCustomMsg] = useState<string>('');
  const [isExecuting, setIsExecuting] = useState(false);

  const fetchDevices = async () => {
    try {
      const res = await api.getDevices({
        state: selectedState,
        search: searchQuery || globalSearch,
      });
      setDevices(res.devices || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [selectedState, searchQuery, globalSearch]);

  const handleExecuteCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandModalDevice) return;

    setIsExecuting(true);
    try {
      const res = await api.executeDeviceCommand(commandModalDevice.id, {
        command: selectedCommand,
        reason: commandReason,
        customMessage: customMsg || undefined,
        actorId: currentUser?.id,
        actorName: currentUser?.name,
        actorRole: currentUser?.role,
      });

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Command Dispatched to Device',
          message: res.message || 'Remote policy updated successfully.',
        });
        setCommandModalDevice(null);
        fetchDevices();
      } else {
        addToast({
          type: 'error',
          title: 'Command Execution Rejected',
          message: res.error || 'Failed to dispatch command.',
        });
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Error',
        message: err?.message || 'Remote DPC connection error.',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-emerald-400" /> Android Enterprise MDM Command Center
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Transparent Device Policy Controller (DPC) fleet management, remote policy sync, and compliance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('android-simulator')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-amber-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:to-emerald-500/30 text-amber-300 border border-amber-500/40 shadow-lg transition-all flex items-center gap-2"
          >
            <Terminal className="w-4 h-4 text-amber-400" />
            Launch Live Companion Simulator
          </button>
        </div>
      </div>

      {/* Security Principles Banner */}
      <div className="bg-slate-900 border border-emerald-800/40 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-xs">
            <span className="font-bold text-white block">Strict Privacy Guardrails Active</span>
            <p className="text-slate-400 mt-0.5">
              Zero Spyware Policy: No tracking of personal chats, photos, camera, or mic. Emergency calling (112) is permanently unlocked.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-700/50">
            DPC Spec: Android Enterprise v2.4
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search DPC ID, serial, customer..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['ALL', 'NORMAL', 'REMINDER_BANNER', 'RESTRICTED_MODE', 'RELEASED'].map(st => (
            <button
              key={st}
              onClick={() => setSelectedState(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                selectedState === st
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Device Fleet Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        </div>
      ) : devices.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <Smartphone className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-300">No Enrolled Devices Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Devices are enrolled automatically when financing contracts are created.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {devices.map(dev => (
            <div
              key={dev.id}
              className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-5 shadow-lg transition-all space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      {dev.deviceManagementId}
                    </span>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <div className={`w-2 h-2 rounded-full ${dev.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                      <span>{dev.isOnline ? 'Online' : 'Offline'}</span>
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1.5">{dev.deviceModel}</h3>
                  <p className="text-xs text-slate-400">
                    Assigned: <strong className="text-slate-200">{dev.customerName}</strong>
                  </p>
                </div>

                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    dev.managementState === 'NORMAL'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : dev.managementState === 'RESTRICTED_MODE'
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      : dev.managementState === 'REMINDER_BANNER'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                  }`}
                >
                  {dev.managementState.replace('_', ' ')}
                </span>
              </div>

              {/* Live Telemetry Info */}
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 grid grid-cols-2 gap-2 text-xs font-mono text-slate-300">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Battery className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Battery: {dev.batteryLevel}%</span>
                </div>
                <div className="text-slate-400">
                  <span>OS: {dev.androidOsVersion}</span>
                </div>
                <div className="text-slate-400 text-[11px] truncate">
                  <span>SN: {dev.hardwareSerial}</span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  <span>Ping: {new Date(dev.lastCheckInTimestamp).toLocaleTimeString()}</span>
                </div>
              </div>

              {/* Financial Status linked */}
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>Contract: <strong className="text-slate-200">{dev.contractStatus}</strong></span>
                <span>Balance: <strong className="text-amber-300 font-mono">₦{dev.outstandingBalance?.toLocaleString()}</strong></span>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedQrDevice(dev.deviceManagementId)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5"
                  title="Show Android Enterprise 6-tap QR provisioning code"
                >
                  <QrCode className="w-3.5 h-3.5 text-emerald-400" /> Provision QR
                </button>

                <button
                  onClick={() => setCommandModalDevice(dev)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm flex items-center gap-1.5"
                >
                  <Terminal className="w-3.5 h-3.5" /> Remote Command
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Android Enterprise QR Modal */}
      {selectedQrDevice && (
        <AndroidEnterpriseQrModal
          deviceManagementId={selectedQrDevice}
          onClose={() => setSelectedQrDevice(null)}
        />
      )}

      {/* Remote Command Modal */}
      {commandModalDevice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Execute Remote DPC Command</h2>
                <p className="text-xs text-slate-400 font-mono">Target: {commandModalDevice.deviceManagementId} ({commandModalDevice.deviceModel})</p>
              </div>
              <button onClick={() => setCommandModalDevice(null)} className="text-slate-400 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteCommand} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Select Command Action *</label>
                <select
                  value={selectedCommand}
                  onChange={e => setSelectedCommand(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="SEND_REMINDER_PUSH">Send Push Notification Reminder (FCM)</option>
                  <option value="ENABLE_BANNER">Display Lock-Screen Payment Reminder Banner</option>
                  <option value="ENABLE_RESTRICTIONS">Enable Restricted Mode (Non-Essential Apps)</option>
                  <option value="RESTORE_NORMAL">Restore Normal Device State (Remove Restrictions)</option>
                  <option value="REQUEST_SYNC">Request Immediate Heartbeat / Policy Sync</option>
                  <option value="RELEASE_DEVICE">Permanently Release Device Management (Paid Off)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Audit Reason / Justification</label>
                <input
                  type="text"
                  value={commandReason}
                  onChange={e => setCommandReason(e.target.value)}
                  placeholder="e.g. Installment overdue 14 days without dispute"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {(selectedCommand === 'SEND_REMINDER_PUSH' || selectedCommand === 'ENABLE_BANNER' || selectedCommand === 'ENABLE_RESTRICTIONS') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Message for Customer Screen (Optional)</label>
                  <textarea
                    rows={3}
                    value={customMsg}
                    onChange={e => setCustomMsg(e.target.value)}
                    placeholder="Enter custom reminder or warning message to appear on the device..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              )}

              {selectedCommand === 'ENABLE_RESTRICTIONS' && (
                <div className="p-3 bg-amber-950/40 border border-amber-800/40 rounded-xl text-xs text-amber-300 space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    NDPR & Consumer Protection Safeguard:
                  </p>
                  <p className="text-slate-300 text-[11px]">
                    Emergency dialer (112) and Wizard Finance helpline remain 100% accessible. If the customer opens a dispute ticket, restrictions will be auto-frozen.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCommandModalDevice(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isExecuting}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950 flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Terminal className="w-4 h-4" />
                  {isExecuting ? 'Transmitting...' : 'Dispatch Remote Command'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
