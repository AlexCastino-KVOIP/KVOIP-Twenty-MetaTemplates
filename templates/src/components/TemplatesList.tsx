import { useState, useEffect } from 'react';
import { WhatsAppTemplate, listTemplates, toggleTemplateActive, syncTemplatesMock, setTemplateFavorite, setTemplateTags, cloneTemplate, exportConfig, importConfig } from '../lib/localApi';
import { RefreshCw, Search, Edit2, Eye, History, CheckCircle2, XCircle, Star, StarOff, Copy, Download, Upload, Tag } from 'lucide-react';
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
  const fileInputId = 'import-config-input';

  useEffect(() => {
    loadTemplates();
  }, []);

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


  const categories = ['all', ...new Set(templates.map(t => t.category))];

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
          <div className="px-6 py-5 border-b border-neutral-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-semibold text-neutral-900 tracking-[-0.01em]">Templates WhatsApp</h1>
                <span className="text-xs text-neutral-400">/</span>
                <span className="text-sm text-neutral-500">Admin</span>
              </div>
              <button
                onClick={handleSync}
                disabled={syncing}
                className={`inline-flex items-center gap-2 px-3.5 h-9 rounded-full text-sm font-medium border transition-colors ${syncing ? 'border-neutral-300 text-neutral-400 bg-neutral-50' : 'border-neutral-300 text-neutral-700 hover:bg-neutral-50'}`}
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Sincronizando' : 'Sincronizar'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Buscar templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 h-9 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-800 focus:border-transparent placeholder:text-neutral-400"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 h-9 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-800 focus:border-transparent text-neutral-700"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'Todas Categorias' : cat}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setOnlyFavorites(!onlyFavorites)}
                className={`inline-flex items-center gap-2 px-3 h-9 border rounded-full text-sm transition-colors ${onlyFavorites ? 'border-amber-300 text-amber-700 bg-amber-50' : 'border-neutral-300 text-neutral-700 hover:bg-neutral-50'}`}
                title="Filtrar favoritos"
              >
                {onlyFavorites ? <Star className="w-4 h-4" /> : <StarOff className="w-4 h-4" />}
                Favoritos
              </button>

              <button
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-3 h-9 border border-neutral-300 rounded-full text-sm text-neutral-700 hover:bg-neutral-50"
                title="Exportar Configurações"
              >
                <Download className="w-4 h-4" />
                Exportar
              </button>

              <label className="inline-flex items-center gap-2 px-3 h-9 border border-neutral-300 rounded-full text-sm text-neutral-700 hover:bg-neutral-50 cursor-pointer" title="Importar Configurações">
                <Upload className="w-4 h-4" />
                Importar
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
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-neutral-200 border-t-neutral-700 rounded-full animate-spin"></div>
              <p className="mt-4 text-sm text-neutral-500">Carregando templates...</p>
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-neutral-500">Nenhum template encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 tracking-wider">
                      Ativo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 tracking-wider">
                      Nome
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 tracking-wider">
                      Categoria
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 tracking-wider">
                      Idioma
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 tracking-wider">
                      Variáveis
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 tracking-wider">
                      Última Sincronização
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 tracking-wider">
                      Último Uso
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-neutral-200">
                  {filteredTemplates.map((template) => (
                    <tr key={template.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => toggleActive(template)}
                          className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-800 focus:ring-offset-2"
                          style={{ backgroundColor: template.active ? '#111827' : '#e5e7eb' }}
                        >
                          <span
                            className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                            style={{ transform: template.active ? 'translateX(24px)' : 'translateX(4px)' }}
                          />
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {template.active ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-neutral-300" />
                          )}
                          <span className="text-sm font-medium text-neutral-900">{template.name}</span>
                          <button
                            onClick={() => handleToggleFavorite(template)}
                            className="ml-1 text-amber-500 hover:text-amber-600"
                            title={template.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                          >
                            <Star className={`w-4 h-4 ${template.favorite ? '' : 'opacity-30'}`} />
                          </button>
                          {(template.tags || []).length > 0 && (
                            <div className="flex items-center gap-1 ml-2">
                              {(template.tags || []).slice(0, 3).map(t => (
                                <span key={t} className="px-1.5 py-0.5 rounded-md border border-neutral-200 text-[11px] text-neutral-600 bg-neutral-50">{t}</span>
                              ))}
                              {(template.tags || []).length > 3 && (
                                <span className="px-1.5 py-0.5 rounded-md border border-neutral-200 text-[11px] text-neutral-600 bg-neutral-50">+{(template.tags || []).length - 3}</span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700">
                          {template.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                        {template.language}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                        {template.variable_count}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                        {new Date(template.last_sync).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                        {template.last_used_at
                          ? new Date(template.last_used_at).toLocaleDateString('pt-BR')
                          : '—'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onEditTemplate(template)}
                            className="inline-flex items-center p-1.5 text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors"
                            title="Editar Mapeamento"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onViewTemplate(template)}
                            className="inline-flex items-center p-1.5 text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onViewHistory(template)}
                            className="inline-flex items-center p-1.5 text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors"
                            title="Histórico"
                          >
                            <History className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEditTags(template)}
                            className="inline-flex items-center p-1.5 text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors"
                            title={`Editar Tags (${(template.tags || []).join(', ') || 'nenhuma'})`}
                          >
                            <Tag className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleClone(template)}
                            className="inline-flex items-center p-1.5 text-neutral-700 hover:bg-neutral-100 rounded-md transition-colors"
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
      </div>
    </div>
  );
}
