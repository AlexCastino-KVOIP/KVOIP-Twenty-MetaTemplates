import { Search, ChevronDown, Star, Users, Package, FileText, MessageSquare, BarChart3, Calendar, Tag, Zap, Settings, CheckSquare } from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const workspaceItems = [
  { icon: Users, label: 'Pessoas', active: false },
  { icon: Package, label: 'Empresas', active: false },
  { icon: FileText, label: 'Oportunidades', active: false },
  { icon: MessageSquare, label: 'Templates WhatsApp', active: true },
  { icon: BarChart3, label: 'Relatórios', active: false },
  { icon: Calendar, label: 'Calendário', active: false },
  { icon: Tag, label: 'Tags', active: false },
  { icon: Zap, label: 'Automações', active: false },
];

const favoriteItems = [
  { label: 'Stripe - Company', icon: Package, type: 'company' },
  { label: 'Airbnb - Company', icon: Package, type: 'company' },
  { label: 'Brian Chesky - Person', icon: Users, type: 'person' },
  { label: 'All Companies - View', icon: Package, type: 'view' },
  { label: 'Send NDA to Qonto - T...', icon: CheckSquare, type: 'task' },
  { label: 'Call Update - Note', icon: FileText, type: 'note' },
];

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  return (
    <div className={`bg-white border-r border-gray-200 transition-all duration-300 flex flex-col h-full ${isCollapsed ? 'w-16' : 'w-64'}`}>
      {/* Top: Search */}
      <div className="border-b border-gray-200 p-3 flex-shrink-0">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={isCollapsed ? "" : "Q Search"}
            className={`w-full pl-9 pr-3 h-9 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder:text-gray-400 bg-white ${isCollapsed ? 'px-9' : ''}`}
          />
        </div>
        {!isCollapsed && (
          <button className="mt-2 w-full text-left text-xs text-gray-500 hover:text-gray-700 transition-colors">
            Settings
          </button>
        )}
      </div>

      {/* Favorites Section */}
      {!isCollapsed && (
        <div className="border-b border-gray-200 py-3 px-3 flex-shrink-0 overflow-y-auto max-h-64">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">To Follow</div>
          <div className="space-y-1">
            {favoriteItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-gray-700 hover:bg-gray-100 transition-colors text-left"
                >
                  <Icon className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <span className="truncate flex-1">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Workspace Section - Scrollable */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-3 min-h-0">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Workspace</div>
        <div className="space-y-1">
          {workspaceItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                className={`w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors ${
                  item.active
                    ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${isCollapsed ? 'justify-center' : 'text-left'}`}
                title={isCollapsed ? item.label : ''}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${item.active ? 'text-blue-600' : 'text-gray-500'}`} />
                {!isCollapsed && (
                  <>
                    <span className="flex-1 font-medium">{item.label}</span>
                    {item.label === 'Empresas' && (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>
        
        {/* Expanded Companies submenu */}
        {!isCollapsed && workspaceItems.find(i => i.label === 'Empresas') && (
          <div className="ml-6 mt-1 space-y-0.5">
            <button className="w-full text-left px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded">
              All
            </button>
            <button className="w-full text-left px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded">
              Kanban
            </button>
            <button className="w-full text-left px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-50 rounded">
              &gt; I Per Stage
            </button>
          </div>
        )}
      </div>

      {/* Bottom Section - Fixed */}
      <div className="border-t border-gray-200 p-3 flex-shrink-0">
        <button
          className={`w-full flex items-center gap-2 px-2 py-2 rounded text-sm text-gray-700 hover:bg-gray-100 transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title={isCollapsed ? 'Support' : ''}
        >
          <Settings className="w-4 h-4 text-gray-500 flex-shrink-0" />
          {!isCollapsed && <span className="font-medium">Support</span>}
        </button>
      </div>
    </div>
  );
}

