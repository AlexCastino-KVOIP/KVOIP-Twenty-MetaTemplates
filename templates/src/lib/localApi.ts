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
  tags?: string[];
  favorite?: boolean;
  buttons?: TemplateButton[]; // optional: presence indicates template de botões
}

export type TemplateButtonType = 'QUICK_REPLY' | 'URL' | 'PHONE' | 'COPY_CODE';

export interface TemplateButton {
  id: UUID;
  type: TemplateButtonType;
  text: string;
  url?: string | null;
  phone?: string | null;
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
        tags: ['pedido', 'logística'],
        favorite: true,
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
        tags: ['financeiro'],
        favorite: false,
        buttons: [
          { id: uuid(), type: 'URL', text: 'Pagar Agora', url: 'https://pagamentos.exemplo/{{2}}', phone: null },
          { id: uuid(), type: 'QUICK_REPLY', text: 'Falar com suporte', url: null, phone: null },
        ],
      },
      {
        id: uuid(),
        name: 'suporte_atendimento',
        category: 'TRANSACTIONAL',
        language: 'pt_BR',
        content: 'Olá {{1}}, como podemos te ajudar hoje? Escolha uma opção:',
        variable_count: 1,
        active: true,
        meta_template_id: 'meta_mock_3',
        last_sync: nowIso(),
        last_used_at: null,
        created_at: nowIso(),
        updated_at: nowIso(),
        tags: ['suporte', 'atendimento'],
        favorite: false,
        buttons: [
          { id: uuid(), type: 'QUICK_REPLY', text: 'Status do Pedido', url: null, phone: null },
          { id: uuid(), type: 'URL', text: 'Abrir FAQ', url: 'https://ajuda.exemplo/faq', phone: null },
          { id: uuid(), type: 'PHONE', text: 'Ligar para Suporte', url: null, phone: '+551140000000' },
        ],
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

  const logs = readLS<TemplateLog[]>(LS_KEYS.logs, []);
  if (logs.length === 0) {
    const currentTemplates = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
    const now = new Date();
    const seedLogs: TemplateLog[] = [];
    currentTemplates.slice(0, 2).forEach((t, idx) => {
      const baseTime = new Date(now.getTime() - (idx + 1) * 86400000);
      seedLogs.push(
        {
          id: uuid(),
          template_id: t.id,
          user_id: null,
          module_name: 'Pedido',
          record_id: null,
          phone_number: '+5511987654321',
          message_preview: 'Olá João da Silva, seu pedido 1258 foi enviado e deve chegar até 04/11/2025.',
          status: 'ENVIADA',
          meta_message_id: null,
          error_message: null,
          sent_at: new Date(baseTime.getTime() - 3600_000).toISOString(),
          delivered_at: null,
          read_at: null,
        },
        {
          id: uuid(),
          template_id: t.id,
          user_id: null,
          module_name: 'Pedido',
          record_id: null,
          phone_number: '+5511987654321',
          message_preview: 'Olá João da Silva, seu pedido 1258 foi enviado e deve chegar até 04/11/2025.',
          status: 'ENTREGUE',
          meta_message_id: null,
          error_message: null,
          sent_at: new Date(baseTime.getTime() - 1800_000).toISOString(),
          delivered_at: new Date(baseTime.getTime() - 1700_000).toISOString(),
          read_at: null,
        },
        {
          id: uuid(),
          template_id: t.id,
          user_id: null,
          module_name: 'Pedido',
          record_id: null,
          phone_number: '+5511987654321',
          message_preview: 'Olá João da Silva, sua fatura FAT-2025-001 vence em 15/11/2025.',
          status: 'ERRO',
          meta_message_id: null,
          error_message: 'Número inválido ou sem opt-in',
          sent_at: new Date(baseTime.getTime() - 600_000).toISOString(),
          delivered_at: null,
          read_at: null,
        }
      );
    });
    writeLS(LS_KEYS.logs, seedLogs);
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
  // Simula uma lista "remota" com 1 novo, 1 alterado e possivelmente 1 removido
  const current = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const now = nowIso();

  // Clonar estado atual
  const byId = new Map(current.map(t => [t.id, t] as const));

  // 1) Atualizado: se houver pelo menos 1, alteramos o primeiro
  let updatedCount = 0;
  const changes: { id: UUID; name: string; changes: string[] }[] = [];

  const updatedTemplates: WhatsAppTemplate[] = current.map((t, idx) => {
    if (idx === 0) {
      const newContent = t.content.includes('{{4}}') ? t.content : `${t.content} Código: {{4}}`;
      const newVarCount = newContent.match(/\{\{\d+\}\}/g)?.length || t.variable_count;
      const diffs: string[] = [];
      if (newContent !== t.content) diffs.push('content alterado');
      if (newVarCount !== t.variable_count) diffs.push(`variable_count: ${t.variable_count} -> ${newVarCount}`);
      if (diffs.length > 0) {
        updatedCount += 1;
        changes.push({ id: t.id, name: t.name, changes: diffs });
      }
      return { ...t, content: newContent, variable_count: newVarCount, updated_at: now, last_sync: now };
    }
    return { ...t, last_sync: now, updated_at: now };
  });

  // 2) Novos: adiciona exemplos se não existirem
  let addedCount = 0;
  const ensurePush = (tpl: WhatsAppTemplate) => {
    updatedTemplates.push(tpl);
    addedCount += 1;
    changes.push({ id: tpl.id, name: tpl.name, changes: ['novo template'] });
  };

  const hasPromo = updatedTemplates.some(t => t.name === 'aviso_promocional');
  if (!hasPromo) {
    const promo: WhatsAppTemplate = {
      id: uuid(),
      name: 'aviso_promocional',
      category: 'MARKETING',
      language: 'pt_BR',
      content: 'Olá {{1}}, temos uma oferta exclusiva para você! Use o cupom {{2}}.',
      variable_count: 2,
      active: false,
      meta_template_id: 'meta_mock_new',
      last_sync: now,
      last_used_at: null,
      created_at: now,
      updated_at: now,
      tags: ['promocional'],
      favorite: false,
    };
    ensurePush(promo);
  }

  const hasButtonsSupport = updatedTemplates.some(t => t.name === 'suporte_atendimento');
  if (!hasButtonsSupport) {
    const support: WhatsAppTemplate = {
      id: uuid(),
      name: 'suporte_atendimento',
      category: 'TRANSACTIONAL',
      language: 'pt_BR',
      content: 'Olá {{1}}, como podemos te ajudar hoje? Escolha uma opção:',
      variable_count: 1,
      active: true,
      meta_template_id: 'meta_mock_3',
      last_sync: now,
      last_used_at: null,
      created_at: now,
      updated_at: now,
      tags: ['suporte', 'atendimento'],
      favorite: false,
      buttons: [
        { id: uuid(), type: 'QUICK_REPLY', text: 'Status do Pedido', url: null, phone: null },
        { id: uuid(), type: 'URL', text: 'Abrir FAQ', url: 'https://ajuda.exemplo/faq', phone: null },
        { id: uuid(), type: 'PHONE', text: 'Ligar para Suporte', url: null, phone: '+551140000000' },
      ],
    };
    ensurePush(support);
  }

  // 3) Removido: se houver pelo menos 2, remover o segundo para simular exclusão
  let removedCount = 0;
  if (updatedTemplates.length >= 2) {
    const toRemove = updatedTemplates[1];
    // Remover apenas se não for o recém adicionado
    const filtered = updatedTemplates.filter(t => t.id !== toRemove.id);
    if (filtered.length !== updatedTemplates.length) {
      removedCount = 1;
      changes.push({ id: toRemove.id, name: toRemove.name, changes: ['removido da Meta'] });
      writeLS(LS_KEYS.templates, filtered);
    } else {
      writeLS(LS_KEYS.templates, updatedTemplates);
    }
  } else {
    writeLS(LS_KEYS.templates, updatedTemplates);
  }

  return { added: addedCount, updated: updatedCount, removed: removedCount, changes } as any;
}

export async function updateTemplate(id: UUID, patch: Partial<WhatsAppTemplate>): Promise<WhatsAppTemplate | null> {
  const items = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const idx = items.findIndex(t => t.id === id);
  if (idx === -1) return null;
  const updated = { ...items[idx], ...patch, updated_at: nowIso() } as WhatsAppTemplate;
  items[idx] = updated;
  writeLS(LS_KEYS.templates, items);
  return updated;
}

export async function setTemplateFavorite(id: UUID, favorite: boolean): Promise<void> {
  const items = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const idx = items.findIndex(t => t.id === id);
  if (idx >= 0) {
    items[idx] = { ...items[idx], favorite, updated_at: nowIso() };
    writeLS(LS_KEYS.templates, items);
  }
}

export async function setTemplateTags(id: UUID, tags: string[]): Promise<void> {
  const items = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const idx = items.findIndex(t => t.id === id);
  if (idx >= 0) {
    items[idx] = { ...items[idx], tags, updated_at: nowIso() };
    writeLS(LS_KEYS.templates, items);
  }
}

export async function cloneTemplate(templateId: UUID): Promise<WhatsAppTemplate | null> {
  const templates = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const mappings = readLS<TemplateMapping[]>(LS_KEYS.mappings, []);
  const source = templates.find(t => t.id === templateId);
  if (!source) return null;
  const newId = uuid();
  const copy: WhatsAppTemplate = {
    ...source,
    id: newId,
    name: `${source.name} (Cópia)`,
    active: false,
    meta_template_id: source.meta_template_id ? `${source.meta_template_id}_copy_${Math.floor(Math.random()*1000)}` : null,
    created_at: nowIso(),
    updated_at: nowIso(),
    last_sync: nowIso(),
    last_used_at: null,
  };
  const related = mappings.filter(m => m.template_id === source.id);
  const clonedMappings: TemplateMapping[] = related.map(m => ({
    ...m,
    id: uuid(),
    template_id: newId,
    created_at: nowIso(),
    updated_at: nowIso(),
  }));
  writeLS(LS_KEYS.templates, [...templates, copy]);
  writeLS(LS_KEYS.mappings, [...mappings, ...clonedMappings]);
  return copy;
}

export async function exportConfig(): Promise<string> {
  const templates = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const mappings = readLS<TemplateMapping[]>(LS_KEYS.mappings, []);
  const payload = { version: 1, exported_at: nowIso(), templates, mappings };
  return JSON.stringify(payload, null, 2);
}

export async function importConfig(json: string): Promise<{ templates: number; mappings: number }>{
  const payload = JSON.parse(json);
  const templates = readLS<WhatsAppTemplate[]>(LS_KEYS.templates, []);
  const mappings = readLS<TemplateMapping[]>(LS_KEYS.mappings, []);
  const importedTemplates: WhatsAppTemplate[] = [];
  const importedMappings: TemplateMapping[] = [];

  const idMap = new Map<UUID, UUID>();
  for (const t of payload.templates as WhatsAppTemplate[]) {
    const newId = uuid();
    idMap.set(t.id, newId);
    importedTemplates.push({
      ...t,
      id: newId,
      name: `${t.name}`,
      active: false,
      created_at: nowIso(),
      updated_at: nowIso(),
      last_sync: nowIso(),
      last_used_at: null,
    });
  }
  for (const m of payload.mappings as TemplateMapping[]) {
    const newTemplateId = idMap.get(m.template_id);
    if (!newTemplateId) continue;
    importedMappings.push({
      ...m,
      id: uuid(),
      template_id: newTemplateId,
      created_at: nowIso(),
      updated_at: nowIso(),
    });
  }
  writeLS(LS_KEYS.templates, [...templates, ...importedTemplates]);
  writeLS(LS_KEYS.mappings, [...mappings, ...importedMappings]);
  return { templates: importedTemplates.length, mappings: importedMappings.length };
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


