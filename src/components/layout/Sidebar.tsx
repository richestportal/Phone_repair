import React from 'react';
import { useApp, NavTab } from '../../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Smartphone,
  Layers,
  FileSpreadsheet,
  CreditCard,
  Send,
  LifeBuoy,
  BarChart3,
  ShieldAlert,
  ShieldCheck,
  Settings,
  Terminal,
  UserCircle,
  FileCheck,
} from 'lucide-react';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  requiredPermission?: string;
  customerOnly?: boolean;
  staffOnly?: boolean;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, currentUser, hasPermission } = useApp();

  const isCustomer = currentUser?.role === 'CUSTOMER';

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Admin Overview',
      icon: LayoutDashboard,
      staffOnly: true,
    },
    {
      id: 'customers',
      label: 'Customers KYC',
      icon: Users,
      staffOnly: true,
      requiredPermission: 'customers.view',
    },
    {
      id: 'inventory',
      label: 'Phone Inventory',
      icon: Layers,
      staffOnly: true,
      requiredPermission: 'devices.view',
    },
    {
      id: 'contracts',
      label: 'Financing Contracts',
      icon: FileSpreadsheet,
      badge: 'Active Plans',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
      staffOnly: true,
      requiredPermission: 'contracts.create',
    },
    {
      id: 'payments',
      label: 'Payments & Ledger',
      icon: CreditCard,
      staffOnly: true,
      requiredPermission: 'payments.create',
    },
    {
      id: 'devices',
      label: 'MDM Command Center',
      icon: Smartphone,
      badge: 'DPC Hub',
      badgeColor: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
      staffOnly: true,
      requiredPermission: 'devices.manage',
    },
    {
      id: 'android-simulator',
      label: 'Android Phone Live View',
      icon: Terminal,
      badge: 'Live MDM',
      badgeColor: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
    },
    {
      id: 'customer-portal',
      label: 'Customer Self-Service',
      icon: UserCircle,
      badge: 'Portal',
      badgeColor: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
    },
    {
      id: 'notifications',
      label: 'Notification Engine',
      icon: Send,
      staffOnly: true,
      requiredPermission: 'notifications.send',
    },
    {
      id: 'support',
      label: 'Support & Disputes',
      icon: LifeBuoy,
      staffOnly: true,
    },
    {
      id: 'reports',
      label: 'Financial Reports',
      icon: BarChart3,
      staffOnly: true,
      requiredPermission: 'reports.view',
    },
    {
      id: 'staff',
      label: 'Staff & Roles',
      icon: ShieldCheck,
      staffOnly: true,
      requiredPermission: 'staff.manage',
    },
    {
      id: 'audit',
      label: 'Audit Security Log',
      icon: ShieldAlert,
      staffOnly: true,
      requiredPermission: 'audit.view',
    },
    {
      id: 'settings',
      label: 'Business Settings',
      icon: Settings,
      staffOnly: true,
      requiredPermission: 'settings.manage',
    },
  ];

  const visibleItems = navItems.filter(item => {
    if (isCustomer) {
      // Customer sees customer portal and android simulator
      return item.id === 'customer-portal' || item.id === 'android-simulator' || item.id === 'support';
    }
    if (item.customerOnly) return false;
    if (item.requiredPermission && !hasPermission(item.requiredPermission as any)) return false;
    return true;
  });

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 flex-1 overflow-y-auto space-y-1">
        <div className="px-3 py-1.5 mb-2">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            {isCustomer ? 'Customer Portal' : 'Store Management'}
          </p>
        </div>

        {visibleItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${item.badgeColor || 'bg-slate-800 text-slate-400'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Security Badge */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="leading-tight">
            <span className="font-semibold text-slate-300 block">NDPR Compliant</span>
            <span className="text-[10px] text-slate-500">Zero Spyware • Transparent MDM</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
