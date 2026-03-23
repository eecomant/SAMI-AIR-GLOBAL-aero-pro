import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, Filter, Download, Plus, MoreVertical, X, 
  Calendar as CalendarIcon, User, Wrench, Plane as PlaneIcon, 
  AlertCircle, FileText, Package, Trash2, Edit2, CheckCircle2,
  Clock, ChevronDown, Archive, History, ArrowUpDown, TrendingDown
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';

const initialLogs = [
  { id: 'LOG-8842', aircraft: 'A-320 Neo', component: 'Pompe Hydraulique', type: 'Corrective', date: '2026-03-20', tech: 'M. Lefebvre', status: 'Terminé', archived: false },
  { id: 'LOG-8841', aircraft: 'B-737 Max', component: 'Actionneur Volet', type: 'Préventive', date: '2026-03-19', tech: 'S. Bernard', status: 'En cours', archived: false },
  { id: 'LOG-8840', aircraft: 'A-350', component: 'Sonde Pitot', type: 'Inspection', date: '2026-03-18', tech: 'J. Dupont', status: 'Terminé', archived: false },
  { id: 'LOG-8839', aircraft: 'C-130', component: 'Pales Hélice', type: 'Révision', date: '2026-03-15', tech: 'L. Martin', status: 'En attente', archived: false },
  { id: 'LOG-8838', aircraft: 'Falcon 8X', component: 'Batterie APU', type: 'Remplacement', date: '2026-03-12', tech: 'M. Lefebvre', status: 'Terminé', archived: false },
];

const initialParts = [
  { id: 'PRT-101', name: 'Filtre Huile', stock: 45, unit: 'pcs', category: 'Moteur', logId: 'LOG-8842' },
  { id: 'PRT-102', name: 'Joint Torique', stock: 120, unit: 'pcs', category: 'Hydraulique', logId: 'LOG-8842' },
  { id: 'PRT-103', name: 'Sonde Pitot', stock: 5, unit: 'pcs', category: 'Avionique', logId: 'LOG-8840' },
  { id: 'PRT-104', name: 'Batterie 24V', stock: 8, unit: 'pcs', category: 'Électrique', logId: '' },
];

const initialStockHistory = [
  { date: '03-10', 'Filtre Huile': 50, 'Joint Torique': 150, 'Sonde Pitot': 10 },
  { date: '03-12', 'Filtre Huile': 48, 'Joint Torique': 140, 'Sonde Pitot': 8 },
  { date: '03-15', 'Filtre Huile': 45, 'Joint Torique': 130, 'Sonde Pitot': 8 },
  { date: '03-18', 'Filtre Huile': 45, 'Joint Torique': 120, 'Sonde Pitot': 5 },
  { date: '03-20', 'Filtre Huile': 45, 'Joint Torique': 120, 'Sonde Pitot': 5 },
];

export const Maintenance: React.FC = () => {
  const [logs, setLogs] = useState(initialLogs);
  const [parts, setParts] = useState(initialParts);
  const [stockHistory, setStockHistory] = useState(initialStockHistory);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [isConsumeModalOpen, setIsConsumeModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  
  // Search & Filters State (Logs)
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [techFilter, setTechFilter] = useState('Tous');
  const [statusFilter, setStatusFilter] = useState('Tous');
  const [currentPage, setCurrentPage] = useState(1);
  const logsPerPage = 5;

  // Search & Sort State (Parts)
  const [partSearch, setPartSearch] = useState('');
  const [partSort, setPartSort] = useState<'stock-asc' | 'stock-desc' | 'name'>('name');

  const [selectedPart, setSelectedPart] = useState<typeof initialParts[0] | null>(null);
  const [editingPart, setEditingPart] = useState<typeof initialParts[0] | null>(null);
  const [consumeQty, setConsumeQty] = useState(1);
  const [consumeLogId, setConsumeLogId] = useState('');

  // Report State
  const [reportConfig, setReportConfig] = useState({
    period: 'Mois',
    type: 'Tous',
    aircraft: 'Tous'
  });

  const [newEntry, setNewEntry] = useState({
    aircraft: '',
    component: '',
    type: 'Préventive',
    date: new Date().toISOString().split('T')[0],
    tech: '',
    status: 'En attente'
  });

  const [newPart, setNewPart] = useState({
    name: '',
    stock: 0,
    unit: 'pcs',
    category: 'Général',
    logId: ''
  });

  const technicians = ['Tous', ...new Set(logs.map(l => l.tech))];
  const aircrafts = ['Tous', ...new Set(logs.map(l => l.aircraft))];
  const interventionTypes = ['Tous', 'Préventive', 'Corrective', 'Inspection', 'Révision', 'Remplacement'];

  // Low Stock Notifications
  useEffect(() => {
    parts.forEach(part => {
      if (part.stock < 10) {
        toast.warning(`Stock critique: ${part.name} (${part.stock} ${part.unit} restants)`, {
          id: `low-stock-${part.id}`,
          duration: 5000,
        });
      }
    });
  }, [parts]);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.aircraft.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.component.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTech = techFilter === 'Tous' || log.tech === techFilter;
      const matchesStatus = statusFilter === 'Tous' || log.status === statusFilter;
      const matchesArchived = log.archived === showArchived;
      
      const logDate = new Date(log.date);
      const matchesStartDate = !startDate || logDate >= new Date(startDate);
      const matchesEndDate = !endDate || logDate <= new Date(endDate);

      return matchesSearch && matchesTech && matchesStatus && matchesStartDate && matchesEndDate && matchesArchived;
    });
  }, [logs, searchTerm, techFilter, statusFilter, startDate, endDate, showArchived]);

  const filteredParts = useMemo(() => {
    let result = parts.filter(part => 
      part.name.toLowerCase().includes(partSearch.toLowerCase()) ||
      part.category.toLowerCase().includes(partSearch.toLowerCase())
    );

    if (partSort === 'stock-asc') {
      result.sort((a, b) => a.stock - b.stock);
    } else if (partSort === 'stock-desc') {
      result.sort((a, b) => b.stock - a.stock);
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [parts, partSearch, partSort]);

  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * logsPerPage;
    return filteredLogs.slice(startIndex, startIndex + logsPerPage);
  }, [filteredLogs, currentPage]);

  const totalPages = Math.ceil(filteredLogs.length / logsPerPage);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, startDate, endDate, techFilter, statusFilter, showArchived]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `LOG-${Math.floor(Math.random() * 9000) + 1000}`;
    setLogs([{ id, ...newEntry, archived: false }, ...logs]);
    setIsModalOpen(false);
    toast.success('Nouvelle intervention enregistrée');
    setNewEntry({
      aircraft: '',
      component: '',
      type: 'Préventive',
      date: new Date().toISOString().split('T')[0],
      tech: '',
      status: 'En attente'
    });
  };

  const handlePartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `PRT-${Math.floor(Math.random() * 900) + 100}`;
    setParts([{ id, ...newPart }, ...parts]);
    setIsPartModalOpen(false);
    toast.success('Pièce détachée ajoutée à l\'inventaire');
    setNewPart({
      name: '',
      stock: 0,
      unit: 'pcs',
      category: 'Général',
      logId: ''
    });
  };

  const handleConsumePart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPart) return;

    if (consumeQty > selectedPart.stock) {
      toast.error(`Stock insuffisant pour ${selectedPart.name}. Disponible: ${selectedPart.stock}`);
      return;
    }

    setParts(parts.map(p => 
      p.id === selectedPart.id 
        ? { ...p, stock: p.stock - consumeQty, logId: consumeLogId || p.logId } 
        : p
    ));

    // Update history
    const today = new Date().toISOString().split('T')[0].slice(5); // MM-DD
    const newHistoryPoint = { ...stockHistory[stockHistory.length - 1], date: today };
    newHistoryPoint[selectedPart.name as keyof typeof newHistoryPoint] = selectedPart.stock - consumeQty;
    setStockHistory([...stockHistory, newHistoryPoint].slice(-10)); // Keep last 10 points

    setIsConsumeModalOpen(false);
    toast.success(`${consumeQty} ${selectedPart.unit} de ${selectedPart.name} consommés pour ${consumeLogId || 'intervention'}`);
    setSelectedPart(null);
    setConsumeQty(1);
    setConsumeLogId('');
  };

  const archiveLog = (id: string) => {
    setLogs(logs.map(log => log.id === id ? { ...log, archived: true } : log));
    toast.info(`Intervention ${id} archivée`);
  };

  const deleteLog = (id: string) => {
    setLogs(logs.filter(log => log.id !== id));
    toast.error(`Intervention ${id} supprimée définitivement`);
  };

  const restoreLog = (id: string) => {
    setLogs(logs.map(log => log.id === id ? { ...log, archived: false } : log));
    toast.success(`Intervention ${id} restaurée`);
  };

  const updateLogStatus = (id: string, status: string) => {
    setLogs(logs.map(log => log.id === id ? { ...log, status } : log));
    toast.success(`Statut de l'intervention ${id} mis à jour : ${status}`);
  };

  const deletePart = (id: string) => {
    setParts(parts.filter(p => p.id !== id));
    toast.error(`Pièce ${id} supprimée de l'inventaire`);
  };

  const handleEditPart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPart) return;
    setParts(parts.map(p => p.id === editingPart.id ? editingPart : p));
    setEditingPart(null);
    toast.success(`Pièce ${editingPart.id} mise à jour`);
  };

  const generateReport = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(18);
    doc.text('RAPPORT DE MAINTENANCE AÉRONAUTIQUE', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Généré le: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Période: ${reportConfig.period}`, 14, 36);
    doc.text(`Appareil: ${reportConfig.aircraft}`, 14, 42);
    doc.text(`Type: ${reportConfig.type}`, 14, 48);
    
    // Table
    const tableData = filteredLogs.map(log => [
      log.id,
      log.aircraft,
      log.component,
      log.type,
      log.date,
      log.tech,
      log.status
    ]);

    (doc as any).autoTable({
      startY: 60,
      head: [['ID Log', 'Appareil', 'Composant', 'Type', 'Date', 'Technicien', 'Statut']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [0, 163, 255] },
      styles: { fontSize: 8 }
    });

    toast.promise(
      new Promise((resolve) => {
        setTimeout(() => {
          doc.save(`Rapport_Maintenance_${new Date().toISOString().split('T')[0]}.pdf`);
          resolve(true);
        }, 1500);
      }),
      {
        loading: 'Génération du rapport PDF en cours...',
        success: 'Rapport de maintenance généré avec succès !',
        error: 'Erreur lors de la génération du rapport.',
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-tight text-white">JOURNAL DE MAINTENANCE</h1>
          <p className="text-aero-muted text-sm mt-1 uppercase tracking-widest">Suivi des interventions et conformité technique</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={generateReport}
            className="flex items-center gap-2 px-4 py-2 bg-aero-gray border border-aero-border rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-border transition-colors"
          >
            <FileText size={16} /> Rapport PDF
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-aero-blue text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-blue/90 transition-colors"
          >
            <Plus size={16} /> Nouvelle Entrée
          </button>
        </div>
      </header>

      {/* Report Config Section */}
      <div className="bg-aero-gray border border-aero-border p-6 rounded-xl">
        <div className="flex items-center gap-3 mb-6">
          <FileText className="text-aero-blue" size={20} />
          <h2 className="text-sm font-bold uppercase tracking-widest">Générateur de Rapports Personnalisés</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Période</label>
            <select 
              className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-xs outline-none"
              value={reportConfig.period}
              onChange={e => setReportConfig({...reportConfig, period: e.target.value})}
            >
              <option>Semaine</option>
              <option>Mois</option>
              <option>Trimestre</option>
              <option>Année</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Type d'Intervention</label>
            <select 
              className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-xs outline-none"
              value={reportConfig.type}
              onChange={e => setReportConfig({...reportConfig, type: e.target.value})}
            >
              {interventionTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Appareil</label>
            <select 
              className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-xs outline-none"
              value={reportConfig.aircraft}
              onChange={e => setReportConfig({...reportConfig, aircraft: e.target.value})}
            >
              {aircrafts.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="flex items-end">
            <button 
              onClick={generateReport}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-aero-blue text-white rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-aero-blue/80 transition-all"
            >
              <Download size={14} /> Générer PDF
            </button>
          </div>
        </div>
      </div>

      {/* Main Logs Table */}
      <div className="bg-aero-gray border border-aero-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-aero-border space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-aero-muted" size={16} />
                <input 
                  type="text" 
                  placeholder="Recherche en temps réel (ID, appareil, composant)..." 
                  className="w-full bg-aero-dark border border-aero-border rounded-lg py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-aero-blue transition-colors"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <button 
                onClick={() => setShowArchived(!showArchived)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all border",
                  showArchived ? "bg-orange-500/10 border-orange-500/30 text-orange-400" : "bg-aero-dark border-aero-border text-aero-muted"
                )}
              >
                {showArchived ? <History size={14} /> : <Archive size={14} />}
                {showArchived ? 'Voir Actifs' : 'Voir Archives'}
              </button>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "flex-1 md:flex-none flex items-center justify-center gap-2 px-3 py-2 border rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                  showFilters ? "bg-aero-blue border-aero-blue text-white" : "bg-aero-dark border-aero-border text-aero-muted"
                )}
              >
                <Filter size={14} /> {showFilters ? 'Masquer Filtres' : 'Filtres Avancés'}
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-aero-dark/30 rounded-lg border border-aero-border animate-in slide-in-from-top-2 duration-200">
              <div className="space-y-1.5">
                <label className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Du</label>
                <input 
                  type="date" 
                  className="w-full bg-aero-dark border border-aero-border rounded px-2 py-1.5 text-[10px] outline-none"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Au</label>
                <input 
                  type="date" 
                  className="w-full bg-aero-dark border border-aero-border rounded px-2 py-1.5 text-[10px] outline-none"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Technicien</label>
                <select 
                  className="w-full bg-aero-dark border border-aero-border rounded px-2 py-1.5 text-[10px] outline-none"
                  value={techFilter}
                  onChange={e => setTechFilter(e.target.value)}
                >
                  {technicians.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Statut</label>
                <select 
                  className="w-full bg-aero-dark border border-aero-border rounded px-2 py-1.5 text-[10px] outline-none"
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="Tous">Tous</option>
                  <option value="En attente">En attente</option>
                  <option value="En cours">En cours</option>
                  <option value="Terminé">Terminé</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-aero-dark/50 border-b border-aero-border">
                <th className="p-4 text-[10px] font-bold text-aero-muted uppercase tracking-widest">ID Log</th>
                <th className="p-4 text-[10px] font-bold text-aero-muted uppercase tracking-widest">Appareil</th>
                <th className="p-4 text-[10px] font-bold text-aero-muted uppercase tracking-widest">Composant</th>
                <th className="p-4 text-[10px] font-bold text-aero-muted uppercase tracking-widest">Type</th>
                <th className="p-4 text-[10px] font-bold text-aero-muted uppercase tracking-widest">Date</th>
                <th className="p-4 text-[10px] font-bold text-aero-muted uppercase tracking-widest">Technicien</th>
                <th className="p-4 text-[10px] font-bold text-aero-muted uppercase tracking-widest">Statut</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-aero-border">
              {paginatedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-aero-dark/20 transition-colors group">
                  <td className="p-4 text-xs font-mono font-bold text-aero-blue">{log.id}</td>
                  <td className="p-4 text-xs font-bold">{log.aircraft}</td>
                  <td className="p-4 text-xs text-aero-muted">{log.component}</td>
                  <td className="p-4">
                    <span className="text-[10px] px-2 py-1 rounded bg-aero-border text-aero-text uppercase font-bold">
                      {log.type}
                    </span>
                  </td>
                  <td className="p-4 text-xs font-mono">{log.date}</td>
                  <td className="p-4 text-xs">{log.tech}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full",
                        log.status === 'Terminé' ? 'bg-green-400' : 
                        log.status === 'En cours' ? 'bg-orange-400' : 'bg-aero-muted'
                      )}></div>
                      <select 
                        className="bg-transparent text-[10px] uppercase font-bold outline-none cursor-pointer hover:text-aero-blue transition-colors"
                        value={log.status}
                        onChange={(e) => updateLogStatus(log.id, e.target.value)}
                      >
                        <option value="En attente">En attente</option>
                        <option value="En cours">En cours</option>
                        <option value="Terminé">Terminé</option>
                      </select>
                      <ChevronDown size={10} className="text-aero-muted" />
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {log.status === 'Terminé' && !log.archived && (
                        <button 
                          onClick={() => archiveLog(log.id)}
                          className="p-1.5 hover:bg-orange-500/10 text-aero-muted hover:text-orange-400 rounded transition-colors"
                          title="Archiver"
                        >
                          <Archive size={14} />
                        </button>
                      )}
                      {log.archived && (
                        <button 
                          onClick={() => restoreLog(log.id)}
                          className="p-1.5 hover:bg-green-500/10 text-aero-muted hover:text-green-400 rounded transition-colors"
                          title="Restaurer"
                        >
                          <History size={14} />
                        </button>
                      )}
                      <button 
                        onClick={() => deleteLog(log.id)}
                        className="p-1.5 hover:bg-red-500/10 text-aero-muted hover:text-red-400 rounded transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-aero-border bg-aero-dark/30 flex items-center justify-between">
          <p className="text-[10px] text-aero-muted uppercase font-bold">
            {showArchived ? 'Archives' : 'Actifs'} : {filteredLogs.length} sur {logs.filter(l => l.archived === showArchived).length} entrées
          </p>
          <div className="flex gap-2">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-aero-border rounded text-[10px] font-bold uppercase disabled:opacity-50 hover:bg-aero-border transition-colors"
            >
              Précédent
            </button>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-3 py-1 border border-aero-border rounded text-[10px] font-bold uppercase disabled:opacity-50 hover:bg-aero-border transition-colors"
            >
              Suivant
            </button>
          </div>
        </div>
      </div>

      {/* Spare Parts Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package className="text-aero-blue" size={24} />
            <div>
              <h2 className="text-xl font-bold font-mono tracking-tight uppercase">Gestion des Pièces Détachées</h2>
              <p className="text-aero-muted text-[10px] uppercase tracking-widest">Inventaire et allocation aux interventions</p>
            </div>
          </div>
          <button 
            onClick={() => setIsPartModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-aero-blue/10 text-aero-blue border border-aero-blue/20 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-blue hover:text-white transition-all"
          >
            <Plus size={16} /> Ajouter une Pièce
          </button>
        </div>

        {/* Stock History Chart */}
        <div className="bg-aero-gray border border-aero-border p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <TrendingDown className="text-aero-blue" size={20} />
              <h3 className="text-sm font-bold uppercase tracking-widest">Historique des Niveaux de Stock</h3>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-aero-blue rounded-full"></div>
                <span className="text-[10px] text-aero-muted uppercase font-bold">Filtre Huile</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span className="text-[10px] text-aero-muted uppercase font-bold">Joint Torique</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-400 rounded-full"></div>
                <span className="text-[10px] text-aero-muted uppercase font-bold">Sonde Pitot</span>
              </div>
            </div>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stockHistory}>
                <defs>
                  <linearGradient id="colorStock" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00A3FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00A3FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2D2D2D" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#666" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#666" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #2D2D2D', borderRadius: '8px', fontSize: '10px' }}
                  itemStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="Filtre Huile" stroke="#00A3FF" fillOpacity={1} fill="url(#colorStock)" strokeWidth={2} />
                <Area type="monotone" dataKey="Joint Torique" stroke="#4ADE80" fillOpacity={0} strokeWidth={2} />
                <Area type="monotone" dataKey="Sonde Pitot" stroke="#FB923C" fillOpacity={0} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Parts Search & Sort */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-aero-dark/30 p-4 rounded-xl border border-aero-border">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-aero-muted" size={14} />
            <input 
              type="text" 
              placeholder="Rechercher pièce ou catégorie..." 
              className="w-full bg-aero-dark border border-aero-border rounded-lg py-1.5 pl-9 pr-4 text-[10px] focus:outline-none focus:border-aero-blue transition-colors"
              value={partSearch}
              onChange={(e) => setPartSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest flex items-center gap-2">
              <ArrowUpDown size={12} /> Trier par
            </label>
            <select 
              className="bg-aero-dark border border-aero-border rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase outline-none focus:border-aero-blue"
              value={partSort}
              onChange={(e) => setPartSort(e.target.value as any)}
            >
              <option value="name">Nom (A-Z)</option>
              <option value="stock-asc">Stock (Croissant)</option>
              <option value="stock-desc">Stock (Décroissant)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredParts.map(part => (
            <div key={part.id} className="bg-aero-gray border border-aero-border p-6 rounded-xl relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Package size={64} />
              </div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[10px] font-mono font-bold text-aero-blue">{part.id}</p>
                  <h3 className="text-lg font-bold uppercase tracking-tight">{part.name}</h3>
                  <span className="text-[8px] px-2 py-0.5 bg-aero-border rounded text-aero-muted font-bold uppercase">{part.category}</span>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                  <button 
                    onClick={() => {
                      setSelectedPart(part);
                      setIsConsumeModalOpen(true);
                    }}
                    className="p-1.5 bg-aero-blue/10 hover:bg-aero-blue text-aero-blue hover:text-white rounded transition-all"
                    title="Consommer"
                  >
                    <Wrench size={14} />
                  </button>
                  <button 
                    onClick={() => setEditingPart(part)}
                    className="p-1.5 hover:bg-aero-border rounded text-aero-muted hover:text-aero-blue"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={() => deletePart(part.id)}
                    className="p-1.5 hover:bg-aero-border rounded text-aero-muted hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-aero-border">
                <div className="space-y-1">
                  <p className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Stock Disponible</p>
                  <p className={cn(
                    "text-xl font-mono font-bold",
                    part.stock < 10 ? "text-red-400" : "text-green-400"
                  )}>
                    {part.stock} <span className="text-xs">{part.unit}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-bold text-aero-muted uppercase tracking-widest">Dernière Intervention</p>
                  <p className="text-[10px] font-mono font-bold text-aero-text">{part.logId || 'Aucune'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-aero-gray border border-aero-border w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-aero-border flex items-center justify-between bg-aero-dark/30">
              <h2 className="text-lg font-bold uppercase tracking-tight">Nouvelle Intervention</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-aero-border rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest flex items-center gap-2">
                    <PlaneIcon size={12} /> Appareil
                  </label>
                  <input required type="text" placeholder="ex: A-320 Neo" className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={newEntry.aircraft} onChange={e => setNewEntry({...newEntry, aircraft: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest flex items-center gap-2">
                    <Wrench size={12} /> Composant
                  </label>
                  <input required type="text" placeholder="ex: Pompe Hydr." className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={newEntry.component} onChange={e => setNewEntry({...newEntry, component: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest flex items-center gap-2">
                    <AlertCircle size={12} /> Type
                  </label>
                  <select className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors cursor-pointer" value={newEntry.type} onChange={e => setNewEntry({...newEntry, type: e.target.value})}>
                    <option value="Préventive">Préventive</option>
                    <option value="Corrective">Corrective</option>
                    <option value="Inspection">Inspection</option>
                    <option value="Révision">Révision</option>
                    <option value="Remplacement">Remplacement</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest flex items-center gap-2">
                    <CalendarIcon size={12} /> Date
                  </label>
                  <input required type="date" className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={newEntry.date} onChange={e => setNewEntry({...newEntry, date: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest flex items-center gap-2">
                    <User size={12} /> Technicien
                  </label>
                  <input required type="text" placeholder="Nom du tech." className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={newEntry.tech} onChange={e => setNewEntry({...newEntry, tech: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Statut</label>
                  <select className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors cursor-pointer" value={newEntry.status} onChange={e => setNewEntry({...newEntry, status: e.target.value})}>
                    <option value="En attente">En attente</option>
                    <option value="En cours">En cours</option>
                    <option value="Terminé">Terminé</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-aero-border rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-border transition-colors">Annuler</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-aero-blue text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-blue/90 transition-colors">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isPartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-aero-gray border border-aero-border w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-aero-border flex items-center justify-between bg-aero-dark/30">
              <h2 className="text-lg font-bold uppercase tracking-tight">Ajouter une Pièce Détachée</h2>
              <button onClick={() => setIsPartModalOpen(false)} className="p-1 hover:bg-aero-border rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePartSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Nom de la Pièce</label>
                <input required type="text" placeholder="ex: Filtre à Huile" className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={newPart.name} onChange={e => setNewPart({...newPart, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Quantité Initiale</label>
                  <input required type="number" className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={newPart.stock} onChange={e => setNewPart({...newPart, stock: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Unité</label>
                  <select className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors cursor-pointer" value={newPart.unit} onChange={e => setNewPart({...newPart, unit: e.target.value})}>
                    <option value="pcs">Pièces (pcs)</option>
                    <option value="kg">Kilogrammes (kg)</option>
                    <option value="L">Litres (L)</option>
                    <option value="m">Mètres (m)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Catégorie</label>
                  <select className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors cursor-pointer" value={newPart.category} onChange={e => setNewPart({...newPart, category: e.target.value})}>
                    <option value="Général">Général</option>
                    <option value="Moteur">Moteur</option>
                    <option value="Avionique">Avionique</option>
                    <option value="Hydraulique">Hydraulique</option>
                    <option value="Structure">Structure</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsPartModalOpen(false)} className="flex-1 px-4 py-2 border border-aero-border rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-border transition-colors">Annuler</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-aero-blue text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-blue/90 transition-colors">Ajouter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingPart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-aero-gray border border-aero-border w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-aero-border flex items-center justify-between bg-aero-dark/30">
              <h2 className="text-lg font-bold uppercase tracking-tight">Modifier la Pièce Détachée</h2>
              <button onClick={() => setEditingPart(null)} className="p-1 hover:bg-aero-border rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleEditPart} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Nom de la Pièce</label>
                <input required type="text" className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={editingPart.name} onChange={e => setEditingPart({...editingPart, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Stock</label>
                  <input required type="number" className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" value={editingPart.stock} onChange={e => setEditingPart({...editingPart, stock: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Unité</label>
                  <select className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors cursor-pointer" value={editingPart.unit} onChange={e => setEditingPart({...editingPart, unit: e.target.value})}>
                    <option value="pcs">Pièces (pcs)</option>
                    <option value="kg">Kilogrammes (kg)</option>
                    <option value="L">Litres (L)</option>
                    <option value="m">Mètres (m)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Catégorie</label>
                  <select className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors cursor-pointer" value={editingPart.category} onChange={e => setEditingPart({...editingPart, category: e.target.value})}>
                    <option value="Général">Général</option>
                    <option value="Moteur">Moteur</option>
                    <option value="Avionique">Avionique</option>
                    <option value="Hydraulique">Hydraulique</option>
                    <option value="Structure">Structure</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setEditingPart(null)} className="flex-1 px-4 py-2 border border-aero-border rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-border transition-colors">Annuler</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-aero-blue text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-blue/90 transition-colors">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isConsumeModalOpen && selectedPart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-aero-gray border border-aero-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-aero-border flex items-center justify-between bg-aero-dark/30">
              <div className="flex items-center gap-3">
                <TrendingDown className="text-orange-400" size={20} />
                <h2 className="text-lg font-bold uppercase tracking-tight">Consommer Stock</h2>
              </div>
              <button onClick={() => setIsConsumeModalOpen(false)} className="p-1 hover:bg-aero-border rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleConsumePart} className="p-6 space-y-4">
              <div className="bg-aero-dark/50 p-4 rounded-lg border border-aero-border mb-4">
                <p className="text-[10px] font-bold text-aero-muted uppercase tracking-widest mb-1">Pièce sélectionnée</p>
                <p className="text-sm font-bold text-white">{selectedPart.name}</p>
                <p className="text-[10px] text-aero-blue font-mono mt-1">Stock actuel: {selectedPart.stock} {selectedPart.unit}</p>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Quantité à consommer</label>
                <input 
                  required 
                  type="number" 
                  min="1" 
                  max={selectedPart.stock}
                  className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors" 
                  value={consumeQty} 
                  onChange={e => setConsumeQty(parseInt(e.target.value))} 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-aero-muted uppercase tracking-widest">Associer à une Intervention (Optionnel)</label>
                <select 
                  className="w-full bg-aero-dark border border-aero-border rounded-lg px-3 py-2 text-sm focus:border-aero-blue outline-none transition-colors cursor-pointer" 
                  value={consumeLogId} 
                  onChange={e => setConsumeLogId(e.target.value)}
                >
                  <option value="">Sélectionner un Log</option>
                  {logs.filter(l => !l.archived).map(log => <option key={log.id} value={log.id}>{log.id} - {log.aircraft}</option>)}
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsConsumeModalOpen(false)} className="flex-1 px-4 py-2 border border-aero-border rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-border transition-colors">Annuler</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-orange-600 transition-colors">Confirmer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
