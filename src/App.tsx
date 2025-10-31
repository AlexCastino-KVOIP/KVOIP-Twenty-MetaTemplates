import { useState } from 'react';
import { WhatsAppTemplate } from './lib/localApi';
import Layout from './components/Layout';
import TemplatesList from './components/TemplatesList';
import TemplateMappingModal from './components/TemplateMappingModal';
import TemplateHistoryModal from './components/TemplateHistoryModal';
import TemplateViewModal from './components/TemplateViewModal';

function App() {
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate | null>(null);
  const [historyTemplate, setHistoryTemplate] = useState<WhatsAppTemplate | null>(null);
  const [viewTemplate, setViewTemplate] = useState<WhatsAppTemplate | null>(null);

  return (
    <Layout>
      <TemplatesList
        onEditTemplate={(template) => setSelectedTemplate(template)}
        onViewHistory={(template) => setHistoryTemplate(template)}
        onViewTemplate={(template) => setViewTemplate(template)}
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

      {viewTemplate && (
        <TemplateViewModal
          template={viewTemplate}
          onClose={() => setViewTemplate(null)}
        />
      )}
    </Layout>
  );
}

export default App;
