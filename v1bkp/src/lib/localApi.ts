// Local mock API for testing without Supabase/Backend
// Data is persisted in localStorage between reloads

export type UUID = string;

export interface WhatsAppTemplate {
  id: UUID;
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
  id: UUID;
  template_id: UUID;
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

export type TemplateLogStatus = 'ENVIADA' | 'ENTREGUE' | 'LIDA' | 'ERRO';

export interface TemplateLog {
  id: UUID;
  template_id: UUID;
  user_id: string | null;
  module_name: string | null;
  record_id: string | null;
  phone_number: string;
  message_preview: string;
  status: TemplateLogStatus;
  meta_message_id: string | null;
  error_message: string | null;
  sent_at: string;
  delivered_at: string | null;
  read_at: string | null;
}

const LS_KEYS = {
  templates: 'wa_templates',
  mappings: 'wa_template_mappings',
  logs: 'wa_template_logs',
};

function nowIso() {
  return new Date().toISOString();
}

function uuid(): UUID {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seedIfEmpty() {
  const templates = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  if (templates.length === 0) {
    const seeded: WhatsAppTemplate[] = [
      {
        id: uuid(),
        name: 'pedido_envio_informado',
        category: 'TRANSACTIONAL',
        language: 'pt_BR',
        content: 'Olá {{1}}, seu pedido {{2}} foi enviado e deve chegar até {{3}}.',
        variable_count: 3,
        active: true,
        meta_template_id: 'meta_mock_1',
        last_sync: nowIso(),
        last_used_at: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: uuid(),
        name: 'cobranca_fatura',
        category: 'MARKETING',
        language: 'pt_BR',
        content: 'Olá {{1}}, sua fatura {{2}} vence em {{3}}.',
        variable_count: 3,
        active: false,
        meta_template_id: 'meta_mock_2',
        last_sync: nowIso(),
        last_used_at: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      },
    ];
    writeLS(LS_KEYS.templates, seeded);
  }

  const mappings = readLS<TemplateMapping[]>(LS_KEYS.mappings, []);
  if (mappings.length === 0) {
    const currentTemplates = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
    const t1 = currentTemplates[0];
    const seededMappings: TemplateMapping[] = [
      {
        id: uuid(),
        template_id: t1.id,
        variable_index: 1,
        module_name: 'Cliente',
        field_path: 'nome',
        default_value: 'Cliente',
        fixed_value: null,
        composite_expression: null,
        created_by: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: uuid(),
        template_id: t1.id,
        variable_index: 2,
        module_name: 'Pedido',
        field_path: 'numero',
        default_value: 'Sem número',
        fixed_value: null,
        composite_expression: null,
        created_by: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: uuid(),
        template_id: t1.id,
        variable_index: 3,
        module_name: 'Pedido',
        field_path: 'data_entrega',
        default_value: 'Data não informada',
        fixed_value: null,
        composite_expression: null,
        created_by: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      },
    ];
    writeLS(LS_KEYS.mappings, seededMappings);
  }
}

seedIfEmpty();

// Templates
export async function listTemplates(): Promise<WhatsAppTemplate[]> {
  return readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
}

export async function toggleTemplateActive(id: UUID, active: boolean): Promise<void> {
  const items = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const idx = items.findIndex(t => t.id === id);
  if (idx >= 0) {
    items[idx] = { ...items[idx], active, updated_at: nowIso() };
    writeLS(LS_KEYS.templates, items);
  }
}

export async function syncTemplatesMock(): Promise<{ updated: number }>{
  // Emula uma sincronização que apenas atualiza last_sync
  const items = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const updated = items.map(t => ({ ...t, last_sync: nowIso(), updated_at: nowIso() }));
  writeLS(LS_KEYS.templates, updated);
  return { updated: updated.length };
}

// Mappings
export async function listMappingsByTemplate(templateId: UUID): Promise<TemplateMapping[]> {
  const all = readLS<TemplateMapping[]>(LS_KEYS.mappings, []);
  return all.filter(m => m.template_id === templateId).sort((a, b) => a.variable_index - b.variable_index);
}

export async function replaceMappings(templateId: UUID, mappings: Omit<TemplateMapping, 'id' | 'created_at' | 'updated_at'>[]): Promise<void> {
  const all = readLS<TemplateMapping[]>(LS_KEYS.mappings, []);
  const remain = all.filter(m => m.template_id !== templateId);
  const now = nowIso();
  const toInsert: TemplateMapping[] = mappings.map(m => ({
    ...m,
    id: uuid(),
    created_at: now,
    updated_at: now,
  }));
  writeLS(LS_KEYS.mappings, [...remain, ...toInsert]);
}

// Logs
export async function listLogsByTemplate(templateId: UUID, options?: { status?: TemplateLogStatus; gteSentAt?: string; limit?: number }): Promise<TemplateLog[]> {
  let logs = readLS<TemplateLog[]>(LS_KEYS.logs, []);
  logs = logs.filter(l => l.template_id === templateId);
  if (options?.status) logs = logs.filter(l => l.status === options.status);
  if (options?.gteSentAt) logs = logs.filter(l => l.sent_at >= options.gteSentAt);
  logs = logs.sort((a, b) => b.sent_at.localeCompare(a.sent_at));
  if (options?.limit) logs = logs.slice(0, options.limit);
  return logs;
}

export async function appendLog(entry: Omit<TemplateLog, 'id' | 'created_at' | 'updated_at'>): Promise<void> {
  const logs = readLS<TemplateLog[]>(LS_KEYS.logs, []);
  logs.push({ ...entry, id: uuid() });
  writeLS(LS_KEYS.logs, logs);
}


