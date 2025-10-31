import { ReactNode, useState } from 'react';
import { Search, MoreVertical } from 'lucide-react';

interface Tab {
  id: string;
  label: string;
  active: boolean;
}

interface RecordLayoutProps {
  title: string;
  subtitle?: string;
  tabs?: Tab[];
  onTabChange?: (tabId: string) => void;
  leftPanel: ReactNode;
  rightPanel?: ReactNode;
}

export default function RecordLayout({ 
  title, 
  subtitle, 
  tabs = [], 
  onTabChange, 
  leftPanel, 
  rightPanel 
}: RecordLayoutProps) {
  return (
    <div className="h-full flex flex-col bg-white">
      {/* Tabs Header */}
      {tabs.length > 0 && (
        <div className="border-b border-gray-200 px-6">
          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange?.(tab.id)}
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
      )}

      {/* Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel */}
        <div className="flex-1 overflow-y-auto border-r border-gray-200">
          <div className="p-6">
            {/* Record Header */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-lg font-semibold">{title.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                      <Search className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                  {subtitle && (
                    <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
                  )}
                </div>
              </div>
              <button className="p-2 hover:bg-gray-100 rounded transition-colors">
                <MoreVertical className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Left Panel Content */}
            {leftPanel}
          </div>
        </div>

        {/* Right Panel */}
        {rightPanel && (
          <div className="w-96 bg-gray-50 overflow-y-auto">
            {rightPanel}
          </div>
        )}
      </div>
    </div>
  );
}

