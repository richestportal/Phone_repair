import React, { useState, useEffect } from 'react';
import { SupportTicket, TicketCategory, TicketStatus } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import {
  LifeBuoy,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Send,
  User,
  X,
  MessageSquare,
} from 'lucide-react';

export const SupportTicketCenter: React.FC = () => {
  const { addToast, currentUser, allCustomers } = useApp();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const fetchTickets = async () => {
    try {
      const res = await api.getTickets({
        status: selectedStatus,
      });
      setTickets(res.tickets || []);
      if (activeTicket) {
        const updated = (res.tickets || []).find((t: any) => t.id === activeTicket.id);
        if (updated) setActiveTicket(updated);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [selectedStatus]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyMessage) return;

    try {
      const res = await api.replyTicket(activeTicket.id, {
        message: replyMessage,
        senderName: currentUser?.name || 'Support Officer',
        senderType: 'STAFF',
        isInternalNote: isInternal,
      });

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Reply Sent',
          message: 'Message delivered to ticket thread.',
        });
        setReplyMessage('');
        fetchTickets();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: 'Could not submit reply.',
      });
    }
  };

  const handleToggleFreeze = async (freeze: boolean) => {
    if (!activeTicket) return;
    try {
      const res = await api.toggleDisputeFreeze(activeTicket.id, freeze, {
        actorId: currentUser?.id,
        actorName: currentUser?.name,
        actorRole: currentUser?.role,
      });

      if (res.success) {
        addToast({
          type: 'info',
          title: 'Dispute Freeze Updated',
          message: `Phone restriction freeze is now ${freeze ? 'ACTIVE' : 'INACTIVE'}.`,
        });
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloseTicket = async () => {
    if (!activeTicket) return;
    try {
      const res = await api.updateTicketStatus(activeTicket.id, {
        status: 'RESOLVED',
        assignedStaffName: currentUser?.name,
      });
      if (res.success) {
        addToast({
          type: 'success',
          title: 'Ticket Resolved',
          message: `Ticket #${activeTicket.ticketNumber} marked as resolved.`,
        });
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-emerald-400" /> Customer Support & Payment Disputes
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Resolve customer billing issues, manage dispute restriction freezes, and maintain support audit trail.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Tickets List */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map(s => (
              <button
                key={s}
                onClick={() => setSelectedStatus(s)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  selectedStatus === s
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
              </div>
            ) : tickets.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No support tickets found.</p>
            ) : (
              tickets.map(ticket => (
                <div
                  key={ticket.id}
                  onClick={() => setActiveTicket(ticket)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all space-y-2 text-xs ${
                    activeTicket?.id === ticket.id
                      ? 'bg-slate-800 border-emerald-500/50 shadow-md'
                      : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white font-mono">{ticket.ticketNumber}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                        ticket.category === 'DISPUTE'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {ticket.category}
                    </span>
                  </div>
                  <h4 className="font-semibold text-slate-200 line-clamp-1">{ticket.subject}</h4>
                  <div className="flex justify-between items-center text-[11px] text-slate-400">
                    <span>{ticket.customerName}</span>
                    <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                  </div>
                  {ticket.restrictionFreezeActive && (
                    <div className="pt-1 flex items-center gap-1 text-[10px] text-amber-300 font-semibold">
                      <ShieldCheck className="w-3 h-3 text-amber-400" /> Restriction Freeze Active
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right 2 Columns: Active Ticket Conversation */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          {activeTicket ? (
            <div className="space-y-5 flex-1 flex flex-col justify-between">
              {/* Ticket Details Header */}
              <div className="border-b border-slate-800 pb-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded">
                        #{activeTicket.ticketNumber}
                      </span>
                      <span className="text-xs text-slate-400">{activeTicket.category}</span>
                    </div>
                    <h2 className="text-lg font-bold text-white mt-1">{activeTicket.subject}</h2>
                    <p className="text-xs text-slate-400">
                      Customer: <strong className="text-slate-200">{activeTicket.customerName}</strong> ({activeTicket.customerPhone})
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleFreeze(!activeTicket.restrictionFreezeActive)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                        activeTicket.restrictionFreezeActive
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      {activeTicket.restrictionFreezeActive ? 'Freeze is Active' : 'Enable Restriction Freeze'}
                    </button>
                    {activeTicket.status !== 'RESOLVED' && (
                      <button
                        onClick={handleCloseTicket}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        Resolve Ticket
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Message Thread */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[380px] pr-2">
                {activeTicket.messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-2xl text-xs space-y-1 ${
                      msg.senderType === 'STAFF'
                        ? msg.isInternalNote
                          ? 'bg-amber-950/40 border border-amber-800/40 ml-6 text-amber-200'
                          : 'bg-emerald-950/40 border border-emerald-800/40 ml-6 text-emerald-100'
                        : 'bg-slate-800/70 border border-slate-700/60 mr-6 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] opacity-80">
                      <span className="font-bold flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {msg.senderName} ({msg.senderType})
                        {msg.isInternalNote && <span className="text-amber-400">(Internal Note)</span>}
                      </span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="leading-relaxed pt-1">{msg.message}</p>
                  </div>
                ))}
              </div>

              {/* Reply Form */}
              <form onSubmit={handleSendReply} className="pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <label className="text-slate-400 font-medium">Add Reply / Update</label>
                  <label className="flex items-center gap-1.5 text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={e => setIsInternal(e.target.checked)}
                      className="rounded bg-slate-800 border-slate-700 text-emerald-500"
                    />
                    <span>Internal Staff Note Only</span>
                  </label>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={replyMessage}
                    onChange={e => setReplyMessage(e.target.value)}
                    placeholder="Type your response to the customer or internal note..."
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-slate-500 text-xs">
              <LifeBuoy className="w-10 h-10 mb-2 text-slate-600" />
              <p>Select a ticket from the left to view customer dispute conversation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
