import { X, AlertTriangle, CheckCircle2, Plus, Trash2, Info } from 'lucide-react';

interface ChangeItem {
  id: string;
  name: string;
  changes: string[];
}

interface SyncResultModalProps {
  result: { added: number; updated: number; removed: number; changes: ChangeItem[] };
  onClose: () => void;
}

export default function SyncResultModal({ result, onClose }: SyncResultModalProps) {
  const variableChangeItems = result.changes.filter(c => c.changes.some(s => s.includes('variable_count')));
  const updatedItems = result.changes.filter(c => c.changes.includes('content alterado') || c.changes.some(s => s.includes('variable_count')));
  const addedItems = result.changes.filter(c => c.changes.includes('novo template'));
  const removedItems = result.changes.filter(c => c.changes.includes('removido da Meta'));

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-neutral-200">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-neutral-900">Resultado da Sincronização</h2>
            <p className="text-sm text-neutral-500 mt-1">Resumo das alterações detectadas</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-neutral-500" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-neutral-50 rounded-lg p-3 border border-neutral-200 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <div className="text-sm text-neutral-800"><span className="font-semibold">{result.added}</span> novos</div>
            </div>
            <div className="bg-neutral-50 rounded-lg p-3 border border-neutral-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-neutral-700" />
              <div className="text-sm text-neutral-800"><span className="font-semibold">{result.updated}</span> atualizados</div>
            </div>
            <div className="bg-neutral-50 rounded-lg p-3 border border-neutral-200 flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-600" />
              <div className="text-sm text-neutral-800"><span className="font-semibold">{result.removed}</span> excluídos</div>
            </div>
          </div>

          {variableChangeItems.length > 0 && (
            <div className="rounded-lg p-3 border border-amber-200 bg-amber-50">
              <div className="flex items-center gap-2 text-amber-800 text-sm font-semibold">
                <AlertTriangle className="w-4 h-4" />
                Alterações de variáveis detectadas — revisão de mapeamento recomendada
              </div>
              <div className="mt-2 text-xs text-amber-900 space-y-1">
                {variableChangeItems.map(item => (
                  <div key={item.id} className="flex items-start gap-2">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-amber-700">—</span>
                    <span>{item.changes.filter(s => s.includes('variable_count')).join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {updatedItems.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-neutral-800 text-sm font-semibold mb-2">
                <Info className="w-4 h-4" />
                Templates atualizados
              </div>
              <div className="text-xs text-neutral-700 space-y-1 max-h-40 overflow-auto">
                {updatedItems.map(item => (
                  <div key={item.id} className="flex items-start gap-2">
                    <span className="font-medium text-neutral-900">{item.name}</span>
                    <span className="text-neutral-400">—</span>
                    <span>{item.changes.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {addedItems.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-neutral-800 text-sm font-semibold mb-2">
                <Plus className="w-4 h-4" />
                Templates novos
              </div>
              <div className="text-xs text-neutral-700 space-y-1">
                {addedItems.map(item => (
                  <div key={item.id} className="flex items-start gap-2">
                    <span className="font-medium text-neutral-900">{item.name}</span>
                    <span className="text-neutral-400">—</span>
                    <span>{item.changes.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {removedItems.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-neutral-800 text-sm font-semibold mb-2">
                <Trash2 className="w-4 h-4" />
                Templates excluídos
              </div>
              <div className="text-xs text-neutral-700 space-y-1">
                {removedItems.map(item => (
                  <div key={item.id} className="flex items-start gap-2">
                    <span className="font-medium text-neutral-900">{item.name}</span>
                    <span className="text-neutral-400">—</span>
                    <span>{item.changes.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-neutral-200 flex items-center justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 rounded-lg transition-colors">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}


