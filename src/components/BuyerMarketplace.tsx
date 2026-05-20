import React, { useState } from 'react';
import { ShoppingCart, Search, Filter, Layers, Navigation, ArrowRight, User, CheckCircle, Clock } from 'lucide-react';
import { Product, Booking, User as UserType } from '../types.js';

interface BuyerMarketplaceProps {
  user: UserType;
  products: Product[];
  bookings: Booking[];
  onCheckout: (productId: string, quantity: number, farmAddressId: string, marketAddressId: string) => Promise<any>;
  onSelectBooking: (booking: Booking) => void;
}

export default function BuyerMarketplace({
  user,
  products,
  bookings,
  onCheckout,
  onSelectBooking
}: BuyerMarketplaceProps) {
  // Navigation tabs of user
  const [activeTab, setActiveTab] = useState<'browse' | 'bookings'>('browse');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Checkout modal/drawer state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [checkoutQty, setCheckoutQty] = useState(50);
  const [farmAddressId, setFarmAddressId] = useState('woodlandFarm');
  const [marketAddressId, setMarketAddressId] = useState('metroMarket');
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutSuccess, setCheckoutSuccess] = useState('');

  // Pre-configured address options
  const FARM_ADDRESSES = [
    { id: 'woodlandFarm', label: 'Woodland Organic Farms (Woodland, CA)' },
    { id: 'davisGreen', label: 'Green Slopes Growers (Davis, CA)' },
    { id: 'elkGroveProduce', label: 'Elk Grove Produce Hub (Elk Grove, CA)' },
    { id: 'loomisOrchard', label: 'Loomis Orchard (Loomis, CA)' }
  ];

  const MARKET_ADDRESSES = [
    { id: 'metroMarket', label: 'Metro Premium Grocers (Downtown Sacramento)' },
    { id: 'eastSacBasket', label: 'East Sac Organic Warehouse (East Sacramento)' },
    { id: 'ardenDist', label: 'Arden Distribution Center (Arden-Arcade)' }
  ];

  const categories = ['All', 'Vegetables', 'Fruits', 'Dairy', 'Pantry', 'Grains'];

  // Filter listings
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const buyerBookings = bookings.filter(b => b.buyerId === user.id);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    setCheckoutSuccess('');
    if (!selectedProduct) return;

    if (checkoutQty <= 0) {
      setCheckoutError('Quantity must be greater than zero.');
      return;
    }

    if (checkoutQty > selectedProduct.quantityAvailable) {
      setCheckoutError(`Requested qty exceed available inventory of ${selectedProduct.quantityAvailable} units.`);
      return;
    }

    setCheckingOut(true);
    try {
      await onCheckout(
        selectedProduct.id, 
        checkoutQty, 
        farmAddressId, 
        marketAddressId
      );
      setCheckoutSuccess('Logistics Order Booked Successfully! Cargo drivers have been dispatched.');
      setTimeout(() => {
        setCheckoutSuccess('');
        setSelectedProduct(null);
        setActiveTab('bookings');
      }, 2500);
    } catch (err: any) {
      setCheckoutError(err.message || 'Logistics verification failed.');
    } finally {
      setCheckingOut(false);
    }
  };

  const calculateSubtotal = () => {
    if (!selectedProduct) return 0;
    return selectedProduct.price * checkoutQty;
  };

  const calculateDeliveryFee = () => {
    // mock formula: static base + proportional volume load
    return 35.00 + (checkoutQty * 0.12);
  };

  const calculateGrandTotal = () => {
    return calculateSubtotal() + calculateDeliveryFee();
  };

  return (
    <div id="buyer-viewport" className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-950 to-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase bg-blue-500/15 text-blue-400 border border-blue-500/20 px-2 py-0.75 rounded">Produce Buyers Portal</span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1.5 font-sans justify-center">Welcome, {user.name}</h2>
          <p className="text-xs text-slate-300 mt-1">Connecting directly with Sacramento Valley farms. Direct pickup and real-time cold-chain tracking.</p>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-800 rounded-lg p-1.5 border border-slate-750">
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'browse' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            Browse Harvests
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'bookings' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            My Orders ({buyerBookings.length})
          </button>
        </div>
      </div>

      {activeTab === 'browse' ? (
        <div className="space-y-5">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
            <div className="flex-1 relative">
              <Search className="h-4.5 w-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search premium crops, heirloom varieties, specific farms..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-455 focus:outline-none focus:border-blue-500 transition-all"
              />
            </div>

            {/* Horizontal Categorization Tags */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat 
                      ? 'bg-blue-50 border-blue-200 text-blue-700' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-250 py-16 text-center text-slate-450 text-xs rounded-xl flex flex-col items-center justify-center gap-2">
              <Filter className="h-8 w-8 text-slate-300 stroke-[1.5]" />
              <p className="font-semibold text-slate-705">No listings match filters</p>
              <p>Explore crops in other agricultural categories or broaden your keyword search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <div key={p.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between">
                  <div>
                    {/* Crop Cover */}
                    <div className="h-40 w-full relative bg-slate-100 border-b border-slate-100">
                      <img src={p.image} className="h-full w-full object-cover" alt={p.name} />
                      <span className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-md px-2 py-0.75 rounded text-[10px] uppercase font-bold text-slate-800 shadow-sm border border-slate-100">
                        {p.category}
                      </span>
                    </div>

                    {/* Meta info */}
                    <div className="p-4 space-y-2">
                      <div className="flex justify-between items-start">
                        <h3 className="text-sm font-bold text-slate-800 leading-snug">{p.name}</h3>
                        <p className="text-sm font-black text-blue-700 font-sans">${p.price.toFixed(2)}<span className="text-[10px] font-bold text-slate-400">/{p.unit}</span></p>
                      </div>

                      <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <User className="h-3 w-3 inline text-emerald-600" />
                        Harvested by <strong className="text-slate-600">{p.farmerName}</strong>
                      </p>

                      <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mt-2">{p.description}</p>
                    </div>
                  </div>

                  {/* Purchase CTA */}
                  <div className="px-4 pb-4 pt-1 border-t border-slate-50 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-emerald-600">{p.quantityAvailable.toLocaleString()} remaining</p>
                      <p className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5">Available Stock</p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedProduct(p);
                        // Default to min of 50 or full stock
                        setCheckoutQty(Math.min(50, p.quantityAvailable));
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-1.8 rounded-lg shadow-sm border border-blue-500 transition-colors cursor-pointer"
                    >
                      Book Dispatch Order
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* My Orders Lists */
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-blue-600" />
            Active Fleet Deliveries & Historical Orders
          </h3>

          {buyerBookings.length === 0 ? (
            <div className="border border-dashed border-slate-200 rounded-xl py-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
              <ShoppingCart className="h-8 w-8 text-slate-300 stroke-[1.5]" />
              <p className="font-semibold text-slate-700">No Orders Executed</p>
              <p className="max-w-xs">Look through farm listings, select crop volumes, and book logistics dispatch transportation.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {buyerBookings.map((b) => (
                <div key={b.id} className="border border-slate-100 rounded-xl p-4 hover:border-slate-250 transition-all flex flex-col gap-3">
                  <div className="flex justify-between items-start flex-wrap gap-2">
                    <div>
                      <p className="text-[10px] font-mono uppercase text-slate-420">LOGISTICS BOOKING #{b.id.slice(-6).toUpperCase()}</p>
                      <h4 className="text-xs font-bold text-slate-800 mt-1">{b.productName} ({b.quantity} {b.productName.toLowerCase().includes('honey') ? 'jars' : 'lbs'})</h4>
                      <div className="flex gap-2 items-center text-[10px] text-slate-400 mt-1 font-medium">
                        <span>Dispatch Farm: <strong>{b.farmerName}</strong></span>
                        <span>•</span>
                        <span>Dispatch Driver: <strong>{b.driverName || 'Finding Transport...'}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-xs">
                      <span className="font-bold text-slate-700">${b.totalPrice.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-400">(Fee: ${b.deliveryFee.toFixed(2)})</span>
                    </div>
                  </div>

                  {/* Status Bar */}
                  <div className="bg-slate-50/70 p-3 rounded-lg border border-slate-100 flex items-center justify-between text-xs flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span className="text-[10px]">Ordered {new Date(b.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        b.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                        b.status === 'in_transit' ? 'bg-teal-100 text-teal-800' :
                        b.status === 'accepted' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {b.status}
                      </span>

                      <button
                        onClick={() => onSelectBooking(b)}
                        className="bg-blue-50 hover:bg-blue-150 text-blue-700 border border-blue-200 hover:border-blue-300 font-bold px-2.5 py-1 text-[10px] rounded transition-all cursor-pointer"
                      >
                        Track Vehicle Map & Chat
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Checkout Drawer / Modal Overlay */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-205 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-800">Review Logistics Dispatch Checkout</h3>
              </div>
              <button 
                onClick={() => setSelectedProduct(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePlaceOrder} className="p-5 space-y-4">
              {checkoutError && <div className="p-3 text-xs bg-rose-50 text-rose-700 rounded-lg border border-rose-100">{checkoutError}</div>}
              {checkoutSuccess && <div className="p-3 text-xs bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">{checkoutSuccess}</div>}

              {/* Product Preview summaries */}
              <div className="flex gap-3 bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                <img src={selectedProduct.image} className="h-12 w-12 object-cover rounded-lg" alt={selectedProduct.name} />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{selectedProduct.name}</h4>
                  <p className="text-[10px] text-slate-400">Produced by {selectedProduct.farmerName}</p>
                  <p className="text-[11px] text-blue-700 font-bold mt-1">${selectedProduct.price.toFixed(2)} per {selectedProduct.unit}</p>
                </div>
              </div>

              {/* Quantity select inputs */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Purchase Volume Quantity ({selectedProduct.unit})</label>
                <div className="flex gap-3">
                  <input
                    type="range"
                    min="5"
                    max={selectedProduct.quantityAvailable}
                    value={checkoutQty}
                    onChange={e => setCheckoutQty(parseInt(e.target.value))}
                    className="flex-1 accent-blue-600"
                  />
                  <input
                    type="number"
                    min="5"
                    max={selectedProduct.quantityAvailable}
                    value={checkoutQty}
                    onChange={e => setCheckoutQty(Math.min(selectedProduct.quantityAvailable, Math.max(1, parseInt(e.target.value) || 0)))}
                    className="w-20 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-center font-bold text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Available range: 5 to {selectedProduct.quantityAvailable} {selectedProduct.unit}s</p>
              </div>

              {/* Geolocation terminal selections */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Crop Pickup Terminal</label>
                  <select
                    value={farmAddressId}
                    onChange={e => setFarmAddressId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {FARM_ADDRESSES.map(addr => (
                      <option key={addr.id} value={addr.id}>{addr.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Unloading Delivery Terminal</label>
                  <select
                    value={marketAddressId}
                    onChange={e => setMarketAddressId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    {MARKET_ADDRESSES.map(addr => (
                      <option key={addr.id} value={addr.id}>{addr.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Buyer profile specifications overview */}
              <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-lg text-[10px] space-y-1 mt-1 font-sans">
                <span className="font-bold text-blue-800 tracking-wider uppercase block font-mono">🔑 Profile Preference Integrator</span>
                <div className="flex justify-between text-slate-600">
                  <span>Buying Operations Account:</span>
                  <span className="font-bold text-slate-800">{user.buyerType || 'Retail'} Grocer</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Settlement Method Term:</span>
                  <span className="font-bold text-slate-800">{user.paymentMethod || 'Net-30 ACH'}</span>
                </div>
                {user.deliveryInstructions ? (
                  <div className="mt-1 pb-0.5 border-t border-blue-100/50 pt-1 text-slate-600">
                    <span className="font-semibold text-blue-800 block">Active Handling Instructions:</span>
                    <p className="text-[10px] text-slate-700 mt-0.5 italic leading-tight">{user.deliveryInstructions}</p>
                  </div>
                ) : (
                  <div className="mt-1 pb-0.5 border-t border-blue-100/50 pt-1 text-slate-400 italic">
                    Configure standard delivery instructions in your profile settings for automatic dispatch matching.
                  </div>
                )}
              </div>

              {/* Financial calculations checkout panel */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-500 font-mono">
                <div className="flex justify-between">
                  <span>Produce Subtotal:</span>
                  <span className="text-slate-800">${calculateSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Logistics Transport Fee (Base + Volume):</span>
                  <span className="text-slate-800">${calculateDeliveryFee().toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-sans text-sm font-bold border-t border-slate-100 pt-2 text-slate-800">
                  <span>Complete Grand Total:</span>
                  <span className="text-blue-700">${calculateGrandTotal().toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout actions CTAs */}
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-medium text-xs hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={checkingOut}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold text-xs hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {checkingOut ? "Booking..." : "Checkout & Dispatch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
