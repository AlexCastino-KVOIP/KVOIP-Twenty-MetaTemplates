import { useState, useEffect } from 'react';
import { WhatsAppTemplate, TemplateMapping, TemplateLog, listTemplates, toggleTemplateActive, syncTemplatesMock, setTemplateFavorite, setTemplateTags, cloneTemplate, exportConfig, importConfig, listMappingsByTemplate, listLogsByTemplate } from '../lib/localApi';
import { RefreshCw, Search, Edit2, Eye, History, CheckCircle2, XCircle, Star, StarOff, Copy, Download, Upload, Tag, MessageSquare, MoreVertical, Settings, FileText, MapPin } from 'lucide-react';
import SyncResultModal from './SyncResultModal';

interface TemplatesListProps {
  onEditTemplate: (template: WhatsAppTemplate) => void;
  onViewHistory: (template: WhatsAppTemplate) => void;
  onViewTemplate: (template: WhatsAppTemplate) => void;
}

export default function TemplatesList({ onEditTemplate, onViewHistory, onViewTemplate }: TemplatesListProps) {
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [syncInfo, setSyncInfo] = useState<null | { added: number; updated: number; removed: number; changes: { id: string; name: string; changes: string[] }[] }>(null);
  const [activeTab, setActiveTab] = useState('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate | null>(null);
  const [allMappings, setAllMappings] = useState<{ template: WhatsAppTemplate; mappings: TemplateMapping[] }[]>([]);
  const [allLogs, setAllLogs] = useState<{ template: WhatsAppTemplate; logs: TemplateLog[] }[]>([]);
  const [loadingMappings, setLoadingMappings] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const fileInputId = 'import-config-input';

  const tabs = [
    { id: 'templates', label: 'Templates', active: activeTab === 'templates' },
    { id: 'mappings', label: 'Mapeamentos', active: activeTab === 'mappings' },
    { id: 'history', label: 'Histórico', active: activeTab === 'history' },
    { id: 'settings', label: 'Configurações', active: activeTab === 'settings' },
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    if (activeTab === 'mappings') {
      loadAllMappings();
    }
  }, [activeTab, templates]);

  useEffect(() => {
    if (activeTab === 'history') {
      loadAllLogs();
    }
  }, [activeTab, templates]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await listTemplates();
      // sort by name asc to mimic previous behavior
      data.sort((a, b) => a.name.localeCompare(b.name));
      setTemplates(data);
    } catch (error) {
      console.error('Error loading templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    const result: any = await syncTemplatesMock();
    if (result && typeof result === 'object') {
      setSyncInfo(result);
    }
    await loadTemplates();
    setSyncing(false);
  };

  const toggleActive = async (template: WhatsAppTemplate) => {
    try {
      await toggleTemplateActive(template.id, !template.active);
      await loadTemplates();
    } catch (error) {
      console.error('Error toggling template:', error);
    }
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          template.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || template.category === categoryFilter;
    const matchesFavorite = !onlyFavorites || !!template.favorite;
    return matchesSearch && matchesCategory && matchesFavorite;
  });
  const handleToggleFavorite = async (template: WhatsAppTemplate) => {
    try {
      await setTemplateFavorite(template.id, !template.favorite);
      await loadTemplates();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditTags = async (template: WhatsAppTemplate) => {
    const current = (template.tags || []).join(', ');
    const input = window.prompt('Informe tags separadas por vírgula:', current);
    if (input === null) return;
    const tags = input.split(',').map(t => t.trim()).filter(Boolean);
    await setTemplateTags(template.id, tags);
    await loadTemplates();
  };

  const handleClone = async (template: WhatsAppTemplate) => {
    await cloneTemplate(template.id);
    await loadTemplates();
  };

  const handleExport = async () => {
    const json = await exportConfig();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `templates_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    await importConfig(text);
    await loadTemplates();
  };

  const loadAllMappings = async () => {
    try {
      setLoadingMappings(true);
      const mappingsData = [];
      for (const template of templates) {
        const mappings = await listMappingsByTemplate(template.id);
        // Include all templates, even if they don't have mappings yet
        mappingsData.push({ template, mappings });
      }
      setAllMappings(mappingsData);
    } catch (error) {
      console.error('Error loading mappings:', error);
    } finally {
      setLoadingMappings(false);
    }
  };

  const loadAllLogs = async () => {
    try {
      setLoadingLogs(true);
      const logsData = [];
      for (const template of templates) {
        const logs = await listLogsByTemplate(template.id);
        // Sort by sent_at descending
        const sortedLogs = [...logs].sort((a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime());
        // Include all templates, even if they don't have logs yet
        logsData.push({ template, logs: sortedLogs });
      }
      // Sort the overall array by most recent log first
      logsData.sort((a, b) => {
        if (a.logs.length === 0 && b.logs.length === 0) return 0;
        if (a.logs.length === 0) return 1;
        if (b.logs.length === 0) return -1;
        return new Date(b.logs[0].sent_at).getTime() - new Date(a.logs[0].sent_at).getTime();
      });
      setAllLogs(logsData);
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoadingLogs(false);
    }
  };


  const categories = ['all', ...new Set(templates.map(t => t.category))];

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Tabs Header */}
      <div className="border-b border-gray-200 px-6 flex-shrink-0">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab.active
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Details */}
        <div className="flex-1 overflow-y-auto border-r border-gray-200">
          <div className="p-6">
            {/* Record Header */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-semibold text-gray-900">Templates WhatsApp</h1>
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                      <Search className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Created 4 hours ago</p>
                </div>
              </div>
              <button
                onClick={handleSync}
                disabled={syncing}
                className={`inline-flex items-center gap-2 px-4 h-8 rounded-md text-sm font-medium border transition-all ${syncing ? 'border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed' : 'border-gray-300 text-gray-700 hover:bg-gray-50 active:bg-gray-100'}`}
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Sincronizando' : 'Sincronizar'}
              </button>
            </div>

            {/* Key Details Section */}
            <div className="mb-6 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-medium text-gray-500 mb-1">Total de Templates</div>
                  <div className="text-sm font-semibold text-gray-900">{templates.length}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500 mb-1">Templates Ativos</div>
                  <div className="text-sm font-semibold text-gray-900">{templates.filter(t => t.active).length}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500 mb-1">Última Sincronização</div>
                  <div className="text-sm text-gray-900">
                    {templates.length > 0 ? new Date(templates[0].last_sync).toLocaleDateString('pt-BR') : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-500 mb-1">Categoria Principal</div>
                  <div className="text-sm text-gray-900">
                    {templates.length > 0 ? templates[0].category : '—'}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 h-8 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder:text-gray-400 bg-white"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 h-8 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-gray-700 bg-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'Todas Categorias' : cat}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setOnlyFavorites(!onlyFavorites)}
                className={`inline-flex items-center gap-1.5 px-3 h-8 border rounded-md text-sm transition-all ${onlyFavorites ? 'border-yellow-400 text-yellow-700 bg-yellow-50' : 'border-gray-300 text-gray-700 hover:bg-gray-50 active:bg-gray-100'}`}
                title="Filtrar favoritos"
              >
                {onlyFavorites ? <Star className="w-3.5 h-3.5 fill-current" /> : <StarOff className="w-3.5 h-3.5" />}
                <span className="text-xs">Favoritos</span>
              </button>

              <button
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 h-8 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-all"
                title="Exportar Configurações"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="text-xs">Exportar</span>
              </button>

              <label className="inline-flex items-center gap-1.5 px-3 h-8 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 cursor-pointer transition-all" title="Importar Configurações">
                <Upload className="w-3.5 h-3.5" />
                <span className="text-xs">Importar</span>
                <input
                  id={fileInputId}
                  type="file"
                  accept="application/json"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImport(f);
                    e.currentTarget.value = '';
                  }}
                  className="hidden"
                />
              </label>
            </div>
            {syncInfo && (
              <SyncResultModal result={syncInfo} onClose={() => setSyncInfo(null)} />
            )}

            {/* Tab Content */}
            {activeTab === 'templates' && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Templates</h3>
                {loading ? (
                <div className="py-12 text-center">
                  <div className="inline-block w-6 h-6 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                  <p className="mt-3 text-sm text-gray-500">Carregando templates...</p>
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm text-gray-500">Nenhum template encontrado</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-gray-200 rounded-md">
                  <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Ativo
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Categoria
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Idioma
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Variáveis
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Última Sincronização
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Último Uso
                    </th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredTemplates.map((template) => (
                    <tr 
                      key={template.id} 
                      className={`hover:bg-gray-50/50 transition-colors cursor-pointer ${selectedTemplate?.id === template.id ? 'bg-blue-50' : ''}`}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleActive(template);
                          }}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${template.active ? 'bg-blue-600' : 'bg-gray-200'}`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${template.active ? 'translate-x-4' : 'translate-x-0.5'}`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {template.active ? (
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-gray-300" />
                          )}
                          <span className="text-sm font-medium text-gray-900">{template.name}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleFavorite(template);
                            }}
                            className="text-yellow-500 hover:text-yellow-600 transition-colors"
                            title={template.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                          >
                            <Star className={`w-4 h-4 ${template.favorite ? 'fill-current' : 'opacity-30'}`} />
                          </button>
                          {(template.tags || []).length > 0 && (
                            <div className="flex items-center gap-1 ml-1">
                              {(template.tags || []).slice(0, 2).map(t => (
                                <span key={t} className="px-1.5 py-0.5 rounded text-[10px] font-medium text-gray-600 bg-gray-100 border border-gray-200">{t}</span>
                              ))}
                              {(template.tags || []).length > 2 && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium text-gray-600 bg-gray-100 border border-gray-200">+{(template.tags || []).length - 2}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                          {template.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {template.language}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {template.variable_count}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {new Date(template.last_sync).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {template.last_used_at
                          ? new Date(template.last_used_at).toLocaleDateString('pt-BR')
                          : '—'
                        }
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTemplate(template);
                              onEditTemplate(template);
                            }}
                            className="inline-flex items-center p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                            title="Editar Mapeamento"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTemplate(template);
                              onViewTemplate(template);
                            }}
                            className="inline-flex items-center p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTemplate(template);
                              onViewHistory(template);
                            }}
                            className="inline-flex items-center p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                            title="Histórico"
                          >
                            <History className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditTags(template);
                            }}
                            className="inline-flex items-center p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                            title={`Editar Tags (${(template.tags || []).join(', ') || 'nenhuma'})`}
                          >
                            <Tag className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleClone(template);
                            }}
                            className="inline-flex items-center p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                            title="Duplicar Template"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                  </table>
                </div>
              )}
              </div>
            )}

            {activeTab === 'mappings' && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Mapeamentos</h3>
                {loadingMappings ? (
                  <div className="py-12 text-center">
                    <div className="inline-block w-6 h-6 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="mt-3 text-sm text-gray-500">Carregando mapeamentos...</p>
                  </div>
                ) : allMappings.length === 0 ? (
                  <div className="py-12 text-center border border-gray-200 rounded-md bg-gray-50">
                    <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">Nenhum template encontrado</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {allMappings.map(({ template, mappings }) => (
                      <div key={template.id} className="border border-gray-200 rounded-md p-4 bg-white">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <MessageSquare className="w-4 h-4 text-gray-500" />
                            <h4 className="text-sm font-semibold text-gray-900">{template.name}</h4>
                            <span className="text-xs text-gray-500">
                              ({mappings.length} de {template.variable_count} variável{mappings.length !== 1 || template.variable_count !== 1 ? 's' : ''} mapeada{mappings.length !== 1 ? 's' : ''})
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              const t = templates.find(t => t.id === template.id);
                              if (t) onEditTemplate(t);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                          >
                            <Edit2 className="w-3 h-3" />
                            {mappings.length > 0 ? 'Editar' : 'Configurar'}
                          </button>
                        </div>
                        {mappings.length > 0 ? (
                          <div className="space-y-2">
                            {mappings.map((mapping) => (
                              <div key={mapping.id} className="flex items-center gap-3 text-xs bg-gray-50 p-2 rounded">
                                <span className="font-medium text-gray-700 w-8">#{mapping.variable_index}</span>
                                <span className="text-gray-600 flex-1">
                                  {mapping.module_name}.{mapping.field_path}
                                </span>
                                {mapping.fixed_value && (
                                  <span className="text-gray-500 italic">Valor fixo: {mapping.fixed_value}</span>
                                )}
                                {mapping.default_value && !mapping.fixed_value && (
                                  <span className="text-gray-500">Padrão: {mapping.default_value}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500 italic bg-gray-50 p-2 rounded">
                            Nenhum mapeamento configurado. Este template possui {template.variable_count} variável{template.variable_count !== 1 ? 's' : ''} que {template.variable_count === 1 ? 'precisa' : 'precisam'} ser mapeada{template.variable_count !== 1 ? 's' : ''}.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Histórico de Uso</h3>
                {loadingLogs ? (
                  <div className="py-12 text-center">
                    <div className="inline-block w-6 h-6 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="mt-3 text-sm text-gray-500">Carregando histórico...</p>
                  </div>
                ) : allLogs.length === 0 ? (
                  <div className="py-12 text-center border border-gray-200 rounded-md bg-gray-50">
                    <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">Nenhum template encontrado</p>
                  </div>
                ) : (
                  <>
                    {allLogs.some(({ logs }) => logs.length > 0) ? (
                      <div className="border border-gray-200 rounded-md overflow-hidden mb-4">
                        <table className="w-full">
                          <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Template</th>
                              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Telefone</th>
                              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Data/Hora</th>
                              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Módulo</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-100">
                            {allLogs.flatMap(({ template, logs }) =>
                              logs.map((log) => (
                                <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                                  <td className="px-4 py-3 text-sm text-gray-900">{template.name}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600">{log.phone_number}</td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                      log.status === 'ENTREGUE' || log.status === 'LIDA'
                                        ? 'bg-green-100 text-green-700 border border-green-200'
                                        : log.status === 'ERRO'
                                        ? 'bg-red-100 text-red-700 border border-red-200'
                                        : 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                                    }`}>
                                      {log.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {new Date(log.sent_at).toLocaleString('pt-BR')}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">{log.module_name || '—'}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="py-12 text-center border border-gray-200 rounded-md bg-gray-50 mb-4">
                        <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-sm text-gray-500">Nenhum histórico de envios encontrado</p>
                        <p className="text-xs text-gray-400 mt-1">O histórico de envios aparecerá aqui quando templates forem utilizados</p>
                      </div>
                    )}
                    <div className="border border-gray-200 rounded-md p-4 bg-gray-50">
                      <h4 className="text-xs font-semibold text-gray-700 mb-2">Resumo por Template</h4>
                      <div className="space-y-2">
                        {allLogs.map(({ template, logs }) => (
                          <div key={template.id} className="flex items-center justify-between text-xs text-gray-600 bg-white p-2 rounded border border-gray-200">
                            <span className="font-medium">{template.name}</span>
                            <span className="text-gray-500">
                              {logs.length} envio{logs.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Configurações</h3>
                <div className="border border-gray-200 rounded-md p-6 bg-white space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Settings className="w-5 h-5 text-gray-500" />
                      <h4 className="text-sm font-semibold text-gray-900">Configurações Gerais</h4>
                    </div>
                    <div className="space-y-3 mt-3">
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <div className="text-sm font-medium text-gray-900">Sincronização Automática</div>
                          <div className="text-xs text-gray-500">Sincronizar templates automaticamente a cada hora</div>
                        </div>
                        <button className="relative inline-flex h-5 w-9 items-center rounded-full bg-gray-200 transition-colors">
                          <span className="inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform translate-x-0.5"></span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <div className="text-sm font-medium text-gray-900">Notificações de Erro</div>
                          <div className="text-xs text-gray-500">Receber notificações quando ocorrerem erros no envio</div>
                        </div>
                        <button className="relative inline-flex h-5 w-9 items-center rounded-full bg-blue-600 transition-colors">
                          <span className="inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform translate-x-4"></span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <div>
                          <div className="text-sm font-medium text-gray-900">Validação de Variáveis</div>
                          <div className="text-xs text-gray-500">Validar se todas as variáveis estão mapeadas antes de enviar</div>
                        </div>
                        <button className="relative inline-flex h-5 w-9 items-center rounded-full bg-blue-600 transition-colors">
                          <span className="inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform translate-x-4"></span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText className="w-5 h-5 text-gray-500" />
                      <h4 className="text-sm font-semibold text-gray-900">Importar/Exportar</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleExport}
                        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Exportar Configurações
                      </button>
                      <label className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        Importar Configurações
                        <input
                          type="file"
                          accept="application/json"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleImport(f);
                            e.currentTarget.value = '';
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center gap-2 mb-3">
                      <MessageSquare className="w-5 h-5 text-gray-500" />
                      <h4 className="text-sm font-semibold text-gray-900">Estatísticas</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        <div className="text-xs text-gray-500 mb-1">Total de Templates</div>
                        <div className="text-lg font-semibold text-gray-900">{templates.length}</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        <div className="text-xs text-gray-500 mb-1">Templates Ativos</div>
                        <div className="text-lg font-semibold text-gray-900">{templates.filter(t => t.active).length}</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        <div className="text-xs text-gray-500 mb-1">Total de Mapeamentos</div>
                        <div className="text-lg font-semibold text-gray-900">{allMappings.reduce((sum, item) => sum + item.mappings.length, 0)}</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded border border-gray-200">
                        <div className="text-xs text-gray-500 mb-1">Total de Envios</div>
                        <div className="text-lg font-semibold text-gray-900">{allLogs.reduce((sum, item) => sum + item.logs.length, 0)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Details */}
        <div className="w-96 bg-gray-50 border-l border-gray-200 overflow-y-auto">
          {selectedTemplate ? (
            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{selectedTemplate.name}</h3>
                  <button
                    onClick={() => setSelectedTemplate(null)}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                  >
                    <XCircle className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">Categoria</div>
                    <div className="text-sm text-gray-900">{selectedTemplate.category}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">Idioma</div>
                    <div className="text-sm text-gray-900">{selectedTemplate.language}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">Variáveis</div>
                    <div className="text-sm text-gray-900">{selectedTemplate.variable_count}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">Status</div>
                    <div className="text-sm">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        selectedTemplate.active 
                          ? 'bg-green-100 text-green-700 border border-green-200' 
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}>
                        {selectedTemplate.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </div>
                  {selectedTemplate.tags && selectedTemplate.tags.length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-gray-500 mb-2">Tags</div>
                      <div className="flex flex-wrap gap-1">
                        {selectedTemplate.tags.map((tag, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded text-xs font-medium text-gray-600 bg-gray-100 border border-gray-200">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-medium text-gray-500 mb-1">Conteúdo</div>
                    <div className="p-3 bg-white border border-gray-200 rounded text-xs text-gray-700 whitespace-pre-wrap font-mono max-h-40 overflow-y-auto">
                      {selectedTemplate.content}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full p-6">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <MessageSquare className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum template selecionado</h3>
                <p className="text-sm text-gray-500">Selecione um template da lista para visualizar detalhes</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
