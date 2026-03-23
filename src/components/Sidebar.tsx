import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Wrench, 
  Calculator, 
  Database, 
  Settings, 
  Plane,
  AlertTriangle,
  Clock,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'calculators', label: 'Calculateurs', icon: Calculator },
  { id: 'materials', label: 'Matériaux', icon: Database },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className={cn(
      "h-screen bg-aero-gray border-r border-aero-border transition-all duration-300 flex flex-col",
      isOpen ? "w-64" : "w-20"
    )}>
      <div className="p-6 flex items-center justify-between border-b border-aero-border">
        {isOpen && (
          <div className="flex items-center gap-3">
            <Plane className="text-aero-blue w-8 h-8" />
            <span className="font-mono font-bold text-lg tracking-tighter">AEROMECH<span className="text-aero-blue">PRO</span></span>
          </div>
        )}
        {!isOpen && <Plane className="text-aero-blue w-8 h-8 mx-auto" />}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 hover:bg-aero-border rounded-md transition-colors"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all group",
              activeTab === item.id 
                ? "bg-aero-blue/10 text-aero-blue border border-aero-blue/20" 
                : "text-aero-muted hover:bg-aero-border hover:text-aero-text"
            )}
          >
            <item.icon size={22} className={cn(
              "transition-colors",
              activeTab === item.id ? "text-aero-blue" : "group-hover:text-aero-text"
            )} />
            {isOpen && <span className="font-medium text-sm">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-aero-border">
        <div className={cn(
          "flex items-center gap-3 p-3 rounded-lg bg-aero-dark/50 border border-aero-border",
          !isOpen && "justify-center"
        )}>
          <div className="w-8 h-8 rounded-full bg-aero-blue flex items-center justify-center text-xs font-bold">
            JD
          </div>
          {isOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">Jean Dupont</p>
              <p className="text-[10px] text-aero-muted truncate">Ingénieur Méc. Sr.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
