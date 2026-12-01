export type Role = "DONOR" | "NGO" | "VOLUNTEER" | "ADMIN";
export type UserStatus = "PENDING" | "ACTIVE" | "REJECTED" | "DEACTIVATED";
export type Category = "PREPARED" | "PRODUCE" | "BAKERY" | "DAIRY" | "PACKAGED" | "OTHER";
export type ListingStatus = "AVAILABLE" | "FULLY_RESERVED" | "EXPIRED" | "WITHDRAWN";
export type RequestStatus = "PENDING" | "APPROVED" | "DECLINED" | "CANCELLED" | "CLOSED" | "COMPLETED";
export type DeliveryStatus = "OPEN" | "CLAIMED" | "PICKED_UP" | "DELIVERED" | "CANCELLED";
export type Fulfilment = "SELF_PICKUP" | "VOLUNTEER_DELIVERY";

export const CATEGORIES: Category[] = ["PREPARED", "PRODUCE", "BAKERY", "DAIRY", "PACKAGED", "OTHER"];

export interface User {
  id: string;
  email: string;
  role: Role;
  status: UserStatus;
  org_name: string | null;
  contact_name: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
}

export interface Listing {
  id: string;
  donor_id: string;
  title: string;
  description: string | null;
  category: Category;
  quantity_total: number;
  quantity_reserved: number;
  quantity_remaining: number;
  unit: string;
  expiry_at: string;
  pickup_address: string;
  pickup_window_start: string;
  pickup_window_end: string;
  allergen_notes: string;
  status: ListingStatus;
  created_at: string;
  expiring_soon: boolean;
  donor_name: string | null;
}

export interface ListingInput {
  title: string;
  description?: string;
  category: Category;
  quantity_total: number;
  unit: string;
  expiry_at: string;
  pickup_address: string;
  pickup_window_start: string;
  pickup_window_end: string;
  allergen_notes: string;
}

export interface DonationRequest {
  id: string;
  listing_id: string;
  ngo_id: string;
  quantity: number;
  fulfilment: Fulfilment;
  dropoff_address: string | null;
  status: RequestStatus;
  pickup_time: string | null;
  decline_reason: string | null;
  completed_at: string | null;
  created_at: string;
  listing_title: string | null;
  listing_unit: string | null;
  listing_category: Category | null;
  pickup_address: string | null;
  ngo_name: string | null;
  donor_name: string | null;
  delivery_status: DeliveryStatus | null;
  volunteer_name: string | null;
}

export interface DeliveryTask {
  id: string;
  request_id: string;
  status: DeliveryStatus;
  volunteer_id: string | null;
  claimed_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  listing_title: string;
  category: Category;
  quantity: number;
  unit: string;
  allergen_notes: string;
  pickup_address: string;
  dropoff_address: string | null;
  pickup_time: string | null;
  expiry_at: string;
  donor_name: string;
  ngo_name: string;
}

export interface HistoryItem {
  id: string;
  request_id: string;
  listing_title: string;
  category: Category;
  quantity: number;
  unit: string;
  final_status: RequestStatus;
  occurred_at: string;
  donor_name: string | null;
  ngo_name: string | null;
  volunteer_name: string | null;
}

export interface NotificationItem {
  id: string;
  type: string;
  message: string;
  related_type: string | null;
  related_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationList {
  unread_count: number;
  items: NotificationItem[];
}

export interface Dashboard {
  completed_donations: number;
  completed_quantity: number;
  active_listings: number;
  open_deliveries: number;
  pending_users: number;
}
