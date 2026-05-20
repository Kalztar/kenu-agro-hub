export type UserRole = 'farmer' | 'buyer' | 'driver' | 'admin';

export interface LocationInfo {
  lat: number;
  lng: number;
  address: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  organization: string;
  phone?: string;
  rating?: number;
  
  // Driver detailed fields
  vehicleType?: string;
  vehicleCapacity?: string;
  licensePlate?: string;
  availabilityStatus?: 'available' | 'on_delivery' | 'offline';
  driverLicenseClass?: string;  // e.g., Class A, Class B, Class C
  insuranceDetails?: string;    // e.g., Carrier & Policy Number
  refrigerated?: boolean;       // Support for cold transport chain

  // Farmer detailed fields
  cropSpecialties?: string;     // e.g., "Vine Tomatoes, Strawberries, Organic Kale"
  farmSize?: string;            // e.g., "150 Acres"
  certifications?: string;      // e.g., "USDA Organic, GAP Certified"
  harvestCalendar?: string;     // e.g., "May-Sept: Soft Berries, Oct-Dec: Squashes"

  // Buyer detailed fields
  buyerType?: 'Retail' | 'Restaurant' | 'Wholesale' | 'Cooperative' | 'Individual';
  deliveryInstructions?: string; // e.g., "Dock 2 in the back alley, ring bell"
  paymentMethod?: string;        // e.g., "Net 30 ACH", "Credit Card", "Cooperative Credit Line"

  // Admin detailed fields
  adminLevel?: 'Super Admin' | 'Logistics Coordinator' | 'Operations Manager';
  monitoredZones?: string;      // e.g., "Sacramento Metro, Yolo County, Auburn Corridor"
}

export interface Product {
  id: string;
  name: string;
  category: string;
  farmerId: string;
  farmerName: string;
  description: string;
  price: number;
  unit: string;
  image: string;
  quantityAvailable: number;
  rating?: number;
}

export interface Booking {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  buyerId: string;
  buyerName: string;
  farmerId: string;
  farmerName: string;
  driverId?: string;
  driverName?: string;
  status: 'pending' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';
  createdAt: string;
  deliveryFee: number;
  origin: LocationInfo;
  destination: LocationInfo;
  currentCoord: {
    lat: number;
    lng: number;
  };
  trackingSteps?: {
    name: string;
    description: string;
    lat: number;
    lng: number;
    timestamp?: string;
  }[];
  
  // Custom dispatcher parameters saved at checkout
  buyerDeliveryInstructions?: string;
  paymentMethod?: string;
  refrigeratedRequired?: boolean;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'urgent' | 'success' | 'info';
  timestamp: string;
  read: boolean;
}
