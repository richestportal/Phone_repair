import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Wifi,
  WifiOff,
  HardDrive,
  Cpu,
  Battery,
  BatteryWarning,
  ShieldCheck,
  Radio,
  Gauge,
  X,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Zap,
  Clock,
  TrendingDown,
  Sparkles,
  Terminal,
  Signal,
  SignalZero,
  MapPin,
  Bluetooth,
  Nfc,
  CheckCircle2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useApp } from '../../context/AppContext';

export type NetworkMode = '5G' | '4G' | 'NO_SERVICE';

interface DiagnosticOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  deviceDetails: any;
  networkMode?: NetworkMode;
  onNetworkModeChange?: (mode: NetworkMode) => void;
  simulatedBatteryLevel?: number;
  onBatteryLevelChange?: (level: number) => void;
}

export interface NetworkLogEntry {
  id: string;
  timestamp: string;
  signalLevel: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  rssi: number;
  carrier: string;
  band: string;
  event: string;
  rttMs: number;
}

export interface BatteryDataPoint {
  time: string;
  level: number;
  activity?: string;
  isCharging?: boolean;
}

const DEFAULT_BATTERY_HISTORY: BatteryDataPoint[] = [
  { time: '08:00', level: 98, activity: 'Unplugged from 67W Charger' },
  { time: '10:00', level: 92, activity: 'Background MDM Sync' },
  { time: '12:00', level: 81, activity: 'Navigation & Voice Calls' },
  { time: '14:00', level: 69, activity: 'Screen On / Paystack App' },
  { time: '16:00', level: 58, activity: '4G Data Streaming' },
  { time: '18:00', level: 46, activity: 'DPC Agent Policy Ping' },
  { time: '20:00', level: 35, activity: 'Social & Messaging' },
  { time: '22:00', level: 24, activity: 'Battery Saver Activated' },
  { time: '01:00', level: 19, activity: 'Deep Sleep Mode' },
  { time: '04:00', level: 16, activity: 'Standby Doze Mode' },
  { time: '06:00', level: 85, activity: 'Fast Charged to 85%', isCharging: true },
  { time: '08:00', level: 82, activity: 'Current State (Active)' },
];

const INITIAL_NETWORK_LOGS: NetworkLogEntry[] = [
  {
    id: 'log-01',
    timestamp: '08:04:12',
    signalLevel: 'EXCELLENT',
    rssi: -68,
    carrier: 'MTN Nigeria 5G',
    band: 'NR n78 (3500 MHz)',
    event: 'Primary 5G Sub-6 Cell Lock',
    rttMs: 18,
  },
  {
    id: 'log-02',
    timestamp: '08:06:45',
    signalLevel: 'GOOD',
    rssi: -82,
    carrier: 'MTN Nigeria 5G',
    band: 'LTE Band 3 (1800 MHz)',
    event: 'Carrier Aggregation Downshift',
    rttMs: 24,
  },
  {
    id: 'log-03',
    timestamp: '08:08:30',
    signalLevel: 'EXCELLENT',
    rssi: -72,
    carrier: 'MTN Nigeria 5G',
    band: 'NR n78 (3500 MHz)',
    event: 'Beamforming Re-alignment',
    rttMs: 19,
  },
];

export const DiagnosticOverlay: React.FC<DiagnosticOverlayProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  deviceDetails,
  networkMode = '5G',
  onNetworkModeChange,
  simulatedBatteryLevel = 82,
  onBatteryLevelChange,
}) => {
  const { addToast } = useApp();

  // Primary Telemetry State
  const [signalLevel, setSignalLevel] = useState<'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR'>('EXCELLENT');
  const [carrier, setCarrier] = useState('MTN Nigeria 5G');
  const [rssi, setRssi] = useState(-68);
  const [batteryTemp, setBatteryTemp] = useState(31.2);
  const [batteryLevel, setBatteryLevel] = useState(simulatedBatteryLevel);

  // Sensor state toggles (GPS, Bluetooth, NFC)
  const [isGpsEnabled, setIsGpsEnabled] = useState(true);
  const [isBluetoothEnabled, setIsBluetoothEnabled] = useState(true);
  const [isNfcEnabled, setIsNfcEnabled] = useState(true);

  // Storage State
  const [storageUsedGB, setStorageUsedGB] = useState(42.8);
  const totalStorageGB = 128;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCleaningCache, setIsCleaningCache] = useState(false);

  // Sensor array telemetry values
  const [sensorValues, setSensorValues] = useState({
    accelX: 0.04,
    accelY: 9.81,
    accelZ: 0.12,
    lux: 320,
    proximity: 'FAR (5.0 cm)',
    gyroZ: 0.01,
  });

  // Network Logger History State
  const [networkLogs, setNetworkLogs] = useState<NetworkLogEntry[]>(INITIAL_NETWORK_LOGS);

  // 24-Hour Battery Consumption History State
  const [batteryHistory, setBatteryHistory] = useState<BatteryDataPoint[]>(DEFAULT_BATTERY_HISTORY);

  // Active Tab within HUD
  const [hudTab, setHudTab] = useState<'OVERVIEW' | 'NETWORK_LOGS' | 'BATTERY_CHART'>('OVERVIEW');

  // Synchronize incoming battery level prop
  useEffect(() => {
    setBatteryLevel(simulatedBatteryLevel);
  }, [simulatedBatteryLevel]);

  // Synchronize incoming network mode prop
  useEffect(() => {
    if (networkMode === '5G') {
      setCarrier('MTN Nigeria 5G');
      setSignalLevel('EXCELLENT');
      setRssi(-68);
    } else if (networkMode === '4G') {
      setCarrier('MTN Nigeria 4G LTE');
      setSignalLevel('GOOD');
      setRssi(-84);
    } else {
      setCarrier('No Service / Emergency Only');
      setSignalLevel('POOR');
      setRssi(-125);
    }
  }, [networkMode]);

  // Slight sensor jitter simulation for realism
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setSensorValues(prev => ({
        ...prev,
        accelX: Number(((Math.random() - 0.5) * 0.1).toFixed(2)),
        accelY: Number((9.8 + (Math.random() - 0.5) * 0.08).toFixed(2)),
        accelZ: Number(((Math.random() - 0.5) * 0.15).toFixed(2)),
        lux: Math.max(10, Math.floor(prev.lux + (Math.random() - 0.5) * 20)),
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Handle Network Mode Switch ('5G', '4G', 'No Service')
  const handleSwitchNetworkMode = (mode: NetworkMode) => {
    if (onNetworkModeChange) {
      onNetworkModeChange(mode);
    }

    let newCarrier = 'MTN Nigeria 5G';
    let newLevel: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' = 'EXCELLENT';
    let newRssi = -68;
    let newBand = 'NR n78 (3500 MHz)';
    let newEvent = 'Switched to 5G Ultra-Wideband';
    let newRtt = 18;

    if (mode === '5G') {
      newCarrier = 'MTN Nigeria 5G';
      newLevel = 'EXCELLENT';
      newRssi = -68;
      newBand = 'NR n78 (3500 MHz)';
      newEvent = 'Switched to 5G Ultra-Wideband';
      newRtt = 18;
      addToast({
        type: 'info',
        title: 'Network: 5G Active',
        message: 'Connected to MTN 5G Sub-6 NSA carrier network.',
      });
    } else if (mode === '4G') {
      newCarrier = 'MTN Nigeria 4G LTE';
      newLevel = 'GOOD';
      newRssi = -84;
      newBand = 'LTE Band 3 (1800 MHz)';
      newEvent = 'Switched to 4G LTE Advanced';
      newRtt = 32;
      addToast({
        type: 'info',
        title: 'Network: 4G LTE Active',
        message: 'Handover to LTE Advanced carrier aggregation cell.',
      });
    } else {
      newCarrier = 'No Service / Emergency Only';
      newLevel = 'POOR';
      newRssi = -125;
      newBand = 'Radio Disabled';
      newEvent = 'Cellular Radio Muted / Out of Coverage';
      newRtt = 999;
      addToast({
        type: 'warning',
        title: 'Network: No Service',
        message: 'Device disconnected from cellular network. Emergency SOS only.',
      });
    }

    setCarrier(newCarrier);
    setSignalLevel(newLevel);
    setRssi(newRssi);

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const newEntry: NetworkLogEntry = {
      id: `log-mode-${Date.now()}`,
      timestamp: timeStr,
      signalLevel: newLevel,
      rssi: newRssi,
      carrier: newCarrier,
      band: newBand,
      event: newEvent,
      rttMs: newRtt,
    };

    setNetworkLogs(prev => [newEntry, ...prev.slice(0, 19)]);
  };

  // Handle Signal Level Shifts
  const handleSimulateSignalChange = (level: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR') => {
    let newRssi = -74;
    let band = 'NR n78 (3500 MHz)';
    let eventName = 'Signal Transition';
    let rtt = 20;

    if (level === 'EXCELLENT') {
      newRssi = -68;
      band = 'NR n78 (3500 MHz)';
      eventName = '5G Ultra-Wideband Connected';
      rtt = 16;
    } else if (level === 'GOOD') {
      newRssi = -82;
      band = 'LTE Band 3 (1800 MHz)';
      eventName = 'LTE+ Carrier Aggregation Active';
      rtt = 26;
    } else if (level === 'FAIR') {
      newRssi = -98;
      band = 'LTE Band 20 (800 MHz)';
      eventName = 'Cell Boundary Handover';
      rtt = 64;
    } else {
      newRssi = -112;
      band = 'GSM / EDGE (900 MHz)';
      eventName = 'Weak Signal Fallback / Fading';
      rtt = 210;
    }

    setSignalLevel(level);
    setRssi(newRssi);

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const newEntry: NetworkLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: timeStr,
      signalLevel: level,
      rssi: newRssi,
      carrier,
      band,
      event: eventName,
      rttMs: rtt,
    };

    setNetworkLogs(prev => [newEntry, ...prev.slice(0, 19)]);
  };

  // CLEANUP CACHE: Updates storage availability percentage by a random small amount (0.8 - 2.4 GB)
  const handleCleanupCache = () => {
    setIsCleaningCache(true);
    setTimeout(() => {
      const freedAmount = Number((Math.random() * 1.5 + 0.8).toFixed(1));
      const newUsed = Math.max(26.0, Number((storageUsedGB - freedAmount).toFixed(1)));
      const actualFreed = Number((storageUsedGB - newUsed).toFixed(1));
      setStorageUsedGB(newUsed);
      setIsCleaningCache(false);

      addToast({
        type: 'success',
        title: 'Cache Cleaned Successfully',
        message: `Purged ${actualFreed} GB of temporary cached logs, compiled DEX files, and DPC app buffers. Storage freed!`,
      });
    }, 450);
  };

  // Low-Battery Threshold Alert Logic (<15% triggers yellow warning toast)
  const handleUpdateBatteryLevel = (targetLevel: number) => {
    const clamped = Math.max(1, Math.min(100, Math.round(targetLevel)));
    setBatteryLevel(clamped);
    if (onBatteryLevelChange) {
      onBatteryLevelChange(clamped);
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });

    // Check low battery threshold (< 15%)
    if (clamped < 15) {
      addToast({
        type: 'warning',
        title: 'Low Battery Warning (<15%)',
        message: `Simulated battery level dropped to ${clamped}%. Power saving mode activated to preserve critical MDM heartbeat.`,
      });
    } else {
      addToast({
        type: 'info',
        title: 'Battery Level Updated',
        message: `Simulated device charge set to ${clamped}%.`,
      });
    }

    // Append to discharge history curve
    setBatteryHistory(prev => [
      ...prev.slice(prev.length > 12 ? 1 : 0),
      {
        time: timeStr,
        level: clamped,
        activity: `Simulated Level Change (${clamped}%)`,
      },
    ]);
  };

  // Sensor state toggles
  const handleToggleGps = () => {
    const nextState = !isGpsEnabled;
    setIsGpsEnabled(nextState);
    addToast({
      type: nextState ? 'info' : 'warning',
      title: nextState ? 'GPS / GNSS Active' : 'GPS Disabled',
      message: nextState
        ? 'Acquiring satellite constellation: 9 Sats fixed (L1+L5).'
        : 'Location radio powered down. High-accuracy geofencing paused.',
    });
  };

  const handleToggleBluetooth = () => {
    const nextState = !isBluetoothEnabled;
    setIsBluetoothEnabled(nextState);
    addToast({
      type: nextState ? 'info' : 'warning',
      title: nextState ? 'Bluetooth 5.3 Active' : 'Bluetooth Disabled',
      message: nextState
        ? 'Scanning & paired with Galaxy Buds2 Pro and BLE Telemetry Beacon.'
        : 'Bluetooth radio muted. Wireless peripherals disconnected.',
    });
  };

  const handleToggleNfc = () => {
    const nextState = !isNfcEnabled;
    setIsNfcEnabled(nextState);
    addToast({
      type: nextState ? 'info' : 'warning',
      title: nextState ? 'NFC Controller Active' : 'NFC Disabled',
      message: nextState
        ? 'NFC-A / ISO 14443 card emulation & POS tap-to-pay ready.'
        : 'Near-field controller disabled. Contactless transactions muted.',
    });
  };

  const handleRefreshDiagnostics = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setBatteryTemp(Number((30.5 + Math.random() * 2).toFixed(1)));
      setStorageUsedGB(Number((42.0 + Math.random() * 1.5).toFixed(1)));
      setIsRefreshing(false);
      addToast({
        type: 'info',
        title: 'Sensors Polled',
        message: 'Polled live hardware sensors, thermal probes, and internal bus.',
      });
    }, 400);
  };

  // CLEAR DATA: Resets all simulated diagnostic telemetry values
  const handleClearData = () => {
    setSignalLevel('EXCELLENT');
    setRssi(-68);
    setCarrier('MTN Nigeria 5G');
    if (onNetworkModeChange) onNetworkModeChange('5G');
    setBatteryTemp(30.8);
    setBatteryLevel(82);
    if (onBatteryLevelChange) onBatteryLevelChange(82);
    setStorageUsedGB(42.8);
    setIsGpsEnabled(true);
    setIsBluetoothEnabled(true);
    setIsNfcEnabled(true);
    setSensorValues({
      accelX: 0.0,
      accelY: 9.81,
      accelZ: 0.0,
      lux: 320,
      proximity: 'FAR (5.0 cm)',
      gyroZ: 0.0,
    });
    const nowStr = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setNetworkLogs([
      {
        id: `log-reset-${Date.now()}`,
        timestamp: nowStr,
        signalLevel: 'EXCELLENT',
        rssi: -68,
        carrier: 'MTN Nigeria 5G',
        band: 'NR n78 (3500 MHz)',
        event: 'Telemetry Logger Reset Initialized',
        rttMs: 18,
      },
    ]);
    setBatteryHistory(DEFAULT_BATTERY_HISTORY);

    addToast({
      type: 'success',
      title: 'Diagnostic Telemetry Reset',
      message: 'All sensor states, network log history, and storage telemetry cleared to baseline.',
    });
  };

  const freeStorageGB = (totalStorageGB - storageUsedGB).toFixed(1);
  const storagePercentage = Math.round((storageUsedGB / totalStorageGB) * 100);
  const isLowBattery = batteryLevel < 15;

  // Helper color for signal levels
  const getSignalColor = (level: string) => {
    switch (level) {
      case 'EXCELLENT':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'GOOD':
        return 'text-teal-400 bg-teal-500/10 border-teal-500/30';
      case 'FAIR':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'POOR':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="diagnostic-overlay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="absolute inset-0 z-40 bg-black/80 backdrop-blur-md flex flex-col justify-end"
        >
          {/* Animated Slide-In Drawer Panel */}
          <motion.div
            id="diagnostic-overlay-panel"
            initial={{ y: '100%', opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className={`w-full max-h-[94%] rounded-t-[32px] p-4 flex flex-col shadow-2xl overflow-hidden border-t ${
              isDarkMode
                ? 'bg-slate-900/98 border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Top Drag Indicator */}
            <div className="w-12 h-1 bg-slate-600/50 rounded-full mx-auto mb-2 shrink-0" />

            {/* Header with Title & Action Controls */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/40 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold leading-tight flex items-center gap-1.5">
                    <span>Hardware Diagnostics</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                      Live HUD
                    </span>
                  </h3>
                  <p className="text-[9px] text-slate-400">Sensors, 24h Battery & Network Logs</p>
                </div>
              </div>

              {/* Action Toolbar: Clear Data, Refresh & Close */}
              <div className="flex items-center gap-1">
                {/* Clear Data Button */}
                <button
                  id="clear-diag-data-btn"
                  onClick={handleClearData}
                  className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold transition-all flex items-center gap-1 ${
                    isDarkMode
                      ? 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30 text-rose-300'
                      : 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
                  }`}
                  title="Reset & Clear Simulated Telemetry Values"
                >
                  <RotateCcw className="w-3 h-3 text-rose-400" />
                  <span>Clear Data</span>
                </button>

                {/* Refresh Diagnostics Button */}
                <button
                  id="refresh-diag-btn"
                  onClick={handleRefreshDiagnostics}
                  disabled={isRefreshing}
                  className={`p-1.5 rounded-lg border text-[10px] transition-colors ${
                    isDarkMode
                      ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                      : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
                  }`}
                  title="Poll Hardware Sensors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
                </button>

                {/* Close Button */}
                <button
                  id="close-diag-btn"
                  onClick={onClose}
                  className={`p-1.5 rounded-lg border text-[10px] transition-colors ${
                    isDarkMode
                      ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300'
                      : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Segmented HUD Tab Navigation */}
            <div className="grid grid-cols-3 gap-1 my-2 shrink-0 text-[10px] font-semibold font-mono">
              <button
                id="tab-diag-overview-btn"
                onClick={() => setHudTab('OVERVIEW')}
                className={`py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                  hudTab === 'OVERVIEW'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                    : isDarkMode
                    ? 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/50'
                    : 'bg-slate-100 text-slate-600 hover:text-black border border-slate-200'
                }`}
              >
                <Gauge className="w-3 h-3" /> Overview
              </button>

              <button
                id="tab-diag-battery-btn"
                onClick={() => setHudTab('BATTERY_CHART')}
                className={`py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 relative ${
                  hudTab === 'BATTERY_CHART'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                    : isDarkMode
                    ? 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/50'
                    : 'bg-slate-100 text-slate-600 hover:text-black border border-slate-200'
                }`}
              >
                {isLowBattery ? (
                  <BatteryWarning className="w-3 h-3 text-amber-300 animate-pulse" />
                ) : (
                  <Battery className="w-3 h-3" />
                )}
                <span>24h Battery</span>
                {isLowBattery && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute top-1 right-1" />
                )}
              </button>

              <button
                id="tab-diag-network-btn"
                onClick={() => setHudTab('NETWORK_LOGS')}
                className={`py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 ${
                  hudTab === 'NETWORK_LOGS'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                    : isDarkMode
                    ? 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/50'
                    : 'bg-slate-100 text-slate-600 hover:text-black border border-slate-200'
                }`}
              >
                <Terminal className="w-3 h-3" /> Network ({networkLogs.length})
              </button>
            </div>

            {/* Scrollable Main Content by Tab */}
            <div className="flex-1 overflow-y-auto space-y-2.5 text-[11px] pr-0.5 pb-1">
              {hudTab === 'OVERVIEW' && (
                <>
                  {/* SIMULATED NETWORK MODE TOGGLE SWITCH & RF HEALTH */}
                  <div
                    className={`p-3 rounded-2xl border space-y-2 ${
                      isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold flex items-center gap-1.5 text-emerald-400">
                        {networkMode === 'NO_SERVICE' ? (
                          <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                        ) : (
                          <Radio className="w-3.5 h-3.5" />
                        )}
                        Cellular & RF Network
                      </span>
                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                          networkMode === '5G'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : networkMode === '4G'
                            ? 'bg-teal-500/10 text-teal-400 border-teal-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {carrier}
                      </span>
                    </div>

                    {/* Network Mode Switcher Buttons: '5G' | '4G' | 'No Service' */}
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 font-medium">
                        <span>Network Mode Switch:</span>
                        <span className="text-[9px] font-mono text-slate-500">Affects Status Bar & Antenna</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                        {/* 5G Switch */}
                        <button
                          id="net-mode-5g-btn"
                          onClick={() => handleSwitchNetworkMode('5G')}
                          className={`py-1.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1 border transition-all ${
                            networkMode === '5G'
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                              : isDarkMode
                              ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <Signal className="w-3 h-3" />
                          <span>5G Ultra</span>
                        </button>

                        {/* 4G Switch */}
                        <button
                          id="net-mode-4g-btn"
                          onClick={() => handleSwitchNetworkMode('4G')}
                          className={`py-1.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1 border transition-all ${
                            networkMode === '4G'
                              ? 'bg-teal-500 text-slate-950 border-teal-400 shadow-sm'
                              : isDarkMode
                              ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <Signal className="w-3 h-3" />
                          <span>4G LTE</span>
                        </button>

                        {/* No Service Switch */}
                        <button
                          id="net-mode-noservice-btn"
                          onClick={() => handleSwitchNetworkMode('NO_SERVICE')}
                          className={`py-1.5 px-2 rounded-xl font-bold flex items-center justify-center gap-1 border transition-all ${
                            networkMode === 'NO_SERVICE'
                              ? 'bg-rose-500 text-white border-rose-400 shadow-sm'
                              : isDarkMode
                              ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <SignalZero className="w-3 h-3" />
                          <span>No Service</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                      <div className={`p-2 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <span className="text-slate-400 block text-[9px]">Signal RSSI</span>
                        <span className="font-bold text-emerald-400">{rssi} dBm</span> ({signalLevel})
                      </div>
                      <div className={`p-2 rounded-xl border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <span className="text-slate-400 block text-[9px]">Ping / RTT</span>
                        <span className="font-bold text-teal-400">
                          {networkMode === 'NO_SERVICE' ? 'Timeout' : signalLevel === 'EXCELLENT' ? '18 ms' : signalLevel === 'GOOD' ? '24 ms' : signalLevel === 'FAIR' ? '68 ms' : '210 ms'}
                        </span>
                      </div>
                    </div>

                    {/* Quick Signal Simulation Switcher */}
                    <div className="flex items-center justify-between pt-0.5 text-[10px]">
                      <span className="text-slate-400 font-medium">Fine-tune RF Quality:</span>
                      <div className="flex gap-1">
                        {(['EXCELLENT', 'GOOD', 'FAIR', 'POOR'] as const).map(lvl => (
                          <button
                            key={lvl}
                            onClick={() => handleSimulateSignalChange(lvl)}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase transition-colors ${
                              signalLevel === lvl
                                ? 'bg-emerald-500 text-slate-950 shadow-xs'
                                : isDarkMode
                                ? 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                                : 'bg-slate-200 text-slate-700 hover:text-black border border-slate-300'
                            }`}
                          >
                            {lvl[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* SENSOR ARRAY & RADIO TOGGLES (GPS, Bluetooth, NFC) */}
                  <div
                    className={`p-3 rounded-2xl border space-y-2.5 ${
                      isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold flex items-center gap-1.5 text-amber-400">
                        <Gauge className="w-3.5 h-3.5" /> Sensor & Radio Subsystems
                      </span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 flex items-center gap-1 font-bold">
                        <CheckCircle2 className="w-3 h-3" /> Live Polling
                      </span>
                    </div>

                    {/* Interactive Sensor Toggle Buttons (GPS, Bluetooth, NFC) */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {/* GPS Toggle */}
                      <button
                        id="toggle-gps-btn"
                        onClick={handleToggleGps}
                        className={`p-2 rounded-xl border text-left transition-all space-y-1 ${
                          isGpsEnabled
                            ? isDarkMode
                              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : isDarkMode
                            ? 'bg-slate-900 border-slate-800 text-slate-500 opacity-70'
                            : 'bg-slate-100 border-slate-200 text-slate-400 opacity-70'
                        }`}
                        title="Toggle GPS GNSS Receiver"
                      >
                        <div className="flex items-center justify-between">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="text-[8px] font-mono font-bold uppercase px-1 py-0.2 rounded bg-black/20">
                            {isGpsEnabled ? 'ON' : 'OFF'}
                          </span>
                        </div>
                        <div className="text-[10px] font-bold">GPS GNSS</div>
                        <div className="text-[8px] font-mono truncate">
                          {isGpsEnabled ? '9 Sats Fixed' : 'Disabled'}
                        </div>
                      </button>

                      {/* Bluetooth Toggle */}
                      <button
                        id="toggle-bluetooth-btn"
                        onClick={handleToggleBluetooth}
                        className={`p-2 rounded-xl border text-left transition-all space-y-1 ${
                          isBluetoothEnabled
                            ? isDarkMode
                              ? 'bg-blue-950/40 border-blue-500/40 text-blue-300'
                              : 'bg-blue-50 border-blue-300 text-blue-800'
                            : isDarkMode
                            ? 'bg-slate-900 border-slate-800 text-slate-500 opacity-70'
                            : 'bg-slate-100 border-slate-200 text-slate-400 opacity-70'
                        }`}
                        title="Toggle Bluetooth 5.3 Radio"
                      >
                        <div className="flex items-center justify-between">
                          <Bluetooth className="w-3.5 h-3.5" />
                          <span className="text-[8px] font-mono font-bold uppercase px-1 py-0.2 rounded bg-black/20">
                            {isBluetoothEnabled ? 'ON' : 'OFF'}
                          </span>
                        </div>
                        <div className="text-[10px] font-bold">Bluetooth</div>
                        <div className="text-[8px] font-mono truncate">
                          {isBluetoothEnabled ? 'Paired (2)' : 'Radio Off'}
                        </div>
                      </button>

                      {/* NFC Toggle */}
                      <button
                        id="toggle-nfc-btn"
                        onClick={handleToggleNfc}
                        className={`p-2 rounded-xl border text-left transition-all space-y-1 ${
                          isNfcEnabled
                            ? isDarkMode
                              ? 'bg-purple-950/40 border-purple-500/40 text-purple-300'
                              : 'bg-purple-50 border-purple-300 text-purple-800'
                            : isDarkMode
                            ? 'bg-slate-900 border-slate-800 text-slate-500 opacity-70'
                            : 'bg-slate-100 border-slate-200 text-slate-400 opacity-70'
                        }`}
                        title="Toggle Near Field Communication"
                      >
                        <div className="flex items-center justify-between">
                          <Nfc className="w-3.5 h-3.5" />
                          <span className="text-[8px] font-mono font-bold uppercase px-1 py-0.2 rounded bg-black/20">
                            {isNfcEnabled ? 'ON' : 'OFF'}
                          </span>
                        </div>
                        <div className="text-[10px] font-bold">NFC Subsystem</div>
                        <div className="text-[8px] font-mono truncate">
                          {isNfcEnabled ? 'Tap Ready' : 'Disabled'}
                        </div>
                      </button>
                    </div>

                    {/* Detailed Simulated Connectivity Status HUD */}
                    <div className="space-y-1.5 text-[10px]">
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-400" /> GPS Geofence Lock:
                        </span>
                        <span className={`font-mono font-medium ${isGpsEnabled ? 'text-emerald-400' : 'text-slate-500'}`}>
                          {isGpsEnabled ? '6.5244° N, 3.3792° E (±3.2m)' : 'Location Services Suspended'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Bluetooth className="w-3 h-3 text-blue-400" /> Bluetooth Low Energy:
                        </span>
                        <span className={`font-mono font-medium ${isBluetoothEnabled ? 'text-blue-400' : 'text-slate-500'}`}>
                          {isBluetoothEnabled ? 'Galaxy Buds2 Pro (-58 dBm)' : 'Standby / Radio Muted'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Nfc className="w-3 h-3 text-purple-400" /> NFC Card Emulation:
                        </span>
                        <span className={`font-mono font-medium ${isNfcEnabled ? 'text-purple-400' : 'text-slate-500'}`}>
                          {isNfcEnabled ? 'ISO 14443-A Polling Active' : 'Secure Element Muted'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400">3-Axis Accelerometer:</span>
                        <span className="font-mono font-medium">
                          X:{sensorValues.accelX} Y:{sensorValues.accelY} Z:{sensorValues.accelZ} m/s²
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400">Ambient Light & Proximity:</span>
                        <span className="font-mono font-medium text-amber-400">
                          {sensorValues.lux} Lux | {sensorValues.proximity}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-0.5">
                        <span className="text-slate-400">Thermal Probe:</span>
                        <span className="font-mono font-medium text-teal-400">{batteryTemp}°C (Nominal)</span>
                      </div>
                    </div>
                  </div>

                  {/* INTERNAL STORAGE HEALTH & CLEANUP CACHE BUTTON */}
                  <div
                    className={`p-3 rounded-2xl border space-y-2 ${
                      isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold flex items-center gap-1.5 text-blue-400">
                        <HardDrive className="w-3.5 h-3.5" /> Internal UFS Storage
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-blue-400">
                          {storageUsedGB} GB / {totalStorageGB} GB
                        </span>

                        {/* 'Cleanup Cache' Button */}
                        <button
                          id="cleanup-cache-btn"
                          onClick={handleCleanupCache}
                          disabled={isCleaningCache}
                          className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition-all flex items-center gap-1 ${
                            isDarkMode
                              ? 'bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30 text-blue-300'
                              : 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700'
                          }`}
                          title="Purge Temporary Cache Files & App Buffers"
                        >
                          <Trash2 className={`w-3 h-3 ${isCleaningCache ? 'animate-bounce text-blue-400' : 'text-blue-400'}`} />
                          <span>{isCleaningCache ? 'Cleaning...' : 'Cleanup Cache'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Storage Progress Bar */}
                    <div className="space-y-1">
                      <div className="w-full h-2 rounded-full overflow-hidden bg-slate-700/30 flex">
                        <div style={{ width: `${storagePercentage}%` }} className="h-full bg-blue-500 transition-all duration-500" />
                        <div style={{ width: '3%' }} className="h-full bg-emerald-500" />
                      </div>
                      <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                        <span>Used: {storagePercentage}%</span>
                        <span className="text-emerald-400 font-bold">Free: {freeStorageGB} GB available</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono text-center">
                      <div className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-slate-900 text-slate-300' : 'bg-white text-slate-700 border border-slate-200'}`}>
                        <span className="text-slate-400 block text-[8px]">System ROM</span>
                        14.2 GB
                      </div>
                      <div className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-slate-900 text-slate-300' : 'bg-white text-slate-700 border border-slate-200'}`}>
                        <span className="text-slate-400 block text-[8px]">User Media</span>
                        {(storageUsedGB - 14.2).toFixed(1)} GB
                      </div>
                      <div className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-slate-900 text-emerald-400' : 'bg-white text-emerald-600 border border-slate-200'}`}>
                        <span className="text-slate-400 block text-[8px]">DPC Cache</span>
                        {(storageUsedGB > 35 ? 18.4 : 2.1).toFixed(1)} MB
                      </div>
                    </div>
                  </div>

                  {/* BATTERY THRESHOLD SIMULATION IN OVERVIEW */}
                  <div
                    className={`p-3 rounded-2xl border space-y-2 ${
                      isLowBattery
                        ? isDarkMode
                          ? 'bg-amber-950/30 border-amber-500/40'
                          : 'bg-amber-50 border-amber-300'
                        : isDarkMode
                        ? 'bg-slate-950/70 border-slate-800'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold flex items-center gap-1.5 text-amber-400">
                        {isLowBattery ? (
                          <BatteryWarning className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                        ) : (
                          <Battery className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                        Simulated Battery Level
                      </span>
                      <span className={`font-mono text-xs font-bold ${isLowBattery ? 'text-amber-400 font-black' : 'text-emerald-400'}`}>
                        {batteryLevel}% Capacity
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400">Quick Test Thresholds:</span>
                      <div className="flex gap-1 font-mono text-[9px]">
                        <button
                          id="bat-level-100-btn"
                          onClick={() => handleUpdateBatteryLevel(100)}
                          className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        >
                          100%
                        </button>
                        <button
                          id="bat-level-50-btn"
                          onClick={() => handleUpdateBatteryLevel(50)}
                          className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        >
                          50%
                        </button>
                        <button
                          id="bat-level-20-btn"
                          onClick={() => handleUpdateBatteryLevel(20)}
                          className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        >
                          20%
                        </button>
                        {/* Low Battery Alert Preset (<15%) */}
                        <button
                          id="bat-level-14-btn"
                          onClick={() => handleUpdateBatteryLevel(14)}
                          className="px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold"
                          title="Trigger <15% Low Battery Warning"
                        >
                          14% [Alert]
                        </button>
                        <button
                          id="bat-level-8-btn"
                          onClick={() => handleUpdateBatteryLevel(8)}
                          className="px-1.5 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold"
                          title="Trigger Critical Battery Level"
                        >
                          8% [Crit]
                        </button>
                      </div>
                    </div>

                    {isLowBattery && (
                      <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-[10px] text-amber-300">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                        <span>Low Battery alert active (&lt;15%). Status bar icon switched to warning.</span>
                      </div>
                    )}
                  </div>

                  {/* Android Enterprise Enclave & Security */}
                  <div
                    className={`p-3 rounded-2xl border ${
                      isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold flex items-center gap-1.5 text-purple-400">
                        <ShieldCheck className="w-3.5 h-3.5" /> Hardware Keystore Attestation
                      </span>
                      <span className="text-[9px] font-mono text-purple-300 font-bold">StrongBox TPM 2.0</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      Cryptographic attestation valid. DPC management policy token verified in secure enclave.
                    </p>
                  </div>
                </>
              )}

              {/* BATTERY HISTORICAL CONSUMPTION CHART TAB */}
              {hudTab === 'BATTERY_CHART' && (
                <div className="space-y-2.5 animate-in fade-in duration-150">
                  {/* Top Stats Banner */}
                  <div
                    className={`p-3 rounded-2xl border ${
                      isLowBattery
                        ? isDarkMode
                          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/50 border-amber-700/40'
                          : 'bg-gradient-to-br from-amber-50 via-white to-slate-50 border-amber-200'
                        : isDarkMode
                        ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/40 border-emerald-800/40'
                        : 'bg-gradient-to-br from-emerald-50 via-white to-slate-50 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        {isLowBattery ? (
                          <BatteryWarning className="w-4 h-4 text-amber-400 animate-pulse" />
                        ) : (
                          <Battery className="w-4 h-4 text-emerald-400" />
                        )}
                        <span className="font-bold text-xs">24-Hour Battery Drain Curve</span>
                      </div>
                      <span className={`font-mono text-xs font-black ${isLowBattery ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {batteryLevel}% Capacity
                      </span>
                    </div>

                    {/* Quick Trigger Buttons */}
                    <div className="flex items-center justify-between text-[9px] font-mono pt-1 mb-2 border-t border-slate-700/40">
                      <span className="text-slate-400">Simulate Battery Drain:</span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleUpdateBatteryLevel(batteryLevel - 10)}
                          className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-bold"
                          title="Drain 10%"
                        >
                          -10%
                        </button>
                        <button
                          onClick={() => handleUpdateBatteryLevel(14)}
                          className="px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold"
                          title="Trigger <15% Low Alert"
                        >
                          Set 14% [Alert]
                        </button>
                        <button
                          onClick={() => handleUpdateBatteryLevel(95)}
                          className="px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold"
                          title="Full Charge"
                        >
                          Charge (95%)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 font-mono text-[9px]">
                      <div className={`p-1.5 rounded-xl border ${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <span className="text-slate-400 block text-[8px]">Est. Runtime</span>
                        <span className={`font-bold ${isLowBattery ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {isLowBattery ? '1h 12m' : '18h 45m'}
                        </span>
                      </div>
                      <div className={`p-1.5 rounded-xl border ${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <span className="text-slate-400 block text-[8px]">Drain Rate</span>
                        <span className="font-bold text-amber-400">~2.8%/hr</span>
                      </div>
                      <div className={`p-1.5 rounded-xl border ${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <span className="text-slate-400 block text-[8px]">Screen-on Time</span>
                        <span className="font-bold text-teal-400">4h 18m</span>
                      </div>
                    </div>
                  </div>

                  {/* Recharts Area Chart Component */}
                  <div
                    className={`p-3 rounded-2xl border ${
                      isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2 font-semibold">
                      <span className="flex items-center gap-1">
                        <TrendingDown className="w-3 h-3 text-emerald-400" /> Discharge Timeline (0-100%)
                      </span>
                      <span className="font-mono text-[9px] text-emerald-400">Nominal 5,000 mAh Li-Po</span>
                    </div>

                    <div className="w-full h-36">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={batteryHistory}
                          margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="batteryGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={isLowBattery ? '#f59e0b' : '#10b981'} stopOpacity={0.45} />
                              <stop offset="95%" stopColor={isLowBattery ? '#f59e0b' : '#10b981'} stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="time"
                            tick={{ fontSize: 8, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
                            tickLine={false}
                            axisLine={{ stroke: isDarkMode ? '#334155' : '#cbd5e1' }}
                          />
                          <YAxis
                            domain={[0, 100]}
                            tick={{ fontSize: 8, fill: isDarkMode ? '#94a3b8' : '#64748b' }}
                            tickLine={false}
                            axisLine={{ stroke: isDarkMode ? '#334155' : '#cbd5e1' }}
                            ticks={[0, 25, 50, 75, 100]}
                          />
                          <Tooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload as BatteryDataPoint;
                                return (
                                  <div
                                    className={`p-2 rounded-xl border text-[10px] shadow-lg font-mono ${
                                      isDarkMode
                                        ? 'bg-slate-900 border-slate-700 text-slate-100'
                                        : 'bg-white border-slate-200 text-slate-900'
                                    }`}
                                  >
                                    <div className="font-bold text-emerald-400 flex items-center gap-1">
                                      <Battery className="w-3 h-3" /> {data.level}% Battery
                                    </div>
                                    <div className="text-[9px] text-slate-400">Time: {data.time}</div>
                                    {data.activity && (
                                      <div className="text-[8px] text-slate-300 mt-0.5">{data.activity}</div>
                                    )}
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="level"
                            stroke={isLowBattery ? '#f59e0b' : '#10b981'}
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#batteryGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* 24-Hour Battery Milestones Log */}
                  <div
                    className={`p-3 rounded-2xl border space-y-1.5 ${
                      isDarkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 block mb-1">
                      Key Power Events (Last 24h)
                    </span>
                    <div className="space-y-1 max-h-32 overflow-y-auto pr-0.5 font-mono text-[9px]">
                      {batteryHistory.map((item, idx) => (
                        <div
                          key={idx}
                          className={`p-1.5 rounded-lg border flex items-center justify-between ${
                            item.isCharging
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                              : item.level < 15
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                              : isDarkMode
                              ? 'bg-slate-900/60 border-slate-800/80 text-slate-300'
                              : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            {item.isCharging ? (
                              <Zap className="w-3 h-3 text-amber-400 shrink-0" />
                            ) : (
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            )}
                            <span>{item.time}</span>
                            <span className="text-slate-400 truncate max-w-[150px]">{item.activity}</span>
                          </div>
                          <span className={`font-bold ${item.level < 15 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            {item.level}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* NETWORK SIGNAL LOGGER TAB */}
              {hudTab === 'NETWORK_LOGS' && (
                <div className="space-y-2.5 animate-in fade-in duration-150">
                  {/* Logger Controls Bar */}
                  <div
                    className={`p-2.5 rounded-2xl border flex items-center justify-between ${
                      isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="font-bold text-xs">RF & Handover Logger</span>
                    </div>

                    <div className="flex gap-1">
                      {(['EXCELLENT', 'GOOD', 'FAIR', 'POOR'] as const).map(lvl => (
                        <button
                          key={lvl}
                          onClick={() => handleSimulateSignalChange(lvl)}
                          className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold transition-all ${
                            signalLevel === lvl
                              ? 'bg-emerald-500 text-slate-950 shadow-xs'
                              : isDarkMode
                              ? 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                              : 'bg-white text-slate-700 border border-slate-200'
                          }`}
                          title={`Log ${lvl} Signal Event`}
                        >
                          +{lvl[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Terminal Log Stream */}
                  <div
                    className={`p-2.5 rounded-2xl border space-y-1.5 ${
                      isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-900 text-slate-100 border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between text-[9px] text-slate-400 font-mono border-b border-slate-800 pb-1">
                      <span>TIMESTAMP / EVENT</span>
                      <span>BAND / RSSI</span>
                    </div>

                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 font-mono text-[9px]">
                      {networkLogs.map((log, idx) => (
                        <div
                          key={log.id || idx}
                          id={`net-log-item-${idx}`}
                          className="p-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  log.signalLevel === 'EXCELLENT'
                                    ? 'bg-emerald-400 animate-pulse'
                                    : log.signalLevel === 'GOOD'
                                    ? 'bg-teal-400'
                                    : log.signalLevel === 'FAIR'
                                    ? 'bg-amber-400'
                                    : 'bg-rose-400'
                                }`}
                              />
                              <span className="text-slate-400">{log.timestamp}</span>
                              <span
                                className={`px-1 py-0.2 rounded text-[8px] font-bold ${
                                  getSignalColor(log.signalLevel)
                                }`}
                              >
                                {log.signalLevel}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-right">
                              <span className="text-emerald-400 font-bold">{log.rssi} dBm</span>
                              <span className="text-[8px] text-slate-500">{log.rttMs}ms</span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-[8px] text-slate-400 pt-0.5 mt-0.5 border-t border-slate-800/40">
                            <span className="text-slate-300 font-medium truncate max-w-[170px]">
                              {log.event}
                            </span>
                            <span className="text-slate-500 font-mono">{log.band}</span>
                          </div>
                        </div>
                      ))}

                      {networkLogs.length === 0 && (
                        <div className="text-center py-6 text-slate-500">
                          <Terminal className="w-6 h-6 mx-auto mb-1 opacity-30" />
                          <p>Network log stream empty. Tap + buttons to log events.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="pt-2 border-t border-slate-700/40 shrink-0">
              <button
                id="close-diag-footer-btn"
                onClick={onClose}
                className={`w-full py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isDarkMode
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                Close Diagnostics
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
