import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../lib/api';
import {
  Smartphone,
  Wifi,
  WifiOff,
  Battery,
  BatteryWarning,
  ShieldCheck,
  CreditCard,
  PhoneCall,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Lock,
  Unlock,
  LifeBuoy,
  ChevronRight,
  Info,
  Calendar,
  X,
  Sparkles,
  Sliders,
  Receipt,
  Activity,
  Moon,
  Sun,
  History,
  HardDrive,
  Radio,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DiagnosticOverlay, type NetworkMode } from './DiagnosticOverlay';
import { MdmSettingsScreen } from './MdmSettingsScreen';
import { PaymentHistoryScreen } from './PaymentHistoryScreen';

export const AndroidCompanionApp: React.FC = () => {
  const { allCustomers, addToast, refreshData } = useApp();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('cust-1');
  const [deviceDetails, setDeviceDetails] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [activeScreen, setActiveScreen] = useState<'HOME' | 'PAYMENT' | 'HISTORY' | 'SETTINGS' | 'POLICY' | 'DIALER'>('HOME');
  const [simulatedPayAmount, setSimulatedPayAmount] = useState<number>(55000);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [emergencyDialerOpen, setEmergencyDialerOpen] = useState(false);

  // New Features: Dark Mode, Diagnostic Overlay HUD, Simulated Network Mode, and Battery Level
  const [isPhoneDarkMode, setIsPhoneDarkMode] = useState(true);
  const [isDiagnosticOverlayOpen, setIsDiagnosticOverlayOpen] = useState(false);
  const [simulatedNetworkMode, setSimulatedNetworkMode] = useState<NetworkMode>('5G');
  const [simulatedBatteryLevel, setSimulatedBatteryLevel] = useState<number>(82);

  // Lagos clock simulation
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchCustomerDevice = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomerDetails(selectedCustomerId);
      if (res.customer) {
        const activeContract = res.contracts.find(c => c.contractStatus !== 'PAID_OFF') || res.contracts[0];
        const mdm = res.enrolledDevices[0];
        
        let contractDetails: any = null;
        if (activeContract) {
          try {
            contractDetails = await api.getContractDetails(activeContract.id);
          } catch (e) {
            console.error(e);
          }
        }

        setDeviceDetails({
          customer: res.customer,
          contract: activeContract,
          mdm,
          installments: contractDetails?.installments || [],
          payments: contractDetails?.payments || [],
        });

        if (activeContract) {
          setSimulatedPayAmount(activeContract.installmentAmount);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerDevice();
  }, [selectedCustomerId]);

  const handleSimulatePayment = async () => {
    if (!deviceDetails?.contract) return;
    setIsProcessingPayment(true);

    try {
      const res = await api.recordPayment({
        contractId: deviceDetails.contract.id,
        amount: simulatedPayAmount,
        paymentMethod: 'PAYSTACK',
        gatewayTransactionId: `PSTK_LIVE_SIM_${Date.now()}`,
        notes: 'Simulated payment from Customer Android Companion App',
      });

      if (res.success) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });

        addToast({
          type: 'success',
          title: 'Payment Successful',
          message: `₦${simulatedPayAmount.toLocaleString()} paid. Device policy synchronized in real-time.`,
        });

        await fetchCustomerDevice();
        await refreshData();
        setActiveScreen('HISTORY');
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Payment Failed',
        message: 'Could not process simulated transaction.',
      });
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleHeartbeatSync = async () => {
    if (!deviceDetails?.mdm) return;
    try {
      const res = await api.checkInDevice(deviceDetails.mdm.id, {
        batteryLevel: 92,
        agentVersion: 'v2.4.1 (Build 20260810)',
        androidOsVersion: 'Android 14',
        isCompliant: true,
      });

      addToast({
        type: 'info',
        title: 'Policy Refreshed',
        message: 'DPC agent check-in complete. Status: ' + res.managementState,
      });
      fetchCustomerDevice();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleDarkMode = () => {
    setIsPhoneDarkMode(prev => !prev);
    addToast({
      type: 'info',
      title: !isPhoneDarkMode ? 'Dark Theme Activated' : 'Light Theme Activated',
      message: `Simulated Android display mode switched to ${!isPhoneDarkMode ? 'Dark' : 'Light'}.`,
    });
  };

  const mdm = deviceDetails?.mdm;
  const contract = deviceDetails?.contract;
  const customer = deviceDetails?.customer;

  const isRestricted = mdm?.managementState === 'RESTRICTED_MODE';
  const isBanner = mdm?.managementState === 'REMINDER_BANNER';
  const isReleased = mdm?.managementState === 'RELEASED' || contract?.contractStatus === 'PAID_OFF';

  return (
    <div className="space-y-6">
      {/* Top Banner / Controller */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-emerald-400" /> Interactive Android Smartphone Simulator
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20">
              Live MDM DPC Client
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Simulates the customer's actual financed smartphone experience. Test MDM settings, real-time dark/light theme adaptability, hardware diagnostics, payment history, and emergency dialer.
          </p>
        </div>

        {/* Action Controls & Customer Switcher */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Diagnostic Overlay Toggle */}
          <button
            id="open-diagnostics-btn"
            onClick={() => setIsDiagnosticOverlayOpen(prev => !prev)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isDiagnosticOverlayOpen
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border-slate-700'
            }`}
            title="Toggle Real-Time Hardware Diagnostic Overlay"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Diagnostics</span>
          </button>

          {/* Quick Dark / Light Switcher */}
          <button
            id="top-dark-mode-toggle-btn"
            onClick={toggleDarkMode}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isPhoneDarkMode
                ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500'
            }`}
            title="Toggle Phone Screen Dark / Light Mode"
          >
            {isPhoneDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-200" />}
            <span>{isPhoneDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {/* Customer Switcher */}
          <div className="flex items-center gap-2">
            <select
              value={selectedCustomerId}
              onChange={e => setSelectedCustomerId(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {allCustomers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.status})
                </option>
              ))}
            </select>
            <button
              onClick={handleHeartbeatSync}
              title="Trigger Android Agent Heartbeat Ping"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Presentation Canvas */}
      <div className="flex flex-col lg:flex-row items-center justify-center gap-10 py-4">
        {/* Android Phone Hardware Shell */}
        <div className="relative w-[350px] h-[700px] bg-slate-950 rounded-[48px] p-3.5 shadow-2xl shadow-emerald-950/40 border-4 border-slate-750 ring-1 ring-slate-800 flex flex-col justify-between select-none transition-colors">
          {/* Inner Bezel / Screen */}
          <div
            className={`relative w-full h-full rounded-[38px] overflow-hidden flex flex-col justify-between border font-sans transition-colors duration-200 ${
              isPhoneDarkMode
                ? 'bg-slate-900 border-slate-800 text-white'
                : 'bg-slate-100 border-slate-300 text-slate-900'
            }`}
          >
            {/* Top Camera Punch Hole & Status Bar */}
            <div
              className={`pt-2 px-6 pb-2 flex items-center justify-between text-[11px] font-medium z-30 backdrop-blur-md transition-colors ${
                isPhoneDarkMode
                  ? 'bg-slate-950/50 text-slate-300 border-b border-slate-800/40'
                  : 'bg-white/70 text-slate-700 border-b border-slate-200/60'
              }`}
            >
              <span className="font-mono">{currentTime || '12:00'}</span>
              {/* Punch Hole */}
              <div className="w-3.5 h-3.5 bg-black rounded-full border border-slate-700/60 mx-auto" />
              <div className="flex items-center gap-1.5 font-mono text-[10px]">
                {/* Simulated Network Indicator */}
                {simulatedNetworkMode === '5G' && (
                  <div className="flex items-center gap-1 text-emerald-400">
                    <Wifi className="w-3.5 h-3.5" />
                    <span className="font-bold text-[9px] px-1 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/20">5G</span>
                  </div>
                )}
                {simulatedNetworkMode === '4G' && (
                  <div className="flex items-center gap-1 text-teal-400">
                    <Wifi className="w-3.5 h-3.5" />
                    <span className="font-bold text-[9px] px-1 py-0.2 rounded bg-teal-500/10 border border-teal-500/20">4G</span>
                  </div>
                )}
                {simulatedNetworkMode === 'NO_SERVICE' && (
                  <div className="flex items-center gap-0.5 text-rose-400 font-sans font-bold text-[9px]">
                    <WifiOff className="w-3.5 h-3.5 animate-pulse" />
                    <span>No Svc</span>
                  </div>
                )}

                {/* Simulated Battery Indicator with Low-battery Alert Styling */}
                {simulatedBatteryLevel < 15 ? (
                  <div className="flex items-center gap-1 text-amber-400 font-bold">
                    <BatteryWarning className="w-3.5 h-3.5 animate-pulse text-amber-400" />
                    <span className="text-[9px]">{simulatedBatteryLevel}%</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-emerald-400 font-medium">
                    <Battery className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[9px] text-slate-300">{simulatedBatteryLevel}%</span>
                  </div>
                )}
              </div>
            </div>

            {/* Screen Content Container */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between relative">
              {/* RESTRICTED MODE OVERLAY (When locked per agreement) */}
              {isRestricted ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-3 space-y-4 animate-in fade-in">
                  <div className="w-16 h-16 rounded-3xl bg-rose-500/10 text-rose-500 flex items-center justify-center border-2 border-rose-500/30 shadow-lg">
                    <Lock className="w-8 h-8" />
                  </div>

                  <div>
                    <h3 className="text-base font-bold">Device Restricted</h3>
                    <p className={`text-[11px] mt-1 leading-relaxed ${isPhoneDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      {mdm?.activePolicy?.lockScreenMessage ||
                        'Your financing installment is overdue. Non-essential apps are temporarily locked per agreement.'}
                    </p>
                  </div>

                  {/* Overdue info card */}
                  <div
                    className={`w-full p-3 rounded-2xl border text-left space-y-1 ${
                      isPhoneDarkMode
                        ? 'bg-slate-950/80 border-rose-900/40'
                        : 'bg-white border-rose-200 shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between text-xs">
                      <span className={isPhoneDarkMode ? 'text-slate-400' : 'text-slate-500'}>Overdue Installment:</span>
                      <span className="text-rose-500 font-bold font-mono">
                        ₦{contract?.installmentAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className={isPhoneDarkMode ? 'text-slate-400' : 'text-slate-500'}>Total Outstanding:</span>
                      <span className="text-amber-500 font-mono font-bold">
                        ₦{contract?.outstandingBalance.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Immediate Action Buttons */}
                  <div className="w-full space-y-2 pt-2">
                    <button
                      onClick={() => setActiveScreen('PAYMENT')}
                      className="w-full py-3 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 transition-transform active:scale-95"
                    >
                      <CreditCard className="w-4 h-4" /> Pay Now & Unlock Instantly
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setEmergencyDialerOpen(true)}
                        className="py-2 px-2 rounded-xl text-[11px] font-semibold bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/40 flex items-center justify-center gap-1.5"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-rose-400" /> Emergency (112)
                      </button>

                      <button
                        onClick={() => {
                          addToast({
                            type: 'info',
                            title: 'Support Helpline',
                            message: 'Dialing Wizard Finance Shop Support at +234 700 WIZARD...',
                          });
                        }}
                        className={`py-2 px-2 rounded-xl text-[11px] font-semibold border flex items-center justify-center gap-1.5 ${
                          isPhoneDarkMode
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 shadow-xs'
                        }`}
                      >
                        <LifeBuoy className="w-3.5 h-3.5 text-amber-500" /> Helpline
                      </button>
                    </div>
                  </div>
                </div>
              ) : activeScreen === 'PAYMENT' ? (
                /* Payment Screen Inside Phone */
                <div className="flex-1 flex flex-col justify-between py-2 animate-in slide-in-from-bottom duration-150">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-700/40 pb-2">
                      <h3 className="text-xs font-bold flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-emerald-500" /> Instant Installment Payment
                      </h3>
                      <button
                        onClick={() => setActiveScreen('HOME')}
                        className={`text-xs font-medium ${isPhoneDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-black'}`}
                      >
                        Back
                      </button>
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl border space-y-2 ${
                        isPhoneDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                      }`}
                    >
                      <span className={`text-[11px] block ${isPhoneDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Select Payment Amount</span>
                      <div className="text-xl font-black text-emerald-500 font-mono">
                        ₦{simulatedPayAmount.toLocaleString()}
                      </div>
                      <p className={`text-[10px] ${isPhoneDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Contract: {contract?.contractId} • {contract?.deviceModel}
                      </p>
                    </div>

                    <div className="space-y-2 text-xs">
                      <label className={`block text-[11px] ${isPhoneDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Choose Method</label>
                      <div
                        className={`p-2.5 rounded-xl border flex items-center justify-between ${
                          isPhoneDarkMode
                            ? 'bg-slate-800/80 border-emerald-500/40 text-slate-200'
                            : 'bg-emerald-50/80 border-emerald-300 text-slate-800'
                        }`}
                      >
                        <span className="font-medium">Paystack Instant Debit / Card</span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div
                        className={`p-2.5 rounded-xl border ${
                          isPhoneDarkMode
                            ? 'bg-slate-800/40 border-slate-700/40 text-slate-400'
                            : 'bg-white border-slate-200 text-slate-500'
                        }`}
                      >
                        NIBSS Direct Bank Transfer
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleSimulatePayment}
                    disabled={isProcessingPayment}
                    className="w-full py-3 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <CreditCard className="w-4 h-4" />
                    {isProcessingPayment ? 'Connecting Paystack...' : `Pay ₦${simulatedPayAmount.toLocaleString()}`}
                  </button>
                </div>
              ) : activeScreen === 'SETTINGS' ? (
                /* Simulated MDM Settings Screen */
                <MdmSettingsScreen
                  isDarkMode={isPhoneDarkMode}
                  onToggleDarkMode={toggleDarkMode}
                  onBack={() => setActiveScreen('HOME')}
                  deviceDetails={deviceDetails}
                />
              ) : activeScreen === 'HISTORY' ? (
                /* Payment History Screen */
                <PaymentHistoryScreen
                  isDarkMode={isPhoneDarkMode}
                  onBack={() => setActiveScreen('HOME')}
                  deviceDetails={deviceDetails}
                />
              ) : activeScreen === 'POLICY' ? (
                /* Transparent Policy Screen */
                <div className="flex-1 flex flex-col justify-between py-2 text-xs space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-700/40 pb-2">
                    <h3 className="font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" /> Transparent MDM Policy
                    </h3>
                    <button
                      onClick={() => setActiveScreen('HOME')}
                      className={`text-xs ${isPhoneDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-black'}`}
                    >
                      Back
                    </button>
                  </div>

                  <div className={`space-y-2 overflow-y-auto text-[11px] pr-1 ${isPhoneDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                    <div className={`p-2.5 rounded-xl border space-y-1 ${isPhoneDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <span className="font-semibold text-emerald-500 block">DPC Management ID:</span>
                      <span className="font-mono">{mdm?.deviceManagementId || 'DPC-WIZ-5001'}</span>
                    </div>

                    <div className={`p-2.5 rounded-xl border space-y-1 ${isPhoneDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <span className="font-semibold text-emerald-500 block">Privacy Protections (NDPR):</span>
                      <ul className={`list-disc list-inside space-y-0.5 ${isPhoneDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        <li>Microphone / Camera: NO access</li>
                        <li>WhatsApp / SMS / Chats: NO access</li>
                        <li>Personal Photos & Files: NO access</li>
                        <li>Emergency 112 calls: Always available</li>
                      </ul>
                    </div>

                    <div className={`p-2.5 rounded-xl border space-y-1 ${isPhoneDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <span className="font-semibold text-amber-500 block">Terms of Financing:</span>
                      <p className={isPhoneDarkMode ? 'text-slate-400' : 'text-slate-600'}>
                        Device management automatically releases permanently upon payment of final installment.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveScreen('HOME')}
                    className={`w-full py-2.5 rounded-xl text-xs font-semibold ${
                      isPhoneDarkMode
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                    }`}
                  >
                    Done
                  </button>
                </div>
              ) : (
                /* Normal / Active Home Screen View */
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  {/* Warning / Reminder Banner overlay if active */}
                  {isBanner && (
                    <div className="p-2.5 bg-amber-950/90 border border-amber-500/40 rounded-2xl text-[11px] text-amber-200 flex items-start gap-2 shadow-lg animate-bounce">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <span className="font-bold block">Payment Reminder</span>
                        <span>{mdm?.activePolicy?.lockScreenMessage || 'Installment is due soon.'}</span>
                      </div>
                    </div>
                  )}

                  {isReleased && (
                    <div className="p-2.5 bg-teal-950/90 border border-teal-500/40 rounded-2xl text-[11px] text-teal-200 flex items-center gap-2 shadow-lg">
                      <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                      <div className="flex-1">
                        <span className="font-bold block">Financing Completed!</span>
                        <span>This smartphone is 100% owned & unlocked.</span>
                      </div>
                    </div>
                  )}

                  {/* Main Wizard Finance Companion Widget */}
                  <div
                    className={`p-4 rounded-3xl border shadow-xl space-y-3 transition-colors ${
                      isPhoneDarkMode
                        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/60 border-emerald-800/40 text-white'
                        : 'bg-gradient-to-br from-emerald-50 via-white to-slate-50 border-emerald-200 text-slate-900 shadow-emerald-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                          <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        <span className="font-bold text-xs text-emerald-500">Wizard Finance</span>
                      </div>
                      <span className={`text-[10px] font-mono ${isPhoneDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {contract?.contractId}
                      </span>
                    </div>

                    <div>
                      <span className={`text-[10px] block ${isPhoneDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        Next Installment Due
                      </span>
                      <div className="text-lg font-black font-mono mt-0.5">
                        ₦{contract?.installmentAmount?.toLocaleString() || 0}
                      </div>
                      <span className={`text-[10px] ${isPhoneDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        Due: {contract?.nextDueDate?.substring(0, 10) || 'Up to date'}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1">
                      <div className={`flex justify-between text-[10px] font-mono ${isPhoneDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        <span>Paid: ₦{contract?.amountPaid?.toLocaleString()}</span>
                        <span>Bal: ₦{contract?.outstandingBalance?.toLocaleString()}</span>
                      </div>
                      <div className={`w-full h-2 rounded-full overflow-hidden ${isPhoneDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                        <div
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                ((contract?.amountPaid || 0) / (contract?.financingPrice || 1)) * 100
                              )
                            )}%`,
                          }}
                          className="h-full bg-emerald-500 rounded-full"
                        />
                      </div>
                    </div>

                    {/* Widget Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {!isReleased ? (
                        <button
                          id="widget-pay-now-btn"
                          onClick={() => setActiveScreen('PAYMENT')}
                          className="py-2.5 px-2 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-950/40 flex items-center justify-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Pay Now
                        </button>
                      ) : (
                        <button
                          onClick={() => setActiveScreen('HISTORY')}
                          className="py-2.5 px-2 rounded-xl font-bold text-xs bg-teal-600 hover:bg-teal-500 text-white flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Plan Paid Off
                        </button>
                      )}

                      <button
                        id="widget-history-btn"
                        onClick={() => setActiveScreen('HISTORY')}
                        className={`py-2.5 px-2 rounded-xl font-semibold text-xs border flex items-center justify-center gap-1.5 transition-colors ${
                          isPhoneDarkMode
                            ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300 shadow-xs'
                        }`}
                      >
                        <Receipt className="w-3.5 h-3.5 text-emerald-500" /> History
                      </button>
                    </div>
                  </div>

                  {/* 4-Icon Bottom App Dock on Simulated Phone */}
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-4 gap-1.5">
                      {/* 1. Payment History */}
                      <button
                        id="dock-history-btn"
                        onClick={() => setActiveScreen('HISTORY')}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1 text-[9px] font-medium transition-all ${
                          isPhoneDarkMode
                            ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/50 text-slate-200'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
                        }`}
                        title="View Past Transactions & Receipts"
                      >
                        <Receipt className="w-4 h-4 text-emerald-500" />
                        <span className="truncate">History</span>
                      </button>

                      {/* 2. MDM Settings & Dark Mode */}
                      <button
                        id="dock-settings-btn"
                        onClick={() => setActiveScreen('SETTINGS')}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1 text-[9px] font-medium transition-all ${
                          isPhoneDarkMode
                            ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/50 text-slate-200'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
                        }`}
                        title="MDM Auto-Lock & Security Settings"
                      >
                        <Sliders className="w-4 h-4 text-purple-400" />
                        <span className="truncate">Settings</span>
                      </button>

                      {/* 3. Transparent Policy */}
                      <button
                        id="dock-policy-btn"
                        onClick={() => setActiveScreen('POLICY')}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1 text-[9px] font-medium transition-all ${
                          isPhoneDarkMode
                            ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/50 text-slate-200'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
                        }`}
                        title="View NDPR Privacy & MDM Terms"
                      >
                        <ShieldCheck className="w-4 h-4 text-teal-400" />
                        <span className="truncate">Policy</span>
                      </button>

                      {/* 4. Emergency 112 SOS */}
                      <button
                        id="dock-sos-btn"
                        onClick={() => setEmergencyDialerOpen(true)}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1 text-[9px] font-medium transition-all ${
                          isPhoneDarkMode
                            ? 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/50 text-rose-300'
                            : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700 shadow-xs'
                        }`}
                        title="Permanent Emergency SOS Access"
                      >
                        <PhoneCall className="w-4 h-4 text-rose-500" />
                        <span className="truncate">112 SOS</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Hardware Diagnostic Overlay Embedded directly in phone viewport */}
              <DiagnosticOverlay
                isOpen={isDiagnosticOverlayOpen}
                onClose={() => setIsDiagnosticOverlayOpen(false)}
                isDarkMode={isPhoneDarkMode}
                deviceDetails={deviceDetails}
                networkMode={simulatedNetworkMode}
                onNetworkModeChange={setSimulatedNetworkMode}
                simulatedBatteryLevel={simulatedBatteryLevel}
                onBatteryLevelChange={setSimulatedBatteryLevel}
              />
            </div>

            {/* Android Navigation Pill Bar */}
            <div className="pb-2 pt-1 flex justify-center">
              <div
                onClick={() => setActiveScreen('HOME')}
                className={`w-28 h-1 rounded-full cursor-pointer hover:opacity-100 transition-all ${
                  isPhoneDarkMode ? 'bg-slate-600 opacity-60' : 'bg-slate-400 opacity-70'
                }`}
                title="Tap to return Home"
              />
            </div>
          </div>
        </div>

        {/* Companion Explanation / Controls Panel */}
        <div className="max-w-md space-y-4 text-xs">
          {/* Diagnostic & Testing Quick Shortcuts Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-white text-sm flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" /> Simulator Testing Tools
              </span>
              <span className="text-[10px] font-mono text-slate-400">Android 14</span>
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setActiveScreen('SETTINGS');
                }}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-left text-slate-200 space-y-0.5"
              >
                <span className="font-bold block flex items-center gap-1.5 text-purple-400 text-[11px]">
                  <Sliders className="w-3.5 h-3.5" /> MDM Settings
                </span>
                <span className="text-[10px] text-slate-400 block">Auto-lock & PIN policies</span>
              </button>

              <button
                onClick={() => {
                  setActiveScreen('HISTORY');
                }}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-left text-slate-200 space-y-0.5"
              >
                <span className="font-bold block flex items-center gap-1.5 text-emerald-400 text-[11px]">
                  <Receipt className="w-3.5 h-3.5" /> Payment History
                </span>
                <span className="text-[10px] text-slate-400 block">Past receipts & dates</span>
              </button>

              <button
                onClick={() => setIsDiagnosticOverlayOpen(true)}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-left text-slate-200 space-y-0.5"
              >
                <span className="font-bold block flex items-center gap-1.5 text-blue-400 text-[11px]">
                  <HardDrive className="w-3.5 h-3.5" /> Diagnostics HUD
                </span>
                <span className="text-[10px] text-slate-400 block">Signal, storage & sensors</span>
              </button>

              <button
                onClick={toggleDarkMode}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-left text-slate-200 space-y-0.5"
              >
                <span className="font-bold block flex items-center gap-1.5 text-amber-400 text-[11px]">
                  {isPhoneDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  Toggle Theme
                </span>
                <span className="text-[10px] text-slate-400 block">
                  Current: {isPhoneDarkMode ? 'Dark' : 'Light'}
                </span>
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Transparent Device Management Principles
            </h3>
            <p className="text-slate-300 leading-relaxed">
              This platform adheres to Nigerian Data Protection Regulation (NDPR) and Google Android Enterprise guidelines.
            </p>
            <ul className="space-y-2 text-slate-400">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>No Spyware:</strong> Zero recording of microphones, cameras, contacts, or personal chats.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Permanent Emergency Access:</strong> The emergency call button (112) is permanently unlocked at all times.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Dispute Freeze:</strong> Opening a dispute ticket immediately halts remote restriction escalations.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Automated Permanent Release:</strong> Once the final payment is credited, management is completely unenrolled.</span>
              </li>
            </ul>
          </div>

          {/* Emergency Dialer Modal Simulator */}
          {emergencyDialerOpen && (
            <div className="p-4 bg-rose-950/80 border border-rose-800/60 rounded-2xl text-rose-200 space-y-3 animate-in zoom-in-95">
              <div className="flex items-center justify-between">
                <h4 className="font-bold flex items-center gap-1.5 text-white">
                  <PhoneCall className="w-4 h-4 text-rose-400" /> Emergency Dialer Simulator (112)
                </h4>
                <button
                  onClick={() => setEmergencyDialerOpen(false)}
                  className="text-rose-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-rose-300">
                Connected to Nigerian Emergency Services (Police, Fire, Ambulance - Toll Free 112).
              </p>
              <button
                onClick={() => {
                  addToast({
                    type: 'success',
                    title: 'Emergency Call Dispatched',
                    message: 'Connected to Lagos State Emergency Response dispatch 112.',
                  });
                  setEmergencyDialerOpen(false);
                }}
                className="w-full py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white"
              >
                Simulate Call (112)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
