import { useState } from 'react';
import { WhatsAppTemplate } from './lib/localApi';
import TemplatesList from './components/TemplatesList';
import TemplateMappingModal from './components/TemplateMappingModal';
import TemplateHistoryModal from './components/TemplateHistoryModal';

function App() {
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate | null>(null);
  const [historyTemplate, setHistoryTemplate] = useState<WhatsAppTemplate | null>(null);

  return (
    <>
      <TemplatesList
        onEditTemplate={(template) => setSelectedTemplate(template)}
        onViewHistory={(template) => setHistoryTemplate(template)}
      />

      {selectedTemplate && (
        <TemplateMappingModal
          template={selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
          onSave={() => {
            setSelectedTemplate(null);
          }}
        />
      )}

      {historyTemplate && (
        <TemplateHistoryModal
          template={historyTemplate}
          onClose={() => setHistoryTemplate(null)}
        />
      )}
    </>
  );
}

export default App;
