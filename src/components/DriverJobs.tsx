import React from 'react';
import { Truck, Navigation, CheckCircle, MapPin, DollarSign, ClipboardList, AlertCircle, Edit2 } from 'lucide-react';
import { Booking, User } from '../types.js';

interface DriverJobsProps {
  user: User;
  bookings: Booking[];
  onMarkBookingStatus: (bookingId: string, status: string, additionalParams?: Record<string, any>) => Promise<any>;
  onSelectBooking: (booking: Booking) => void;
  onUpdateDriverProfile?: (vehicleDetails: {
    vehicleType?: string;
    vehicleCapacity?: string;
    licensePlate?: string;
    availabilityStatus?: 'available' | 'on_delivery' | 'offline';
  }) => Promise<any>;
}

export default function DriverJobs({
  user,
  bookings,
  onMarkBookingStatus,
  onSelectBooking,
  onUpdateDriverProfile
}: DriverJobsProps) {
  
  // Open Jobs Available for drivers in 'pending' status
  const availableJobs = bookings.filter(b => b.status === 'pending');
  
  // This driver's assigned active or historic cargo loads
  const assignedLoads = bookings.filter(b => b.driverId === user.id);
  
  // Split into active cargo transit/deliveries and historical archive
  const activeLoads = assignedLoads.filter(b => b.status !== 'delivered' && b.status !== 'cancelled');
  const pastLoads = assignedLoads.filter(b => b.status === 'delivered');

  const totalCompletedCount = pastLoads.length;
  const dispatchEarnings = pastLoads.reduce((sum, b) => sum + b.deliveryFee, 0);

  const [isEditing, setIsEditing] = React.useState(false);
  const [vehicleType, setVehicleType] = React.useState(user.vehicleType || 'Refrigerated Box Truck');
  const [vehicleCapacity, setVehicleCapacity] = React.useState(user.vehicleCapacity || '2.5 Tons');
  const [licensePlate, setLicensePlate] = React.useState(user.licensePlate || 'CA-918A-ML');
  const [saveLoading, setSaveLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isEditing) {
      setVehicleType(user.vehicleType || 'Refrigerated Box Truck');
      setVehicleCapacity(user.vehicleCapacity || '2.5 Tons');
      setLicensePlate(user.licensePlate || 'CA-918A-ML');
    }
  }, [user, isEditing]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateDriverProfile) return;
    try {
      setSaveLoading(true);
      await onUpdateDriverProfile({
        vehicleType,
        vehicleCapacity,
        licensePlate
      });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleUpdateAvailability = async (status: 'available' | 'on_delivery' | 'offline') => {
    if (!onUpdateDriverProfile) return;
    try {
      await onUpdateDriverProfile({
        availabilityStatus: status
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcceptJob = async (bookingId: string) => {
    try {
      await onMarkBookingStatus(bookingId, 'accepted', {
        driverId: user.id,
        driverName: user.name
      });
    } catch (err) {
      console.error("Error accepting job:", err);
    }
  };

  return (
    <div id="driver-viewport" className="space-y-6">

      {/* Banner */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase bg-teal-500/15 text-teal-400 border border-teal-500/20 px-2 py-0.75 rounded">Logistics Transport Console</span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1.5 font-sans">Welcome back, Navigator {user.name.split(' ')[0]}</h2>
          <p className="text-xs text-slate-350 mt-1">Accepting commercial cargo routes for <strong className="text-slate-200">{user.organization}</strong></p>
        </div>

        {/* Stats segment */}
        <div className="flex gap-4 p-3 bg-slate-800/80 rounded-xl border border-slate-700 font-sans text-xs">
          <div>
            <p className="text-slate-400">Loads Delivered</p>
            <p className="text-base font-bold text-white mt-0.5">{totalCompletedCount}</p>
          </div>
          <div className="w-px bg-slate-700"></div>
          <div>
            <p className="text-slate-400">Total Route Fees</p>
            <p className="text-base font-bold text-teal-400 mt-0.5">${dispatchEarnings.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Active transport load trackers */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
              <Truck className="h-4.5 w-4.5 text-teal-600" />
              My Current Active Cargo Routes ({activeLoads.length})
            </h3>

            {activeLoads.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-xl py-12 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                <ClipboardList className="h-8 w-8 text-slate-300 stroke-[1.5]" />
                <p className="font-semibold text-slate-700">No Active Dispatches Assigned</p>
                <p className="max-w-[280px]">Review available shipping request cards on the Job board to establish route coordinates.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeLoads.map((b) => (
                  <div key={b.id} className="border border-slate-100 rounded-xl p-4 hover:border-slate-250 transition-all flex flex-col gap-3">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-teal-600 font-bold">ROUTE #{b.id.slice(-6).toUpperCase()}</span>
                        <h4 className="text-xs font-bold text-slate-850 mt-1">{b.productName}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Commercial Buyer: <strong>{b.buyerName}</strong> • Weight load: {b.quantity} items</p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-700 font-mono">${b.deliveryFee.toFixed(2)}</span>
                        <p className="text-[9px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">Dispatch Fee</p>
                      </div>
                    </div>

                    {/* Integrated Cargo & Buyer-profile Logistics parameters */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100/90 space-y-1.5 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span className="font-semibold text-slate-500">Transportation Mode:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          {b.refrigeratedRequired ? "❄️ Refrigerated Cabin" : "📦 Ambient Flatbed"}
                          {b.refrigeratedRequired && (
                            user.refrigerated ? (
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded font-sans uppercase font-bold">Approved</span>
                            ) : (
                              <span className="text-[9px] bg-amber-100 text-amber-800 px-1 py-0.2 rounded font-sans uppercase font-bold animate-pulse">Dry Run</span>
                            )
                          )}
                        </span>
                      </div>
                      
                      {b.paymentMethod && (
                        <div className="flex justify-between text-[11px]">
                          <span className="font-semibold text-slate-500">Settlement Agreement:</span>
                          <span className="font-bold text-slate-700 font-mono text-[10px] uppercase">{b.paymentMethod}</span>
                        </div>
                      )}

                      {b.buyerDeliveryInstructions && (
                        <div className="pt-1 border-t border-slate-200/50 mt-1.5">
                          <span className="font-bold text-teal-800 block text-[9px] uppercase tracking-wider font-mono">🏢 Buyer Delivery Instructions:</span>
                          <p className="text-[10px] text-slate-600 mt-0.5 italic leading-tight bg-white p-1.5 rounded border border-slate-200/40">
                            "{b.buyerDeliveryInstructions}"
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Geolocation visual card */}
                    <div className="border-t border-b border-slate-50 py-3.5 space-y-3 font-sans text-xs">
                      {/* Origin farm */}
                      <div className="flex gap-2.5 items-start">
                        <MapPin className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">A WORKLAND PICKUP</p>
                          <p className="font-semibold text-slate-800">{b.farmerName}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{b.origin.address}</p>
                        </div>
                      </div>

                      {/* Destination market */}
                      <div className="flex gap-2.5 items-start">
                        <MapPin className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">B DELIVERY WAREHOUSE</p>
                          <p className="font-semibold text-slate-800">{b.buyerName}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{b.destination.address}</p>
                        </div>
                      </div>
                    </div>

                    {/* Job Actions Panel */}
                    <div className="flex justify-between items-center bg-slate-50/70 p-2.5 rounded-lg border border-slate-100 flex-wrap gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400">Transit Status:</span>
                        <span className="text-[10px] font-bold uppercase text-slate-700">{b.status}</span>
                      </div>

                      <div className="flex gap-2 text-xs">
                        {/* Interactive Dispatch Route state machines */}
                        {b.status === 'accepted' && (
                          <div className="text-[10px] text-slate-500 font-medium italic">
                            Waiting for farm loader crew to sign cargo onboard...
                          </div>
                        )}

                        {b.status === 'picked_up' && (
                          <button
                            onClick={() => onMarkBookingStatus(b.id, 'in_transit')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 text-[10px] rounded-lg cursor-pointer"
                          >
                            🚚 Ignite Map Routing (Depart Farm)
                          </button>
                        )}

                        {b.status === 'in_transit' && (
                          <button
                            onClick={() => onMarkBookingStatus(b.id, 'delivered')}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 text-[10px] rounded-lg cursor-pointer"
                          >
                            ✓ Deliver & Sign Cargo
                          </button>
                        )}

                        <button
                          onClick={() => onSelectBooking(b)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-750 font-bold px-2.5 py-1.5 text-[10px] rounded hover:border-slate-350 transition-all cursor-pointer"
                        >
                          Show Route Map & Dispatch chat
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
        </div>

        {/* Right Column: Driver Profile Settings & Available Jobs Feed */}
        <div className="lg:col-span-5 space-y-6">

          {/* Active Vehicle & Duty Status Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Truck className="h-4.5 w-4.5 text-teal-605" />
                  Fleet Configuration
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Manage vehicle particulars and live network status</p>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-teal-600 hover:text-teal-700 bg-teal-50 hover:bg-teal-100 rounded border border-teal-150 transition-all cursor-pointer"
                >
                  <Edit2 className="h-3 w-3" />
                  Edit Vehicle
                </button>
              )}
            </div>

            {/* Quick Availability Status Toggles */}
            <div className="mb-4">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">Live Dispatch Status Presence</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleUpdateAvailability('available')}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-all cursor-pointer ${
                    user.availabilityStatus === 'available' || !user.availabilityStatus
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-xs'
                      : 'bg-slate-50 border-slate-150 text-slate-450 hover:bg-slate-100'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full mb-1 ${user.availabilityStatus === 'available' || !user.availabilityStatus ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'}`}></span>
                  <span className="text-[10px] font-bold">On Duty</span>
                </button>

                <button
                  onClick={() => handleUpdateAvailability('on_delivery')}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-all cursor-pointer ${
                    user.availabilityStatus === 'on_delivery'
                      ? 'bg-blue-50 border-blue-200 text-blue-800 shadow-xs'
                      : 'bg-slate-50 border-slate-150 text-slate-450 hover:bg-slate-100'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full mb-1 ${user.availabilityStatus === 'on_delivery' ? 'bg-blue-600' : 'bg-slate-400'}`}></span>
                  <span className="text-[10px] font-bold">In Transit</span>
                </button>

                <button
                  onClick={() => handleUpdateAvailability('offline')}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-all cursor-pointer ${
                    user.availabilityStatus === 'offline'
                      ? 'bg-rose-50 border-rose-200 text-rose-805 shadow-xs'
                      : 'bg-slate-50 border-slate-150 text-slate-450 hover:bg-slate-100'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full mb-1 ${user.availabilityStatus === 'offline' ? 'bg-rose-600' : 'bg-slate-400'}`}></span>
                  <span className="text-[10px] font-bold">Off Duty</span>
                </button>
              </div>
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Vehicle Classification</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500"
                  >
                    <option value="Refrigerated Box Truck">Refrigerated Box Truck (Temps Approved)</option>
                    <option value="Heavy Duty Flatbed">Heavy Duty Flatbed (Pallets Load)</option>
                    <option value="Closed Cargo Van">Closed Cargo Van (Medium capacity)</option>
                    <option value="Heavy Duty Pickup & Trailer">Heavy Duty Pickup & Trailer</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">Payload Capacity</label>
                    <input
                      type="text"
                      value={vehicleCapacity}
                      placeholder="e.g. 2.5 Tons"
                      onChange={(e) => setVehicleCapacity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">License Plate</label>
                    <input
                      type="text"
                      value={licensePlate}
                      placeholder="e.g. CA-449X-L"
                      onChange={(e) => setLicensePlate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500 font-mono tracking-wide"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-650 font-bold py-1.5 rounded-lg text-[10px] transition-colors cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saveLoading}
                    className="flex-1 bg-teal-605 hover:bg-teal-700 bg-teal-600 text-white font-bold py-1.5 rounded-lg text-[10px] transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                  >
                    {saveLoading ? 'Saving...' : 'Save Setup'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-2.5 bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 text-xs">
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-slate-400 font-medium text-[11px]">Vehicle Class</span>
                  <span className="font-bold text-slate-700">{user.vehicleType || 'Refrigerated Box Truck'}</span>
                </div>
                <div className="h-px bg-slate-100"></div>
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-slate-400 font-medium text-[11px]">Capacitive Payload Limit</span>
                  <span className="font-bold font-mono text-slate-700">{user.vehicleCapacity || '2.5 Tons'}</span>
                </div>
                <div className="h-px bg-slate-100"></div>
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-slate-400 font-medium text-[11px]">License Plate Plate</span>
                  <span className="font-bold font-mono text-slate-700 tracking-wider bg-slate-200/55 px-2 py-0.5 rounded text-[10px] border border-slate-200/50">{user.licensePlate || 'CA-918A-ML'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Open jobs feed */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
              <ClipboardList className="h-4.5 w-4.5 text-amber-600" />
              Cooperative Global Dispatch Job Board ({availableJobs.length})
            </h3>

            {availableJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 border border-dashed border-slate-150 rounded-xl text-center text-slate-400 text-xs">
                <CheckCircle className="h-7 w-7 text-emerald-500 mb-1.5" />
                <p className="font-semibold text-slate-700">Dispatch Queue Clear</p>
                <p className="mt-0.5">All agricultural produce orders are currently covered contextually by cooperative regional haulers.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {availableJobs.map((b) => (
                  <div key={b.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/20 hover:border-slate-300 transition-all flex flex-col gap-3">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{b.productName}</h4>
                        <p className="text-[10px] text-slate-400 mt-1">Farm: <b className="text-slate-600">{b.farmerName}</b> • Qty: <b>{b.quantity} units</b></p>
                        
                        {/* Fleet Compliance indicators */}
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {b.refrigeratedRequired ? (
                            user.refrigerated ? (
                              <span className="inline-flex items-center gap-1 text-[9px] bg-teal-50 text-teal-800 px-1.5 py-0.5 rounded-md border border-teal-200/50 font-bold">
                                ❄️ Cold-Chain Compliant Fleet
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[9px] bg-amber-50 text-amber-900 px-1.5 py-0.5 rounded-md border border-amber-200/50 font-bold">
                                ⚠️ Requires Refrigerated Cabin
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[9px] bg-slate-50 text-slate-600 px-1.5 py-0.5 rounded-md border border-slate-200/50">
                              📦 Standard Dry Cargo
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-teal-700">${b.deliveryFee.toFixed(2)}</span>
                        <p className="text-[9px] text-slate-400 tracking-wider font-bold">FEES OFFERED</p>
                      </div>
                    </div>

                    {/* Tiny location description */}
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 border-t border-slate-100/50 pt-2 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                      <span className="truncate">Route: {b.origin.address.split(',')[0]} → {b.destination.address.split(',')[0]}</span>
                    </div>

                    <button
                      onClick={() => handleAcceptJob(b.id)}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs py-2 rounded-lg transition-colors cursor-pointer text-center"
                    >
                      Accept Cargo & Dispatch Now
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
