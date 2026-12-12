import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Customer, FinancingContract, Payment, EnrolledDeviceMDM, SupportTicket, NotificationLog, AuditLog } from '../../types';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  FileSpreadsheet,
  CreditCard,
  Smartphone,
  LifeBuoy,
  ShieldCheck,
  Calendar,
  AlertCircle,
  Eye,
  EyeOff,
  Send,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface CustomerDetailDrawerProps {
  customerId: string;
  onClose: () => void;
  onSelectCustomerForPortal: (customerId: string) => void;
}

export const CustomerDetailDrawer: React.FC<CustomerDetailDrawerProps> = ({
  customerId,
  onClose,
  onSelectCustomerForPortal,
}) => {
  const { openDocumentModal, setActiveTab } = useApp();
  const [details, setDetails] = useState<{
    customer: Customer;
    stats: any;
    contracts: FinancingContract[];
    payments: Payment[];
    enrolledDevices: EnrolledDeviceMDM[];
    tickets: SupportTicket[];
    notifications: NotificationLog[];
    auditLogs: AuditLog[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveSubTab] = useState<'contracts' | 'payments' | 'devices' | 'tickets' | 'audit'>('contracts');
  const [showIdNumber, setShowIdNumber] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await api.getCustomerDetails(customerId);
        setDetails(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [customerId]);

  if (loading || !details) {
    return (
      <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-slate-900 border-l border-slate-800 shadow-2xl z-50 p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading Customer 360 Profile...</p>
        </div>
      </div>
    );
  }

  const { customer, stats, contracts, payments, enrolledDevices, tickets, auditLogs } = details;

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-6 border-b border-slate-800 flex items-start justify-between bg-slate-950/60">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white font-bold text-lg border border-emerald-500/30 shadow-md">
            {customer.fullName.split(' ').map(n => n[0]).join('').substring(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">{customer.fullName}</h2>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  customer.status === 'ACTIVE'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : customer.status === 'OVERDUE'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                {customer.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              ID: {customer.customerId} • Reg: {new Date(customer.registrationDate).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              onSelectCustomerForPortal(customer.id);
              setActiveTab('customer-portal');
              onClose();
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
          >
            Open in Portal
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Personal KYC Info Grid */}
        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/60 space-y-3">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">KYC & Contact Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{customer.phoneNumber}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              <span className="truncate">{customer.email || 'No email registered'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{customer.address}, {customer.lga}, {customer.state}</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-700">
              <span className="text-slate-400 font-medium">{customer.identificationType}:</span>
              <div className="flex items-center gap-1.5 font-mono text-slate-200">
                <span>
                  {showIdNumber
                    ? customer.identificationNumber
                    : `${customer.identificationNumber.substring(0, 3)}****${customer.identificationNumber.slice(-3)}`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowIdNumber(!showIdNumber)}
                  className="text-slate-400 hover:text-slate-200 p-0.5"
                  title="Toggle ID visibility"
                >
                  {showIdNumber ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          {customer.emergencyContactName && (
            <div className="pt-2 border-t border-slate-700/50 text-xs text-slate-400 flex items-center justify-between">
              <span>Next of Kin / Guarantor:</span>
              <span className="font-semibold text-slate-200">
                {customer.emergencyContactName} ({customer.emergencyContactPhone})
              </span>
            </div>
          )}
        </div>

        {/* Financial Summary KPI Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 bg-slate-800/40 rounded-xl border border-slate-700/50">
            <span className="text-[11px] text-slate-400 block">Total Financed</span>
            <span className="text-sm font-bold text-white mt-1 block">₦{stats.totalFinanced.toLocaleString()}</span>
          </div>
          <div className="p-3.5 bg-slate-800/40 rounded-xl border border-slate-700/50">
            <span className="text-[11px] text-slate-400 block">Total Paid</span>
            <span className="text-sm font-bold text-emerald-400 mt-1 block">₦{stats.totalPaid.toLocaleString()}</span>
          </div>
          <div className="p-3.5 bg-slate-800/40 rounded-xl border border-slate-700/50">
            <span className="text-[11px] text-slate-400 block">Outstanding</span>
            <span className="text-sm font-bold text-amber-300 mt-1 block">₦{stats.totalOutstanding.toLocaleString()}</span>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div>
          <div className="flex border-b border-slate-800 text-xs font-semibold gap-4">
            <button
              onClick={() => setActiveSubTab('contracts')}
              className={`pb-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'contracts'
                  ? 'text-emerald-400 border-b-2 border-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Contracts ({contracts.length})
            </button>
            <button
              onClick={() => setActiveSubTab('payments')}
              className={`pb-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'payments'
                  ? 'text-emerald-400 border-b-2 border-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" /> Payments ({payments.length})
            </button>
            <button
              onClick={() => setActiveSubTab('devices')}
              className={`pb-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'devices'
                  ? 'text-emerald-400 border-b-2 border-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> MDM Devices ({enrolledDevices.length})
            </button>
            <button
              onClick={() => setActiveSubTab('tickets')}
              className={`pb-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'tickets'
                  ? 'text-emerald-400 border-b-2 border-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LifeBuoy className="w-3.5 h-3.5" /> Tickets ({tickets.length})
            </button>
          </div>

          <div className="pt-4">
            {activeTab === 'contracts' && (
              <div className="space-y-3">
                {contracts.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No financing contracts found.</p>
                ) : (
                  contracts.map(c => (
                    <div
                      key={c.id}
                      className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-white block">{c.deviceModel}</span>
                          <span className="text-[11px] font-mono text-emerald-400">{c.contractId}</span>
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                            c.contractStatus === 'ACTIVE'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : c.contractStatus === 'PAID_OFF'
                              ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {c.contractStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Financing Price:</span>
                          <span className="font-semibold">₦{c.financingPrice.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Outstanding:</span>
                          <span className="font-semibold text-amber-300">₦{c.outstandingBalance.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Installment:</span>
                          <span>₦{c.installmentAmount.toLocaleString()} / {c.paymentFrequency.toLowerCase()}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Next Due Date:</span>
                          <span>{c.nextDueDate?.substring(0, 10)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-700/50">
                        <button
                          onClick={() => openDocumentModal('AGREEMENT', { contract: c, customer })}
                          className="px-2.5 py-1 rounded text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> Agreement
                        </button>
                        <button
                          onClick={() => openDocumentModal('SCHEDULE', { contract: c, customer })}
                          className="px-2.5 py-1 rounded text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 flex items-center gap-1"
                        >
                          <Calendar className="w-3 h-3" /> Schedule
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'payments' && (
              <div className="space-y-2">
                {payments.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No payment records found.</p>
                ) : (
                  payments.map(p => (
                    <div
                      key={p.id}
                      className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60 flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-400">₦{p.amount.toLocaleString()}</span>
                          <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                            {p.paymentMethod}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5 font-mono">
                          {p.receiptNumber} • {new Date(p.paymentDate).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => openDocumentModal('RECEIPT', { payment: p, customer })}
                        className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white"
                        title="Download Payment Receipt"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'devices' && (
              <div className="space-y-3">
                {enrolledDevices.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No enrolled Android devices.</p>
                ) : (
                  enrolledDevices.map(d => (
                    <div
                      key={d.id}
                      className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${d.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                          <span className="text-xs font-mono font-bold text-slate-200">{d.deviceManagementId}</span>
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            d.managementState === 'NORMAL'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : d.managementState === 'RESTRICTED_MODE'
                              ? 'bg-rose-500/10 text-rose-400'
                              : 'bg-amber-500/10 text-amber-400'
                          }`}
                        >
                          {d.managementState}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                        <div>OS: {d.androidOsVersion}</div>
                        <div>Battery: {d.batteryLevel}%</div>
                        <div>Agent: {d.agentVersion}</div>
                        <div>Check-in: {new Date(d.lastCheckInTimestamp).toLocaleTimeString()}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'tickets' && (
              <div className="space-y-2">
                {tickets.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No support tickets.</p>
                ) : (
                  tickets.map(t => (
                    <div
                      key={t.id}
                      className="p-3 bg-slate-800/40 rounded-xl border border-slate-700/60 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-200">{t.subject}</span>
                        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2">{t.messages[0]?.message}</p>
                      {t.restrictionFreezeActive && (
                        <span className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-amber-400" /> Restriction Freeze Active
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
