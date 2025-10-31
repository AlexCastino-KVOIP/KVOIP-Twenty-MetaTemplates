import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { WhatsAppTemplate, TemplateMapping, listMappingsByTemplate } from '../lib/localApi';
import TemplatePreview from './TemplatePreview';

interface TemplateViewModalProps {
  template: WhatsAppTemplate;
  onClose: () => void;
}

export default function TemplateViewModal({ template, onClose }: TemplateViewModalProps) {
  const [mappings, setMappings] = useState<Partial<TemplateMapping>[]>([]);

  useEffect(() => {
    const load = async () => {
      const data = await listMappingsByTemplate(template.id);
      if (data.length > 0) {
        setMappings(data);
      } else {
        const defaults: Partial<TemplateMapping>[] = [];
        for (let i = 1; i <= template.variable_count; i++) {
          defaults.push({
            template_id: template.id,
            variable_index: i,
            module_name: 'Cliente',
            field_path: 'nome',
            default_value: 'Valor não informado',
            fixed_value: null,
            composite_expression: null,
          });
        }
        setMappings(defaults);
      }
    };
    load();
  }, [template.id]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Visualizar Template</h2>
            <p className="text-sm text-gray-500 mt-0.5">{template.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="space-y-2">
            <div className="text-xs text-gray-500 font-medium">Estrutura Original</div>
            <div className="p-3 bg-white border border-gray-200 rounded-md text-sm text-gray-700 whitespace-pre-wrap font-mono">
              {template.content}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-gray-900 mb-3">Pré-visualização</div>
            <TemplatePreview template={template} mappings={mappings} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end bg-gray-50">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}


