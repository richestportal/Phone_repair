export type UserRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'MANAGER'
  | 'SALES_STAFF'
  | 'FINANCE_OFFICER'
  | 'COLLECTION_OFFICER'
  | 'SUPPORT_STAFF'
  | 'CUSTOMER';

export type Permission =
  | 'customers.view'
  | 'customers.create'
  | 'customers.edit'
  | 'customers.delete'
  | 'devices.view'
  | 'devices.enroll'
  | 'devices.manage'
  | 'contracts.create'
  | 'contracts.edit'
  | 'payments.create'
  | 'payments.verify'
  | 'notifications.send'
  | 'reports.view'
  | 'staff.manage'
  | 'settings.manage'
  | 'audit.view';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  permissions: Permission[];
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export type CustomerStatus =
  | 'ACTIVE'
  | 'PENDING'
  | 'COMPLETED'
  | 'OVERDUE'
  | 'SUSPENDED'
  | 'CLOSED';

export type IdentificationType = 'NIN' | 'BVN' | 'VOTERS_CARD' | 'DRIVERS_LICENSE' | 'PASSPORT';

export interface Customer {
  id: string;
  customerId: string; // e.g. WFC-10024
  fullName: string;
  phoneNumber: string;
  email: string;
  address: string;
  state: string;
  lga: string;
  identificationType: IdentificationType;
  identificationNumber: string; // masked in UI unless authorized
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
  status: CustomerStatus;
  registrationDate: string;
  notes?: string;
  avatarUrl?: string;
}

export type DeviceStockStatus =
  | 'IN_STOCK'
  | 'RESERVED'
  | 'SOLD'
  | 'FINANCED'
  | 'PAID_OFF'
  | 'RETURNED'
  | 'SERVICE'
  | 'CLOSED';

export interface Device {
  id: string;
  deviceId: string; // e.g. WFD-8821
  brand: string;
  model: string;
  imei1: string; // masked by default
  imei2?: string;
  serialNumber: string;
  color: string;
  storage: string;
  ram: string;
  purchasePrice: number;
  financingPrice: number;
  cashPrice: number;
  supplier: string;
  stockStatus: DeviceStockStatus;
  assignedCustomerId?: string;
  assignedContractId?: string;
  createdAt: string;
}

export type PaymentFrequency = 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'CUSTOM';

export type ContractStatus = 'ACTIVE' | 'PAID_OFF' | 'OVERDUE' | 'DEFAULTED' | 'CANCELLED';

export interface FinancingContract {
  id: string;
  contractId: string; // e.g. WF-2026-0042
  customerId: string;
  customerName: string;
  customerPhone: string;
  deviceId: string;
  deviceModel: string;
  deviceImeiMasked: string;
  cashPrice: number;
  financingPrice: number;
  depositAmount: number;
  amountFinanced: number;
  totalInstallments: number;
  installmentAmount: number;
  paymentFrequency: PaymentFrequency;
  firstDueDate: string;
  finalDueDate: string;
  gracePeriodDays: number;
  contractStatus: ContractStatus;
  amountPaid: number;
  outstandingBalance: number;
  nextDueDate: string;
  daysOverdue: number;
  agreementAcceptedAt: string;
  consentRecordHash: string;
  createdAt: string;
}

export type InstallmentStatus =
  | 'UPCOMING'
  | 'DUE'
  | 'PAID'
  | 'PARTIALLY_PAID'
  | 'OVERDUE'
  | 'WAIVED'
  | 'CANCELLED';

export interface Installment {
  id: string;
  contractId: string;
  installmentNumber: number;
  dueDate: string;
  amount: number;
  amountPaid: number;
  remainingBalance: number;
  status: InstallmentStatus;
  paidDate?: string;
  paymentReference?: string;
  daysOverdue: number;
}

export type PaymentMethod =
  | 'CASH'
  | 'BANK_TRANSFER'
  | 'CARD'
  | 'PAYSTACK'
  | 'FLUTTERWAVE'
  | 'OTHER';

export type PaymentStatus = 'SUCCESSFUL' | 'PENDING' | 'FAILED' | 'REVERSED';

export interface Payment {
  id: string;
  paymentReference: string; // e.g. PAY-WF-9941
  contractId: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  collectorStaffId: string;
  collectorStaffName: string;
  status: PaymentStatus;
  receiptNumber: string;
  gatewayTransactionId?: string;
  notes?: string;
  allocatedInstallments?: {
    installmentId: string;
    installmentNumber: number;
    amountAllocated: number;
  }[];
}

export type DeviceManagementState =
  | 'NORMAL'
  | 'REMINDER_BANNER'
  | 'RESTRICTION_PENDING'
  | 'RESTRICTED_MODE'
  | 'RELEASED';

export type DeviceEnrollmentStatus =
  | 'ENROLLED'
  | 'NOT_ENROLLED'
  | 'PENDING_AUTHORIZATION'
  | 'UNENROLLED';

export interface EnrolledDeviceMDM {
  id: string;
  deviceId: string; // foreign key to Device
  deviceManagementId: string; // e.g. DPC-WIZ-5021
  customerId: string;
  contractId: string;
  enrollmentStatus: DeviceEnrollmentStatus;
  managementState: DeviceManagementState;
  isOnline: boolean;
  lastCheckInTimestamp: string;
  agentVersion: string;
  androidOsVersion: string;
  batteryLevel: number;
  isCompliant: boolean;
  enrollmentDate: string;
  activePolicy: {
    lockScreenMessage?: string;
    paymentBannerEnabled: boolean;
    appRestrictionsActive: boolean;
    emergencyCallAllowed: boolean; // Always true for safety
    supportDialerAllowed: boolean; // Always true
    restrictionReason?: string;
  };
  hardwareSerial: string;
  enrollmentToken: string;
}

export type NotificationType =
  | 'PAYMENT_REMINDER'
  | 'PAYMENT_RECEIVED'
  | 'PAYMENT_CONFIRMED'
  | 'PAYMENT_DUE_TODAY'
  | 'PAYMENT_OVERDUE'
  | 'OVERDUE_NOTICE'
  | 'GRACE_PERIOD_WARNING'
  | 'CONTRACT_COMPLETED'
  | 'DEVICE_ENROLLMENT'
  | 'SUPPORT_MESSAGE'
  | 'GENERAL_ANNOUNCEMENT';

export type NotificationChannel = 'PUSH_FCM' | 'SMS' | 'EMAIL' | 'IN_APP' | 'WHATSAPP';

export interface NotificationLog {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  contractId?: string;
  type: NotificationType;
  channel: NotificationChannel;
  title: string;
  message: string;
  status: 'SENT' | 'DELIVERED' | 'FAILED' | 'SCHEDULED';
  sentAt: string;
}

export type TicketCategory =
  | 'PAYMENT'
  | 'DEVICE'
  | 'CONTRACT'
  | 'TECHNICAL'
  | 'DISPUTE'
  | 'OTHER';

export type TicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_CUSTOMER'
  | 'RESOLVED'
  | 'CLOSED';

export interface SupportTicket {
  id: string;
  ticketNumber: string; // e.g. TKT-0083
  customerId: string;
  customerName: string;
  customerPhone: string;
  contractId?: string;
  category: TicketCategory;
  subject: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: TicketStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;
  restrictionFreezeActive: boolean; // Temporarily prevents auto device restriction during dispute
  createdAt: string;
  updatedAt: string;
  messages: {
    id: string;
    senderType: 'CUSTOMER' | 'STAFF';
    senderName: string;
    message: string;
    isInternalNote?: boolean;
    timestamp: string;
  }[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action:
    | 'LOGIN'
    | 'LOGOUT'
    | 'CUSTOMER_CREATED'
    | 'CUSTOMER_UPDATED'
    | 'DEVICE_ENROLLED'
    | 'CONTRACT_CREATED'
    | 'PAYMENT_CREATED'
    | 'PAYMENT_VERIFIED'
    | 'PAYMENT_REVERSED'
    | 'NOTIFICATION_SENT'
    | 'DEVICE_POLICY_CHANGED'
    | 'DEVICE_COMMAND_SENT'
    | 'DEVICE_RELEASED'
    | 'STAFF_CREATED'
    | 'STAFF_PERMISSION_CHANGED'
    | 'CONTRACT_COMPLETED'
    | 'DISPUTE_FREEZE_TOGGLED';
  targetEntity: string; // e.g. "Contract #WF-2026-0042"
  details: string;
  ipAddress: string;
}

export interface BusinessSettings {
  companyName: string;
  shopName?: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  storeAddress?: string;
  state: string;
  country: string;
  currencySymbol: string;
  currencyCode: string;
  currency?: string;
  timezone: string;
  gracePeriodDaysDefault: number;
  gracePeriodDays?: number;
  autoEscalateRestrictions: boolean;
  overdueThresholdDaysForBanner: number;
  reminderBannerDaysOverdue?: number;
  overdueThresholdDaysForRestriction: number;
  restrictionModeDaysOverdue?: number;
  paystackPublicKey: string;
  flutterwavePublicKey: string;
  fcmEnabled: boolean;
  smsGateway: string;
  termiiSenderId?: string;
  privacyPolicyUrl: string;
  supportPhone: string;
  supportHelplinePhone?: string;
  emergencyDialerNumber: string;
}
