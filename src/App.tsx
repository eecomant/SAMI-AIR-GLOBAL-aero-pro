/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Maintenance } from './components/Maintenance';
import { Calculators } from './components/Calculators';
import { Materials } from './components/Materials';
import { Toaster } from 'sonner';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'maintenance':
        return <Maintenance />;
      case 'calculators':
        return <Calculators />;
      case 'materials':
        return <Materials />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-aero-dark overflow-hidden">
      <Toaster position="top-right" theme="dark" richColors />
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 overflow-y-auto p-8 relative">
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
          style={{ 
            backgroundImage: `radial-gradient(#E6EDF3 1px, transparent 1px)`,
            backgroundSize: '32px 32px'
          }} 
        />
        
        <div className="max-w-7xl mx-auto relative z-10">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
