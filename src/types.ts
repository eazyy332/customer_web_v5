// Service Types
export interface Service {
  id: string;
  name: string;
  description?: string;
  short_description?: string;
  icon?: string;
  icon_name?: string;
  image_url?: string;
  price_starts_at?: number;
  price_unit?: string;
  features?: string[];
  benefits?: string[];
  service_identifier: string;
  color_scheme?: {
    primary: string;
    secondary: string;
  };
  color_hex?: string;
  sequence?: number;
  is_popular?: boolean;
  status: boolean;
  created_at?: string;
  updated_at?: string;
}

// Category Types
export interface ItemCategory {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  icon_name?: string;
  service_id?: string;
  items: Item[];
}

// Item Types
export interface Item {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  icon_name?: string;
  category_id: string;
  servicePrices: ServicePrice[];
  unit_price?: number;
  is_custom_price?: boolean;
}

export interface ServicePrice {
  serviceId: string;
  price: number;
}

// Order Types
export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  email: string;
  phone?: string;
  shipping_address: string;
  status: string;
  payment_method?: string;
  payment_status?: string;
  transaction_id?: string;
  shipping_method: string;
  special_instructions?: string;
  subtotal: number;
  tax: number;
  shipping_fee: number;
  total_amount: number;
  created_at: string;
  updated_at?: string;
  pickup_date: string;
  delivery_date?: string;
  type: string;
  service_id?: string;
  service_name?: string;
  category_id?: string;
  category_name?: string;
  last_status_update?: string;
  metadata?: any;
  customer_id?: string;
  facility_id?: string;
}