import React, { useState, useEffect } from 'react';
import { AuditLog } from '../../types';
import { api } from '../../lib/api';
import {
  ShieldAlert,
  Search,
  Filter,
  Clock,
  User,
  Terminal,
  CheckCircle2,
  FileText,
} from 'lucide-react';

export const AuditLogViewer: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAction, setSelectedAction] = useState<string>('ALL');

  const fetchLogs = async () => {
    try {
      const res = await api.getAuditLogs({
        action: selectedAction,
      });
      setLogs(res.logs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedAction]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-emerald-400" /> Security & Administrative Audit Trail
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable system logs recording all contract originations, remote device actions, payments, and staff operations.
          </p>
        </div>
      </div>

      {/* Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-5 py-3.5">Staff / Actor</th>
                <th className="px-5 py-3.5">Action Executed</th>
                <th className="px-5 py-3.5">Entity / Target</th>
                <th className="px-5 py-3.5">Audit Details & Changes</th>
                <th className="px-5 py-3.5">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-500">
                    No audit logs recorded.
                  </td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleDateString()}{' '}
                      <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-bold text-white block">{log.actorName}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">{log.actorRole}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-slate-300 text-xs">
                      {log.entityType} ({log.entityId})
                    </td>
                    <td className="px-5 py-4 text-slate-300 text-xs max-w-xs">
                      <pre className="text-[11px] font-mono text-slate-400 overflow-x-auto whitespace-pre-wrap">
                        {JSON.stringify(log.details)}
                      </pre>
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] text-slate-500">{log.ipAddress}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
