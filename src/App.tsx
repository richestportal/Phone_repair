import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/common/ToastContainer';
import { DocumentViewerModal } from './components/documents/DocumentViewerModal';

// Views
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { CustomerList } from './components/customers/CustomerList';
import { InventoryManager } from './components/inventory/InventoryManager';
import { ContractManager } from './components/contracts/ContractManager';
import { PaymentManager } from './components/payments/PaymentManager';
import { DeviceCommandCenter } from './components/devices/DeviceCommandCenter';
import { AndroidCompanionApp } from './components/android-simulator/AndroidCompanionApp';
import { CustomerPortalView } from './components/customer-portal/CustomerPortalView';
import { NotificationCenter } from './components/notifications/NotificationCenter';
import { SupportTicketCenter } from './components/support/SupportTicketCenter';
import { ReportsView } from './components/reports/ReportsView';
import { AuditLogViewer } from './components/audit/AuditLogViewer';
import { SettingsView } from './components/settings/SettingsView';

const MainContent: React.FC = () => {
  const { activeTab } = useApp();

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'customers':
        return <CustomerList />;
      case 'inventory':
        return <InventoryManager />;
      case 'contracts':
        return <ContractManager />;
      case 'payments':
        return <PaymentManager />;
      case 'devices':
        return <DeviceCommandCenter />;
      case 'android-simulator':
        return <AndroidCompanionApp />;
      case 'customer-portal':
        return <CustomerPortalView />;
      case 'notifications':
        return <NotificationCenter />;
      case 'support':
        return <SupportTicketCenter />;
      case 'reports':
        return <ReportsView />;
      case 'audit':
        return <AuditLogViewer />;
      case 'settings':
        return <SettingsView />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top App Bar */}
        <Navbar />

        {/* Dynamic Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Global Modals & Notifications */}
      <ToastContainer />
      <DocumentViewerModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
