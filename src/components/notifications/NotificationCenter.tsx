import React, { useState, useEffect } from 'react';
import { NotificationLog, NotificationType, NotificationChannel } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import {
  Send,
  Bell,
  MessageSquare,
  Smartphone,
  Mail,
  CheckCircle2,
  Users,
  Search,
  Filter,
  Sparkles,
} from 'lucide-react';

export const NotificationCenter: React.FC = () => {
  const { addToast, currentUser, allCustomers } = useApp();
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [targetType, setTargetType] = useState<'SINGLE' | 'OVERDUE' | 'ALL_ACTIVE'>('OVERDUE');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [notificationType, setNotificationType] = useState<NotificationType>('PAYMENT_REMINDER');
  const [channel, setChannel] = useState<NotificationChannel>('SMS');
  const [title, setTitle] = useState('Wizard Finance Payment Reminder');
  const [messageTemplate, setMessageTemplate] = useState(
    'Dear {{customer_name}}, this is a friendly reminder that your installment of {{amount}} for Contract {{contract_id}} is due on {{due_date}}. Pay online at wizardfinance.ng or in-store.'
  );
  const [isSending, setIsSending] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    if (allCustomers.length > 0) {
      setSelectedCustomerId(allCustomers[0].id);
    }
  }, [allCustomers]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const res = await api.sendNotification({
        targetType,
        customerId: targetType === 'SINGLE' ? selectedCustomerId : undefined,
        notificationType,
        channel,
        title,
        messageTemplate,
        actorId: currentUser?.id,
        actorName: currentUser?.name,
        actorRole: currentUser?.role,
      });

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Notifications Dispatched',
          message: `Sent ${res.count} message(s) successfully via ${channel}.`,
        });
        fetchNotifications();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Dispatch Failed',
        message: 'Could not send notifications.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const templates: { [key in NotificationType]?: { title: string; template: string } } = {
    PAYMENT_REMINDER: {
      title: 'Wizard Finance Installment Reminder',
      template:
        'Hello {{customer_name}}, your phone installment of {{amount}} for Contract {{contract_id}} is due on {{due_date}}. Pay on time to keep services active.',
    },
    OVERDUE_NOTICE: {
      title: 'URGENT: Installment Overdue',
      template:
        'Notice: {{customer_name}}, your installment of {{amount}} is past due. Outstanding: {{balance}}. Please make payment immediately to avoid device policy restrictions.',
    },
    GENERAL_ANNOUNCEMENT: {
      title: 'Special Promo from Wizard Finance',
      template:
        'Hi {{customer_name}}! Trade in your old phone today and upgrade to the latest 5G flagship with zero additional deposit at Wizard Phone Finance!',
    },
  };

  const handleTemplateSelect = (type: NotificationType) => {
    setNotificationType(type);
    if (templates[type]) {
      setTitle(templates[type]!.title);
      setMessageTemplate(templates[type]!.template);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Send className="w-5 h-5 text-emerald-400" /> Multi-Channel Notification Engine
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Broadcast SMS and Push FCM alerts to individual customers or bulk overdue cohorts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Notification Dispatcher */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-400" /> Compose Message Broadcast
          </h3>

          <form onSubmit={handleSend} className="space-y-4 text-xs">
            {/* Target Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Target Audience *</label>
                <select
                  value={targetType}
                  onChange={e => setTargetType(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="OVERDUE">All Overdue Contract Accounts</option>
                  <option value="ALL_ACTIVE">All Active Financing Customers</option>
                  <option value="SINGLE">Single Specific Customer</option>
                </select>
              </div>

              {targetType === 'SINGLE' && (
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Select Customer *</label>
                  <select
                    value={selectedCustomerId}
                    onChange={e => setSelectedCustomerId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    {allCustomers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.fullName} ({c.phoneNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Delivery Channel *</label>
                <select
                  value={channel}
                  onChange={e => setChannel(e.target.value as any)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="SMS">Termii SMS Gateway (Nigeria Direct Route)</option>
                  <option value="PUSH_FCM">Google Firebase Cloud Messaging (FCM Push)</option>
                  <option value="WHATSAPP">WhatsApp Business API</option>
                  <option value="EMAIL">Email</option>
                </select>
              </div>
            </div>

            {/* Quick Templates */}
            <div>
              <label className="block font-semibold text-slate-400 mb-1.5">Pre-built Dynamic Templates</label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleTemplateSelect('PAYMENT_REMINDER')}
                  className="px-2.5 py-1 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                >
                  Due Reminder
                </button>
                <button
                  type="button"
                  onClick={() => handleTemplateSelect('OVERDUE_NOTICE')}
                  className="px-2.5 py-1 rounded-lg text-xs bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 border border-rose-800/40"
                >
                  Overdue Urgent Notice
                </button>
                <button
                  type="button"
                  onClick={() => handleTemplateSelect('GENERAL_ANNOUNCEMENT')}
                  className="px-2.5 py-1 rounded-lg text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30"
                >
                  Trade-In Promo
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Notification Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Message Body with Template Tags *
              </label>
              <textarea
                rows={4}
                required
                value={messageTemplate}
                onChange={e => setMessageTemplate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-slate-200 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Available tags: <code className="text-emerald-400">{'{{customer_name}}'}</code>,{' '}
                <code className="text-emerald-400">{'{{contract_id}}'}</code>,{' '}
                <code className="text-emerald-400">{'{{amount}}'}</code>,{' '}
                <code className="text-emerald-400">{'{{balance}}'}</code>,{' '}
                <code className="text-emerald-400">{'{{due_date}}'}</code>
              </p>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                type="submit"
                disabled={isSending}
                className="px-6 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950 flex items-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {isSending ? 'Dispatching...' : 'Broadcast Notification'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Col: Live Delivery History */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-amber-400" /> Delivery Dispatch Log
            </h3>

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  className="p-3 bg-slate-800/40 rounded-2xl border border-slate-700/50 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{notif.customerName}</span>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                      {notif.channel}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed line-clamp-2">{notif.message}</p>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-700/40">
                    <span>Status: {notif.status}</span>
                    <span>{new Date(notif.sentAt).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
