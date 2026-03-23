import React, { useState } from 'react';
import { Calculator as CalcIcon, RefreshCw } from 'lucide-react';

export const Calculators: React.FC = () => {
  const [knots, setKnots] = useState<string>('');
  const [feet, setFeet] = useState<string>('');

  const kmh = knots ? (parseFloat(knots) * 1.852).toFixed(2) : '0.00';
  const meters = feet ? (parseFloat(feet) * 0.3048).toFixed(2) : '0.00';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold font-mono tracking-tight text-white">UNITÉS & CALCULS TECHNIQUES</h1>
        <p className="text-aero-muted text-sm mt-1 uppercase tracking-widest">Outils de conversion rapide pour l'ingénierie</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Speed Converter */}
        <div className="bg-aero-gray border border-aero-border p-8 rounded-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-aero-blue/10 rounded-lg">
              <CalcIcon className="text-aero-blue" size={24} />
            </div>
            <h2 className="text-lg font-bold uppercase tracking-tight">Vitesse Air</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Knots (kts)</label>
              <input 
                type="number" 
                value={knots}
                onChange={(e) => setKnots(e.target.value)}
                className="w-full bg-aero-dark border border-aero-border rounded-xl px-4 py-3 text-xl font-mono focus:border-aero-blue outline-none transition-colors"
                placeholder="0"
              />
            </div>
            <div className="flex items-center justify-center py-2">
              <RefreshCw className="text-aero-muted" size={20} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Kilomètres / Heure (km/h)</label>
              <div className="w-full bg-aero-dark/50 border border-aero-border rounded-xl px-4 py-3 text-xl font-mono text-aero-blue">
                {kmh}
              </div>
            </div>
          </div>
        </div>

        {/* Altitude Converter */}
        <div className="bg-aero-gray border border-aero-border p-8 rounded-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-aero-accent/10 rounded-lg">
              <CalcIcon className="text-aero-accent" size={24} />
            </div>
            <h2 className="text-lg font-bold uppercase tracking-tight">Altitude</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Pieds (ft)</label>
              <input 
                type="number" 
                value={feet}
                onChange={(e) => setFeet(e.target.value)}
                className="w-full bg-aero-dark border border-aero-border rounded-xl px-4 py-3 text-xl font-mono focus:border-aero-accent outline-none transition-colors"
                placeholder="0"
              />
            </div>
            <div className="flex items-center justify-center py-2">
              <RefreshCw className="text-aero-muted" size={20} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Mètres (m)</label>
              <div className="w-full bg-aero-dark/50 border border-aero-border rounded-xl px-4 py-3 text-xl font-mono text-aero-accent">
                {meters}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
