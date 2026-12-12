import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, BusinessSettings, UserRole, Permission, Customer } from '../types';
import { api } from '../lib/api';

export type NavTab =
  | 'dashboard'
  | 'customers'
  | 'inventory'
  | 'contracts'
  | 'payments'
  | 'devices'
  | 'android-simulator'
  | 'customer-portal'
  | 'notifications'
  | 'support'
  | 'reports'
  | 'staff'
  | 'audit'
  | 'settings';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User) => void;
  availableUsers: User[];
  settings: BusinessSettings | null;
  systemSettings: BusinessSettings;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  selectedCustomerIdForPortal: string;
  setSelectedCustomerIdForPortal: (id: string) => void;
  allCustomers: Customer[];
  refreshData: () => Promise<void>;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  hasPermission: (permission: Permission) => boolean;
  switchRole: (role: UserRole) => Promise<void>;
  openDocumentModal: (docType: 'AGREEMENT' | 'RECEIPT' | 'SCHEDULE', data: any) => void;
  modalDoc: { isOpen: boolean; type: 'AGREEMENT' | 'RECEIPT' | 'SCHEDULE'; data: any } | null;
  documentModal: { isOpen: boolean; type: 'AGREEMENT' | 'RECEIPT' | 'SCHEDULE'; data: any } | null;
  closeDocumentModal: () => void;
}

const DEFAULT_SETTINGS: BusinessSettings = {
  companyName: 'WIZARD PHONE FINANCE',
  shopName: 'WIZARD PHONE FINANCE',
  tagline: 'Smart Phone Financing. Simple Payments. Secure Management.',
  phone: '+234 803 999 4422',
  supportPhone: '+234 700 WIZARD (0700-949-273)',
  supportHelplinePhone: '+234 700 WIZARD (0700-949-273)',
  email: 'support@wizardfinance.ng',
  address: 'Plot 14, Otigba Street, Computer Village, Ikeja',
  storeAddress: 'Plot 14, Otigba Street, Computer Village, Ikeja',
  state: 'Lagos',
  country: 'Nigeria',
  currencySymbol: '₦',
  currencyCode: 'NGN',
  currency: '₦ (NGN)',
  timezone: 'Africa/Lagos',
  gracePeriodDaysDefault: 3,
  gracePeriodDays: 3,
  autoEscalateRestrictions: true,
  overdueThresholdDaysForBanner: 1,
  reminderBannerDaysOverdue: 1,
  overdueThresholdDaysForRestriction: 7,
  restrictionModeDaysOverdue: 7,
  paystackPublicKey: 'pk_test_d3a825e59b2075510c4980a3bb6709424c538e12',
  flutterwavePublicKey: 'FLWPUBK_TEST-5f9f8749a2128df62cbe9b73-X',
  fcmEnabled: true,
  smsGateway: 'Termii SMS Gateway (Nigeria Direct Route)',
  termiiSenderId: 'WIZARDFIN',
  privacyPolicyUrl: 'https://wizardfinance.ng/legal/privacy',
  emergencyDialerNumber: '112',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [selectedCustomerIdForPortal, setSelectedCustomerIdForPortal] = useState<string>('cust-1');
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [modalDoc, setModalDoc] = useState<{ isOpen: boolean; type: 'AGREEMENT' | 'RECEIPT' | 'SCHEDULE'; data: any } | null>(null);

  const activeSettings = {
    ...DEFAULT_SETTINGS,
    ...(settings || {}),
    shopName: settings?.shopName || settings?.companyName || DEFAULT_SETTINGS.companyName,
    companyName: settings?.companyName || DEFAULT_SETTINGS.companyName,
    storeAddress: settings?.storeAddress || settings?.address || DEFAULT_SETTINGS.address,
    address: settings?.address || DEFAULT_SETTINGS.address,
    supportHelplinePhone: settings?.supportHelplinePhone || settings?.supportPhone || DEFAULT_SETTINGS.supportPhone,
    supportPhone: settings?.supportPhone || DEFAULT_SETTINGS.supportPhone,
    currency: settings?.currency || settings?.currencySymbol || DEFAULT_SETTINGS.currencySymbol,
    gracePeriodDays: settings?.gracePeriodDays ?? settings?.gracePeriodDaysDefault ?? DEFAULT_SETTINGS.gracePeriodDaysDefault,
    reminderBannerDaysOverdue: settings?.reminderBannerDaysOverdue ?? settings?.overdueThresholdDaysForBanner ?? DEFAULT_SETTINGS.overdueThresholdDaysForBanner,
    restrictionModeDaysOverdue: settings?.restrictionModeDaysOverdue ?? settings?.overdueThresholdDaysForRestriction ?? DEFAULT_SETTINGS.overdueThresholdDaysForRestriction,
    termiiSenderId: settings?.termiiSenderId || DEFAULT_SETTINGS.termiiSenderId,
  };

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const refreshData = async () => {
    try {
      const [usersRes, settingsRes, custRes] = await Promise.all([
        api.getUsers(),
        api.getSettings(),
        api.getCustomers(),
      ]);

      if (usersRes.users) {
        setAvailableUsers(usersRes.users);
        if (!currentUser) {
          setCurrentUser(usersRes.users[0]);
        } else {
          const updated = usersRes.users.find(u => u.id === currentUser.id);
          if (updated) setCurrentUser(updated);
        }
      }

      if (settingsRes.settings) {
        setSettings(settingsRes.settings);
      }

      if (custRes.customers) {
        setAllCustomers(custRes.customers);
      }
    } catch (err) {
      console.error('Failed to load platform data:', err);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const hasPermission = (permission: Permission): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'SUPER_ADMIN') return true;
    return currentUser.permissions.includes(permission);
  };

  const switchRole = async (role: UserRole) => {
    try {
      const res = await api.login(role);
      if (res.user) {
        setCurrentUser(res.user);
        addToast({
          type: 'info',
          title: 'Role Switched',
          message: `Active session updated to ${res.user.name} (${res.user.role}).`,
        });
        if (role === 'CUSTOMER') {
          setActiveTab('customer-portal');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openDocumentModal = (type: 'AGREEMENT' | 'RECEIPT' | 'SCHEDULE', data: any) => {
    setModalDoc({ isOpen: true, type, data });
  };

  const closeDocumentModal = () => {
    setModalDoc(null);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        availableUsers,
        settings,
        systemSettings: activeSettings,
        activeTab,
        setActiveTab,
        globalSearch,
        setGlobalSearch,
        selectedCustomerIdForPortal,
        setSelectedCustomerIdForPortal,
        allCustomers,
        refreshData,
        toasts,
        addToast,
        removeToast,
        hasPermission,
        switchRole,
        openDocumentModal,
        modalDoc,
        documentModal: modalDoc,
        closeDocumentModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
