import React, { useState } from 'react';
import { Sprout, PlusCircle, ArrowUpRight, DollarSign, Archive, ClipboardList, CheckCircle, Navigation } from 'lucide-react';
import { User, Product, Booking } from '../types.js';

interface FarmerDashboardProps {
  user: User;
  products: Product[];
  bookings: Booking[];
  onCreateProduct: (prodData: Partial<Product>) => Promise<any>;
  onMarkBookingStatus: (bookingId: string, status: string) => Promise<any>;
  onSelectBooking: (booking: Booking) => void;
}

export default function FarmerDashboard({
  user,
  products,
  bookings,
  onCreateProduct,
  onMarkBookingStatus,
  onSelectBooking
}: FarmerDashboardProps) {
  // Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vegetables',
    price: '',
    unit: 'lb',
    quantityAvailable: '',
    description: '',
    image: ''
  });
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const farmerProducts = products.filter(p => p.farmerId === user.id);
  const farmerBookings = bookings.filter(b => b.farmerId === user.id);
  
  // Prefill helper based on farmer cropSpecialties
  const handlePrefillSpecialty = (specialty: string) => {
    let price = '1.80';
    let unit = 'lb';
    let qty = '400';
    let category = 'Vegetables';
    let image = 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=300';

    const lower = specialty.toLowerCase();
    if (lower.includes('tomato')) {
      price = '2.49';
      category = 'Vegetables';
      image = 'https://images.unsplash.com/photo-1592843901612-7fefcdb95866?auto=format&fit=crop&q=80&w=300';
    } else if (lower.includes('lettuce') || lower.includes('kale') || lower.includes('greens') || lower.includes('spinach')) {
      price = '1.99';
      category = 'Vegetables';
      image = 'https://images.unsplash.com/photo-1622484211148-7164999ab540?auto=format&fit=crop&q=80&w=300';
    } else if (lower.includes('berry') || lower.includes('berries') || lower.includes('fruit') || lower.includes('peach') || lower.includes('strawberry')) {
      price = '4.50';
      category = 'Fruits';
      image = 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&q=80&w=300';
    } else if (lower.includes('grain') || lower.includes('wheat') || lower.includes('rice')) {
      price = '0.90';
      category = 'Grains';
      image = 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=300';
    }

    setFormData({
      name: `${specialty}`,
      category,
      price,
      unit,
      quantityAvailable: qty,
      description: `Harvested fresh from our fields at ${user.organization}. Premium quality ${specialty} select grade, complying with sustainable agriculture criteria of the Kenu cooperative network.`,
      image
    });
  };
  
  // Quick metrics
  const totalListedType = farmerProducts.length;
  const totalAvailableQty = farmerProducts.reduce((sum, p) => sum + p.quantityAvailable, 0);
  const pendingFulfill = farmerBookings.filter(b => b.status !== 'delivered' && b.status !== 'cancelled').length;
  const earnings = farmerBookings
    .filter(b => b.status === 'delivered')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    if (!formData.name || !formData.price || !formData.quantityAvailable) {
      setErrorMsg('Please supply a name, unit price, and starting quantity.');
      return;
    }

    setLoading(true);
    try {
      await onCreateProduct({
        ...formData,
        price: parseFloat(formData.price),
        quantityAvailable: parseInt(formData.quantityAvailable),
        farmerId: user.id,
        farmerName: user.organization
      });

      setSuccessMsg('Crop listing added successfully! Active buyers are alerted.');
      setFormData({
        name: '',
        category: 'Vegetables',
        price: '',
        unit: 'lb',
        quantityAvailable: '',
        description: '',
        image: ''
      });
      setTimeout(() => {
        setShowAddForm(false);
        setSuccessMsg('');
      }, 2500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification check failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="farmer-viewport" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
        <div>
          <span className="text-xs font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.75 rounded">Farmer Dashboard</span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1.5 font-sans">Welcome back, {user.name}</h2>
          <p className="text-xs text-slate-400 mt-1">Managing crops & pickup scheduling for <strong className="text-slate-200">{user.organization}</strong></p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl border border-emerald-500 shadow-sm transition-all cursor-pointer"
        >
          <PlusCircle className="h-4 w-4" />
          {showAddForm ? "View Catalog" : "List New Produce"}
        </button>
      </div>

      {/* Agriculture Credentials Spec Row */}
      <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4.5 shadow-3xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-sans">
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest font-mono">🌾 Crop Specialties</p>
          <p className="font-semibold text-slate-700 leading-normal">{user.cropSpecialties || 'Not specified (update in profile)'}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest font-mono">📏 Farm Area Size</p>
          <p className="font-semibold text-slate-700 leading-normal">{user.farmSize || 'Not specified (update in profile)'}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest font-mono">🎖️ Grower Certifications</p>
          <p className="font-semibold text-slate-700 leading-normal">{user.certifications || 'Not specified (update in profile)'}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest font-mono">📅 Seasonal Harvest Cycle</p>
          <p className="font-semibold text-slate-700 leading-normal">{user.harvestCalendar || 'Not specified (update in profile)'}</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-4.5 shadow-xs">
          <div className="flex justify-between items-start text-emerald-600">
            <Sprout className="h-5 w-5 stroke-[1.5]" />
            <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400 font-mono">My Produce</span>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">{totalListedType}</p>
          <p className="text-[10px] text-slate-400 mt-1">Varieties currently registered</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4.5 shadow-xs">
          <div className="flex justify-between items-start text-emerald-600">
            <Archive className="h-5 w-5 stroke-[1.5]" />
            <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400 font-mono">Gross Stock</span>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">{totalAvailableQty.toLocaleString()}</p>
          <p className="text-[10px] text-slate-400 mt-1">Total units in storage</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4.5 shadow-xs">
          <div className="flex justify-between items-start text-teal-600">
            <ClipboardList className="h-5 w-5 stroke-[1.5]" />
            <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400 font-mono">Fulfillment list</span>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">{pendingFulfill}</p>
          <p className="text-[10px] text-slate-400 mt-1">Pending dispatch orders</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4.5 shadow-xs">
          <div className="flex justify-between items-start text-amber-600">
            <DollarSign className="h-5 w-5 stroke-[1.5]" />
            <span className="text-[10px] uppercase font-bold tracking-wide text-slate-400 font-mono">Gross Earnings</span>
          </div>
          <p className="text-2xl font-bold text-slate-800 mt-2">${earnings.toFixed(2)}</p>
          <p className="text-[10px] text-slate-400 mt-1">Delivered and signed orders</p>
        </div>
      </div>

      {/* Main Grid: Form OR Grid lists */}
      {showAddForm ? (
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden max-w-2xl mx-auto">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-800">Add New Agricultural Crop Yield</h3>
            <p className="text-xs text-slate-500">Fill in details to announce your harvest to commercial buyers across the cooperative network.</p>
          </div>

          <form onSubmit={handleFormSubmit} className="p-5 space-y-4">
            {errorMsg && <div className="p-3 text-xs bg-rose-50 text-rose-700 rounded-lg border border-rose-100">{errorMsg}</div>}
            {successMsg && <div className="p-3 text-xs bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">{successMsg}</div>}

            {/* Specialties prefill tool panel */}
            {user.cropSpecialties && (
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs space-y-2">
                <p className="font-bold text-slate-600 flex items-center gap-1">
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Quick Harvest Prefiller (Based on Specialties)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {user.cropSpecialties.split(',').map((specialty, idx) => {
                    const cleanSpec = specialty.trim();
                    if (!cleanSpec) return null;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handlePrefillSpecialty(cleanSpec)}
                        className="px-2.5 py-1 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded text-[10px] text-slate-700 hover:text-emerald-800 transition-all cursor-pointer flex items-center gap-1 font-semibold"
                      >
                        ⚡ Prefill {cleanSpec}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Crop Name</label>
                <input
                  type="text"
                  placeholder="e.g. Vine-Ripened Heirloom Tomatoes"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Category</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                >
                  <option>Vegetables</option>
                  <option>Fruits</option>
                  <option>Dairy</option>
                  <option>Pantry</option>
                  <option>Grains</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Unit Pricing ($)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 3.50"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Unit Type</label>
                <input
                  type="text"
                  placeholder="e.g. lb, box, ear, ton"
                  value={formData.unit}
                  onChange={e => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Available Stock Volume</label>
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={formData.quantityAvailable}
                  onChange={e => setFormData({ ...formData, quantityAvailable: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Description</label>
              <textarea
                placeholder="Detail crop quality, soil preparation, delivery package details..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Crop Image Link (Optional URL)</label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/photo-..."
                value={formData.image}
                onChange={e => setFormData({ ...formData, image: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-250 text-slate-600 rounded-lg font-medium text-xs hover:bg-slate-50 cursor-pointer"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold text-xs hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Adding..." : "Upload Listing"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Active Pickups / Logistics queue */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl shadow-xs p-5">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3.5">
              <ClipboardList className="h-4.5 w-4.5 text-emerald-600" />
              Active Sales & Fulfillment Bookings
            </h3>

            {farmerBookings.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-xl py-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                <ClipboardList className="h-8 w-8 text-slate-300 stroke-[1.5]" />
                <p className="font-semibold">No Bookings Yet</p>
                <p className="max-w-[280px]">When a grocery store or commercial buyer purchases your yields, the transport agreement is created here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {farmerBookings.map((b) => (
                  <div key={b.id} className="border border-slate-100 rounded-xl p-4 hover:border-slate-300 transition-all flex flex-col gap-3">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{b.productName}</h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-1">
                          <span>Buyer: <strong className="text-slate-600">{b.buyerName}</strong></span>
                          <span>•</span>
                          <span>Ordered Qty: <strong className="text-slate-600">{b.quantity}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          b.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                          b.status === 'in_transit' ? 'bg-teal-100 text-teal-800' :
                          b.status === 'accepted' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {b.status}
                        </span>
                        
                        <button
                          onClick={() => onSelectBooking(b)}
                          className="p-1 px-2.5 text-[10px] font-semibold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                    </div>

                    {/* Progress actions for Farmer */}
                    <div className="bg-slate-50/70 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-xs flex-wrap gap-2">
                      <div className="flex items-center gap-2 text-slate-500 text-[10px]">
                        <Navigation className="h-3.5 w-3.5 text-slate-400" />
                        <span>Pickup: {b.origin.address.split(',')[0]}</span>
                      </div>
                      
                      {b.status === 'accepted' && (
                        <button
                          onClick={() => onMarkBookingStatus(b.id, 'picked_up')}
                          className="flex items-center gap-1 text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded cursor-pointer"
                        >
                          <CheckCircle className="h-3 w-3" />
                          Confirm Loaded on Truck
                        </button>
                      )}
                      
                      {b.status === 'picked_up' && (
                        <span className="text-[10px] text-slate-500 font-medium">Waiting for driver to initiate driving routing maps...</span>
                      )}

                      {b.status === 'in_transit' && (
                        <span className="text-[10px] text-teal-600 font-bold animate-pulse">🚚 In Transit - Live map tracking active!</span>
                      )}

                      {b.status === 'delivered' && (
                        <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle className="h-3.5 w-3.5" /> Completed & Received
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Current Crop Catalog */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl shadow-xs p-5">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3.5">
              <Sprout className="h-4.5 w-4.5 text-emerald-600" />
              Active Catalog Listings
            </h3>

            {farmerProducts.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                No active produce listings. Click "List New Produce" above to launch a crop.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {farmerProducts.map((p) => (
                  <div key={p.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} className="h-10 w-10 object-cover rounded-lg bg-slate-100 border border-slate-100" alt={p.name} />
                      <div>
                        <h4 className="text-xs font-semibold text-slate-800">{p.name}</h4>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">Price: ${p.price.toFixed(2)}/{p.unit} • Category: {p.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-700">{p.quantityAvailable}</p>
                      <p className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">Available</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
