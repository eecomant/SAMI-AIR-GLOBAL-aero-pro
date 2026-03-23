import React, { useState, useMemo } from 'react';
import { Search, Info, Thermometer, Box, ChevronDown, ChevronUp, Filter, X, Shield, Gauge, Zap, Weight, Layers } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface Material {
  id: string;
  name: string;
  type: string;
  usage: string;
  density: string;
  strength: string;
  maxTemp: number;
  description: string;
  properties: string[];
}

const materials: Material[] = [
  { 
    id: 'MAT-001', 
    name: 'Aluminium 7075-T6', 
    type: 'Alliage', 
    usage: 'Structures d\'ailes, longerons',
    density: '2.81 g/cm³',
    strength: '572 MPa',
    maxTemp: 150,
    description: 'L\'aluminium 7075-T6 est l\'un des alliages d\'aluminium les plus résistants disponibles. Son rapport résistance/poids élevé le rend idéal pour les structures aéronautiques fortement sollicitées.',
    properties: ['Excellente résistance à la fatigue', 'Bonne usinabilité', 'Résistance à la corrosion modérée']
  },
  { 
    id: 'MAT-002', 
    name: 'Titane Ti-6Al-4V', 
    type: 'Métal', 
    usage: 'Composants moteur, fixations',
    density: '4.43 g/cm³',
    strength: '1100 MPa',
    maxTemp: 400,
    description: 'Le Ti-6Al-4V est l\'alliage de titane le plus utilisé. Il offre une excellente combinaison de haute résistance, de légèreté et de résistance à la corrosion, même à des températures élevées.',
    properties: ['Biocompatible', 'Faible conductivité thermique', 'Excellente résistance à la corrosion']
  },
  { 
    id: 'MAT-003', 
    name: 'Inconel 718', 
    type: 'Superalliage', 
    usage: 'Turbines, échappements',
    density: '8.19 g/cm³',
    strength: '1375 MPa',
    maxTemp: 700,
    description: 'L\'Inconel 718 est un superalliage de nickel-chrome austénitique. Il est conçu pour présenter des propriétés de rendement, de traction et de rupture par fluage exceptionnellement élevées à des températures allant jusqu\'à 700°C.',
    properties: ['Résistance à l\'oxydation', 'Soudabilité exceptionnelle', 'Haute résistance mécanique à chaud']
  },
  { 
    id: 'MAT-004', 
    name: 'Composite Carbone/Époxy', 
    type: 'Composite', 
    usage: 'Fuselage, gouvernes',
    density: '1.60 g/cm³',
    strength: '1500 MPa',
    maxTemp: 120,
    description: 'Les composites carbone/époxy offrent une rigidité et une résistance spécifiques extrêmement élevées. Ils permettent des gains de masse considérables par rapport aux métaux traditionnels.',
    properties: ['Anisotropie contrôlable', 'Excellente résistance à la corrosion', 'Faible dilatation thermique']
  },
  { 
    id: 'MAT-005', 
    name: 'Acier 15-5 PH', 
    type: 'Acier', 
    usage: 'Trains d\'atterrissage, arbres',
    density: '7.80 g/cm³',
    strength: '1000 MPa',
    maxTemp: 315,
    description: 'Le 15-5 PH est un acier inoxydable martensitique à durcissement par précipitation. Il offre une grande ténacité et une bonne résistance à la corrosion.',
    properties: ['Haute ténacité', 'Bonne résistance à la corrosion', 'Facilité de traitement thermique']
  },
];

export const Materials: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('Tous');
  const [maxTempFilter, setMaxTempFilter] = useState<number>(800);
  const [minTempFilter, setMinTempFilter] = useState<number>(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);

  const filteredMaterials = useMemo(() => {
    return materials.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           m.usage.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = selectedType === 'Tous' || m.type === selectedType;
      const matchesTemp = m.maxTemp <= maxTempFilter && m.maxTemp >= minTempFilter;
      return matchesSearch && matchesType && matchesTemp;
    });
  }, [searchTerm, selectedType, maxTempFilter, minTempFilter]);

  const types = ['Tous', ...new Set(materials.map(m => m.type))];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header>
        <h1 className="text-3xl font-bold font-mono tracking-tight uppercase">Base de Données Matériaux</h1>
        <p className="text-aero-muted text-sm mt-1 uppercase tracking-widest">Spécifications techniques & Propriétés physico-chimiques</p>
      </header>

      {/* Detailed View Modal */}
      {selectedMaterial && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-aero-gray border border-aero-border w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-aero-border flex items-center justify-between bg-aero-dark/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-aero-blue/10 rounded-lg text-aero-blue">
                  <Box size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-mono uppercase tracking-tight">{selectedMaterial.name}</h3>
                  <span className="text-[10px] font-bold text-aero-blue uppercase tracking-widest">{selectedMaterial.type}</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedMaterial(null)}
                className="p-2 hover:bg-aero-border rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-8">
              <section className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-aero-muted flex items-center gap-2">
                  <Info size={14} /> Description Générale
                </h4>
                <p className="text-sm leading-relaxed text-aero-text/90">
                  {selectedMaterial.description}
                </p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-aero-dark/30 border border-aero-border rounded-xl space-y-1">
                  <p className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Densité</p>
                  <p className="text-lg font-mono font-bold text-aero-blue">{selectedMaterial.density}</p>
                </div>
                <div className="p-4 bg-aero-dark/30 border border-aero-border rounded-xl space-y-1">
                  <p className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Résistance</p>
                  <p className="text-lg font-mono font-bold text-aero-blue">{selectedMaterial.strength}</p>
                </div>
                <div className="p-4 bg-aero-dark/30 border border-aero-border rounded-xl space-y-1">
                  <p className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Temp. Max</p>
                  <p className="text-lg font-mono font-bold text-orange-400">{selectedMaterial.maxTemp}°C</p>
                </div>
              </div>

              <section className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-aero-muted flex items-center gap-2">
                  <Shield size={14} /> Propriétés Clés
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedMaterial.properties.map((prop, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-aero-border/20 rounded-lg border border-aero-border/50">
                      <div className="w-1.5 h-1.5 rounded-full bg-aero-blue"></div>
                      <span className="text-xs">{prop}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-aero-muted flex items-center gap-2">
                  <Zap size={14} /> Applications Typiques
                </h4>
                <p className="text-sm text-aero-text/80 italic">
                  {selectedMaterial.usage}
                </p>
              </section>
            </div>

            <div className="p-6 border-t border-aero-border bg-aero-dark/50 flex justify-end">
              <button 
                onClick={() => setSelectedMaterial(null)}
                className="px-6 py-2 bg-aero-blue text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-blue/80 transition-all"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-aero-gray border border-aero-border p-6 rounded-xl space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-aero-muted" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un matériau ou une application..."
              className="w-full bg-aero-dark border border-aero-border rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-aero-blue transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-aero-muted" size={16} />
            <select 
              className="w-full bg-aero-dark border border-aero-border rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-aero-blue appearance-none cursor-pointer"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-3 px-3 bg-aero-dark border border-aero-border rounded-lg">
            <Thermometer className="text-aero-muted" size={16} />
            <div className="flex-1 space-y-1 py-1">
              <div className="flex justify-between text-[8px] font-bold uppercase text-aero-muted">
                <span>Temp Range</span>
                <span>{minTempFilter}°C - {maxTempFilter}°C</span>
              </div>
              <div className="flex gap-2">
                <input 
                  type="range" 
                  min="0" 
                  max="800" 
                  step="50"
                  className="w-full h-1 bg-aero-border rounded-lg appearance-none cursor-pointer accent-aero-blue"
                  value={maxTempFilter}
                  onChange={(e) => setMaxTempFilter(parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-aero-border/30 rounded-full border border-aero-border">
            <span className="text-[10px] font-bold text-aero-muted uppercase">Min Temp:</span>
            <input 
              type="number" 
              className="bg-transparent w-12 text-[10px] font-mono focus:outline-none"
              value={minTempFilter}
              onChange={(e) => setMinTempFilter(parseInt(e.target.value) || 0)}
            />
            <span className="text-[10px] text-aero-muted">°C</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-aero-border/30 rounded-full border border-aero-border">
            <span className="text-[10px] font-bold text-aero-muted uppercase">Max Temp:</span>
            <input 
              type="number" 
              className="bg-transparent w-12 text-[10px] font-mono focus:outline-none"
              value={maxTempFilter}
              onChange={(e) => setMaxTempFilter(parseInt(e.target.value) || 0)}
            />
            <span className="text-[10px] text-aero-muted">°C</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMaterials.map((material) => (
          <div 
            key={material.id} 
            className="bg-aero-gray border border-aero-border rounded-xl overflow-hidden hover:border-aero-blue/50 transition-all group cursor-pointer"
            onClick={() => setSelectedMaterial(material)}
          >
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold font-mono tracking-tight group-hover:text-aero-blue transition-colors">{material.name}</h3>
                  <span className="inline-block px-2 py-0.5 bg-aero-border rounded text-[10px] font-bold text-aero-muted uppercase tracking-widest">
                    {material.type}
                  </span>
                </div>
                <div className="p-2 bg-aero-dark rounded-lg text-aero-muted group-hover:text-aero-blue transition-colors">
                  <Box size={20} />
                </div>
              </div>

              <p className="text-xs text-aero-muted line-clamp-2 italic">
                {material.usage}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <p className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Résistance</p>
                  <p className="text-xs font-mono font-bold">{material.strength}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Temp. Max</p>
                  <p className="text-xs font-mono font-bold text-orange-400">{material.maxTemp}°C</p>
                </div>
              </div>

              <button 
                className="w-full mt-4 flex items-center justify-center gap-2 py-2 text-[10px] font-bold uppercase tracking-widest border border-aero-border rounded-lg hover:bg-aero-blue/10 hover:text-aero-blue transition-all"
              >
                <Info size={14} /> Voir Détails
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredMaterials.length === 0 && (
        <div className="text-center py-20 bg-aero-gray border border-dashed border-aero-border rounded-xl">
          <Search className="mx-auto text-aero-muted mb-4" size={48} />
          <h3 className="text-xl font-bold font-mono uppercase">Aucun résultat</h3>
          <p className="text-aero-muted text-sm mt-2">Ajustez vos filtres pour trouver ce que vous cherchez.</p>
        </div>
      )}
    </div>
  );
};
