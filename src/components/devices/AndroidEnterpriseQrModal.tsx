import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { X, QrCode, Smartphone, Download, Copy, Check, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import QRCode from 'qrcode';

interface AndroidEnterpriseQrModalProps {
  deviceManagementId: string;
  onClose: () => void;
}

export const AndroidEnterpriseQrModal: React.FC<AndroidEnterpriseQrModalProps> = ({
  deviceManagementId,
  onClose,
}) => {
  const { addToast } = useApp();
  const [payloadData, setPayloadData] = useState<any>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchPayload = async () => {
      try {
        const res = await api.getDeviceQrPayload(deviceManagementId);
        setPayloadData(res);

        // Generate QR code Data URL
        const dataUrl = await QRCode.toDataURL(res.payloadString, {
          width: 320,
          margin: 2,
          color: {
            dark: '#022c22', // deep emerald
            light: '#ffffff',
          },
        });
        setQrDataUrl(dataUrl);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPayload();
  }, [deviceManagementId]);

  const handleCopyJson = () => {
    if (payloadData?.payloadString) {
      navigator.clipboard.writeText(payloadData.payloadString);
      setCopied(true);
      addToast({
        type: 'info',
        title: 'Payload Copied',
        message: 'Android Enterprise DPC provisioning JSON copied to clipboard.',
      });
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Android Enterprise Provisioning</h2>
              <p className="text-xs text-slate-400 font-mono">DPC ID: {deviceManagementId}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-center">
          <div className="p-4 bg-emerald-950/30 border border-emerald-800/40 rounded-xl text-left text-xs text-emerald-300 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              Standard Android 6-Tap Setup Instructions:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-1 pt-1">
              <li>Turn on fresh/factory-reset Android device on the "Welcome" screen.</li>
              <li>Tap the blank background screen <strong>6 times</strong> to launch QR scanner.</li>
              <li>Connect to Wi-Fi and scan this provisioning QR code.</li>
              <li>The Wizard Finance DPC app will download automatically and configure policy.</li>
            </ol>
          </div>

          {/* QR Code Canvas */}
          <div className="flex flex-col items-center justify-center py-2">
            {loading || !qrDataUrl ? (
              <div className="w-64 h-64 border-4 border-emerald-500/30 border-t-emerald-500 rounded-2xl flex items-center justify-center animate-spin" />
            ) : (
              <div className="p-4 bg-white rounded-2xl shadow-xl border-4 border-emerald-500/30 inline-block">
                <img src={qrDataUrl} alt="Android DPC Provisioning QR Code" className="w-64 h-64" />
              </div>
            )}
            <span className="text-[11px] text-slate-500 mt-2 font-mono">
              Signed with SHA-256 Checksum • Android 9.0 to 15+
            </span>
          </div>

          {/* Provisioning Bundle JSON */}
          <div className="text-left space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                DPC Provisioning Extras Bundle
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <pre className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-36">
              {payloadData ? JSON.stringify(payloadData.provisioningPayload, null, 2) : 'Loading...'}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            Close Provisioner
          </button>
        </div>
      </div>
    </div>
  );
};
