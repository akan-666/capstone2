import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  Search,
  Package,
  X,
  Check,
  AlertTriangle,
  Edit2,
  Recycle
} from 'lucide-react';
import Card from '../../components/ui/Card';

const AdminInventory = () => {
  // Load initial inventory from localStorage or use default dataset
  const [inventory, setInventory] = useState(() => {
    const stored = localStorage.getItem('clinic_inventory');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        // Fallback to default
      }
    }
    return [
      { id: 'inv_1', name: 'Anti-Rabies Vaccines (10ml)', sku: 'SKU-VAC-001', quantity: 12, unit: 'Bottles', price: 450, minStock: 25 },
      { id: 'inv_2', name: 'Paracetamol Vet Syrup (60ml)', sku: 'SKU-MED-042', quantity: 45, unit: 'Bottles', price: 120, minStock: 20 },
      { id: 'inv_3', name: 'Amoxicillin Antibiotic Capsules', sku: 'SKU-MED-088', quantity: 150, unit: 'Capsules', price: 15, minStock: 50 },
      { id: 'inv_4', name: 'Multivitamin Vet Drops (30ml)', sku: 'SKU-VIT-009', quantity: 8, unit: 'Bottles', price: 180, minStock: 15 },
      { id: 'inv_5', name: 'Ivermectin Dewormer Injectable', sku: 'SKU-VAC-015', quantity: 3, unit: 'Vials', price: 850, minStock: 5 }
    ];
  });

  // Save to localStorage when inventory updates
  useEffect(() => {
    localStorage.setItem('clinic_inventory', JSON.stringify(inventory));
  }, [inventory]);

  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [stockConfirm, setStockConfirm] = useState(null); // { item, type: 'ADD' | 'SUB' }

  // Add Item Form Fields
  const [newItemName, setNewItemName] = useState('');
  const [newItemSku, setNewItemSku] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('Bottles');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemMinStock, setNewItemMinStock] = useState('10');

  // Edit Item Form Fields
  const [editItemName, setEditItemName] = useState('');
  const [editItemSku, setEditItemSku] = useState('');
  const [editItemQty, setEditItemQty] = useState('');
  const [editItemUnit, setEditItemUnit] = useState('Bottles');
  const [editItemPrice, setEditItemPrice] = useState('');
  const [editItemMinStock, setEditItemMinStock] = useState('10');

  // Auto-generate SKU Code helpers
  const handleGenerateSkuAdd = () => {
    const code = `SKU-MED-${Math.floor(100 + Math.random() * 900)}`;
    setNewItemSku(code);
  };

  const handleGenerateSkuEdit = () => {
    const code = `SKU-MED-${Math.floor(100 + Math.random() * 900)}`;
    setEditItemSku(code);
  };

  // Compute status badge
  const getStockStatus = (item) => {
    if (item.quantity === 0) return { label: 'Out of Stock', colorClass: 'text-red-600 bg-red-50 border-red-100' };
    if (item.quantity <= item.minStock / 2) return { label: 'Critical Low Stock', colorClass: 'text-red-500 bg-red-50 border-red-100' };
    if (item.quantity <= item.minStock) return { label: 'Low Stock', colorClass: 'text-amber-500 bg-amber-50 border-amber-100' };
    return { label: 'In Stock', colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-100' };
  };

  // Filter and search logic
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!matchesSearch) return false;
      if (statusFilter === 'All') return true;

      const status = getStockStatus(item).label;
      return status === statusFilter;
    });
  }, [inventory, searchQuery, statusFilter]);

  // Handle Add Item
  const handleAddItemSubmit = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) {
      alert('Please enter an item name.');
      return;
    }

    const newItem = {
      id: `inv_${Date.now()}`,
      name: newItemName.trim(),
      sku: newItemSku.trim() || `SKU-GEN-${Math.floor(100 + Math.random() * 900)}`,
      quantity: parseInt(newItemQty) || 0,
      unit: newItemUnit,
      price: parseFloat(newItemPrice) || 0,
      minStock: parseInt(newItemMinStock) || 10
    };

    setInventory(prev => [...prev, newItem]);

    // Reset Form & Close Modal
    setNewItemName('');
    setNewItemSku('');
    setNewItemQty('');
    setNewItemUnit('Bottles');
    setNewItemPrice('');
    setNewItemMinStock('10');
    setIsAddModalOpen(false);
  };

  // Handle Edit Item Details
  const handleEditItemSubmit = (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    if (!editItemName.trim()) {
      alert('Please enter an item name.');
      return;
    }

    setInventory(prev => prev.map(item => {
      if (item.id === selectedItem.id) {
        return {
          ...item,
          name: editItemName.trim(),
          sku: editItemSku.trim(),
          quantity: parseInt(editItemQty) || 0,
          unit: editItemUnit,
          price: parseFloat(editItemPrice) || 0,
          minStock: parseInt(editItemMinStock) || 10
        };
      }
      return item;
    }));

    setIsEditModalOpen(false);
    setSelectedItem(null);
  };

  // Handle Delete Item
  const handleDeleteItem = (id, name) => {
    if (confirm(`Are you sure you want to remove "${name}" from the inventory?`)) {
      setInventory(prev => prev.filter(item => item.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header section with solid Green Add Button */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="text-base font-black text-[#063B3F] uppercase tracking-wider">Clinical Supplies & Pet Pharmacy Inventory</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Control pharmacy stocks, track low inventory alerts, and perform stock restocks</p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all select-none cursor-pointer flex items-center gap-1.5 shadow-sm border-0"
        >
          <Plus className="w-3.5 h-3.5" /> Add New Item
        </button>
      </div>

      {/* Search and Filters Bar with Dropdown selector instead of boxes */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
        <div className="relative w-full sm:w-72">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by medicine name or SKU..."
            className="w-full bg-white border border-slate-200 text-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#063B3F] transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider mr-1">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 rounded-xl px-4.5 py-2 text-xs font-black uppercase tracking-wider focus:outline-none focus:border-[#063B3F] transition-all cursor-pointer shadow-sm select-none"
          >
            <option value="All">All Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Critical Low Stock">Critical Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="bg-white border border-slate-100 p-6 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          {filteredInventory.length === 0 ? (
            <div className="py-12 text-center text-slate-400 uppercase text-[10px] font-black tracking-widest flex flex-col items-center gap-3">
              <Package className="w-10 h-10 text-slate-300 stroke-[1.5]" />
              No matching clinical items or medicines found
            </div>
          ) : (
            <table className="w-full text-left text-xs font-bold text-slate-600">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider">
                  <th className="pb-3 pl-2">Item Name</th>
                  <th className="pb-3">SKU Code</th>
                  <th className="pb-3">Stocks Quantity</th>
                  <th className="pb-3">Unit Price</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right pr-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredInventory.map(item => {
                  const status = getStockStatus(item);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 group transition-colors">
                      <td className="py-4 pl-2 text-[#063B3F] font-black text-sm">
                        {item.name}
                      </td>
                      <td className="py-4 text-slate-400 font-mono tracking-tight font-medium uppercase">
                        {item.sku}
                      </td>
                      <td className="py-4 text-slate-700">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-4 text-slate-500 font-medium font-mono">
                        ₱{item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${status.colorClass}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="py-4 text-right pr-2">
                        <div className="flex items-center justify-end gap-2">
                          
                          {/* Quick Minus Button (Bawas / Bumili) */}
                          <button
                            type="button"
                            onClick={() => {
                              if (item.quantity > 0) {
                                setStockConfirm({ item, type: 'SUB' });
                              } else {
                                alert('Stock is already empty (0).');
                              }
                            }}
                            className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 flex items-center justify-center transition-all select-none cursor-pointer border border-red-200 hover:border-red-600"
                            title="Minus 1 Stock (May bumili)"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>

                           {/* Quick Restock Button (Dagdag) */}
                           <button
                             type="button"
                             onClick={() => {
                               setStockConfirm({ item, type: 'ADD' });
                             }}
                             className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer flex items-center gap-1 border-0"
                             title="Restock Item (Add 1)"
                           >
                             <Recycle className="w-3 h-3" /> Restock
                           </button>

                          {/* Separator Line */}
                          <span className="w-px h-4 bg-slate-200 mx-1" />

                          {/* Edit Item Details Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedItem(item);
                              setEditItemName(item.name);
                              setEditItemSku(item.sku);
                              setEditItemQty(item.quantity.toString());
                              setEditItemUnit(item.unit);
                              setEditItemPrice(item.price.toString());
                              setEditItemMinStock(item.minStock.toString());
                              setIsEditModalOpen(true);
                            }}
                            className="bg-[#063B3F]/5 hover:bg-[#063B3F] hover:text-white text-[#063B3F] border-0 px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer flex items-center gap-1"
                          >
                            <Edit2 className="w-2.5 h-2.5" /> Edit
                          </button>

                          {/* Trash Delete Button */}
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id, item.name)}
                            className="bg-slate-50 hover:bg-red-600 hover:text-white text-slate-400 border border-slate-200 hover:border-red-600 p-1.5 rounded-lg transition-all select-none cursor-pointer"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* MODAL 1: ADD NEW ITEM */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-fade-in">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Add New Medicine / Supply</h4>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Register a new drug, device, or supply to the pharmacy inventory</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddItemSubmit} className="p-6 space-y-4 text-left flex-1 overflow-y-auto">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Item Name</label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Paracetamol Vet Syrup, Antibiotics, Rabies Vaccine..."
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">SKU Code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newItemSku}
                      onChange={(e) => setNewItemSku(e.target.value)}
                      placeholder="e.g. SKU-MED-999"
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all font-mono font-medium"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateSkuAdd}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer border-0 shrink-0"
                    >
                      Gen Code
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Unit of Measure</label>
                  <select
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all"
                  >
                    <option value="Bottles">Bottles</option>
                    <option value="Capsules">Capsules</option>
                    <option value="Tablets">Tablets</option>
                    <option value="Vials">Vials</option>
                    <option value="Tubes">Tubes</option>
                    <option value="Syringes">Syringes</option>
                    <option value="Boxes">Boxes</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Initial Stock</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Unit Price (₱)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Min Alert Level</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newItemMinStock}
                    onChange={(e) => setNewItemMinStock(e.target.value)}
                    placeholder="10"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-6 py-2.5 border border-slate-200 hover:bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-500 rounded-xl cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition-all border-0"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT ITEM DETAILS */}
      {isEditModalOpen && selectedItem && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-fade-in">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Edit Medicine / Supply</h4>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Modify the information or manually adjust stock levels</p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleEditItemSubmit} className="p-6 space-y-4 text-left flex-1 overflow-y-auto">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Item Name</label>
                <input
                  type="text"
                  required
                  value={editItemName}
                  onChange={(e) => setEditItemName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">SKU Code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={editItemSku}
                      onChange={(e) => setEditItemSku(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all font-mono font-medium"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateSkuEdit}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer border-0 shrink-0"
                    >
                      Gen Code
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Unit of Measure</label>
                  <select
                    value={editItemUnit}
                    onChange={(e) => setEditItemUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all"
                  >
                    <option value="Bottles">Bottles</option>
                    <option value="Capsules">Capsules</option>
                    <option value="Tablets">Tablets</option>
                    <option value="Vials">Vials</option>
                    <option value="Tubes">Tubes</option>
                    <option value="Syringes">Syringes</option>
                    <option value="Boxes">Boxes</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Current Stock</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editItemQty}
                    onChange={(e) => setEditItemQty(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Unit Price (₱)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={editItemPrice}
                    onChange={(e) => setEditItemPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Min Alert Level</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editItemMinStock}
                    onChange={(e) => setEditItemMinStock(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:bg-white focus:border-[#063B3F] transition-all font-mono"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-6 py-2.5 border border-slate-200 hover:bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-500 rounded-xl cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition-all border-0"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: QUICK CONFIRM STOCK CHANGE */}
      {stockConfirm && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden border border-slate-100 p-6 space-y-4 text-left">
            <div className="flex items-center gap-3 text-amber-500">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Confirm Stock Change</h4>
            </div>
            
            <p className="text-xs text-slate-600 font-bold leading-relaxed">
              {stockConfirm.type === 'ADD' ? (
                <span>Are you sure you want to <strong>restock (add 1 unit to)</strong> {stockConfirm.item.name}?</span>
              ) : (
                <span>Are you sure you want to <strong>dispense (subtract 1 unit from)</strong> {stockConfirm.item.name}?</span>
              )}
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStockConfirm(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-[10px] font-black uppercase tracking-wider text-slate-500 rounded-xl cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const { item, type } = stockConfirm;
                  setInventory(prev => prev.map(p => {
                    if (p.id === item.id) {
                      let newQty = p.quantity;
                      if (type === 'ADD') {
                        newQty += 1;
                      } else {
                        newQty = Math.max(0, newQty - 1);
                      }
                      return { ...p, quantity: newQty };
                    }
                    return p;
                  }));
                  setStockConfirm(null);
                }}
                className="px-5 py-2 text-white text-[10px] font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition-all border-0 bg-emerald-600 hover:bg-emerald-700"
              >
                Yes, Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
