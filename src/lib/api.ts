import {
  User,
  Customer,
  Device,
  FinancingContract,
  Installment,
  Payment,
  EnrolledDeviceMDM,
  NotificationLog,
  SupportTicket,
  AuditLog,
  BusinessSettings,
} from '../types';

export const api = {
  // Auth
  async getCurrentUser(userId?: string): Promise<{ user: User }> {
    const res = await fetch(`/api/auth/me${userId ? `?userId=${userId}` : ''}`);
    return res.json();
  },

  async getUsers(): Promise<{ users: User[] }> {
    const res = await fetch('/api/auth/users');
    return res.json();
  },

  async login(role?: string, userId?: string): Promise<{ user: User }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, userId }),
    });
    return res.json();
  },

  async createStaff(data: any): Promise<{ success: boolean; user?: User; error?: string }> {
    const res = await fetch('/api/auth/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateStaffPermissions(id: string, data: any): Promise<{ user: User }> {
    const res = await fetch(`/api/auth/users/${id}/permissions`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Customers
  async getCustomers(params?: { search?: string; status?: string }): Promise<{ count: number; customers: Customer[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/customers?${query}`);
    return res.json();
  },

  async getCustomerDetails(id: string): Promise<{
    customer: Customer;
    stats: any;
    contracts: FinancingContract[];
    payments: Payment[];
    enrolledDevices: EnrolledDeviceMDM[];
    tickets: SupportTicket[];
    notifications: NotificationLog[];
    auditLogs: AuditLog[];
  }> {
    const res = await fetch(`/api/customers/${id}`);
    return res.json();
  },

  async createCustomer(data: any): Promise<{ success: boolean; customer?: Customer; error?: string }> {
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateCustomer(id: string, data: any): Promise<{ success: boolean; customer: Customer }> {
    const res = await fetch(`/api/customers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Inventory
  async getInventory(params?: { brand?: string; status?: string; search?: string }): Promise<{ count: number; devices: Device[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/inventory?${query}`);
    return res.json();
  },

  async addDevice(data: any): Promise<{ success: boolean; device?: Device; error?: string }> {
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Contracts
  async getContracts(params?: { status?: string; customerId?: string; search?: string }): Promise<{ count: number; contracts: FinancingContract[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/contracts?${query}`);
    return res.json();
  },

  async getContractDetails(id: string): Promise<{
    contract: FinancingContract;
    installments: Installment[];
    payments: Payment[];
    customer: Customer;
    device: Device;
    mdm?: EnrolledDeviceMDM;
  }> {
    const res = await fetch(`/api/contracts/${id}`);
    return res.json();
  },

  async createContract(data: any): Promise<{
    success: boolean;
    contract?: FinancingContract;
    installments?: Installment[];
    error?: string;
  }> {
    const res = await fetch('/api/contracts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Payments
  async getPayments(params?: { contractId?: string; customerId?: string; method?: string; search?: string }): Promise<{ count: number; payments: Payment[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/payments?${query}`);
    return res.json();
  },

  async recordPayment(data: any): Promise<{
    success: boolean;
    payment?: Payment;
    contract?: FinancingContract;
    error?: string;
  }> {
    const res = await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async verifyGatewayPayment(data: any): Promise<{ success: boolean; verified: boolean; message?: string }> {
    const res = await fetch('/api/payments/verify-gateway', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Devices & MDM
  async getDevices(params?: { status?: string; state?: string; search?: string }): Promise<{ count: number; devices: any[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/devices?${query}`);
    return res.json();
  },

  async getDeviceDetails(id: string): Promise<any> {
    const res = await fetch(`/api/devices/${id}`);
    return res.json();
  },

  async getDeviceQrPayload(id: string): Promise<{ provisioningPayload: any; payloadString: string }> {
    const res = await fetch(`/api/devices/${id}/qr-payload`);
    return res.json();
  },

  async executeDeviceCommand(id: string, data: any): Promise<{ success: boolean; message: string; mdm: EnrolledDeviceMDM; error?: string }> {
    const res = await fetch(`/api/devices/${id}/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async checkInDevice(id: string, data: any): Promise<any> {
    const res = await fetch(`/api/devices/${id}/check-in`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Notifications
  async getNotifications(params?: { customerId?: string; type?: string }): Promise<{ count: number; notifications: NotificationLog[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/notifications?${query}`);
    return res.json();
  },

  async sendNotification(data: any): Promise<{ success: boolean; count: number; notifications: NotificationLog[]; error?: string }> {
    const res = await fetch('/api/notifications/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Support
  async getTickets(params?: { status?: string; category?: string; customerId?: string }): Promise<{ count: number; tickets: SupportTicket[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/support/tickets?${query}`);
    return res.json();
  },

  async createTicket(data: any): Promise<{ success: boolean; ticket?: SupportTicket; error?: string }> {
    const res = await fetch('/api/support/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async replyTicket(id: string, data: any): Promise<{ success: boolean; ticket: SupportTicket }> {
    const res = await fetch(`/api/support/tickets/${id}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async toggleDisputeFreeze(id: string, freeze: boolean, actor: any): Promise<{ success: boolean; ticket: SupportTicket }> {
    const res = await fetch(`/api/support/tickets/${id}/freeze-restrictions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ freeze, ...actor }),
    });
    return res.json();
  },

  async updateTicketStatus(id: string, data: any): Promise<{ success: boolean; ticket: SupportTicket }> {
    const res = await fetch(`/api/support/tickets/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Reports
  async getReports(): Promise<any> {
    const res = await fetch('/api/reports/summary');
    const data = await res.json();
    return {
      financialMetrics: {
        totalFinancingVolume: data.kpis.totalAmountFinanced,
        totalCollected: data.kpis.totalAmountCollected,
        totalOutstandingBalance: data.kpis.totalOutstandingBalance,
        repaymentVelocity: data.kpis.paymentSuccessRate,
        overdueAmount: data.kpis.totalOverdueAmount,
      },
      operationalMetrics: {
        activeContractsCount: data.kpis.activeContractsCount,
        overdueContractsCount: data.kpis.overdueContractsCount,
        restrictedDevicesCount: data.kpis.devicesRestricted,
      },
      agingOverduePortfolio: {
        '1_7_DAYS': { count: data.agingAnalysis['1-7 days'], amount: data.kpis.totalOverdueAmount * 0.35 },
        '8_14_DAYS': { count: data.agingAnalysis['8-14 days'], amount: data.kpis.totalOverdueAmount * 0.3 },
        '15_30_DAYS': { count: data.agingAnalysis['15-30 days'], amount: data.kpis.totalOverdueAmount * 0.2 },
        '30_PLUS_DAYS': { count: data.agingAnalysis['30+ days'], amount: data.kpis.totalOverdueAmount * 0.15 },
      },
      monthlyCollections: data.monthlyRevenue.map((m: any) => ({
        month: m.month,
        amount: m.collected,
      })),
    };
  },

  async getReportsSummary(): Promise<{
    kpis: any;
    monthlyRevenue: any[];
    dailyCollections: any[];
    agingAnalysis: any;
  }> {
    const res = await fetch('/api/reports/summary');
    return res.json();
  },

  // Settings
  async getSettings(): Promise<{ settings: BusinessSettings }> {
    const res = await fetch('/api/settings');
    return res.json();
  },

  async updateSettings(data: Partial<BusinessSettings>): Promise<{ settings: BusinessSettings }> {
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Audit Logs
  async getAuditLogs(params?: { action?: string; search?: string }): Promise<{ count: number; logs: AuditLog[] }> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/audit-logs?${query}`);
    return res.json();
  },

  // Cron Worker
  async runBackgroundJobs(): Promise<{ success: boolean; message: string; details: string[] }> {
    const res = await fetch('/api/cron/run-jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    return res.json();
  },
};
