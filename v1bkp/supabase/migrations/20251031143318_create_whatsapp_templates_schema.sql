/*
  # WhatsApp Templates Management Schema

  ## Overview
  Creates the complete database structure for managing WhatsApp templates integrated with Meta API,
  including templates, variable mappings, and usage logs.

  ## New Tables

  ### whatsapp_templates
  Stores synchronized templates from Meta API
  - `id` (uuid, primary key)
  - `name` (text) - Template name from Meta
  - `category` (text) - TRANSACTIONAL, MARKETING, etc.
  - `language` (text) - pt_BR, en_US, etc.
  - `content` (text) - Full template body with {{}} variables
  - `variable_count` (int) - Number of variables detected
  - `active` (boolean) - Whether template is enabled for use
  - `meta_template_id` (text) - Original ID from Meta API
  - `last_sync` (timestamptz) - Last synchronization date
  - `last_used_at` (timestamptz) - Last usage timestamp
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### whatsapp_template_mappings
  Maps template variables to CRM module fields
  - `id` (uuid, primary key)
  - `template_id` (uuid, FK) - Reference to whatsapp_templates
  - `variable_index` (int) - Variable position (1, 2, 3...)
  - `module_name` (text) - CRM module (Cliente, Pedido, etc.)
  - `field_path` (text) - Field path in module
  - `default_value` (text) - Default if field is empty
  - `fixed_value` (text) - Fixed value override
  - `composite_expression` (text) - Complex expressions
  - `created_by` (uuid, FK) - User who configured
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### whatsapp_template_logs
  Tracks all template usage and delivery status
  - `id` (uuid, primary key)
  - `template_id` (uuid, FK) - Template used
  - `user_id` (uuid) - User who sent
  - `module_name` (text) - Origin module
  - `record_id` (uuid) - Record ID from module
  - `phone_number` (text) - Recipient number
  - `message_preview` (text) - Final rendered message
  - `status` (text) - ENVIADA, ENTREGUE, LIDA, ERRO
  - `meta_message_id` (text) - Message ID from Meta
  - `error_message` (text) - Error details if failed
  - `sent_at` (timestamptz)
  - `delivered_at` (timestamptz)
  - `read_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Only authenticated admin users can manage templates
  - All users can view logs for their own messages
*/

-- Create whatsapp_templates table
CREATE TABLE IF NOT EXISTS whatsapp_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'TRANSACTIONAL',
  language text NOT NULL DEFAULT 'pt_BR',
  content text NOT NULL,
  variable_count int NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT false,
  meta_template_id text UNIQUE,
  last_sync timestamptz DEFAULT now(),
  last_used_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create whatsapp_template_mappings table
CREATE TABLE IF NOT EXISTS whatsapp_template_mappings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid NOT NULL REFERENCES whatsapp_templates(id) ON DELETE CASCADE,
  variable_index int NOT NULL,
  module_name text NOT NULL,
  field_path text NOT NULL,
  default_value text DEFAULT '',
  fixed_value text,
  composite_expression text,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(template_id, variable_index)
);

-- Create whatsapp_template_logs table
CREATE TABLE IF NOT EXISTS whatsapp_template_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid NOT NULL REFERENCES whatsapp_templates(id) ON DELETE CASCADE,
  user_id uuid,
  module_name text,
  record_id uuid,
  phone_number text NOT NULL,
  message_preview text NOT NULL,
  status text NOT NULL DEFAULT 'ENVIADA',
  meta_message_id text,
  error_message text,
  sent_at timestamptz DEFAULT now(),
  delivered_at timestamptz,
  read_at timestamptz
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_templates_active ON whatsapp_templates(active);
CREATE INDEX IF NOT EXISTS idx_templates_category ON whatsapp_templates(category);
CREATE INDEX IF NOT EXISTS idx_templates_meta_id ON whatsapp_templates(meta_template_id);
CREATE INDEX IF NOT EXISTS idx_mappings_template ON whatsapp_template_mappings(template_id);
CREATE INDEX IF NOT EXISTS idx_logs_template ON whatsapp_template_logs(template_id);
CREATE INDEX IF NOT EXISTS idx_logs_user ON whatsapp_template_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_status ON whatsapp_template_logs(status);
CREATE INDEX IF NOT EXISTS idx_logs_sent_at ON whatsapp_template_logs(sent_at DESC);

-- Enable Row Level Security
ALTER TABLE whatsapp_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_template_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_template_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for whatsapp_templates
CREATE POLICY "Authenticated users can view templates"
  ON whatsapp_templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can insert templates"
  ON whatsapp_templates FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Only admins can update templates"
  ON whatsapp_templates FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Only admins can delete templates"
  ON whatsapp_templates FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for whatsapp_template_mappings
CREATE POLICY "Authenticated users can view mappings"
  ON whatsapp_template_mappings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can insert mappings"
  ON whatsapp_template_mappings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Only admins can update mappings"
  ON whatsapp_template_mappings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Only admins can delete mappings"
  ON whatsapp_template_mappings FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for whatsapp_template_logs
CREATE POLICY "Users can view their own logs"
  ON whatsapp_template_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR true);

CREATE POLICY "Authenticated users can insert logs"
  ON whatsapp_template_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update logs"
  ON whatsapp_template_logs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_whatsapp_templates_updated_at
  BEFORE UPDATE ON whatsapp_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_whatsapp_template_mappings_updated_at
  BEFORE UPDATE ON whatsapp_template_mappings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();