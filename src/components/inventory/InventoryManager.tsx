import React, { useState, useEffect } from 'react';
import { Device, DeviceStockStatus } from '../../types';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import {
  Layers,
  Smartphone,
  Search,
  Plus,
  Filter,
  Eye,
  EyeOff,
  CheckCircle2,
  Clock,
  ShieldCheck,
  X,
  FileSpreadsheet,
} from 'lucide-react';

export const InventoryManager: React.FC = () => {
  const { globalSearch, addToast, setActiveTab } = useApp();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFullImei, setShowFullImei] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Phone Form
  const [formData, setFormData] = useState({
    brand: 'Samsung',
    model: 'Galaxy A15',
    imei1: '',
    imei2: '',
    serialNumber: '',
    storageCapacity: '128GB',
    color: 'Awesome Blue',
    condition: 'NEW' as const,
    costPrice: 180000,
    cashPrice: 220000,
    minFinancingDeposit: 55000,
    totalFinancingPrice: 275000,
    notes: '',
  });

  const fetchInventory = async () => {
    try {
      const res = await api.getInventory({
        status: selectedStatus,
        brand: selectedBrand,
        search: searchQuery || globalSearch,
      });
      setDevices(res.devices || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [selectedStatus, selectedBrand, searchQuery, globalSearch]);

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.brand || !formData.model || !formData.imei1 || !formData.costPrice) {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Brand, Model, IMEI1, and Pricing are required.',
      });
      return;
    }

    try {
      const res = await api.addDevice(formData);
      if (res.success) {
        addToast({
          type: 'success',
          title: 'Device Added to Inventory',
          message: `${res.device?.brand} ${res.device?.model} (ID: ${res.device?.deviceId}) registered.`,
        });
        setIsAddModalOpen(false);
        fetchInventory();
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Add Device Failed',
        message: 'Unable to save device to inventory.',
      });
    }
  };

  const brands = ['ALL', 'Samsung', 'Tecno', 'Infinix', 'Xiaomi', 'Oppo', 'Apple'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" /> Phone Inventory & Stock Registry
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Track financed smartphones, IMEI records, stock status, and financing price tiers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFullImei(!showFullImei)}
            className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            {showFullImei ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
            <span>{showFullImei ? 'Mask IMEIs' : 'Reveal IMEIs'}</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Phone Stock
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search brand, model, SKU, or IMEI..."
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Brand Chips */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {brands.map(b => (
            <button
              key={b}
              onClick={() => setSelectedBrand(b)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedBrand === b
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        {/* Status Dropdown */}
        <select
          value={selectedStatus}
          onChange={e => setSelectedStatus(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <option value="ALL">All Stock Statuses</option>
          <option value="IN_STOCK">In Stock (Available)</option>
          <option value="FINANCED">Financed (Active Contract)</option>
          <option value="PAID_OFF">Paid Off (Released)</option>
          <option value="RESERVED">Reserved</option>
        </select>
      </div>

      {/* Inventory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="px-5 py-3.5">Device & Model</th>
                <th className="px-5 py-3.5">SKU & Serial</th>
                <th className="px-5 py-3.5">IMEI 1</th>
                <th className="px-5 py-3.5">Cash / Financing Price</th>
                <th className="px-5 py-3.5">Min Deposit</th>
                <th className="px-5 py-3.5">Stock Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <div className="w-6 h-6 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : devices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    No phone records found matching your filters.
                  </td>
                </tr>
              ) : (
                devices.map(device => {
                  const maskedImei =
                    device.imei1.length > 7
                      ? `${device.imei1.substring(0, 4)}********${device.imei1.slice(-3)}`
                      : device.imei1;

                  return (
                    <tr key={device.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-teal-400">
                            <Smartphone className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-white block">
                              {device.brand} {device.model}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {device.storageCapacity} • {device.color} • {device.condition}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-slate-400">
                        <span className="text-slate-200 block font-semibold">{device.sku}</span>
                        <span>{device.serialNumber}</span>
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-slate-300">
                        {showFullImei ? device.imei1 : maskedImei}
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-white font-semibold block">₦{device.cashPrice.toLocaleString()}</span>
                        <span className="text-[11px] text-emerald-400 font-mono">
                          Fin: ₦{device.totalFinancingPrice.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-amber-300">
                        ₦{device.minFinancingDeposit.toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            device.stockStatus === 'IN_STOCK'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : device.stockStatus === 'FINANCED'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : device.stockStatus === 'PAID_OFF'
                              ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {device.stockStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {device.stockStatus === 'IN_STOCK' ? (
                          <button
                            onClick={() => setActiveTab('contracts')}
                            className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30"
                          >
                            Finance This
                          </button>
                        ) : (
                          <button
                            onClick={() => setActiveTab('devices')}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300"
                          >
                            View MDM
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Device Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Add Smartphone to Inventory</h2>
                <p className="text-xs text-slate-400 mt-0.5">Register hardware identifiers and financing tiers</p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDevice} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Brand *</label>
                  <select
                    value={formData.brand}
                    onChange={e => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Samsung">Samsung</option>
                    <option value="Tecno">Tecno</option>
                    <option value="Infinix">Infinix</option>
                    <option value="Xiaomi">Xiaomi</option>
                    <option value="Oppo">Oppo</option>
                    <option value="Apple">Apple</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Model Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.model}
                    onChange={e => setFormData({ ...formData, model: e.target.value })}
                    placeholder="e.g. Galaxy A25 5G"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Storage Capacity</label>
                  <select
                    value={formData.storageCapacity}
                    onChange={e => setFormData({ ...formData, storageCapacity: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="64GB">64GB</option>
                    <option value="128GB">128GB</option>
                    <option value="256GB">256GB</option>
                    <option value="512GB">512GB</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Color</label>
                  <input
                    type="text"
                    value={formData.color}
                    onChange={e => setFormData({ ...formData, color: e.target.value })}
                    placeholder="e.g. Midnight Black"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Primary IMEI 1 (15 digits) *</label>
                  <input
                    type="text"
                    required
                    value={formData.imei1}
                    onChange={e => setFormData({ ...formData, imei1: e.target.value })}
                    placeholder="e.g. 358920194829104"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Hardware Serial Number</label>
                  <input
                    type="text"
                    value={formData.serialNumber}
                    onChange={e => setFormData({ ...formData, serialNumber: e.target.value })}
                    placeholder="e.g. R58N818491M"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <p className="text-xs font-semibold text-emerald-400 mb-3">Pricing & Financing Tiers (₦)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Outright Cash Price (₦)</label>
                    <input
                      type="number"
                      required
                      value={formData.cashPrice}
                      onChange={e => setFormData({ ...formData, cashPrice: Number(e.target.value) })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Min. Down Payment (₦)</label>
                    <input
                      type="number"
                      required
                      value={formData.minFinancingDeposit}
                      onChange={e => setFormData({ ...formData, minFinancingDeposit: Number(e.target.value) })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Total Financed Price (₦)</label>
                    <input
                      type="number"
                      required
                      value={formData.totalFinancingPrice}
                      onChange={e => setFormData({ ...formData, totalFinancingPrice: Number(e.target.value) })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950"
                >
                  Save Device
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
