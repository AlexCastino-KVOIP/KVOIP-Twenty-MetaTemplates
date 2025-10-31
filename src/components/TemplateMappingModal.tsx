import { useState, useEffect } from 'react';
import { WhatsAppTemplate, TemplateMapping, listMappingsByTemplate, replaceMappings, TemplateButton, TemplateButtonType, updateTemplate } from '../lib/localApi';
import { X, Plus, Trash2, Save } from 'lucide-react';
import TemplatePreview from './TemplatePreview';

interface TemplateMappingModalProps {
  template: WhatsAppTemplate;
  onClose: () => void;
  onSave: () => void;
}

const MODULES = [
  { value: 'Cliente', label: 'Cliente' },
  { value: 'Pedido', label: 'Pedido' },
  { value: 'Fatura', label: 'Fatura' },
  { value: 'Atendimento', label: 'Atendimento' },
  { value: 'Produto', label: 'Produto' },
];

const MODULE_FIELDS: Record<string, { value: string; label: string }[]> = {
  Cliente: [
    { value: 'nome', label: 'Nome' },
    { value: 'email', label: 'Email' },
    { value: 'telefone', label: 'Telefone' },
    { value: 'cidade', label: 'Cidade' },
  ],
  Pedido: [
    { value: 'numero', label: 'Número' },
    { value: 'data_entrega', label: 'Data de Entrega' },
    { value: 'valor_total', label: 'Valor Total' },
    { value: 'status', label: 'Status' },
  ],
  Fatura: [
    { value: 'numero', label: 'Número' },
    { value: 'valor', label: 'Valor' },
    { value: 'data_vencimento', label: 'Data de Vencimento' },
  ],
  Atendimento: [
    { value: 'protocolo', label: 'Protocolo' },
    { value: 'assunto', label: 'Assunto' },
    { value: 'data', label: 'Data' },
  ],
  Produto: [
    { value: 'nome', label: 'Nome' },
    { value: 'preco', label: 'Preço' },
    { value: 'estoque', label: 'Estoque' },
  ],
};

export default function TemplateMappingModal({ template, onClose, onSave }: TemplateMappingModalProps) {
  const [mappings, setMappings] = useState<Partial<TemplateMapping>[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [buttons, setButtons] = useState<TemplateButton[]>(template.buttons || []);

  useEffect(() => {
    loadMappings();
  }, [template.id]);

  const loadMappings = async () => {
    try {
      setLoading(true);
      const data = await listMappingsByTemplate(template.id);
      if (data && data.length > 0) {
        setMappings(data);
      } else {
        const defaultMappings: Partial<TemplateMapping>[] = [];
        for (let i = 1; i <= template.variable_count; i++) {
          defaultMappings.push({
            template_id: template.id,
            variable_index: i,
            module_name: 'Cliente',
            field_path: 'nome',
            default_value: 'Valor não informado',
            fixed_value: null,
            composite_expression: null,
          });
        }
        setMappings(defaultMappings);
      }
    } catch (error) {
      console.error('Error loading mappings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const mappingsToInsert = mappings.map(m => ({
        template_id: template.id,
        variable_index: m.variable_index as number,
        module_name: m.module_name as string,
        field_path: m.field_path as string,
        default_value: m.default_value || '',
        fixed_value: m.fixed_value || null,
        composite_expression: m.composite_expression || null,
        created_by: null,
      }));
      await replaceMappings(template.id, mappingsToInsert);
      if (template.buttons && template.buttons.length >= 0) {
        await updateTemplate(template.id, { buttons });
      }
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving mappings:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateMapping = (index: number, field: string, value: string) => {
    setMappings(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const getVariablesFromContent = () => {
    const variables: string[] = [];
    const matches = template.content.match(/\{\{(\d+)\}\}/g);
    if (matches) {
      matches.forEach(match => {
        const num = match.match(/\d+/)?.[0];
        if (num && !variables.includes(`{{${num}}}`)) {
          variables.push(`{{${num}}}`);
        }
      });
    }
    return variables.sort();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Editar Mapeamento</h2>
            <p className="text-sm text-gray-500 mt-0.5">{template.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Informações do Template</h3>
                <div className="bg-gray-50 rounded-md p-4 space-y-3 border border-gray-200">
                  <div>
                    <span className="text-xs font-medium text-gray-500">Nome:</span>
                    <p className="text-sm text-gray-900 mt-1 font-medium">{template.name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-xs font-medium text-gray-500">Idioma:</span>
                      <p className="text-sm text-gray-900 mt-1">{template.language}</p>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-gray-500">Categoria:</span>
                      <p className="text-sm text-gray-900 mt-1">{template.category}</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-gray-500">Estrutura Original:</span>
                    <div className="mt-2 p-3 bg-white border border-gray-200 rounded text-sm text-gray-700 whitespace-pre-wrap font-mono">
                      {template.content}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-gray-500">Variáveis Detectadas:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {getVariablesFromContent().map(v => (
                        <span key={v} className="inline-flex items-center px-2 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 text-xs font-medium rounded">
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Mapeamento de Variáveis</h3>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="inline-block w-6 h-6 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {mappings.map((mapping, index) => (
                      <div key={index} className="bg-gray-50 rounded-md p-4 space-y-3 border border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center px-2 py-1 bg-yellow-50 text-yellow-700 border border-yellow-200 text-xs font-medium rounded">
                            {`{{${mapping.variable_index}}}`}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Módulo
                            </label>
                            <select
                              value={mapping.module_name}
                              onChange={(e) => updateMapping(index, 'module_name', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            >
                              {MODULES.map(m => (
                                <option key={m.value} value={m.value}>{m.label}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Campo
                            </label>
                            <select
                              value={mapping.field_path}
                              onChange={(e) => updateMapping(index, 'field_path', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            >
                              {MODULE_FIELDS[mapping.module_name || 'Cliente']?.map(f => (
                                <option key={f.value} value={f.value}>{f.label}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Valor Padrão (se vazio)
                          </label>
                          <input
                            type="text"
                            value={mapping.default_value || ''}
                            onChange={(e) => updateMapping(index, 'default_value', e.target.value)}
                            placeholder="Valor quando campo estiver vazio"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Valor Fixo (opcional)
                          </label>
                          <input
                            type="text"
                            value={mapping.fixed_value || ''}
                            onChange={(e) => updateMapping(index, 'fixed_value', e.target.value)}
                            placeholder="Sobrescreve o valor do campo"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Pré-visualização</h3>
              <TemplatePreview template={template} mappings={mappings} />
            </div>
          </div>
        </div>

        {template.buttons && (
          <div className="px-6 pb-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Botões</h3>
            <div className="space-y-3">
              {buttons.map((btn, idx) => (
                <div key={btn.id} className="bg-gray-50 rounded-md p-4 border border-gray-200">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Tipo</label>
                      <select
                        value={btn.type}
                        onChange={(e) => {
                          const val = e.target.value as TemplateButtonType;
                          setButtons(prev => prev.map((b, i) => i === idx ? { ...b, type: val } : b));
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        <option value="QUICK_REPLY">Resposta Rápida</option>
                        <option value="URL">URL</option>
                        <option value="PHONE">Telefone</option>
                        <option value="COPY_CODE">Copiar Código</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Texto</label>
                      <input
                        value={btn.text}
                        onChange={(e) => setButtons(prev => prev.map((b, i) => i === idx ? { ...b, text: e.target.value } : b))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        placeholder="Rótulo do botão"
                      />
                    </div>
                    {btn.type === 'URL' && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">URL</label>
                        <input
                          value={btn.url || ''}
                          onChange={(e) => setButtons(prev => prev.map((b, i) => i === idx ? { ...b, url: e.target.value } : b))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                          placeholder="https://..."
                        />
                      </div>
                    )}
                    {btn.type === 'PHONE' && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Telefone</label>
                        <input
                          value={btn.phone || ''}
                          onChange={(e) => setButtons(prev => prev.map((b, i) => i === idx ? { ...b, phone: e.target.value } : b))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white"
                          placeholder="+55..."
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {buttons.length === 0 && (
                <div className="text-sm text-gray-500">Este template não possui botões configurados.</div>
              )}
            </div>
          </div>
        )}

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Salvando...' : 'Salvar Mapeamento'}
          </button>
        </div>
      </div>
    </div>
  );
}
