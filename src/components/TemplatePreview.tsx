import { useState } from 'react';
import { WhatsAppTemplate, TemplateMapping } from '../lib/localApi';
import { Smartphone, RefreshCw } from 'lucide-react';

interface TemplatePreviewProps {
  template: WhatsAppTemplate;
  mappings: Partial<TemplateMapping>[];
}

const SAMPLE_DATA: Record<string, Record<string, string>> = {
  Cliente: {
    nome: 'João da Silva',
    email: 'joao@example.com',
    telefone: '(11) 98765-4321',
    cidade: 'São Paulo',
  },
  Pedido: {
    numero: '1258',
    data_entrega: '04/11/2025',
    valor_total: 'R$ 459,90',
    status: 'Em trânsito',
  },
  Fatura: {
    numero: 'FAT-2025-001',
    valor: 'R$ 1.250,00',
    data_vencimento: '15/11/2025',
  },
  Atendimento: {
    protocolo: 'AT-98765',
    assunto: 'Dúvida sobre produto',
    data: '30/10/2025',
  },
  Produto: {
    nome: 'Notebook Dell Inspiron',
    preco: 'R$ 3.499,00',
    estoque: '12 unidades',
  },
};

export default function TemplatePreview({ template, mappings }: TemplatePreviewProps) {
  const [useRealData, setUseRealData] = useState(false);

  const renderPreview = () => {
    let preview = template.content;

    mappings.forEach((mapping) => {
      if (!mapping.variable_index) return;

      const variablePattern = `{{${mapping.variable_index}}}`;
      let replacementValue = '';

      if (mapping.fixed_value) {
        replacementValue = mapping.fixed_value;
      } else if (mapping.module_name && mapping.field_path) {
        const moduleData = SAMPLE_DATA[mapping.module_name];
        replacementValue = moduleData?.[mapping.field_path] || mapping.default_value || 'N/A';
      } else {
        replacementValue = mapping.default_value || 'N/A';
      }

      preview = preview.replace(new RegExp(variablePattern, 'g'), replacementValue);
    });

    return preview;
  };

  const getMappingExample = (mapping: Partial<TemplateMapping>) => {
    if (mapping.fixed_value) {
      return mapping.fixed_value;
    }
    if (mapping.module_name && mapping.field_path) {
      const moduleData = SAMPLE_DATA[mapping.module_name];
      return moduleData?.[mapping.field_path] || mapping.default_value || 'N/A';
    }
    return mapping.default_value || 'N/A';
  };

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-md p-5 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-gray-700" />
            <span className="text-sm font-semibold text-gray-900">Pré-visualização WhatsApp</span>
          </div>
          <button
            onClick={() => setUseRealData(!useRealData)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200 rounded transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            Dados Simulados
          </button>
        </div>

        <div className="bg-white rounded-md p-4 shadow-sm">
          <div className="flex items-start gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-semibold">EMP</span>
            </div>
            <div className="flex-1">
              <div className="bg-white border border-gray-200 rounded-md rounded-tl-none p-3 shadow-sm">
                <p className="text-sm text-gray-900 whitespace-pre-wrap leading-relaxed">
                  {renderPreview()}
                </p>
              </div>
              <span className="text-xs text-gray-400 mt-1 block">Agora mesmo</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-md p-4 border border-gray-200">
        <h4 className="text-xs font-semibold text-gray-900 mb-3">Mapeamento em Tempo Real</h4>
        <div className="space-y-2">
          {mappings.map((mapping, index) => (
            <div key={index} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-2 py-0.5 bg-yellow-50 text-yellow-700 border border-yellow-200 font-medium rounded">
                  {`{{${mapping.variable_index}}}`}
                </span>
                <span className="text-gray-500">→</span>
                <span className="text-gray-600">
                  {mapping.module_name}.{mapping.field_path}
                </span>
              </div>
              <span className="font-medium text-gray-900">
                "{getMappingExample(mapping)}"
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
        <h4 className="text-xs font-semibold text-gray-900 mb-2">ℹ️ Sobre a Pré-visualização</h4>
        <ul className="text-xs text-gray-700 space-y-1">
          <li>• Os dados exibidos são exemplos para simulação</li>
          <li>• Valores reais serão carregados no momento do envio</li>
          <li>• Campos vazios usarão o valor padrão configurado</li>
          <li>• Valores fixos sempre sobrescrevem dados do módulo</li>
        </ul>
      </div>
    </div>
  );
}
