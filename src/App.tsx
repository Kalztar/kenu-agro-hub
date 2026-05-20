import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sprout, ShoppingBag, Truck, ShieldCheck, LifeBuoy, MapPin, 
  Settings, User as UserIcon, LogOut, CheckCircle2, RefreshCw, Flag,
  ChevronRight, Lock, Mail, Chrome, Facebook, Award, Scale, CreditCard, FileText, Layers
} from 'lucide-react';

import { User, Product, Booking, NotificationItem } from './types.js';
import RoleSelector from './components/RoleSelector.js';
import MapTracker from './components/MapTracker.js';
import ChatBox from './components/ChatBox.js';
import FarmerDashboard from './components/FarmerDashboard.js';
import BuyerMarketplace from './components/BuyerMarketplace.js';
import DriverJobs from './components/DriverJobs.js';
import AdminAnalytics from './components/AdminAnalytics.js';
import NotificationBell from './components/NotificationBell.js';
import AICopilot from './components/AICopilot.js';
import { db, auth } from './firebase.js';


export default function App() {
  // Pre-loaded users (mirroring server)
  const defaultUsers: User[] = [
    {
      id: "user-buyer-1",
      name: "Benjamin Vance",
      email: "buyer@kenu.com",
      role: "buyer",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
      organization: "Metro Premium Grocers",
      phone: "916-555-0111",
      rating: 4.8,
    },
    {
      id: "user-farmer-1",
      name: "Arthur Pendelton",
      email: "farmer@kenu.com",
      role: "farmer",
      avatar: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&q=80&w=150",
      organization: "Woodland Organic Farm",
      phone: "530-555-0142",
      rating: 4.9,
    },
    {
      id: "user-driver-1",
      name: "Marcus Miller",
      email: "driver@kenu.com",
      role: "driver",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150",
      organization: "Falcon Cargo Logistics",
      phone: "916-555-0130",
      rating: 4.9,
      vehicleType: "Refrigerated Box Truck",
      vehicleCapacity: "2.5 Tons",
      licensePlate: "CA-918A-ML",
      availabilityStatus: "available",
    },
    {
      id: "user-admin",
      name: "Caleb Cooper",
      email: "admin@kenu.com",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150",
      organization: "Kenu Cooperative",
      phone: "916-555-0100",
      rating: 5.0,
    }
  ];

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [registerName, setRegisterName] = useState('');
  const [registerRole, setRegisterRole] = useState<'farmer' | 'buyer' | 'driver'>('buyer');
  const [registerOrg, setRegisterOrg] = useState('');
  const [isGoogleTransit, setIsGoogleTransit] = useState(false);
  const [authError, setAuthError] = useState('');

  // Primary Platform state
  const [products, setProducts] = useState<Product[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Profile forms
  const [profileName, setProfileName] = useState('');
  const [profileOrg, setProfileOrg] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  // Role-specific detailed fields
  // Farmer
  const [profileCropSpecialties, setProfileCropSpecialties] = useState('');
  const [profileFarmSize, setProfileFarmSize] = useState('');
  const [profileCertifications, setProfileCertifications] = useState('');
  const [profileHarvestCalendar, setProfileHarvestCalendar] = useState('');
  // Driver
  const [profileVehicleType, setProfileVehicleType] = useState('Refrigerated Box Truck');
  const [profileVehicleCapacity, setProfileVehicleCapacity] = useState('2.5 Tons');
  const [profileLicensePlate, setProfileLicensePlate] = useState('CA-918A-ML');
  const [profileDriverLicenseClass, setProfileDriverLicenseClass] = useState('CDL Class A');
  const [profileInsuranceDetails, setProfileInsuranceDetails] = useState('');
  const [profileRefrigerated, setProfileRefrigerated] = useState(true);
  // Buyer
  const [profileBuyerType, setProfileBuyerType] = useState<'Retail' | 'Restaurant' | 'Wholesale' | 'Cooperative' | 'Individual'>('Retail');
  const [profileDeliveryInstructions, setProfileDeliveryInstructions] = useState('');
  const [profilePaymentMethod, setProfilePaymentMethod] = useState('Net 30 ACH');
  // Admin
  const [profileAdminLevel, setProfileAdminLevel] = useState<'Super Admin' | 'Logistics Coordinator' | 'Operations Manager'>('Super Admin');
  const [profileMonitoredZones, setProfileMonitoredZones] = useState('');

  // Synchronize profile forms whenever active user context switches or is loaded
  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name || '');
      setProfileOrg(currentUser.organization || '');
      setProfilePhone(currentUser.phone || '');
      
      // Farmer specialties
      setProfileCropSpecialties(currentUser.cropSpecialties || '');
      setProfileFarmSize(currentUser.farmSize || '');
      setProfileCertifications(currentUser.certifications || '');
      setProfileHarvestCalendar(currentUser.harvestCalendar || '');
      
      // Driver details
      setProfileVehicleType(currentUser.vehicleType || 'Refrigerated Box Truck');
      setProfileVehicleCapacity(currentUser.vehicleCapacity || '2.5 Tons');
      setProfileLicensePlate(currentUser.licensePlate || 'CA-918A-ML');
      setProfileDriverLicenseClass(currentUser.driverLicenseClass || 'CDL Class A');
      setProfileInsuranceDetails(currentUser.insuranceDetails || '');
      setProfileRefrigerated(currentUser.refrigerated ?? true);
      
      // Buyer options
      setProfileBuyerType(currentUser.buyerType || 'Retail');
      setProfileDeliveryInstructions(currentUser.deliveryInstructions || '');
      setProfilePaymentMethod(currentUser.paymentMethod || 'Net 30 ACH');
      
      // Admin options
      setProfileAdminLevel(currentUser.adminLevel || 'Super Admin');
      setProfileMonitoredZones(currentUser.monitoredZones || '');
    }
  }, [currentUser]);

  // Auto Select the first user (Benjamin Vance) to ensure immediate testing on page load
  useEffect(() => {
    // Lazy bypass login for seamless testing
    setCurrentUser(defaultUsers[0]);
  }, []);

  // Sync state loops from Express backend
  const syncPlatformState = async () => {
    if (!currentUser) return;
    try {
      setSyncing(true);
      // Fetch Products
      const prodRes = await fetch('/api/products');
      if (prodRes.ok) {
        const prodData = await prodRes.ok ? await prodRes.json() : [];
        setProducts(prodData);
      }

      // Fetch Bookings
      let bookingUrl = '/api/bookings';
      if (currentUser.role !== 'admin') {
        bookingUrl = `/api/bookings?userId=${currentUser.id}&role=${currentUser.role}`;
      }
      const bookRes = await fetch(bookingUrl);
      if (bookRes.ok) {
        const bookData = await bookRes.json();
        setBookings(bookData);
        
        // Synch detail overlay binding
        if (selectedBooking) {
          const fresh = bookData.find((bk: Booking) => bk.id === selectedBooking.id);
          if (fresh) {
            setSelectedBooking(fresh);
          }
        }
      }

      // Fetch Notifications
      const notRes = await fetch(`/api/notifications?userId=${currentUser.id}`);
      if (notRes.ok) {
        const notData = await notRes.json();
        setNotifications(notData);
      }
    } catch (err) {
      console.error("Cooperative payload synchronization interruption:", err);
    } finally {
      setSyncing(false);
    }
  };

  // Poll state database periodically every 3.5 seconds
  useEffect(() => {
    syncPlatformState();
    const interval = setInterval(syncPlatformState, 3500);
    return () => clearInterval(interval);
  }, [currentUser]);

  // Auth Submit Handlers
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!authEmail) {
      setAuthError('Email address is required.');
      return;
    }

    if (authMode === 'register' && !isVerifyingEmail) {
      if (!registerName || !registerOrg) {
        setAuthError('Please supply your name and organization.');
        return;
      }
      // Enter email verification step
      setIsVerifyingEmail(true);
      return;
    }

    if (authMode === 'register' && isVerifyingEmail) {
      if (verificationCode !== '1234') {
        setAuthError('Invalid verification code. Enter "1234" for the secure sandbox simulator.');
        return;
      }
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCurrentUser(data.user);
          setProfileName(data.user.name);
          setProfileOrg(data.user.organization);
          setProfilePhone(data.user.phone || '');
          setIsVerifyingEmail(false);
          setVerificationCode('');
        }
      } else {
        setAuthError('Identity verification failed. Try another credentials path.');
      }
    } catch (err) {
      setAuthError('Identity connection lost.');
    }
  };

  // Simulate Google Login Popup
  const handleGoogleLogin = () => {
    setAuthError('');
    setIsGoogleTransit(true);
    setTimeout(() => {
      // Simulate selecting a verified Google Account (Benjamin Vance)
      const selected = defaultUsers[0];
      setCurrentUser(selected);
      setProfileName(selected.name);
      setProfileOrg(selected.organization);
      setProfilePhone(selected.phone || '');
      setIsGoogleTransit(false);
    }, 1500);
  };

  const [isFirebaseTransit, setIsFirebaseTransit] = useState<'google' | 'facebook' | null>(null);

  const handleRealSocialLogin = async (providerType: 'google' | 'facebook') => {
    setAuthError('');
    setIsFirebaseTransit(providerType);
    try {
      const { GoogleAuthProvider, FacebookAuthProvider, signInWithPopup } = await import('firebase/auth');
      const provider = providerType === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      const res = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: firebaseUser.email,
          name: firebaseUser.displayName,
          avatar: firebaseUser.photoURL,
          provider: providerType
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCurrentUser(data.user);
          setProfileName(data.user.name);
          setProfileOrg(data.user.organization);
          setProfilePhone(data.user.phone || '');
        }
      } else {
        setAuthError(`Kenu session sync failed for ${providerType} login.`);
      }
    } catch (err: any) {
      console.error(`${providerType} authentication error:`, err);
      if (err?.code === 'auth/popup-blocked') {
        setAuthError(`The Authentication popup was blocked by your browser. Please allow popups for this site.`);
      } else if (err?.code === 'auth/configuration-not-found' || err?.code === 'auth/operation-not-allowed') {
        setAuthError(`${providerType === 'google' ? 'Google' : 'Facebook'} login is not enabled in this Firebase project's Authentication console. Please enable it under Sign-in Providers.`);
      } else {
        setAuthError(`Authentication error: ${err.message || err.code || err}`);
      }
    } finally {
      setIsFirebaseTransit(null);
    }
  };

  // User Switches roles instantly on cockpit
  const handleSwitchUserIdentity = (newUser: User) => {
    setCurrentUser(newUser);
    setSelectedBooking(null);
    setProfileName(newUser.name);
    setProfileOrg(newUser.organization);
    setProfilePhone(newUser.phone || '');
  };

  // Farmer listing upload
  const handleFarmerCreateProduct = async (productData: Partial<Product>) => {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });

    if (res.ok) {
      await syncPlatformState();
    } else {
      const errData = await res.json();
      throw new Error(errData.error || 'Check catalog format.');
    }
  };

  // Buyer placing order
  const handleBuyerCheckout = async (productId: string, quantity: number, farmAddressId: string, marketAddressId: string) => {
    if (!currentUser) return;
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId,
        quantity,
        buyerId: currentUser.id,
        buyerName: currentUser.organization,
        farmAddressId,
        marketAddressId
      })
    });

    if (res.ok) {
      await syncPlatformState();
    } else {
      const errData = await res.json();
      throw new Error(errData.error || 'Checkout denied.');
    }
  };

  // Update logistics statuses (Driver accepted / Picked up / In transit / Delivered)
  const handleMarkBookingStatus = async (bookingId: string, status: string, additionalParams?: Record<string, any>) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        ...additionalParams
      })
    });

    if (res.ok) {
      const freshData = await res.json();
      await syncPlatformState();
      // Keep focused booking up to date
      if (selectedBooking && selectedBooking.id === bookingId) {
        setSelectedBooking(freshData.booking);
      }
    }
  };

  // Clear user notifications
  const handleClearNotifications = async () => {
    if (!currentUser) return;
    await fetch('/api/notifications/read', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id })
    });
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Admin and driver manual incremental push on transit simulator
  const handleAdvanceSimulatorCoords = async () => {
    try {
      const res = await fetch('/api/simulation/advance-all', { method: 'POST' });
      if (res.ok) {
        await syncPlatformState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save profile modifications
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentUser.id,
          name: profileName,
          organization: profileOrg,
          phone: profilePhone,
          cropSpecialties: profileCropSpecialties,
          farmSize: profileFarmSize,
          certifications: profileCertifications,
          harvestCalendar: profileHarvestCalendar,
          vehicleType: profileVehicleType,
          vehicleCapacity: profileVehicleCapacity,
          licensePlate: profileLicensePlate,
          driverLicenseClass: profileDriverLicenseClass,
          insuranceDetails: profileInsuranceDetails,
          refrigerated: profileRefrigerated,
          buyerType: profileBuyerType,
          deliveryInstructions: profileDeliveryInstructions,
          paymentMethod: profilePaymentMethod,
          adminLevel: profileAdminLevel,
          monitoredZones: profileMonitoredZones
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setShowProfileDrawer(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save driver vehicle and availability updates
  const handleUpdateDriverProfile = async (vehicleDetails: {
    vehicleType?: string;
    vehicleCapacity?: string;
    licensePlate?: string;
    availabilityStatus?: 'available' | 'on_delivery' | 'offline';
  }) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentUser.id,
          name: currentUser.name,
          organization: currentUser.organization,
          phone: currentUser.phone,
          avatar: currentUser.avatar,
          ...vehicleDetails
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
      }
    } catch (err) {
      console.error("Failed to update driver profile:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-800 flex flex-col justify-between selection:bg-emerald-100">
      
      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 py-3 px-4 md:px-8 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-display font-bold text-xl shadow-xs border border-emerald-500 shrink-0">
              K
            </div>
            <div>
              <h1 className="text-md font-display font-extrabold tracking-tight text-slate-800 leading-none">KENU</h1>
              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest mt-1 leading-none">Agro-Logistics Hub</p>
            </div>
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-[10px] bg-emerald-50 text-emerald-700 font-bold tracking-tight rounded-lg border border-emerald-100 shadow-xs ml-2 font-display">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
              <span>FIREBASE SECURED</span>
            </div>
          </div>

          {/* Quick sync & alert buttons */}
          {currentUser ? (
            <div className="flex items-center gap-3.5">
              
              <div className="hidden sm:flex flex-col items-end text-right border-r pr-4 border-slate-200">
                <p className="text-xs font-bold text-slate-800 font-sans">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 font-semibold">{currentUser.organization}</p>
              </div>

              {/* Force sync */}
              <button
                onClick={syncPlatformState}
                className="p-2.5 hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-750 rounded-xl transition-all cursor-pointer flex items-center justify-center tooltip"
                title="Force Feed Refresh"
              >
                <RefreshCw className={`h-4.5 w-4.5 ${syncing ? 'animate-spin' : ''}`} />
              </button>

              {/* Real-time alert feed bell */}
              <NotificationBell 
                notifications={notifications} 
                onMarkRead={handleClearNotifications} 
              />

              {/* profile user bubble */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileDrawer(!showProfileDrawer)}
                  className="rounded-full overflow-hidden border-2 border-emerald-500/40 hover:border-emerald-600 p-0.5 transition-all cursor-pointer shadow-xs"
                >
                  <img src={currentUser.avatar} alt="My profile" className="h-8.5 w-8.5 object-cover rounded-full bg-slate-100" />
                </button>
              </div>

              {/* Logout */}
              <button
                onClick={() => setCurrentUser(null)}
                className="hidden md:flex items-center gap-1.5 text-xs text-rose-600 hover:bg-rose-50 border border-rose-100 hover:border-rose-200 font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3.5 py-1.5 rounded-xl">
              Cooperative Network Offline
            </div>
          )}

        </div>
      </header>

      {/* 2. Main Content viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        
        {currentUser ? (
          <>
            {/* Dynamic Interactive Role Simulation cockpit */}
            <RoleSelector 
              currentUserId={currentUser.id} 
              allUsers={defaultUsers} 
              onSelectUser={handleSwitchUserIdentity} 
            />

            {/* Split layout: left controls / right visual coordinates tracking map */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Role Dashboard views */}
              <div className="lg:col-span-7">
                {currentUser.role === 'farmer' && (
                  <FarmerDashboard
                    user={currentUser}
                    products={products}
                    bookings={bookings}
                    onCreateProduct={handleFarmerCreateProduct}
                    onMarkBookingStatus={handleMarkBookingStatus}
                    onSelectBooking={setSelectedBooking}
                  />
                )}

                {currentUser.role === 'buyer' && (
                  <BuyerMarketplace
                    user={currentUser}
                    products={products}
                    bookings={bookings}
                    onCheckout={handleBuyerCheckout}
                    onSelectBooking={setSelectedBooking}
                  />
                )}

                {currentUser.role === 'driver' && (
                  <DriverJobs
                    user={currentUser}
                    bookings={bookings}
                    onMarkBookingStatus={handleMarkBookingStatus}
                    onSelectBooking={setSelectedBooking}
                    onUpdateDriverProfile={handleUpdateDriverProfile}
                  />
                )}

                {currentUser.role === 'admin' && (
                  <AdminAnalytics
                    user={currentUser}
                    products={products}
                    bookings={bookings}
                  />
                )}
              </div>

              {/* Right panel: Uber-like coordinates map and chat console */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Geolocation tracking maps */}
                <MapTracker 
                  booking={selectedBooking || undefined} 
                  onAdvanceSimulation={handleAdvanceSimulatorCoords}
                />

                {/* Secure Chat messages logs inside active booking */}
                {selectedBooking && (
                  <ChatBox 
                    bookingId={selectedBooking.id} 
                    sender={currentUser} 
                  />
                )}

              </div>

            </div>
          </>
        ) : (
          /* Multi-Partner Authenticator simulators */
          <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            
            <div className="bg-slate-900 border-b border-slate-800 p-6 text-white text-center">
              <div className="bg-emerald-500 text-white rounded-full h-11 w-11 flex items-center justify-center font-bold text-lg mx-auto mb-3 shadow-md">
                <Sprout className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold font-sans">Kenu Cooperative Network</h2>
              <p className="text-xs text-slate-400 mt-1">Connecting farmers, dispatchers and grocers securely.</p>
            </div>

            <div className="p-6 space-y-4">
              {authError && <div className="p-3 text-xs bg-rose-50 text-rose-700 border border-rose-100 rounded-lg">{authError}</div>}

              {/* Fast Google credentials bypass & Real Social Logins */}
              <div id="login-social-federated-panels" className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleRealSocialLogin('google')}
                    disabled={isFirebaseTransit !== null || isGoogleTransit}
                    className="flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-bold py-2 rounded-xl transition-all text-xs cursor-pointer disabled:opacity-50"
                  >
                    {isFirebaseTransit === 'google' ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Chrome className="h-4 w-4 text-red-500" />
                    )}
                    Google Login
                  </button>

                  <button
                    onClick={() => handleRealSocialLogin('facebook')}
                    disabled={isFirebaseTransit !== null || isGoogleTransit}
                    className="flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-bold py-2 rounded-xl transition-all text-xs cursor-pointer disabled:opacity-50"
                  >
                    {isFirebaseTransit === 'facebook' ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Facebook className="h-4 w-4 text-blue-600 fill-blue-600" />
                    )}
                    Facebook Login
                  </button>
                </div>

                <button
                  onClick={handleGoogleLogin}
                  disabled={isGoogleTransit || isFirebaseTransit !== null}
                  className="w-full flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-150 text-emerald-800 font-bold py-2 rounded-xl transition-all text-xs cursor-pointer disabled:opacity-50"
                >
                  {isGoogleTransit ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sprout className="h-4 w-4 text-emerald-600" />
                  )}
                  Simulate Fast Sandbox Login
                </button>
              </div>

              <div className="relative flex items-center justify-center my-4">
                <div className="absolute inset-0 border-t border-slate-100"></div>
                <span className="relative bg-white px-3 text-[10px] uppercase font-bold text-slate-400 font-mono tracking-widest leading-none">OR SECURE ACCOUNT SIGN-IN</span>
              </div>

              {!isVerifyingEmail ? (
                <form onSubmit={handleEmailAuth} className="space-y-4 text-xs font-sans">
                  {authMode === 'register' && (
                    <>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Your Full Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Elena Rostova"
                          value={registerName}
                          onChange={e => setRegisterName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Select Network Role</label>
                          <select
                            value={registerRole}
                            onChange={e => setRegisterRole(e.target.value as any)}
                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                          >
                            <option value="farmer">Crop Farmer</option>
                            <option value="buyer">Produce Buyer</option>
                            <option value="driver">Logistics Driver</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Organization</label>
                          <input
                            type="text"
                            placeholder="e.g. Green Farms Ltd"
                            value={registerOrg}
                            onChange={e => setRegisterOrg(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-405 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="h-4.5 w-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        placeholder="e.g. farmer@kenu.com"
                        value={authEmail}
                        onChange={e => setAuthEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 pl-10 pr-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Secure Password</label>
                    <div className="relative">
                      <Lock className="h-4.5 w-4.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={authPassword}
                        onChange={e => setAuthPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 pl-10 pr-3 py-2 text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl border border-emerald-500 shadow-sm transition-all text-xs cursor-pointer"
                  >
                    {authMode === 'login' ? "Access Cooperative Hub" : "Generate Verification Code"}
                  </button>
                </form>
              ) : (
                /* Simulated Verification Code */
                <form onSubmit={handleEmailAuth} className="space-y-4 text-xs font-sans">
                  <div className="bg-emerald-50 border border-emerald-150 p-3 rounded-lg text-[11px] text-emerald-800 text-center">
                    We've simulated sending a security code to yours e-mail. Enter **1234** to verify your account in our sandbox environment.
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Sandbox Verification Code</label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="e.g. 1234"
                      value={verificationCode}
                      onChange={e => setVerificationCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 px-3 py-2 text-center text-xs rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 text-lg font-mono tracking-widest font-bold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-505 text-white font-bold py-2.5 rounded-xl transition-all text-xs cursor-pointer"
                  >
                    Confirm & Initialize Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVerifyingEmail(false)}
                    className="w-full text-center text-slate-400 hover:text-slate-600 font-bold"
                  >
                    ← Amend Credentials
                  </button>
                </form>
              )}

              <div className="pt-2 text-center">
                <button
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold transition-all"
                >
                  {authMode === 'login' ? "Don't have an account? Start registration" : "Already registered? Sign in"}
                </button>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* 3. Footer branding copyright */}
      <footer className="border-t border-slate-200 py-6 px-4 md:px-8 bg-white text-center text-[10px] text-slate-400 font-sans tracking-wide">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 Kenu Cooperative Logistics. Engineered under strict agricultural compliance specs.</p>
          <div className="flex gap-4 font-semibold text-slate-450 uppercase tracking-widest font-mono">
            <a href="#" className="hover:text-slate-600">Privacy Protocols</a>
            <a href="#" className="hover:text-slate-600">Fulfillment Terms</a>
            <a href="#" className="hover:text-slate-600">API Documentation</a>
          </div>
        </div>
      </footer>

      {/* 4. Profile Management Settings Side Panel */}
      <AnimatePresence>
        {showProfileDrawer && currentUser && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProfileDrawer(false)}
              className="fixed inset-0 bg-slate-950 z-50 cursor-default"
            />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 w-80 bg-white border-l border-slate-200 z-50 shadow-2xl p-6 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Settings className="h-4.5 w-4.5 text-slate-500" />
                    Manage User Profile
                  </h3>
                  <button onClick={() => setShowProfileDrawer(false)} className="text-slate-400 hover:text-slate-600 font-bold p-1">
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4 text-xs font-sans overflow-y-auto max-h-[calc(100vh-170px)] pr-1.5">
                  <div className="flex flex-col items-center py-2">
                    <img src={currentUser.avatar} alt={currentUser.name} className="h-16 w-16 object-cover rounded-full bg-slate-100 border-2 border-emerald-500/25" />
                    <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mt-2 font-black">
                      ROLE: {currentUser.role.toUpperCase()}
                    </span>
                  </div>

                  {/* General Fields */}
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-1">General Details</p>
                    
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Dispensation Name</label>
                      <input
                        type="text"
                        value={profileName}
                        onChange={e => setProfileName(e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Associated Organization</label>
                      <input
                        type="text"
                        value={profileOrg}
                        onChange={e => setProfileOrg(e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Phone Line Contact</label>
                      <input
                        type="text"
                        placeholder="e.g. 530-555-0100"
                        value={profilePhone}
                        onChange={e => setProfilePhone(e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Farmer Fields */}
                  {currentUser.role === 'farmer' && (
                    <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-3">
                      <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest border-b border-emerald-200/50 pb-1 flex items-center gap-1">
                        <Sprout className="h-3 w-3" /> Farmer Agriculture Specs
                      </p>
                      
                      <div>
                        <label className="block text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">Crop Specialties</label>
                        <input
                          type="text"
                          placeholder="e.g. Berries, Leafy Greens, Tomatoes"
                          value={profileCropSpecialties}
                          onChange={e => setProfileCropSpecialties(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">Farm Size</label>
                          <input
                            type="text"
                            placeholder="e.g. 85 Acres"
                            value={profileFarmSize}
                            onChange={e => setProfileFarmSize(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">Certifications</label>
                          <input
                            type="text"
                            placeholder="e.g. USDA Organic"
                            value={profileCertifications}
                            onChange={e => setProfileCertifications(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">Harvest Calendar</label>
                        <input
                          type="text"
                          placeholder="e.g. May-Oct: Soft Berries"
                          value={profileHarvestCalendar}
                          onChange={e => setProfileHarvestCalendar(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Driver Fields */}
                  {currentUser.role === 'driver' && (
                    <div className="p-3 bg-teal-50/50 border border-teal-100 rounded-xl space-y-3">
                      <p className="text-[10px] font-black text-teal-800 uppercase tracking-widest border-b border-teal-200/50 pb-1 flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" /> Fleet & Logistics Specs
                      </p>

                      <div>
                        <label className="block text-[10px] font-bold text-teal-800 uppercase tracking-wider mb-1">Vehicle Classification</label>
                        <select
                          value={profileVehicleType}
                          onChange={e => setProfileVehicleType(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500"
                        >
                          <option value="Refrigerated Box Truck">Refrigerated Box Truck</option>
                          <option value="Heavy Duty Flatbed">Heavy Duty Flatbed</option>
                          <option value="Closed Cargo Van">Closed Cargo Van</option>
                          <option value="Heavy Duty Pickup & Trailer">Heavy Duty Pickup & Trailer</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-teal-800 uppercase tracking-wider mb-1">Capacity Limit</label>
                          <input
                            type="text"
                            placeholder="e.g. 2.5 Tons"
                            value={profileVehicleCapacity}
                            onChange={e => setProfileVehicleCapacity(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-teal-800 uppercase tracking-wider mb-1">Plate Number</label>
                          <input
                            type="text"
                            placeholder="e.g. CA-918A-ML"
                            value={profileLicensePlate}
                            onChange={e => setProfileLicensePlate(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500 font-mono text-[11px]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-teal-800 uppercase tracking-wider mb-1">License Class</label>
                          <input
                            type="text"
                            placeholder="e.g. CDL Class A"
                            value={profileDriverLicenseClass}
                            onChange={e => setProfileDriverLicenseClass(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-teal-800 uppercase tracking-wider mb-1">Insurance Policy</label>
                          <input
                            type="text"
                            placeholder="e.g. Progressive #342"
                            value={profileInsuranceDetails}
                            onChange={e => setProfileInsuranceDetails(e.target.value)}
                            className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-teal-500"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="checkbox"
                          id="refrigerated-switch-drawer"
                          checked={profileRefrigerated}
                          onChange={e => setProfileRefrigerated(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-200 text-teal-600 focus:ring-teal-500 cursor-pointer"
                        />
                        <label htmlFor="refrigerated-switch-drawer" className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider cursor-pointer select-none">
                          Active Cold Transport (Refrigeration approved)
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Buyer Fields */}
                  {currentUser.role === 'buyer' && (
                    <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl space-y-3">
                      <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest border-b border-blue-200/50 pb-1 flex items-center gap-1">
                        <ShoppingBag className="h-3.5 w-3.5 text-blue-600" /> Commercial Buying Specs
                      </p>

                      <div>
                        <label className="block text-[10px] font-bold text-blue-800 uppercase tracking-wider mb-1">Buyer Operations Type</label>
                        <select
                          value={profileBuyerType}
                          onChange={e => setProfileBuyerType(e.target.value as any)}
                          className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                        >
                          <option value="Retail">Retail Grocer</option>
                          <option value="Restaurant">Restaurant Group</option>
                          <option value="Wholesale">Commercial Wholesaler</option>
                          <option value="Cooperative">Public Cooperative</option>
                          <option value="Individual">Individual Chef/Buyer</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-blue-800 uppercase tracking-wider mb-1">Payment Protocol</label>
                        <input
                          type="text"
                          placeholder="e.g. Net 30 ACH, Cash, credit"
                          value={profilePaymentMethod}
                          onChange={e => setProfilePaymentMethod(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-blue-800 uppercase tracking-wider mb-1">Logistics & Delivery Instructions</label>
                        <textarea
                          rows={2.5}
                          placeholder="e.g. Please deliver at Loading Dock 4 on J Street..."
                          value={profileDeliveryInstructions}
                          onChange={e => setProfileDeliveryInstructions(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-blue-500 placeholder-slate-400"
                        />
                      </div>
                    </div>
                  )}

                  {/* Admin Fields */}
                  {currentUser.role === 'admin' && (
                    <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-3">
                      <p className="text-[10px] font-black text-indigo-900 uppercase tracking-widest border-b border-indigo-200/50 pb-1 flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-indigo-650" /> Admin Clearance Specs
                      </p>

                      <div>
                        <label className="block text-[10px] font-bold text-indigo-800 uppercase tracking-wider mb-1">Management Rank Level</label>
                        <select
                          value={profileAdminLevel}
                          onChange={e => setProfileAdminLevel(e.target.value as any)}
                          className="w-full bg-white border border-slate-200 px-2.5 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="Super Admin">System Super Admin</option>
                          <option value="Logistics Coordinator">Regional Logistics Coordinator</option>
                          <option value="Operations Manager">Cooperative Operations Manager</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-indigo-800 uppercase tracking-wider mb-1">Monitored Geographical Zones</label>
                        <input
                          type="text"
                          placeholder="e.g. Sacramento Metro, Woodland Corridor"
                          value={profileMonitoredZones}
                          onChange={e => setProfileMonitoredZones(e.target.value)}
                          className="w-full bg-white border border-slate-200 px-3 py-1.5 text-xs rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 text-xs rounded-xl transition-colors cursor-pointer shadow-sm border border-emerald-700 mt-2 hover:shadow-md"
                  >
                    Persist Profile Parameters
                  </button>
                </form>
              </div>

              <div className="border-t border-slate-100 pt-4 flex gap-4 text-[10px] text-slate-400 font-mono">
                <span>Core: v2.4.1</span>
                <span>•</span>
                <span>User: {currentUser.id.slice(-8)}</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AICopilot currentUser={currentUser} />

    </div>
  );
}
