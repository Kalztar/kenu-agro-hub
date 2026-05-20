import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { User, Product, Booking, ChatMessage, NotificationItem, LocationInfo, UserRole } from './src/types.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// ==========================================
// IN-MEMORY DATABASE & INITIAL TEST DATA
// ==========================================

// Preload test locations in Northern California / Sacramento Hub
const LOCATIONS = {
  // Farms
  woodlandFarm: { lat: 38.6785, lng: -121.7733, address: "Woodland Organic Farm, 1040 Road 102, Woodland, CA" },
  davisGreen: { lat: 38.5449, lng: -121.7405, address: "Green Slopes Growers, 450 Covell Blvd, Davis, CA" },
  elkGroveProduce: { lat: 38.4088, lng: -121.3716, address: "Elk Grove Produce Hub, 9120 Elk Grove Blvd, Elk Grove, CA" },
  loomisOrchard: { lat: 38.8155, lng: -121.1927, address: "Loomis Orchard, 3210 Barton Rd, Loomis, CA" },
  // Buyers (Warehouses / Markets)
  metroMarket: { lat: 38.5724, lng: -121.4704, address: "Metro Premium Grocers, 1000 K St, Sacramento, CA" },
  eastSacBasket: { lat: 38.5681, lng: -121.4461, address: "East Sac Organic Warehouse, 3200 Folsom Blvd, Sacramento, CA" },
  ardenDist: { lat: 38.5985, lng: -121.3931, address: "Arden Distribution Center, 2710 Howe Ave, Sacramento, CA" },
};

let users: User[] = [
  {
    id: "user-farmer-1",
    name: "Arthur Pendelton",
    email: "farmer@kenu.com",
    role: "farmer",
    avatar: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&q=80&w=150",
    organization: "Woodland Organic Farm",
    phone: "530-555-0142",
    rating: 4.9,
    cropSpecialties: "Root Vegetables, Crisp Lettuce, Organic Kale",
    farmSize: "85 Acres",
    certifications: "USDA Organic, Non-GMO Project Verified",
    harvestCalendar: "Spring-Summer: Leafy Greens & Carrots"
  },
  {
    id: "user-farmer-2",
    name: "Elena Rostova",
    email: "growers@kenu.com",
    role: "farmer",
    avatar: "https://images.unsplash.com/photo-1560421883-dfd02561b6e4?auto=format&fit=crop&q=80&w=150",
    organization: "Green Slopes Growers",
    phone: "530-555-0199",
    rating: 4.7,
    cropSpecialties: "Stone Fruits, Vine Tomatoes, Sweet Peppers",
    farmSize: "120 Acres",
    certifications: "GlobalGAP Certified, USDA Organic",
    harvestCalendar: "Summer-Autumn: Peaches, Plums & Tomatoes"
  },
  {
    id: "user-buyer-1",
    name: "Benjamin Vance",
    email: "buyer@kenu.com",
    role: "buyer",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
    organization: "Metro Premium Grocers",
    phone: "916-555-0111",
    rating: 4.8,
    buyerType: "Retail",
    deliveryInstructions: "Arrive at Loading Dock 4 at rear. Press buzzer 4B.",
    paymentMethod: "Net 30 ACH"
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
    driverLicenseClass: "CDL Class A",
    insuranceDetails: "Liberty Mutual Transit Policy #TRANS-901A",
    refrigerated: true
  },
  {
    id: "user-driver-2",
    name: "Sarah Jenkins",
    email: "sarah.driver@kenu.com",
    role: "driver",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150",
    organization: "Jenkins Cold Transport",
    phone: "916-555-0182",
    rating: 4.6,
    vehicleType: "Heavy Duty Flatbed",
    vehicleCapacity: "5.0 Tons",
    licensePlate: "CA-887B-SJ",
    availabilityStatus: "available",
    driverLicenseClass: "CDL Class B",
    insuranceDetails: "Progressive Commercial #PC-552-887B",
    refrigerated: false
  }
];

let products: Product[] = [
  {
    id: "prod-1",
    name: "Organic Heirloom Tomatoes",
    category: "Vegetables",
    farmerId: "user-farmer-1",
    farmerName: "Woodland Organic Farm",
    description: "Picked fresh at sunrise. Rich in flavor, perfect for salads, sauces, and retail display. Grown using organic methodologies without chemical pesticides.",
    price: 3.50,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400",
    quantityAvailable: 450,
    rating: 4.8
  },
  {
    id: "prod-2",
    name: "Sweet Yellow Sweetcorn",
    category: "Vegetables",
    farmerId: "user-farmer-1",
    farmerName: "Woodland Organic Farm",
    description: "Plump, sugary-sweet gold ears. Excellent yield quality. Hand-picked and pre-cooled.",
    price: 0.82,
    unit: "ear",
    image: "https://images.unsplash.com/photo-1551754655-cd27e38d20f6?auto=format&fit=crop&q=80&w=400",
    quantityAvailable: 1200,
    rating: 4.9
  },
  {
    id: "prod-3",
    name: "Premium Honey Crisp Apples",
    category: "Fruits",
    farmerId: "user-farmer-2",
    farmerName: "Green Slopes Growers",
    description: "Juicy, crisp, with the perfect balancing crunch and tang. Ideal cosmetic condition for premium buyers.",
    price: 2.10,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=400",
    quantityAvailable: 800,
    rating: 4.7
  },
  {
    id: "prod-4",
    name: "Wildflower Alfalfa Honey",
    category: "Pantry",
    farmerId: "user-farmer-1",
    farmerName: "Woodland Organic Farm",
    description: "Raw, unpasteurized honey harvested from our valley wildflower fields. Exceptional pure amber profile.",
    price: 8.50,
    unit: "jar",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=400",
    quantityAvailable: 150,
    rating: 5.0
  },
  {
    id: "prod-5",
    name: "Russet Baking Potatoes",
    category: "vegetables",
    farmerId: "user-farmer-2",
    farmerName: "Green Slopes Growers",
    description: "Well-sized Russet Burbank premium baking potatoes. Durable skins, low water content - perfect shelf life.",
    price: 0.90,
    unit: "lb",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=400",
    quantityAvailable: 3500,
    rating: 4.6
  }
];

let bookings: Booking[] = [
  {
    id: "book-1",
    productId: "prod-1",
    productName: "Organic Heirloom Tomatoes",
    quantity: 150,
    totalPrice: 525.00,
    buyerId: "user-buyer-1",
    buyerName: "Metro Premium Grocers",
    farmerId: "user-farmer-1",
    farmerName: "Woodland Organic Farm",
    driverId: "user-driver-1",
    driverName: "Marcus Miller",
    status: "in_transit",
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(), // 4h ago
    deliveryFee: 45.00,
    origin: LOCATIONS.woodlandFarm,
    destination: LOCATIONS.metroMarket,
    currentCoord: { lat: 38.6124, lng: -121.5815 }, // Driving on I-80 towards town
    trackingSteps: [
      { name: "Order Placed", description: "Product purchased & logistics request generated.", lat: LOCATIONS.woodlandFarm.lat, lng: LOCATIONS.woodlandFarm.lng, timestamp: new Date(Date.now() - 4 * 3600000).toISOString() },
      { name: "Driver Accepted", description: "Marcus Miller has accepted delivery booking.", lat: LOCATIONS.woodlandFarm.lat, lng: LOCATIONS.woodlandFarm.lng, timestamp: new Date(Date.now() - 3.5 * 3600000).toISOString() },
      { name: "Produce Loaded", description: "Quality verified & loaded on Marcus' flatbed.", lat: LOCATIONS.woodlandFarm.lat, lng: LOCATIONS.woodlandFarm.lng, timestamp: new Date(Date.now() - 2 * 3600000).toISOString() },
      { name: "In Transit", description: "Dispatched from Woodland Farm, traveling via I-80 E.", lat: 38.6124, lng: -121.5815, timestamp: new Date(Date.now() - 1 * 3600000).toISOString() },
    ]
  }
];

let chats: ChatMessage[] = [
  {
    id: "msg-1",
    bookingId: "book-1",
    senderId: "user-farmer-1",
    senderName: "Arthur Pendelton",
    senderRole: "farmer",
    text: "The heirloom tomatoes look fantastic today. They are pre-chilled and secured in boxes of 25lbs.",
    timestamp: new Date(Date.now() - 3.3 * 3600000).toISOString()
  },
  {
    id: "msg-2",
    bookingId: "book-1",
    senderId: "user-driver-1",
    senderName: "Marcus Miller",
    senderRole: "driver",
    text: "Got it! Loading onto the temperature-controlled bay now. Heading out shortly.",
    timestamp: new Date(Date.now() - 3.1 * 3600000).toISOString()
  },
  {
    id: "msg-3",
    bookingId: "book-1",
    senderId: "user-buyer-1",
    senderName: "Benjamin Vance",
    senderRole: "buyer",
    text: "Great. Our receiving dock closes at 4 PM, let me know if you hit traffic on the causeway.",
    timestamp: new Date(Date.now() - 2.5 * 3600000).toISOString()
  }
];

let notifications: NotificationItem[] = [
  {
    id: "not-1",
    userId: "user-farmer-1",
    title: "New Booking Created",
    message: "Benjamin Vance representing Metro Premium Grocers ordered 150 lbs of Heirloom Tomatoes.",
    type: "success",
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    read: false
  },
  {
    id: "not-2",
    userId: "user-buyer-1",
    title: "Delivery Dispatched",
    message: "Your tomatoes are in transit and driving with Marcus Miller.",
    type: "info",
    timestamp: new Date(Date.now() - 1 * 3600000).toISOString(),
    read: false
  }
];

// Helper to generate a route between two coordinate points for mockup/simulation
function generateInterpolatedRoute(start: {lat:number, lng:number}, end: {lat:number, lng:number}, segments = 10) {
  const route = [];
  for (let i = 0; i <= segments; i++) {
    const ratio = i / segments;
    // Add minor curvature variance to make routing curves look realistic
    const amp = 0.015 * Math.sin(ratio * Math.PI);
    const lat = start.lat + (end.lat - start.lat) * ratio + amp;
    const lng = start.lng + (end.lng - start.lng) * ratio - amp;
    route.push({ lat, lng });
  }
  return route;
}

// ==========================================
// SIMULATION ENGINE (AUTO-TRAVEL FOR IN-TRANSIT VEHICLES)
// ==========================================
// Runs in the background on the server to push drivers forward incrementally, creating a live moving fleet!
setInterval(() => {
  bookings.forEach(b => {
    if (b.status === 'in_transit') {
      const origin = b.origin;
      const dest = b.destination;
      
      // Interpolate current position progress
      // We will shift current coords towards destination by ~5% per tick
      const current = b.currentCoord;
      const dLat = dest.lat - current.lat;
      const dLng = dest.lng - current.lng;
      const distance = Math.sqrt(dLat * dLat + dLng * dLng);
      
      if (distance < 0.005) {
        // Arrived at destination
        b.status = 'delivered';
        b.currentCoord = { lat: dest.lat, lng: dest.lng };
        
        // Push final tracking step
        b.trackingSteps?.push({
          name: "Delivered",
          description: "Shipment received at buyer location. Quality verification signed.",
          lat: dest.lat,
          lng: dest.lng,
          timestamp: new Date().toISOString()
        });
        
        // Send notification to buyer and farmer
        notifications.unshift({
          id: `not-sim-${Date.now()}-buyer`,
          userId: b.buyerId,
          title: "Order Delivered Successfully! 🎉",
          message: `${b.productName} (${b.quantity} item) delivery from ${b.driverName} has safely arrived!`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false
        });
        
        notifications.unshift({
          id: `not-sim-${Date.now()}-farmer`,
          userId: b.farmerId,
          title: "Shipment Delivered",
          message: `Your cargo of ${b.productName} was safely delivered by driver ${b.driverName}.`,
          type: "success",
          timestamp: new Date().toISOString(),
          read: false
        });

        // Driver automated final chat
        chats.push({
          id: `msg-sim-${Date.now()}`,
          bookingId: b.id,
          senderId: b.driverId || 'system',
          senderName: b.driverName || 'Driver',
          senderRole: 'driver',
          text: `Delivery completed! Signed. Appreciate your partnership on Kenu!`,
          timestamp: new Date().toISOString()
        });
      } else {
        // Move towards destination
        // Take a step of 7% towards the target
        const stepRatio = 0.07;
        const wiggleLat = 0.001 * (Math.random() - 0.5); // minor drift to look active
        const wiggleLng = 0.001 * (Math.random() - 0.5);
        b.currentCoord = {
          lat: current.lat + dLat * stepRatio + wiggleLat,
          lng: current.lng + dLng * stepRatio + wiggleLng
        };
        
        // Add occasionally dynamic chat messages or logs
        if (Math.random() < 0.22) {
          const landmarks = ["the causeway bridge", "the main warehouse turning lane", "highway on-ramp", "county border line", "rest stop"];
          const landmark = landmarks[Math.floor(Math.random() * landmarks.length)];
          
          chats.push({
            id: `msg-sim-intransit-${Date.now()}`,
            bookingId: b.id,
            senderId: b.driverId || 'system',
            senderName: b.driverName || 'Driver',
            senderRole: 'driver',
            text: `Updating route progress: passing ${landmark}. Truck temperature holds steady at 38°F. On schedule!`,
            timestamp: new Date().toISOString()
          });
        }
      }
    }
  });
}, 11000); // Check and advance active transports every 11 seconds

// ==========================================
// REST API ROUTES
// ==========================================

// Authentication & Users APIs
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (user) {
    res.json({ success: true, user });
  } else {
    // Create lazy mockup user of requesting role if not found to ensure smooth demo logins
    const splitEmail = email.split('@');
    const name = splitEmail[0].charAt(0).toUpperCase() + splitEmail[0].slice(1);
    const domain = splitEmail[1] || 'kenu.com';
    let role: UserRole = 'buyer';
    let organization = 'Local Crop Buyers';
    
    if (email.includes('farmer')) {
      role = 'farmer';
      organization = `${name} Valley Orchards`;
    } else if (email.includes('driver')) {
      role = 'driver';
      organization = `${name} Trucking Logistics`;
    }
    
    const newUser: User = {
      id: `user-lazy-${Date.now()}`,
      name,
      email,
      role,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150`,
      organization,
      phone: "916-555-0100",
      rating: 5.0,
      ...(role === 'driver' ? {
        vehicleType: "Standard Box Truck",
        vehicleCapacity: "1.5 Tons",
        licensePlate: "TEMP-BOX",
        availabilityStatus: "available"
      } : {})
    };
    users.push(newUser);
    res.json({ success: true, user: newUser });
  }
});

// Social Login (Google and Facebook) Auth APIs
app.post('/api/auth/social-login', (req, res) => {
  const { email, name, avatar, provider } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required for social login authentication." });
  }

  let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!user) {
    const defaultOrg = provider === 'facebook' 
      ? 'Facebook Cooperative Partner' 
      : 'Google Cooperative Partner';
    
    user = {
      id: `user-social-${Date.now()}`,
      name: name || email.split('@')[0],
      email: email,
      role: 'buyer', // Default new signed-in social users to buyer; they can update to driver or farmer in profile
      avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
      organization: defaultOrg,
      phone: "916-555-0100",
      rating: 5.0
    };
    users.push(user);
  }
  
  res.json({ success: true, user });
});

// Update Profile
app.put('/api/auth/profile', (req, res) => {
  const { 
    id, name, organization, phone, avatar, 
    vehicleType, vehicleCapacity, licensePlate, availabilityStatus,
    driverLicenseClass, insuranceDetails, refrigerated,
    cropSpecialties, farmSize, certifications, harvestCalendar,
    buyerType, deliveryInstructions, paymentMethod,
    adminLevel, monitoredZones
  } = req.body;
  const idx = users.findIndex(u => u.id === id);
  if (idx !== -1) {
    users[idx] = { 
      ...users[idx], 
      name, 
      organization, 
      phone: phone !== undefined ? phone : users[idx].phone, 
      avatar: avatar || users[idx].avatar,
      vehicleType: vehicleType !== undefined ? vehicleType : users[idx].vehicleType,
      vehicleCapacity: vehicleCapacity !== undefined ? vehicleCapacity : users[idx].vehicleCapacity,
      licensePlate: licensePlate !== undefined ? licensePlate : users[idx].licensePlate,
      availabilityStatus: availabilityStatus !== undefined ? availabilityStatus : users[idx].availabilityStatus,
      driverLicenseClass: driverLicenseClass !== undefined ? driverLicenseClass : users[idx].driverLicenseClass,
      insuranceDetails: insuranceDetails !== undefined ? insuranceDetails : users[idx].insuranceDetails,
      refrigerated: refrigerated !== undefined ? refrigerated : users[idx].refrigerated,
      cropSpecialties: cropSpecialties !== undefined ? cropSpecialties : users[idx].cropSpecialties,
      farmSize: farmSize !== undefined ? farmSize : users[idx].farmSize,
      certifications: certifications !== undefined ? certifications : users[idx].certifications,
      harvestCalendar: harvestCalendar !== undefined ? harvestCalendar : users[idx].harvestCalendar,
      buyerType: buyerType !== undefined ? buyerType : users[idx].buyerType,
      deliveryInstructions: deliveryInstructions !== undefined ? deliveryInstructions : users[idx].deliveryInstructions,
      paymentMethod: paymentMethod !== undefined ? paymentMethod : users[idx].paymentMethod,
      adminLevel: adminLevel !== undefined ? adminLevel : users[idx].adminLevel,
      monitoredZones: monitoredZones !== undefined ? monitoredZones : users[idx].monitoredZones,
    };
    res.json({ success: true, user: users[idx] });
  } else {
    res.status(404).json({ error: "User profile context not found." });
  }
});

// Products/Produce listings
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/api/products', (req, res) => {
  const { name, category, farmerId, farmerName, description, price, unit, image, quantityAvailable } = req.body;
  if (!name || !price || !farmerId) {
    return res.status(400).json({ error: "Required details including farmer identifier, name, and unit price are missing." });
  }
  
  const defaultImages: Record<string, string> = {
    Vegetables: "https://images.unsplash.com/photo-1566385101042-1a0104524c66?auto=format&fit=crop&q=80&w=400",
    Fruits: "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&q=80&w=400",
    Pantry: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=400",
    Dairy: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=400",
    Grains: "https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&q=80&w=400"
  };

  const newProduct: Product = {
    id: `prod-${Date.now()}`,
    name,
    category: category || "Vegetables",
    farmerId,
    farmerName: farmerName || "Sustained Valley Partner",
    description: description || "Fresh farm products cultivated under strict ecological logistics standards.",
    price: parseFloat(price),
    unit: unit || "box",
    image: image || defaultImages[category] || "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=400",
    quantityAvailable: parseInt(quantityAvailable) || 100,
    rating: 5.0
  };
  
  products.unshift(newProduct);
  
  // Alert all potential buyers
  users.filter(u => u.role === 'buyer').forEach(b => {
    notifications.unshift({
      id: `not-prod-${Date.now()}-${b.id}`,
      userId: b.id,
      title: "New Farm Produce Listed 🥬",
      message: `${farmerName} uploaded ${name} at $${price}/${unit}. Quantities limited!`,
      type: "info",
      timestamp: new Date().toISOString(),
      read: false
    });
  });

  res.json({ success: true, product: newProduct });
});

// Bookings & Logistics Orders APIs
app.get('/api/bookings', (req, res) => {
  const { userId, role } = req.query;
  if (!userId) {
    return res.json(bookings);
  }
  
  if (role === 'farmer') {
    res.json(bookings.filter(b => b.farmerId === userId));
  } else if (role === 'buyer') {
    res.json(bookings.filter(b => b.buyerId === userId));
  } else if (role === 'driver') {
    res.json(bookings.filter(b => b.driverId === userId || b.status === 'pending'));
  } else {
    res.json(bookings);
  }
});

app.post('/api/bookings', (req, res) => {
  const { productId, quantity, buyerId, buyerName, farmAddressId, marketAddressId } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Target agricultural produce item not found." });
  }

  if (product.quantityAvailable < quantity) {
    return res.status(400).json({ error: `Insufficient inventory. Only ${product.quantityAvailable} units remaining.` });
  }

  // Draw geolocation bounds
  const farmerContact = users.find(u => u.id === product.farmerId);
  const origin: LocationInfo = LOCATIONS[farmAddressId as keyof typeof LOCATIONS] || LOCATIONS.woodlandFarm;
  const destination: LocationInfo = LOCATIONS[marketAddressId as keyof typeof LOCATIONS] || LOCATIONS.metroMarket;

  // Retrieve buyer details for role-specific integration
  const buyerUser = users.find(u => u.id === buyerId);
  const buyerDeliveryInstructions = buyerUser?.deliveryInstructions || "";
  const paymentMethod = buyerUser?.paymentMethod || "Net 30 ACH";
  // Mandate refrigeration for perishables Category
  const refrigeratedRequired = ['vegetables', 'fruits', 'dairy'].includes((product.category || '').toLowerCase());

  const currentPrice = product.price * quantity;
  const deliveryFee = 35.00 + (quantity * 0.12);

  const newBooking: Booking = {
    id: `book-${Date.now()}`,
    productId: product.id,
    productName: product.name,
    quantity,
    totalPrice: currentPrice,
    buyerId,
    buyerName,
    farmerId: product.farmerId,
    farmerName: product.farmerName,
    status: 'pending',
    createdAt: new Date().toISOString(),
    deliveryFee,
    origin,
    destination,
    currentCoord: { lat: origin.lat, lng: origin.lng },
    buyerDeliveryInstructions,
    paymentMethod,
    refrigeratedRequired,
    trackingSteps: [
      { name: "Order Placed", description: "Vegetables order checkout completed. Requesting driver pick-up.", lat: origin.lat, lng: origin.lng, timestamp: new Date().toISOString() }
    ]
  };

  // Deduct quantity from catalog
  product.quantityAvailable -= quantity;
  bookings.unshift(newBooking);

  // Notify Farmer of booking placement
  notifications.unshift({
    id: `not-bk-${Date.now()}-farmer`,
    userId: product.farmerId,
    title: "New Order Booked! ✨",
    message: `${buyerName} booked an order of ${quantity} ${product.unit} of ${product.name}. Choose logistics partner.`,
    type: "success",
    timestamp: new Date().toISOString(),
    read: false
  });

  // Notify Drivers of cargo needing transport job
  users.filter(u => u.role === 'driver').forEach(drv => {
    notifications.unshift({
      id: `not-bk-${Date.now()}-${drv.id}`,
      userId: drv.id,
      title: "New Cargo Dispatch Available 🚚",
      message: `A load of ${product.name} is ready at ${origin.address} going to ${destination.address}.`,
      type: "info",
      timestamp: new Date().toISOString(),
      read: false
    });
  });

  res.json({ success: true, booking: newBooking });
});

// Drivers accept jobs or alter booking transit status
app.patch('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  const { status, driverId, driverName } = req.body;
  const booking = bookings.find(b => b.id === id);
  
  if (!booking) {
    return res.status(404).json({ error: "Logistics booking not found." });
  }

  if (driverId && !booking.driverId) {
    booking.driverId = driverId;
    booking.driverName = driverName;
  }

  const prevStatus = booking.status;
  booking.status = status;
  
  let stepName = "Order Updated";
  let stepDesc = `Shipment status modified to: ${status}`;

  if (status === 'accepted') {
    stepName = "Driver Assigned";
    stepDesc = `${driverName} is navigating to ${booking.origin.address} to load cargo.`;
    
    // Auto systems chat
    chats.push({
      id: `msg-sys-${Date.now()}`,
      bookingId: booking.id,
      senderId: driverId || 'system',
      senderName: driverName || 'Driver',
      senderRole: 'driver',
      text: `Hello! I have accepted your load transport assignment and am gearing up to head to ${booking.farmerName}. See you soon!`,
      timestamp: new Date().toISOString()
    });

    notifications.unshift({
      id: `not-bk-${Date.now()}-buyer`,
      userId: booking.buyerId,
      title: "Cargo Driver Dispatched",
      message: `Driver ${driverName} is headed to pick up your organic order of ${booking.productName}.`,
      type: "info",
      timestamp: new Date().toISOString(),
      read: false
    });

  } else if (status === 'picked_up') {
    stepName = "Produce Loaded";
    stepDesc = `Produce loaded safely and temperatures checked on delivery vehicle.`;
    
    chats.push({
      id: `msg-sys-${Date.now()}`,
      bookingId: booking.id,
      senderId: booking.farmerId,
      senderName: booking.farmerName,
      senderRole: 'farmer',
      text: `Shipment is loaded. Cold-chain seal locks engaged. Travel safely!`,
      timestamp: new Date().toISOString()
    });
  } else if (status === 'in_transit') {
    stepName = "In Transit";
    stepDesc = `Cargo running en route via national interstate grid. Track map active.`;
    
    chats.push({
      id: `msg-sys-${Date.now()}`,
      bookingId: booking.id,
      senderId: booking.driverId || 'driver',
      senderName: booking.driverName || 'Driver',
      senderRole: 'driver',
      text: `I've started driving towards the buyer's distribution hub. Map tracking is now live!`,
      timestamp: new Date().toISOString()
    });
  } else if (status === 'delivered') {
    stepName = "Cargo Delivered";
    stepDesc = `Safely received, unloaded and cataloged at destination warehouse.`;
  }

  booking.trackingSteps?.push({
    name: stepName,
    description: stepDesc,
    lat: booking.currentCoord.lat,
    lng: booking.currentCoord.lng,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, booking });
});

// Chats endpoint
app.get('/api/bookings/:id/messages', (req, res) => {
  const { id } = req.params;
  res.json(chats.filter(c => c.bookingId === id));
});

app.post('/api/bookings/:id/messages', (req, res) => {
  const { id } = req.params;
  const { senderId, senderName, senderRole, text } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Message text is empty." });
  }

  const newMsg: ChatMessage = {
    id: `msg-${Date.now()}`,
    bookingId: id,
    senderId,
    senderName,
    senderRole,
    text,
    timestamp: new Date().toISOString()
  };

  chats.push(newMsg);

  // Broadcast Notification alerts to other participants in booking
  const b = bookings.find(bk => bk.id === id);
  if (b) {
    const participants = [b.buyerId, b.farmerId, b.driverId].filter(uid => uid && uid !== senderId);
    participants.forEach(pId => {
      if (pId) {
        notifications.unshift({
          id: `not-chat-${Date.now()}-${pId}`,
          userId: pId,
          title: `New Message from ${senderName}`,
          message: text.length > 50 ? `${text.slice(0, 50)}...` : text,
          type: "info",
          timestamp: new Date().toISOString(),
          read: false
        });
      }
    });
  }

  res.json({ success: true, message: newMsg });
});

// Notifications
app.get('/api/notifications', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.json(notifications);
  res.json(notifications.filter(n => n.userId === userId));
});

app.patch('/api/notifications/read', (req, res) => {
  const { userId } = req.body;
  notifications.forEach(n => {
    if (n.userId === userId) n.read = true;
  });
  res.json({ success: true });
});

// Admin dashboard analytical metrics endpoint
app.get('/api/admin/metrics', (req, res) => {
  const totalSales = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const totalLogistics = bookings.reduce((sum, b) => sum + b.deliveryFee, 0);
  
  res.json({
    metrics: {
      totalSales,
      totalOrders: bookings.length,
      totalProducts: products.length,
      activeDeliveries: bookings.filter(b => b.status === 'in_transit').length,
      completedDeliveries: bookings.filter(b => b.status === 'delivered').length,
      totalDrivers: users.filter(u => u.role === 'driver').length,
    },
    bookingsByStatus: {
      pending: bookings.filter(b => b.status === 'pending').length,
      accepted: bookings.filter(b => b.status === 'accepted').length,
      picked_up: bookings.filter(b => b.status === 'picked_up').length,
      in_transit: bookings.filter(b => b.status === 'in_transit').length,
      delivered: bookings.filter(b => b.status === 'delivered').length,
    }
  });
});

// ==========================================
// GEMINI AI INTEGRATION
// ==========================================

const apiKey = process.env.GEMINI_API_KEY;
const isKeyConfigured = apiKey && apiKey !== 'MY_GEMINI_API_KEY';

function getMockResponse(message: string, user: any): string {
  const msg = message.toLowerCase();
  
  if (user.role === 'farmer') {
    if (msg.includes('description') || msg.includes('draft') || msg.includes('write')) {
      return `✨ **Recommended Crop Description (Cooperative Template):**
"Organically grown in the fertile soils of Northern California. Harvested daily at dawn to guarantee absolute freshness and maximum shelf life. Perfect for premium retail stands, restaurant kitchens, and direct-to-consumer distributors. Packaged securely under cooperative cold-chain guidelines."

*Tip: Feel free to adjust the details to fit your specific variety!*`;
    }
    if (msg.includes('price') || msg.includes('pricing') || msg.includes('cost') || msg.includes('suggest')) {
      return `💡 **Pricing Recommendation:**
Based on the current cooperative market:
- **Premium Organic Varieties**: Recommend listing at **$2.50 - $4.00 per lb** (reflecting a 15% regional organic premium).
- **Standard Commodities**: Recommend listing at **$0.90 - $1.80 per unit/lb** to ensure high inventory turnover.
- **Current active listings in hub**: We have russet potatoes at $0.90/lb, honey at $8.50/jar, and heirloom tomatoes at $3.50/lb.`;
    }
    if (msg.includes('bookings') || msg.includes('orders') || msg.includes('sales')) {
      const active = bookings.filter(b => b.farmerId === user.id);
      if (active.length === 0) return `📋 You have no active sales bookings on the platform at the moment. When a buyer places an order, you'll see it here!`;
      return `📋 **Your Active Bookings:**
${active.map(b => `- **Booking #${b.id.slice(-6).toUpperCase()}**: ${b.productName} (${b.quantity} units, status: **${b.status}**)`).join('\n')}
Make sure to click "Confirm Loaded" in your dashboard once the driver arrives and loads the cargo.`;
    }
  }

  if (user.role === 'buyer') {
    if (msg.includes('fruits') || msg.includes('vegetables') || msg.includes('crop') || msg.includes('buy') || msg.includes('catalog') || msg.includes('available')) {
      return `🛒 **Available Harvests in Catalog:**
${products.map(p => `- **${p.name}** at $${p.price.toFixed(2)}/${p.unit} (Farmer: ${p.farmerName}, ${p.quantityAvailable} units left)`).join('\n')}
You can book a dispatch order directly from the "Browse Harvests" feed.`;
    }
    if (msg.includes('bookings') || msg.includes('orders') || msg.includes('status')) {
      const active = bookings.filter(b => b.buyerId === user.id);
      if (active.length === 0) return `🛒 You haven't booked any orders yet. Navigate to the marketplace to place your first dispatch order.`;
      return `🛒 **Your Active Orders:**
${active.map(b => `- **Order #${b.id.slice(-6).toUpperCase()}**: ${b.productName} (Status: **${b.status}**, Assigned Driver: ${b.driverName || 'Finding Driver...'})`).join('\n')}`;
    }
  }

  if (user.role === 'driver') {
    if (msg.includes('check') || msg.includes('safety') || msg.includes('truck')) {
      return `🚚 **Driver Cargo Safety Checklist:**
1. **Pre-trip inspection**: Check tires, fluid levels, brakes, and headlights.
2. **Cold-chain integrity**: Calibrate temperature control to **36°F - 40°F** for perishables (vegetables/fruits).
3. **Load distribution**: Ensure crates are secured with ratchet straps to prevent shifting on I-80.
4. **License verification**: Keep CDL credentials and commercial insurance certificate in the glove compartment.`;
    }
    if (msg.includes('jobs') || msg.includes('routes') || msg.includes('available')) {
      const available = bookings.filter(b => b.status === 'pending');
      if (available.length === 0) return `🚚 All cooperative dispatches are currently covered. Check back in a few minutes!`;
      return `🚚 **Available Dispatch Opportunities:**
${available.map(b => `- **Load #${b.id.slice(-6).toUpperCase()}**: ${b.productName} (${b.quantity} items) from ${b.farmerName} to ${b.buyerName} (Offered Fee: $${b.deliveryFee.toFixed(2)})`).join('\n')}`;
    }
  }

  if (user.role === 'admin') {
    if (msg.includes('summary') || msg.includes('financial') || msg.includes('trend') || msg.includes('metric') || msg.includes('growth')) {
      const totalSales = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
      const totalLogistics = bookings.reduce((sum, b) => sum + b.deliveryFee, 0);
      return `📊 **Cooperative Financial Growth Summary:**
- **Gross Produce Turnover**: $${totalSales.toFixed(2)}
- **Logistics Transport Fees**: $${totalLogistics.toFixed(2)}
- **Total Orders Logged**: ${bookings.length}
- **Active Deliveries (In Transit)**: ${bookings.filter(b => b.status === 'in_transit').length}
- **Registered Produce Varieties**: ${products.length}
- **Drivers Active**: ${users.filter(u => u.role === 'driver').length}`;
    }
  }

  return `🤖 Hello! I am the **Kenu AI Logistics Copilot**.
I have live access to the Kenu Cooperative database.
Here is what you can ask me:
- **Farmers**: "Recommend pricing for tomatoes", "Draft a crop description", or "Show my active bookings".
- **Buyers**: "Show available crops" or "Check order status".
- **Drivers**: "Show safety checklist" or "Show available jobs".
- **Admins**: "Summarize platform performance".`;
}

app.post('/api/ai/chat', async (req, res) => {
  const { message, history, user } = req.body;
  if (!message || !user) {
    return res.status(400).json({ error: "Missing required query parameters: message or user context." });
  }

  // Define system instruction context
  const systemInstruction = `You are "Kenu Coop AI Navigator", the smart logistics and cooperative agricultural copilot for the Kenu Logistics Hub platform.
Your purpose is to assist users (Farmers, Buyers, Drivers, and Admin) in managing crops, order checkouts, cargo transportation, and system metrics.

Current User Profile:
- Name: ${user.name}
- Role: ${user.role}
- Organization: ${user.organization}
${user.role === 'farmer' ? `- Crop Specialties: ${user.cropSpecialties || 'None'}\n- Farm Size: ${user.farmSize || 'N/A'}` : ''}
${user.role === 'driver' ? `- Vehicle: ${user.vehicleType || 'N/A'} (Capacity: ${user.vehicleCapacity || 'N/A'}, Plate: ${user.licensePlate || 'N/A'})\n- Refrigeration Support: ${user.refrigerated ? 'Yes' : 'No'}` : ''}
${user.role === 'buyer' ? `- Buyer Type: ${user.buyerType || 'Retail'}\n- Delivery Instructions: ${user.deliveryInstructions || 'None'}` : ''}
${user.role === 'admin' ? `- Clearance Rank: ${user.adminLevel || 'Super Admin'}\n- Monitored Zones: ${user.monitoredZones || 'All regions'}` : ''}

Platform Real-time Context:
- Registered Crops Catalog Count: ${products.length}
- Current Active Bookings Count: ${bookings.length}
- Products currently available:
${products.map(p => `  * ${p.name} ($${p.price}/${p.unit}, by ${p.farmerName}, ${p.quantityAvailable} available in category ${p.category})`).join('\n')}

- Active Bookings / Route status:
${bookings.map(b => `  * Booking #${b.id.slice(-6).toUpperCase()}: ${b.productName} (${b.quantity} units, total $${b.totalPrice}). Route: ${b.origin.address.split(',')[0]} -> ${b.destination.address.split(',')[0]}. Status: ${b.status}. Assigned Driver: ${b.driverName || 'None'}.`).join('\n')}

Respond tone:
Be professional, warm, cooperative, concise, and focused on helping the user run their business or transit operations. Use short bullet points where appropriate. If asked to draft a product description or a route update, output it ready to copy. Do not add conversational fluff at the beginning or end unless it directly answers the user query.`;

  if (!isKeyConfigured) {
    const reply = getMockResponse(message, user);
    return res.json({ reply, isMock: true });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const contents = [
      ...history.map((h: any) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text, isMock: false });
  } catch (err: any) {
    console.error("Gemini API call failed:", err);
    const reply = getMockResponse(message, user);
    res.json({ reply, isMock: true, error: err.message });
  }
});

// Trigger route coordinates simulation manually (for testing tracking speedup)
app.post('/api/simulation/advance-all', (req, res) => {
  let actionsCount = 0;
  bookings.forEach(b => {
    if (b.status === 'in_transit') {
      const dest = b.destination;
      const current = b.currentCoord;
      const dLat = dest.lat - current.lat;
      const dLng = dest.lng - current.lng;
      
      // Advance by 20%
      b.currentCoord = {
        lat: current.lat + dLat * 0.20,
        lng: current.lng + dLng * 0.20
      };
      
      actionsCount++;
    }
  });
  res.json({ success: true, processedBuses: actionsCount });
});

// ==========================================
// VITE DEV / PRODUCTION INTEGRATION
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA Fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Kenu Server] Running on http://0.0.0.0:${PORT} under NODE_ENV=${process.env.NODE_ENV}`);
  });
}

startServer();
