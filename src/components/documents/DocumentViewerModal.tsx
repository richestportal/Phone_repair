import React, { useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Printer,
  Download,
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet,
  Receipt,
  Smartphone,
} from 'lucide-react';

export const DocumentViewerModal: React.FC = () => {
  const { documentModal, closeDocumentModal, systemSettings } = useApp();
  const printRef = useRef<HTMLDivElement>(null);

  if (!documentModal?.isOpen || !documentModal?.type) {
    return null;
  }

  const { type, data } = documentModal;
  const contract = data?.contract;
  const payment = data?.payment;
  const customer = data?.customer || (contract ? { fullName: contract.customerName, phoneNumber: contract.customerPhone } : null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95">
        {/* Top Control Bar */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              {type.replace('_', ' ')}
            </span>
            <span className="text-xs text-slate-400">
              {contract?.contractId || payment?.receiptNumber || 'Official Document'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 shadow"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button
              onClick={closeDocumentModal}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900 text-slate-200">
          <div
            ref={printRef}
            className="bg-white text-slate-900 p-8 sm:p-10 rounded-2xl shadow-xl space-y-6 max-w-2xl mx-auto print:m-0 print:p-6 print:shadow-none print:w-full font-sans text-xs"
          >
            {/* Header / Store Branding */}
            <div className="border-b border-slate-200 pb-6 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-900 text-amber-300 flex items-center justify-center font-black text-base">
                    W
                  </div>
                  <div>
                    <h1 className="text-base font-black text-emerald-950 uppercase tracking-tight">
                      {systemSettings.shopName}
                    </h1>
                    <p className="text-[10px] text-slate-500">
                      Smart Financing & Transparent Android Management
                    </p>
                  </div>
                </div>
                <div className="mt-2 text-[10px] text-slate-600 leading-tight">
                  <p>{systemSettings.storeAddress}</p>
                  <p>Support Helpline: {systemSettings.supportHelplinePhone} • support@wizardfinance.ng</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-black text-slate-900 uppercase block tracking-wider">
                  {type === 'AGREEMENT'
                    ? 'FINANCING & MDM CONTRACT'
                    : type === 'RECEIPT'
                    ? 'OFFICIAL PAYMENT RECEIPT'
                    : 'INSTALLMENT SCHEDULE'}
                </span>
                <span className="text-[11px] font-mono text-emerald-800 font-bold block mt-1">
                  {type === 'RECEIPT' ? payment?.receiptNumber : contract?.contractId}
                </span>
                <span className="text-[10px] text-slate-500">
                  Date: {new Date().toLocaleDateString('en-GB')}
                </span>
              </div>
            </div>

            {/* Document Content Switcher */}
            {type === 'RECEIPT' && payment && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Received From:</span>
                    <strong className="text-slate-900 text-sm">{payment.customerName}</strong>
                    <p className="text-[10px] text-slate-600 mt-0.5">Contract: {payment.contractId}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">Payment Amount:</span>
                    <strong className="text-emerald-700 text-xl font-mono">
                      ₦{payment.amount.toLocaleString()}
                    </strong>
                    <p className="text-[10px] text-slate-600 mt-0.5 uppercase">
                      Channel: {payment.paymentMethod}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                    Transaction Audit Info
                  </span>
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-[11px]">
                      <tbody className="divide-y divide-slate-200">
                        <tr>
                          <td className="p-2.5 bg-slate-50 font-semibold text-slate-600 w-1/3">
                            Payment Reference:
                          </td>
                          <td className="p-2.5 font-mono">{payment.paymentReference}</td>
                        </tr>
                        {payment.gatewayTransactionId && (
                          <tr>
                            <td className="p-2.5 bg-slate-50 font-semibold text-slate-600">
                              Gateway Transaction ID:
                            </td>
                            <td className="p-2.5 font-mono">{payment.gatewayTransactionId}</td>
                          </tr>
                        )}
                        <tr>
                          <td className="p-2.5 bg-slate-50 font-semibold text-slate-600">
                            Collector Officer:
                          </td>
                          <td className="p-2.5">{payment.collectorStaffName || 'Automated Gateway'}</td>
                        </tr>
                        <tr>
                          <td className="p-2.5 bg-slate-50 font-semibold text-slate-600">
                            Notes & Remarks:
                          </td>
                          <td className="p-2.5 text-slate-700">{payment.notes || 'Standard installment settlement'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    This payment is officially verified and credited to your phone financing account.
                  </span>
                </div>
              </div>
            )}

            {type === 'AGREEMENT' && contract && (
              <div className="space-y-4 leading-relaxed text-slate-700 text-[11px]">
                <div>
                  <h3 className="font-bold text-slate-900 text-xs uppercase">1. Parties to the Agreement</h3>
                  <p className="mt-1">
                    This smartphone credit financing agreement is entered into between <strong>{systemSettings.shopName}</strong> ("Lender") and <strong>{contract.customerName}</strong> ("Borrower", Phone: {contract.customerPhone}).
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-xs uppercase">2. Smartphone Details & Valuation</h3>
                  <div className="mt-1 border border-slate-200 rounded-lg p-2.5 bg-slate-50 space-y-1">
                    <div className="flex justify-between">
                      <span>Device Model:</span>
                      <strong>{contract.deviceModel}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>IMEI Number (Masked):</span>
                      <strong className="font-mono">{contract.deviceImeiMasked}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Financed Price:</span>
                      <strong className="font-mono">₦{contract.financingPrice.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Initial Deposit Paid:</span>
                      <strong className="font-mono">₦{contract.depositAmount.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Net Financed Principal:</span>
                      <strong className="font-mono">₦{(contract.financingPrice - contract.depositAmount).toLocaleString()}</strong>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-xs uppercase">3. Transparent Android Management (DPC) Terms</h3>
                  <p className="mt-1">
                    The Borrower agrees that the smartphone is enrolled in Android Enterprise device management solely for credit security. Under the Nigerian Data Protection Regulation (NDPR):
                  </p>
                  <ul className="list-disc list-inside space-y-1 mt-1 pl-1 text-slate-600">
                    <li>The Lender shall NEVER access personal chats, photos, camera, microphone, or contacts.</li>
                    <li>Emergency 112 dialing and shop support helpline remain permanently active at all times.</li>
                    <li>In the event of overdue installment past 14 days without active dispute, non-essential apps may be restricted until installment settlement.</li>
                    <li>Upon final payment completion, device management is permanently released and unenrolled.</li>
                  </ul>
                </div>

                {/* Signatures */}
                <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Borrower Digital Consent:</span>
                    <div className="font-serif italic text-base text-emerald-950 font-bold">
                      {contract.customerName}
                    </div>
                    <span className="text-[9px] text-slate-500 block font-mono">
                      Timestamp: {new Date(contract.startDate).toISOString()}
                    </span>
                  </div>

                  <div className="space-y-3 text-right">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Authorized Officer:</span>
                    <div className="font-serif italic text-base text-emerald-950 font-bold">
                      Wizard Finance Officer
                    </div>
                    <span className="text-[9px] text-slate-500 block font-mono">
                      Store Seal: VALIDATED
                    </span>
                  </div>
                </div>
              </div>
            )}

            {type === 'SCHEDULE' && contract && (
              <div className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Customer</span>
                    <strong>{contract.customerName}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Phone Model</span>
                    <strong>{contract.deviceModel}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Installment</span>
                    <strong className="font-mono">₦{contract.installmentAmount.toLocaleString()} / {contract.paymentFrequency.toLowerCase()}</strong>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="p-2.5">Period #</th>
                        <th className="p-2.5">Due Date</th>
                        <th className="p-2.5">Amount (₦)</th>
                        <th className="p-2.5">Paid (₦)</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {Array.from({ length: contract.totalInstallments }).map((_, idx) => {
                        const num = idx + 1;
                        const isPastPaid = (contract.amountPaid / contract.installmentAmount) >= num;
                        return (
                          <tr key={idx} className={isPastPaid ? 'bg-emerald-50/40' : ''}>
                            <td className="p-2.5 font-bold font-mono">Installment {num}</td>
                            <td className="p-2.5 font-mono">Month {num} Due</td>
                            <td className="p-2.5 font-mono font-semibold">₦{contract.installmentAmount.toLocaleString()}</td>
                            <td className="p-2.5 font-mono text-emerald-700">
                              ₦{isPastPaid ? contract.installmentAmount.toLocaleString() : '0'}
                            </td>
                            <td className="p-2.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                  isPastPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {isPastPaid ? 'PAID' : 'UPCOMING'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
