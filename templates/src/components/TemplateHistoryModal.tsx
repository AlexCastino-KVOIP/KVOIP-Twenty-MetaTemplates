import { useState, useEffect } from 'react';
import { WhatsAppTemplate, TemplateLog, listLogsByTemplate } from '../lib/localApi';
import { X, Filter, Download, CheckCircle2, XCircle, Clock, Eye } from 'lucide-react';

interface TemplateHistoryModalProps {
  template: WhatsAppTemplate;
  onClose: () => void;
}

const STATUS_CONFIG = {
  ENVIADA: { label: 'Enviada', color: 'neutral', icon: Clock },
  ENTREGUE: { label: 'Entregue', color: 'emerald', icon: CheckCircle2 },
  LIDA: { label: 'Lida', color: 'emerald', icon: Eye },
  ERRO: { label: 'Erro', color: 'rose', icon: XCircle },
};

export default function TemplateHistoryModal({ template, onClose }: TemplateHistoryModalProps) {
  const [logs, setLogs] = useState<TemplateLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('30');

  useEffect(() => {
    loadLogs();
  }, [template.id, statusFilter, dateFilter]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      let gte: string | undefined = undefined;
      if (dateFilter !== 'all') {
        const daysAgo = new Date();
        daysAgo.setDate(daysAgo.getDate() - parseInt(dateFilter));
        gte = daysAgo.toISOString();
      }
      const data = await listLogsByTemplate(template.id, {
        status: statusFilter === 'all' ? undefined : (statusFilter as any),
        gteSentAt: gte,
        limit: 100,
      });
      setLogs(data || []);
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStats = () => {
    const total = logs.length;
    const enviada = logs.filter(l => l.status === 'ENVIADA').length;
    const entregue = logs.filter(l => l.status === 'ENTREGUE').length;
    const lida = logs.filter(l => l.status === 'LIDA').length;
    const erro = logs.filter(l => l.status === 'ERRO').length;

    return { total, enviada, entregue, lida, erro };
  };

  const stats = getStatusStats();

  const exportToCSV = () => {
    const headers = ['Data/Hora', 'Destinatário', 'Status', 'Módulo', 'Mensagem'];
    const rows = logs.map(log => [
      new Date(log.sent_at).toLocaleString('pt-BR'),
      log.phone_number,
      log.status,
      log.module_name || '-',
      log.message_preview.replace(/\n/g, ' '),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historico_${template.name}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-neutral-200">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-neutral-900">Histórico de Uso</h2>
            <p className="text-sm text-neutral-500 mt-1">{template.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-neutral-200 bg-neutral-50">
          <div className="grid grid-cols-5 gap-4 mb-4">
            <div className="bg-white rounded-lg p-4 border border-neutral-200">
              <div className="text-2xl font-bold text-neutral-900">{stats.total}</div>
              <div className="text-xs text-neutral-500 mt-1">Total de Envios</div>
            </div>
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
              <div className="text-2xl font-bold text-neutral-800">{stats.enviada}</div>
              <div className="text-xs text-neutral-600 mt-1">Enviadas</div>
            </div>
            <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
              <div className="text-2xl font-bold text-emerald-700">{stats.entregue}</div>
              <div className="text-xs text-emerald-700 mt-1">Entregues</div>
            </div>
            <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
              <div className="text-2xl font-bold text-emerald-700">{stats.lida}</div>
              <div className="text-xs text-emerald-700 mt-1">Lidas</div>
            </div>
            <div className="bg-rose-50 rounded-lg p-4 border border-rose-200">
              <div className="text-2xl font-bold text-rose-700">{stats.erro}</div>
              <div className="text-xs text-rose-700 mt-1">Erros</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-neutral-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-800"
              >
                <option value="all">Todos os Status</option>
                <option value="ENVIADA">Enviada</option>
                <option value="ENTREGUE">Entregue</option>
                <option value="LIDA">Lida</option>
                <option value="ERRO">Erro</option>
              </select>
            </div>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-800"
            >
              <option value="7">Últimos 7 dias</option>
              <option value="30">Últimos 30 dias</option>
              <option value="90">Últimos 90 dias</option>
              <option value="all">Todo o período</option>
            </select>

            <button
              onClick={exportToCSV}
            className="ml-auto inline-flex items-center gap-2 px-4 py-2 bg-neutral-100 text-neutral-700 text-sm font-medium rounded-lg hover:bg-neutral-200 transition-colors"
            >
              <Download className="w-4 h-4" />
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-gray-500">Nenhum registro encontrado</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data/Hora
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Destinatário
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Módulo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mensagem
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => {
                  const statusConfig = STATUS_CONFIG[log.status];
                  const StatusIcon = statusConfig.icon;

                  return (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(log.sent_at).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {log.phone_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {log.module_name || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-${statusConfig.color}-100 text-${statusConfig.color}-800`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="max-w-md truncate" title={log.message_preview}>
                          {log.message_preview}
                        </div>
                        {log.error_message && (
                          <div className="text-xs text-red-600 mt-1">
                            {log.error_message}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Exibindo {logs.length} registro{logs.length !== 1 ? 's' : ''}
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
