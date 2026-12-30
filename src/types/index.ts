export type Role = 'customer' | 'merchant' | 'driver' | 'admin';

/** Shared by merchant and driver accounts. */
export type AccountStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

/** Money is always a whole number of cents, so totals never pick up rounding errors. */
export type Cents = number;

export interface Address {
  street: string;
  suburbId: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  address?: Address;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  active: boolean;
}

export interface Suburb {
  id: string;
  name: string;
  /** Approximate centre of the suburb. */
  lat: number;
  lng: number;
}

export interface DayHours {
  closed: boolean;
  open: string;
  close: string;
}

/** Index 0 is Sunday, matching Date.getDay(). */
export type WeekHours = DayHours[];

export interface DemoBankDetails {
  bank: string;
  accountHolder: string;
  accountNumber: string;
}

/** Only the name of a chosen file is kept. Nothing is uploaded. */
export interface DemoDocument {
  kind: string;
  fileName: string;
}

export interface StorefrontStyle {
  wall: string;
  awning: string;
  parapet: 'step' | 'curve' | 'peak' | 'fin' | 'flat';
}

export interface Business {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  email: string;
  phone: string;
  categoryId: string;
  address: Address;
  deliverySuburbIds: string[];
  description: string;
  bank: DemoBankDetails;
  documents: DemoDocument[];
  hours: WeekHours;
  /** The merchant's own on/off switch, separate from opening hours. */
  acceptingOrders: boolean;
  prepMinutes: number;
  status: AccountStatus;
  statusReason?: string;
  style: StorefrontStyle;
  createdAt: string;
}

export interface ProductImage {
  /** A drawing from components/ProductArt, used when there is no photo. */
  art: string;
  tint: string;
  /** Small photo chosen by the merchant, stored as a data URL. */
  photo?: string;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  description: string;
  section: string;
  priceCents: Cents;
  available: boolean;
  image: ProductImage;
}

export type CheckStatus = 'not_submitted' | 'submitted' | 'verified';
export type VehicleType = 'motorbike' | 'scooter' | 'car' | 'bakkie';

export interface Driver {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email: string;
  suburbId: string;
  vehicleType: VehicleType;
  vehicleRegistration: string;
  licenceStatus: CheckStatus;
  insuranceStatus: CheckStatus;
  available: boolean;
  status: AccountStatus;
  statusReason?: string;
  createdAt: string;
}

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'driver_assigned'
  | 'collected'
  | 'delivered'
  | 'rejected'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  unitPriceCents: Cents;
  quantity: number;
  image: ProductImage;
}

export interface OrderEvent {
  status: OrderStatus;
  at: string;
  by: Role | 'simulation';
  note?: string;
}

/** Worked out once, when the order is placed. Later price changes never alter it. */
export interface OrderFinancials {
  distanceKm: number;
  subtotalCents: Cents;
  deliveryFeeCents: Cents;
  platformFeeCents: Cents;
  totalCents: Cents;
  commissionRate: number;
  commissionCents: Cents;
  merchantNetCents: Cents;
  driverPayoutCents: Cents;
  deliveryMarginCents: Cents;
}

export interface Order {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  businessId: string;
  businessName: string;
  collectionAddress: Address;
  deliveryAddress: Address;
  instructions: string;
  items: OrderItem[];
  money: OrderFinancials;
  paymentMethod: 'demo_card' | 'demo_eft';
  status: OrderStatus;
  driverId?: string;
  driverName?: string;
  declinedByDriverIds: string[];
  events: OrderEvent[];
  createdAt: string;
}

export interface DeliveryTier {
  upToKm: number;
  feeCents: Cents;
}

export interface Settings {
  deliveryTiers: DeliveryTier[];
  commissionRate: number;
  platformFeeCents: Cents;
  /** Share of the delivery fee paid to the driver. The platform keeps the rest. */
  driverShareRate: number;
  /** Off in the demo, so orders can be tried at any time of day. */
  enforceOpeningHours: boolean;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface Cart {
  businessId: string | null;
  lines: CartLine[];
}

export interface Database {
  users: User[];
  businesses: Business[];
  products: Product[];
  drivers: Driver[];
  orders: Order[];
  categories: Category[];
  settings: Settings;
}

export type CollectionName = Exclude<keyof Database, 'settings'>;
