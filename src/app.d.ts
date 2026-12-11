import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Role } from '#lib/domain/model.ts';
declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient;
      user: User | null;
      role: Role | null;
      vendor: string | null;
    }
  }
}
export {};
