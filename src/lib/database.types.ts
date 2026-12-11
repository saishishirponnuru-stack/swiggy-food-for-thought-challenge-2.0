
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "allocations": {
                  Row: {
                    "minute": string,"order_id": string,"station": string,"units": number,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "minute": string,"order_id": string,"station": string,"units"?: number,"vendor_id": string
                  }
                  Update: {
                    "minute"?: string,"order_id"?: string,"station"?: string,"units"?: number,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "allocations_order_id_vendor_id_fkey"
      columns: ["order_id","vendor_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id","vendor_id"]
    },{
      foreignKeyName: "allocations_vendor_id_station_fkey"
      columns: ["vendor_id","station"]
isOneToOne: false
      referencedRelation: "stations"
      referencedColumns: ["vendor_id","id"]
    }
                  ]
                },"audit_events": {
                  Row: {
                    "action": string,"actor": string | null,"created_at": string,"detail": NonNullable<Json>,"id": number,"vendor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor"?: string | null,"created_at"?: string,"detail"?: NonNullable<Json>,"id"?: never,"vendor_id"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor"?: string | null,"created_at"?: string,"detail"?: NonNullable<Json>,"id"?: never,"vendor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_events_vendor_id_fkey"
      columns: ["vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id"]
    }
                  ]
                },"campuses": {
                  Row: {
                    "breaks": NonNullable<Json>,"dataset": string,"id": string,"name": string,"timezone": string
                  }
                  ComputedFields: never
                  Insert: {
                    "breaks"?: NonNullable<Json>,"dataset": string,"id": string,"name": string,"timezone"?: string
                  }
                  Update: {
                    "breaks"?: NonNullable<Json>,"dataset"?: string,"id"?: string,"name"?: string,"timezone"?: string
                  }
                  Relationships: [
                    
                  ]
                },"carts": {
                  Row: {
                    "lines": NonNullable<Json>,"revision": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "lines"?: NonNullable<Json>,"revision"?: number,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "lines"?: NonNullable<Json>,"revision"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"drop_reminders": {
                  Row: {
                    "batch_id": string,"notified_at": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "batch_id": string,"notified_at"?: string | null,"user_id": string
                  }
                  Update: {
                    "batch_id"?: string,"notified_at"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "drop_reminders_batch_id_fkey"
      columns: ["batch_id"]
isOneToOne: false
      referencedRelation: "food_batches"
      referencedColumns: ["id"]
    }
                  ]
                },"favourites": {
                  Row: {
                    "item_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "item_id": string,"user_id": string
                  }
                  Update: {
                    "item_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "favourites_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["id"]
    }
                  ]
                },"feedback": {
                  Row: {
                    "created_at": string,"id": string,"message": string,"order_id": string,"resolved": boolean,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"message": string,"order_id": string,"resolved"?: boolean,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"message"?: string,"order_id"?: string,"resolved"?: boolean,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "feedback_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "feedback_order_id_user_id_fkey"
      columns: ["order_id","user_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id","user_id"]
    }
                  ]
                },"food_batches": {
                  Row: {
                    "cancelled_at": string | null,"collection_end": string,"collection_start": string,"id": string,"internal_fixture": boolean | null,"item_id": string,"paused": boolean,"quantity_cap": number,"recorded_at": string,"recording_key": string | null,"release_at": string | null,"title": string,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancelled_at"?: string | null,"collection_end": string,"collection_start": string,"id"?: string,"internal_fixture"?: never,"item_id": string,"paused"?: boolean,"quantity_cap": number,"recorded_at"?: string,"recording_key"?: string | null,"release_at"?: string | null,"title": string,"vendor_id": string
                  }
                  Update: {
                    "cancelled_at"?: string | null,"collection_end"?: string,"collection_start"?: string,"id"?: string,"internal_fixture"?: never,"item_id"?: string,"paused"?: boolean,"quantity_cap"?: number,"recorded_at"?: string,"recording_key"?: string | null,"release_at"?: string | null,"title"?: string,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "food_batches_item_id_vendor_id_fkey"
      columns: ["item_id","vendor_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["id","vendor_id"]
    },{
      foreignKeyName: "food_batches_vendor_id_fkey"
      columns: ["vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id"]
    }
                  ]
                },"group_members": {
                  Row: {
                    "campus_id": string,"group_id": string,"joined_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campus_id": string,"group_id": string,"joined_at"?: string,"user_id": string
                  }
                  Update: {
                    "campus_id"?: string,"group_id"?: string,"joined_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "group_members_group_id_campus_id_fkey"
      columns: ["group_id","campus_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id","campus_id"]
    },{
      foreignKeyName: "group_members_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "group_members_user_id_campus_id_fkey"
      columns: ["user_id","campus_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["user_id","campus_id"]
    }
                  ]
                },"groups": {
                  Row: {
                    "campus_id": string,"code": string,"expires_at": string,"id": string,"owner_id": string,"preferred_slot": string,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campus_id": string,"code": string,"expires_at": string,"id"?: string,"owner_id": string,"preferred_slot": string,"vendor_id": string
                  }
                  Update: {
                    "campus_id"?: string,"code"?: string,"expires_at"?: string,"id"?: string,"owner_id"?: string,"preferred_slot"?: string,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "groups_campus_id_fkey"
      columns: ["campus_id"]
isOneToOne: false
      referencedRelation: "campuses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "groups_vendor_id_campus_id_fkey"
      columns: ["vendor_id","campus_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id","campus_id"]
    }
                  ]
                },"memberships": {
                  Row: {
                    "campus_id": string,"role": string,"user_id": string,"vendor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "campus_id": string,"role": string,"user_id": string,"vendor_id"?: string | null
                  }
                  Update: {
                    "campus_id"?: string,"role"?: string,"user_id"?: string,"vendor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "memberships_campus_id_fkey"
      columns: ["campus_id"]
isOneToOne: false
      referencedRelation: "campuses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "memberships_vendor_id_campus_id_fkey"
      columns: ["vendor_id","campus_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id","campus_id"]
    }
                  ]
                },"menu_items": {
                  Row: {
                    "active": boolean,"allergens": string,"available_days": (number)[],"available_from": number,"available_to": number,"category": string,"configuration": NonNullable<Json>,"description": string,"dietary": string,"id": string,"image": string,"internal_fixture": boolean | null,"keywords": (string)[],"minutes": number,"name": string,"price": number,"sort": number,"station": string,"stock": number,"vegetarian": boolean,"vendor_id": string,"walk_in_stock": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"allergens"?: string,"available_days"?: (number)[],"available_from"?: number,"available_to"?: number,"category": string,"configuration"?: NonNullable<Json>,"description": string,"dietary"?: string,"id"?: string,"image": string,"internal_fixture"?: never,"keywords"?: (string)[],"minutes": number,"name": string,"price": number,"sort"?: number,"station": string,"stock": number,"vegetarian"?: boolean,"vendor_id": string,"walk_in_stock"?: number
                  }
                  Update: {
                    "active"?: boolean,"allergens"?: string,"available_days"?: (number)[],"available_from"?: number,"available_to"?: number,"category"?: string,"configuration"?: NonNullable<Json>,"description"?: string,"dietary"?: string,"id"?: string,"image"?: string,"internal_fixture"?: never,"keywords"?: (string)[],"minutes"?: number,"name"?: string,"price"?: number,"sort"?: number,"station"?: string,"stock"?: number,"vegetarian"?: boolean,"vendor_id"?: string,"walk_in_stock"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_items_vendor_id_fkey"
      columns: ["vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "menu_items_vendor_id_station_fkey"
      columns: ["vendor_id","station"]
isOneToOne: false
      referencedRelation: "stations"
      referencedColumns: ["vendor_id","id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "created_at": string,"id": string,"kind": string,"link": string | null,"message": string,"order_id": string | null,"read_at": string | null,"recorded_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"kind"?: string,"link"?: string | null,"message": string,"order_id"?: string | null,"read_at"?: string | null,"recorded_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"kind"?: string,"link"?: string | null,"message"?: string,"order_id"?: string | null,"read_at"?: string | null,"recorded_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "accepted_at": string | null,"batch_id": string | null,"campus_id": string,"channel": string,"collected_at": string | null,"created_at": string,"delayed": boolean,"disposition": string | null,"expires_at": string,"group_id": string | null,"id": string,"idempotency": string,"internal_fixture": boolean,"items": NonNullable<Json>,"payment": string,"preparing_at": string | null,"ready_at": string | null,"recorded_at": string,"reservation": string,"reward_campaign_id": string | null,"reward_points": number,"slot": string,"status": string,"subtotal": number | null,"tender": string,"token": string,"total": number,"updated_at": string,"user_id": string,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"batch_id"?: string | null,"campus_id"?: string,"channel": string,"collected_at"?: string | null,"created_at"?: string,"delayed"?: boolean,"disposition"?: string | null,"expires_at": string,"group_id"?: string | null,"id"?: string,"idempotency": string,"internal_fixture"?: boolean,"items": NonNullable<Json>,"payment"?: string,"preparing_at"?: string | null,"ready_at"?: string | null,"recorded_at"?: string,"reservation"?: string,"reward_campaign_id"?: string | null,"reward_points"?: number,"slot": string,"status"?: string,"subtotal"?: number | null,"tender"?: string,"token": string,"total": number,"updated_at"?: string,"user_id": string,"vendor_id": string
                  }
                  Update: {
                    "accepted_at"?: string | null,"batch_id"?: string | null,"campus_id"?: string,"channel"?: string,"collected_at"?: string | null,"created_at"?: string,"delayed"?: boolean,"disposition"?: string | null,"expires_at"?: string,"group_id"?: string | null,"id"?: string,"idempotency"?: string,"internal_fixture"?: boolean,"items"?: NonNullable<Json>,"payment"?: string,"preparing_at"?: string | null,"ready_at"?: string | null,"recorded_at"?: string,"reservation"?: string,"reward_campaign_id"?: string | null,"reward_points"?: number,"slot"?: string,"status"?: string,"subtotal"?: number | null,"tender"?: string,"token"?: string,"total"?: number,"updated_at"?: string,"user_id"?: string,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_batch_id_vendor_id_fkey"
      columns: ["batch_id","vendor_id"]
isOneToOne: false
      referencedRelation: "food_batches"
      referencedColumns: ["id","vendor_id"]
    },{
      foreignKeyName: "orders_group_id_fkey"
      columns: ["group_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "orders_group_id_vendor_id_fkey"
      columns: ["group_id","vendor_id"]
isOneToOne: false
      referencedRelation: "groups"
      referencedColumns: ["id","vendor_id"]
    },{
      foreignKeyName: "orders_reward_campaign_id_campus_id_fkey"
      columns: ["reward_campaign_id","campus_id"]
isOneToOne: false
      referencedRelation: "reward_campaigns"
      referencedColumns: ["id","campus_id"]
    },{
      foreignKeyName: "orders_user_id_campus_id_fkey"
      columns: ["user_id","campus_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["user_id","campus_id"]
    },{
      foreignKeyName: "orders_vendor_id_campus_id_fkey"
      columns: ["vendor_id","campus_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id","campus_id"]
    },{
      foreignKeyName: "orders_vendor_id_fkey"
      columns: ["vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id"]
    }
                  ]
                },"payment_events": {
                  Row: {
                    "created_at": string,"event": string,"id": number,"order_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"event": string,"id"?: never,"order_id": string
                  }
                  Update: {
                    "created_at"?: string,"event"?: string,"id"?: never,"order_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "payment_events_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"preferences": {
                  Row: {
                    "break_minutes": number,"dietary": string,"reminders": boolean,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "break_minutes"?: number,"dietary"?: string,"reminders"?: boolean,"user_id": string
                  }
                  Update: {
                    "break_minutes"?: number,"dietary"?: string,"reminders"?: boolean,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"preparation_jobs": {
                  Row: {
                    "done": boolean,"finished_at": string | null,"id": string,"name": string,"order_id": string,"quantity": number,"station": string,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "done"?: boolean,"finished_at"?: string | null,"id"?: string,"name": string,"order_id": string,"quantity": number,"station": string,"vendor_id": string
                  }
                  Update: {
                    "done"?: boolean,"finished_at"?: string | null,"id"?: string,"name"?: string,"order_id"?: string,"quantity"?: number,"station"?: string,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "preparation_jobs_order_id_vendor_id_fkey"
      columns: ["order_id","vendor_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id","vendor_id"]
    },{
      foreignKeyName: "preparation_jobs_vendor_id_station_fkey"
      columns: ["vendor_id","station"]
isOneToOne: false
      referencedRelation: "stations"
      referencedColumns: ["vendor_id","id"]
    }
                  ]
                },"reward_campaigns": {
                  Row: {
                    "active": boolean,"campus_id": string,"earn_bps": number,"ends_at": string,"funding_limit": number,"id": string,"issued": number,"max_redeem": number,"min_order": number,"redeem_bps": number,"starts_at": string,"title": string,"vendor_id": string,"welcome": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"campus_id": string,"earn_bps"?: number,"ends_at": string,"funding_limit"?: number,"id"?: string,"issued"?: number,"max_redeem"?: number,"min_order"?: number,"redeem_bps"?: number,"starts_at": string,"title": string,"vendor_id": string,"welcome"?: number
                  }
                  Update: {
                    "active"?: boolean,"campus_id"?: string,"earn_bps"?: number,"ends_at"?: string,"funding_limit"?: number,"id"?: string,"issued"?: number,"max_redeem"?: number,"min_order"?: number,"redeem_bps"?: number,"starts_at"?: string,"title"?: string,"vendor_id"?: string,"welcome"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "reward_campaigns_campus_id_fkey"
      columns: ["campus_id"]
isOneToOne: false
      referencedRelation: "campuses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reward_campaigns_vendor_id_campus_id_fkey"
      columns: ["vendor_id","campus_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id","campus_id"]
    }
                  ]
                },"reward_ledger": {
                  Row: {
                    "campaign_id": string,"campus_id": string,"created_at": string,"delta": number,"id": string,"kind": string,"order_id": string | null,"recorded_at": string,"reserved_delta": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"campus_id": string,"created_at"?: string,"delta": number,"id"?: string,"kind": string,"order_id"?: string | null,"recorded_at"?: string,"reserved_delta"?: number,"user_id": string
                  }
                  Update: {
                    "campaign_id"?: string,"campus_id"?: string,"created_at"?: string,"delta"?: number,"id"?: string,"kind"?: string,"order_id"?: string | null,"recorded_at"?: string,"reserved_delta"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reward_ledger_campaign_id_campus_id_fkey"
      columns: ["campaign_id","campus_id"]
isOneToOne: false
      referencedRelation: "reward_campaigns"
      referencedColumns: ["id","campus_id"]
    },{
      foreignKeyName: "reward_ledger_order_id_user_id_fkey"
      columns: ["order_id","user_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id","user_id"]
    },{
      foreignKeyName: "reward_ledger_user_id_campus_id_fkey"
      columns: ["user_id","campus_id"]
isOneToOne: false
      referencedRelation: "memberships"
      referencedColumns: ["user_id","campus_id"]
    }
                  ]
                },"stations": {
                  Row: {
                    "id": string,"parallel": number,"paused": boolean,"vendor_id": string,"walk_in": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id": string,"parallel": number,"paused"?: boolean,"vendor_id": string,"walk_in": number
                  }
                  Update: {
                    "id"?: string,"parallel"?: number,"paused"?: boolean,"vendor_id"?: string,"walk_in"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "stations_vendor_id_fkey"
      columns: ["vendor_id"]
isOneToOne: false
      referencedRelation: "vendors"
      referencedColumns: ["id"]
    }
                  ]
                },"stock_ledger": {
                  Row: {
                    "actor": string | null,"created_at": string,"delta": number,"id": number,"item_id": string,"order_id": string | null,"reason": string,"vendor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor"?: string | null,"created_at"?: string,"delta": number,"id"?: never,"item_id": string,"order_id"?: string | null,"reason": string,"vendor_id": string
                  }
                  Update: {
                    "actor"?: string | null,"created_at"?: string,"delta"?: number,"id"?: never,"item_id"?: string,"order_id"?: string | null,"reason"?: string,"vendor_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_ledger_item_id_fkey"
      columns: ["item_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_ledger_item_id_vendor_id_fkey"
      columns: ["item_id","vendor_id"]
isOneToOne: false
      referencedRelation: "menu_items"
      referencedColumns: ["id","vendor_id"]
    },{
      foreignKeyName: "stock_ledger_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_ledger_order_id_vendor_id_fkey"
      columns: ["order_id","vendor_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id","vendor_id"]
    }
                  ]
                },"vendors": {
                  Row: {
                    "campus_id": string,"close_minute": number,"counter_name": string,"holidays": (string)[],"id": string,"max_ready_hold_minutes": number,"name": string,"open_minute": number,"paused": boolean,"working_days": (number)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "campus_id": string,"close_minute"?: number,"counter_name"?: string,"holidays"?: (string)[],"id": string,"max_ready_hold_minutes"?: number,"name": string,"open_minute"?: number,"paused"?: boolean,"working_days"?: (number)[]
                  }
                  Update: {
                    "campus_id"?: string,"close_minute"?: number,"counter_name"?: string,"holidays"?: (string)[],"id"?: string,"max_ready_hold_minutes"?: number,"name"?: string,"open_minute"?: number,"paused"?: boolean,"working_days"?: (number)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "vendors_campus_id_fkey"
      columns: ["campus_id"]
isOneToOne: false
      referencedRelation: "campuses"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "campus_api":
{ Args: { "action": string,"payload"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
