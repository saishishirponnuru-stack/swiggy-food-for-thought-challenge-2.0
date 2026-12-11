export type Role = 'student' | 'manager' | 'kitchen' | 'pickup' | 'admin' | 'display' | 'operator';
import type { Database } from '#lib/database.types.ts';
export type Item = Database['public']['Tables']['menu_items']['Row'];
export type Line = {
  item_id: string;
  quantity: number;
  price: number;
  key?: string;
  options?: string[];
  option_names?: string[];
  name?: string;
  image?: string;
  stock_quantity?: number;
};
export type Order = {
  id: string;
  user_id: string;
  vendor_id: string;
  token: string;
  status: string;
  payment: string;
  total: number;
  subtotal?: number;
  reward_points?: number;
  reward_campaign_id?: string;
  slot: string;
  expires_at: string;
  created_at: string;
  recorded_at?: string;
  channel: string;
  delayed: boolean;
  batch_id?: string;
  group_id?: string;
  items: {
    name: string;
    quantity: number;
    price: number;
    key?: string;
    option_names?: string[];
    options?: string[];
    item_id?: string;
  }[];
  pickup_secret?: string;
  manual_code?: string;
};
export const money = (paise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
export const time = (date: string) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
export const VENDOR = '10000000-0000-4000-8000-000000000001';
