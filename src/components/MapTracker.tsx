import React, { useState, useEffect } from 'react';
import { MapPin, Truck, HelpCircle, Key, RefreshCw, Layers } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { Booking } from '../types.js';

// Check for Google Maps Platform key
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim() !== '';

interface MapTrackerProps {
  booking?: Booking;
  onAdvanceSimulation?: () => void;
}

export default function MapTracker({ booking, onAdvanceSimulation }: MapTrackerProps) {
  const [showKeyInstructions, setShowKeyInstructions] = useState(!hasValidKey);
  
  // Coordinates boundary for local SVG projection
  // Top-Left: Lat 38.9, Lng -121.9
  // Bottom-Right: Lat 38.3, Lng -121.1
  const mapBounds = {
    top: 38.9,
    left: -121.9,
    bottom: 38.3,
    right: -121.1
  };

  // Pre-configured list of local stations to draw on our SVG representation
  const STATIONS = [
    { name: "Woodland Farm (Origin A)", lat: 38.6785, lng: -121.7733, type: "farm" },
    { name: "Davis Green (Origin B)", lat: 38.5449, lng: -121.7405, type: "farm" },
    { name: "Elk Grove (Origin C)", lat: 38.4088, lng: -121.3716, type: "farm" },
    { name: "Loomis Orchard (Origin D)", lat: 38.8155, lng: -121.1927, type: "farm" },
    { name: "Metro Grocer (Market X)", lat: 38.5724, lng: -121.4704, type: "market" },
    { name: "East Sac Warehouse (Market Y)", lat: 38.5681, lng: -121.4461, type: "market" },
    { name: "Arden Center (Market Z)", lat: 38.5985, lng: -121.3931, type: "market" }
  ];

  // Map latitude/longitude to X/Y viewport percentages for SVG rendering
  const projectCoords = (lat: number, lng: number) => {
    const latRange = mapBounds.top - mapBounds.bottom;
    const lngRange = mapBounds.right - mapBounds.left;
    const y = ((mapBounds.top - lat) / latRange) * 100;
    const x = ((lng - mapBounds.left) / lngRange) * 100;
    return { x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) };
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-500 text-white';
      case 'accepted': return 'bg-blue-500 text-white';
      case 'picked_up': return 'bg-indigo-500 text-white';
      case 'in_transit': return 'bg-teal-500 text-white animate-pulse';
      case 'delivered': return 'bg-emerald-500 text-white';
      case 'cancelled': return 'bg-rose-500 text-white';
      default: return 'bg-slate-500 text-white';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'pending': return 'Awaiting Driver';
      case 'accepted': return 'Driver Dispatched';
      case 'picked_up': return 'Loaded';
      case 'in_transit': return 'In Transit';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return 'No Active Order';
    }
  };

  return (
    <div id="map-hub-container" className="flex flex-col h-full bg-slate-50 rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-white border-b border-slate-200">
        <div>
          <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-600" />
            Live Route Monitor
          </h3>
          <p className="text-xs text-slate-500">
            {booking ? `${booking.productName} (${booking.quantity} units)` : "Global Logistic Grid view"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {booking && booking.status === 'in_transit' && (
            <button
              onClick={onAdvanceSimulation}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '6s' }} />
              Simulate Transit Iteration (+20%)
            </button>
          )}

          <button
            onClick={() => setShowKeyInstructions(!showKeyInstructions)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-all cursor-pointer ${
              hasValidKey 
                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Key className="h-3.5 w-3.5" />
            {hasValidKey ? "Google Maps Connected" : "Connect Google Maps API"}
          </button>
        </div>
      </div>

      {showKeyInstructions && (
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-3 text-xs text-amber-900 transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-bold mb-1">To connect real-time Google Maps API mapping:</p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Get a GMP API key from the <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="underline font-semibold">Google Cloud Console</a>.</li>
                <li>Write it into the <strong>Secrets panel</strong> under <code>GOOGLE_MAPS_PLATFORM_KEY</code> in settings (⚙️ top right of AI Studio).</li>
                <li>The environment automatically injects and recompiles the key. Ready!</li>
              </ol>
            </div>
            <button 
              onClick={() => setShowKeyInstructions(false)}
              className="text-amber-800 hover:text-amber-950 font-bold px-1.5 py-0.5"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Grid Content */}
      <div className="flex-1 relative flex flex-col md:flex-row min-h-0 bg-slate-100">
        
        {/* Left Side Info Panel */}
        <div className="w-full md:w-80 bg-white border-r border-slate-200 p-4 flex flex-col gap-4 overflow-y-auto">
          {booking ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono tracking-widest text-slate-400">BOOKING ID</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">#{booking.id.slice(-6).toUpperCase()}</span>
              </div>

              <div>
                <span className="text-xs font-medium text-slate-400">Shipment Status</span>
                <div className="mt-1 flex items-center gap-2">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                    {getStatusText(booking.status)}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-3">
                {/* Origins */}
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-6 w-6 rounded-full bg-emerald-100 flex items-center justify-center border border-emerald-300">
                      <span className="text-xs font-bold text-emerald-800">A</span>
                    </div>
                    <div className="w-0.5 h-12 bg-slate-200"></div>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Farmer (Cargo Pickup)</h5>
                    <p className="text-sm font-semibold text-slate-800">{booking.farmerName}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{booking.origin.address}</p>
                  </div>
                </div>

                {/* Destinations */}
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center border border-blue-300">
                    <span className="text-xs font-bold text-blue-800">B</span>
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Buyer (Warehouse Delivery)</h5>
                    <p className="text-sm font-semibold text-slate-800">{booking.buyerName}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{booking.destination.address}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Transit Chronology</h5>
                <div className="space-y-3">
                  {booking.trackingSteps && booking.trackingSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-2.5 text-xs text-slate-600">
                      <div className="mt-1 h-1.5 w-1.5 rounded-full bg-slate-400"></div>
                      <div>
                        <p className="font-semibold text-slate-800">{step.name}</p>
                        <p className="text-slate-500 mt-0.5">{step.description}</p>
                        {step.timestamp && (
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {booking.driverName && (
                <div className="border-t border-slate-100 pt-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2">Dispatched Driver</h5>
                  <div className="flex items-center gap-2.5 mt-2">
                    <div className="bg-emerald-100 text-emerald-800 rounded-full h-8 w-8 flex items-center justify-center font-bold text-sm">
                      {booking.driverName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{booking.driverName}</p>
                      <p className="text-[10px] text-slate-500">Live coordinates: {booking.currentCoord.lat.toFixed(4)}, {booking.currentCoord.lng.toFixed(4)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 py-10">
              <Truck className="h-10 w-10 text-slate-300 stroke-[1.5] mb-2" />
              <p className="text-sm font-semibold text-slate-600">No Booking Selected</p>
              <p className="text-xs text-slate-400 mt-1">Select an active logistics job from the buyer, farmer, or driver panels to map route coordinates here.</p>
            </div>
          )}
        </div>

        {/* Live Map Area */}
        <div id="simulation-map-frame" className="flex-1 min-h-[350px] relative">
          {hasValidKey ? (
            /* Google Map Rendering */
            <APIProvider apiKey={API_KEY} version="weekly">
              <Map
                defaultCenter={booking ? { lat: booking.currentCoord.lat, lng: booking.currentCoord.lng } : { lat: 38.5816, lng: -121.4944 }}
                defaultZoom={11}
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%', minHeight: '350px' }}
              >
                {/* Show predefined locations */}
                {STATIONS.map((st, i) => (
                  <AdvancedMarker 
                    key={i} 
                    position={{ lat: st.lat, lng: st.lng }}
                    title={st.name}
                  >
                    <Pin 
                      background={st.type === 'farm' ? '#059669' : '#2563eb'} 
                      glyphColor="#fff" 
                    />
                  </AdvancedMarker>
                ))}

                {/* Show Active Driver Position */}
                {booking && (
                  <AdvancedMarker 
                    position={{ lat: booking.currentCoord.lat, lng: booking.currentCoord.lng }}
                    title={`Transporter: ${booking.driverName || 'Truck'}`}
                  >
                    <div className="h-10 w-10 rounded-full bg-teal-600 border-2 border-white flex items-center justify-center shadow-lg relative transform -translate-x-1/2 -translate-y-1/2">
                      <Truck className="h-5 w-5 text-white" />
                      <span className="absolute -top-1 -right-1 block h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white animate-ping" />
                    </div>
                  </AdvancedMarker>
                )}
              </Map>
            </APIProvider>
          ) : (
            /* Custom Interactive SVG Projection (Local Fallback Map) */
            <div className="absolute inset-0 bg-slate-900 overflow-hidden flex flex-col justify-between">
              
              {/* Topological Visual Background Grid */}
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
              
              <svg className="w-full h-full min-h-[350px]" style={{ background: '#0f172a' }}>
                <defs>
                  <linearGradient id="farmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#047857" />
                  </linearGradient>
                  <linearGradient id="marketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>
                  <radialGradient id="vehicleRadar" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Draw Sacramento Major Interstate Guidelines (I-80, I-5, US-50) */}
                {/* I-80 Woodland to Roseville */}
                <path 
                  d="M 5, 20 L 35, 45 L 55, 55 L 75, 45 L 95, 30" 
                  fill="none" 
                  stroke="#334155" 
                  strokeWidth="3" 
                  strokeDasharray="4 4"
                />
                <text x="50" y="47" className="text-[10px] font-mono fill-slate-600 tracking-widest">INTERSTATE-80</text>
                
                {/* I-5 north-south */}
                <path 
                  d="M 45, 5 L 45, 95" 
                  fill="none" 
                  stroke="#1e293b" 
                  strokeWidth="4"
                />
                
                {/* US-50 Sacramento to Loomis */}
                <path 
                  d="M 55, 55 L 85, 75 L 95, 90" 
                  fill="none" 
                  stroke="#334155" 
                  strokeWidth="2"
                />

                {/* Draw active route if booking exists */}
                {booking && (() => {
                  const o = projectCoords(booking.origin.lat, booking.origin.lng);
                  const d = projectCoords(booking.destination.lat, booking.destination.lng);
                  return (
                    <>
                      {/* Active Route Guideline */}
                      <path 
                        d={`M ${o.x} ${o.y} Q ${(o.x + d.x)/2 + 10} ${(o.y + d.y)/2 - 10} ${d.x} ${d.y}`}
                        fill="none"
                        stroke="#14b8a6"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray="6 4"
                        className="animate-[dash_12s_linear_infinite]"
                      />
                      
                      {/* Active vehicle path locator radar */}
                      {booking.status === 'in_transit' && (
                        <circle 
                          cx={projectCoords(booking.currentCoord.lat, booking.currentCoord.lng).x + "%"} 
                          cy={projectCoords(booking.currentCoord.lat, booking.currentCoord.lng).y + "%"} 
                          r="45" 
                          fill="url(#vehicleRadar)" 
                        />
                      )}
                    </>
                  );
                })()}

                {/* Render Stations pins */}
                {STATIONS.map((st, i) => {
                  const { x, y } = projectCoords(st.lat, st.lng);
                  const isOrigin = booking && (st.lat === booking.origin.lat && st.lng === booking.origin.lng);
                  const isDest = booking && (st.lat === booking.destination.lat && st.lng === booking.destination.lng);
                  const isFarm = st.type === 'farm';
                  
                  return (
                    <g key={i} className="cursor-pointer group">
                      {/* Interactive ring expansion on hover */}
                      <circle 
                        cx={`${x}%`} 
                        cy={`${y}%`} 
                        r={isOrigin || isDest ? "12" : "6"} 
                        fill="none" 
                        stroke={isFarm ? '#10b981' : '#3b82f6'} 
                        strokeWidth="1.5" 
                        className={`transition-all duration-300 opacity-60 group-hover:scale-150 ${isOrigin || isDest ? 'animate-ping' : ''}`}
                      />
                      
                      {/* Actual point marker */}
                      <circle 
                        cx={`${x}%`} 
                        cy={`${y}%`} 
                        r={isOrigin || isDest ? "7" : "4.5"} 
                        fill={isFarm ? "url(#farmGrad)" : "url(#marketGrad)"} 
                        stroke="#0f172a" 
                        strokeWidth="1"
                      />
                      
                      {/* Coordinates Marker Label Overlay */}
                      <text 
                        x={`${x}%`} 
                        y={`${y - 3}%`} 
                        textAnchor="middle" 
                        className="text-[9px] font-semibold text-slate-300 fill-white select-none pointer-events-none font-sans drop-shadow-md"
                      >
                        {st.name.split(' (')[0]}
                      </text>
                    </g>
                  );
                })}

                {/* Render moving vehicle truck avatar */}
                {booking && (() => {
                  const currentProj = projectCoords(booking.currentCoord.lat, booking.currentCoord.lng);
                  return (
                    <g className="transition-all duration-1000 ease-in-out">
                      {/* Vehicle tracking map tag label overlay */}
                      <rect 
                        x={`${currentProj.x - 12}%`} 
                        y={`${currentProj.y - 12}%`} 
                        width="70" 
                        height="18" 
                        rx="4" 
                        fill="#14b8a6" 
                        className="shadow-md"
                      />
                      <text 
                        x={`${currentProj.x}%`} 
                        y={`${currentProj.y - 8}%`} 
                        textAnchor="middle" 
                        className="text-[8px] font-bold text-white fill-white select-none uppercase tracking-wider"
                      >
                        {booking.driverName ? booking.driverName.split(' ')[0] : 'Logistics'}
                      </text>

                      {/* Moving pulse locator */}
                      <circle 
                        cx={`${currentProj.x}%`} 
                        cy={`${currentProj.y}%`} 
                        r="11" 
                        fill="#14b8a6" 
                        stroke="#ffffff" 
                        strokeWidth="1.5" 
                        className="shadow-lg filter drop-shadow-lg"
                      />
                      
                      {/* Direct tiny vector truck outline draw */}
                      <svg 
                        x={`${currentProj.x - 1.25}%`} 
                        y={`${currentProj.y - 1.25}%`} 
                        width="14" 
                        height="14" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="white" 
                        strokeWidth="2.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      >
                        <rect x="1" y="3" width="15" height="13" />
                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                        <circle cx="5.5" cy="18.5" r="2.5" />
                        <circle cx="18.5" cy="18.5" r="2.5" />
                      </svg>
                    </g>
                  );
                })()}
              </svg>

              {/* Status footer bar */}
              <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 border border-slate-800 backdrop-blur-md px-3.5 py-2.5 rounded-lg flex items-center justify-between text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Sacramento Agricultural Core Grid Visualizer (Simulated GPS fallback)
                </span>
                <span className="text-slate-500 font-mono">Zoom: 10 // Active Coordinates system: EPSG:4326</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
