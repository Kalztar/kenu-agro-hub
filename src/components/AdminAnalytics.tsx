import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { ShieldCheck, BarChart3, Database, FileSpreadsheet, Key, AlertTriangle, Users } from 'lucide-react';
import { Booking, Product } from '../types.js';

interface AdminAnalyticsProps {
  user: any;
  products: Product[];
  bookings: Booking[];
}

export default function AdminAnalytics({ user, products, bookings }: AdminAnalyticsProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/metrics');
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
      }
    } catch (e) {
      console.error("Error reading admin metrics:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [bookings, products]);

  // Handle mock csv export
  const handleExportData = (format: 'csv' | 'json') => {
    let dataStr = '';
    let mimeType = '';
    let fileName = '';

    if (format === 'json') {
      dataStr = JSON.stringify({ bookings, products }, null, 2);
      mimeType = 'application/json';
      fileName = 'kenu_agricultural_data.json';
    } else {
      // Mock CSV building
      const headers = ['Booking ID', 'Crop Name', 'Quantity Ordered', 'Unit Price', 'Gross Val', 'Logistics Fee', 'Status', 'Farmer', 'Buyer', 'Date'];
      const rows = bookings.map(b => {
        const p = products.find(prod => prod.id === b.productId);
        const unitPrice = p ? p.price : b.totalPrice / b.quantity;
        return [
          b.id,
          b.productName,
          b.quantity,
          unitPrice.toFixed(2),
          b.totalPrice.toFixed(2),
          b.deliveryFee.toFixed(2),
          b.status,
          b.farmerName,
          b.buyerName,
          new Date(b.createdAt).toLocaleDateString()
        ];
      });
      dataStr = [headers.join(','), ...rows.map(r => r.map(val => `"${val}"`).join(','))].join('\n');
      mimeType = 'text/csv';
      fileName = 'kenu_logistics_data.csv';
    }

    const blob = new Blob([dataStr], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || !metrics) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center flex items-center justify-center h-64 text-slate-450 text-xs">
        <p className="animate-pulse">Accessing administrative core metrics stream...</p>
      </div>
    );
  }

  const { metrics: m, bookingsByStatus: bStatus } = metrics;

  // Transform data for recharts Pie
  const pieData = [
    { name: 'Pending Driver', value: bStatus.pending, color: '#f59e0b' },
    { name: 'Driver Accepted', value: bStatus.accepted, color: '#3b82f6' },
    { name: 'Loaded', value: bStatus.picked_up, color: '#6366f1' },
    { name: 'In Transit', value: bStatus.in_transit, color: '#14b8a6' },
    { name: 'Delivered', value: bStatus.delivered, color: '#10b981' }
  ].filter(item => item.value > 0);

  // Fallback if no pie data exists
  if (pieData.length === 0) {
    pieData.push({ name: 'No Active Orders', value: 1, color: '#94a3b8' });
  }

  // Create mock sales trend for bar chart
  const barData = [
    { name: 'Week 1', sales: m.totalSales * 0.15, fee: m.totalLogistics * 0.18 },
    { name: 'Week 2', sales: m.totalSales * 0.22, fee: m.totalLogistics * 0.20 },
    { name: 'Week 3', sales: m.totalSales * 0.28, fee: m.totalLogistics * 0.22 },
    { name: 'Week 4', sales: m.totalSales * 0.35, fee: m.totalLogistics * 0.40 }
  ];

  return (
    <div id="admin-viewport" className="space-y-6">

      {/* Top Banner */}
      <div className="bg-rose-950 text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase bg-rose-500/15 text-rose-400 border border-rose-500/20 px-2 py-0.75 rounded">System Administration Overview</span>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-1.5 font-sans">Cooperative Intelligence Core</h2>
          <p className="text-xs text-rose-200 mt-1">Inspecting cooperative agricultural transactional streams, transit nodes, list counts and catalog volumes.</p>
        </div>

        {/* Export buttons */}
        <div className="flex gap-2.5">
          <button
            onClick={() => handleExportData('csv')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export CSV Table
          </button>
          <button
            onClick={() => handleExportData('json')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg transition-all cursor-pointer"
          >
            <Database className="h-4 w-4" />
            Dump JSON Backup
          </button>
        </div>
      </div>

      {/* Admin Monitoring Zones Card */}
      <div className="bg-rose-50/40 border border-rose-100/70 rounded-xl p-4.5 shadow-3xs grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-rose-800 uppercase tracking-widest font-mono">👑 Authority Rank Mode</p>
          <p className="font-semibold text-slate-700 leading-normal">{user?.adminLevel || 'System Administrator'}</p>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-rose-800 uppercase tracking-widest font-mono">📡 Monitored Cooperative Territory</p>
          <p className="font-semibold text-slate-700 leading-normal">{user?.monitoredZones || 'All Regions (Sacramento Corridor)'}</p>
        </div>
      </div>

      {/* Numerical Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Gross Transaction Val</p>
          <p className="text-2xl font-black text-slate-850 mt-1.5">${m.totalSales.toFixed(2)}</p>
          <p className="text-[10px] text-slate-400 mt-1 font-medium">B2B commercial turnover</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Completed Runs</p>
          <p className="text-2xl font-black text-slate-850 mt-1.5">{m.completedDeliveries}</p>
          <p className="text-[10px] text-slate-400 mt-1 font-medium">Cooperative deliveries signed</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Active In-Transit</p>
          <p className="text-2xl font-black text-teal-600 mt-1.5">{m.activeDeliveries}</p>
          <p className="text-[10px] text-slate-400 mt-1 font-medium">Live moving vehicles en-route</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Listed Crop Catalog</p>
          <p className="text-2xl font-black text-slate-850 mt-1.5">{m.totalProducts}</p>
          <p className="text-[10px] text-slate-400 mt-1 font-medium">Registered premium crops</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Transport Operators</p>
          <p className="text-2xl font-black text-slate-850 mt-1.5">{m.totalDrivers}</p>
          <p className="text-[10px] text-slate-400 mt-1 font-medium">Dedicated haulage drivers</p>
        </div>
      </div>

      {/* Recharts Graphical Visualizer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sales trend bar chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
            <BarChart3 className="h-4.5 w-4.5 text-rose-700" />
            Financial Growth Trends (Monthly Accumulations)
          </h3>

          <div className="h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip formatter={(value: any) => [`$${parseFloat(value).toFixed(2)}`]} />
                <Legend iconSize={10} style={{ fontSize: 11 }} />
                <Bar dataKey="sales" name="Produce Volume" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="fee" name="Logistics Revenue" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Pie Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
            <ShieldCheck className="h-4.5 w-4.5 text-rose-700" />
            Logistics Flow status (Ratio)
          </h3>

          <div className="h-64 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="105%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Legend iconType="circle" />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
