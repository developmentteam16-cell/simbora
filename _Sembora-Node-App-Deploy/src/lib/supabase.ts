import type { SupabaseClient } from "@supabase/supabase-js";
// Archived backend components are deliberately disconnected in WhatsApp-only operation.
export const configured = false;
export const supabase: SupabaseClient | null = null;
export { business, whatsapp } from "./business";
