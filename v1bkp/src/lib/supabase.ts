import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface WhatsAppTemplate {
  id: string;
  name: string;
  category: string;
  language: string;
  content: string;
  variable_count: number;
  active: boolean;
  meta_template_id: string | null;
  last_sync: string;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TemplateMapping {
  id: string;
  template_id: string;
  variable_index: number;
  module_name: string;
  field_path: string;
  default_value: string;
  fixed_value: string | null;
  composite_expression: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TemplateLog {
  id: string;
  template_id: string;
  user_id: string | null;
  module_name: string | null;
  record_id: string | null;
  phone_number: string;
  message_preview: string;
  status: 'ENVIADA' | 'ENTREGUE' | 'LIDA' | 'ERRO';
  meta_message_id: string | null;
  error_message: string | null;
  sent_at: string;
  delivered_at: string | null;
  read_at: string | null;
}
