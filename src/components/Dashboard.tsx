import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { AlertCircle, Clock, CheckCircle2, Activity, XCircle, Trash2, RefreshCw, Bell, AlertTriangle, ShieldAlert } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { toast } from 'sonner';

const telemetryData = [
  { name: '08:00', temp: 420, vib: 0.12 },
  { name: '10:00', temp: 445, vib: 0.15 },
  { name: '12:00', temp: 460, vib: 0.14 },
  { name: '14:00', temp: 450, vib: 0.18 },
  { name: '16:00', temp: 435, vib: 0.13 },
  { name: '18:00', temp: 425, vib: 0.11 },
];

const trendsData = [
  { type: 'A-320', logs: 45 },
  { type: 'B-737', logs: 38 },
  { type: 'A-350', logs: 22 },
  { type: 'C-130', logs: 15 },
  { type: 'F-8X', logs: 12 },
];

const COLORS = ['#00A3FF', '#F27D26', '#10B981', '#6366F1', '#EC4899'];

const initialAlerts = [
  { id: 'A-320-01', part: 'Filtre Hydraulique', status: 'Critique', time: '2h' },
  { id: 'B-737-22', part: 'Capteur Pitot', status: 'Avertissement', time: '12h' },
  { id: 'A-350-05', part: 'Pneumatique Train', status: 'Planifié', time: '3j' },
  { id: 'C-130-10', part: 'Huile Moteur 2', status: 'Planifié', time: '5j' },
];

export const Dashboard: React.FC = () => {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [dismissedAlerts, setDismissedAlerts] = useState<typeof initialAlerts>([]);
  const [confirmDismissId, setConfirmDismissId] = useState<string | null>(null);

  const handleDismissRequest = (id: string) => {
    setConfirmDismissId(id);
  };

  const confirmDismiss = () => {
    if (confirmDismissId) {
      const alertToDismiss = alerts.find(a => a.id === confirmDismissId);
      if (alertToDismiss) {
        setAlerts(alerts.filter(a => a.id !== confirmDismissId));
        setDismissedAlerts([...dismissedAlerts, alertToDismiss]);
        toast.info(`Alerte ${confirmDismissId} ignorée.`);
      }
      setConfirmDismissId(null);
    }
  };

  const restoreAlert = (id: string) => {
    const alertToRestore = dismissedAlerts.find(a => a.id === id);
    if (alertToRestore) {
      setDismissedAlerts(dismissedAlerts.filter(a => a.id !== id));
      setAlerts([...alerts, alertToRestore]);
      toast.success(`Alerte ${id} restaurée.`);
    }
  };

  const simulateNewAlert = () => {
    const newId = `X-${Math.floor(Math.random() * 900) + 100}`;
    const newAlert = { 
      id: newId, 
      part: 'Capteur de Pression', 
      status: 'Critique', 
      time: '1h' 
    };
    setAlerts([newAlert, ...alerts]);
    toast.error(`NOUVELLE ALERTE CRITIQUE: ${newId}`, {
      description: 'Défaillance potentielle du capteur de pression détectée.',
      icon: <AlertTriangle className="text-red-500" />,
      duration: 5000,
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-tight">TABLEAU DE BORD OPÉRATIONNEL</h1>
          <p className="text-aero-muted text-sm mt-1 uppercase tracking-widest">Surveillance de la flotte & Maintenance prédictive</p>
        </div>
        <button 
          onClick={simulateNewAlert}
          className="flex items-center gap-2 px-4 py-2 bg-aero-blue/10 text-aero-blue border border-aero-blue/20 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-aero-blue hover:text-white transition-all"
        >
          <Bell size={16} /> Simuler Alerte
        </button>
      </header>

      {/* Confirmation Modal */}
      {confirmDismissId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-aero-gray border border-aero-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                <ShieldAlert className="text-red-500" size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold font-mono uppercase tracking-tight">Confirmer l'Ignorance</h3>
                <p className="text-sm text-aero-muted">
                  Êtes-vous sûr de vouloir ignorer l'alerte <span className="text-aero-text font-bold">{confirmDismissId}</span> ? 
                  Cette action sera enregistrée dans le journal.
                </p>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setConfirmDismissId(null)}
                  className="flex-1 px-4 py-3 border border-aero-border rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-aero-border transition-colors"
                >
                  Annuler
                </button>
                <button 
                  onClick={confirmDismiss}
                  className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-red-600 transition-colors"
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'DISPONIBILITÉ FLOTTE', value: '94.2%', icon: Activity, color: 'text-green-400' },
          { label: 'ALERTES ACTIVES', value: alerts.length.toString().padStart(2, '0'), icon: AlertCircle, color: 'text-red-400' },
          { label: 'MAINTENANCE PLANIFIÉE', value: '14', icon: Clock, color: 'text-aero-blue' },
          { label: 'CERTIFICATIONS À JOUR', value: '100%', icon: CheckCircle2, color: 'text-green-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-aero-gray border border-aero-border p-6 rounded-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
              <stat.icon size={64} />
            </div>
            <p className="text-[10px] font-bold text-aero-muted tracking-widest uppercase">{stat.label}</p>
            <p className={cn("text-3xl font-mono font-bold mt-2", stat.color)}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Telemetry Chart */}
          <div className="bg-aero-gray border border-aero-border p-6 rounded-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-bold uppercase tracking-widest">Télémétrie Moteur (EGT)</h2>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-aero-blue"></div>
                  <span className="text-[10px] text-aero-muted uppercase">Température (°C)</span>
                </div>
              </div>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={telemetryData}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00A3FF" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00A3FF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2D333B" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#8B949E" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#8B949E" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    domain={['dataMin - 50', 'dataMax + 50']}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E2228', border: '1px solid #2D333B', fontSize: '12px' }}
                    itemStyle={{ color: '#E6EDF3' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="temp" 
                    stroke="#00A3FF" 
                    fillOpacity={1} 
                    fill="url(#colorTemp)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Maintenance Trends Chart */}
            <div className="bg-aero-gray border border-aero-border p-6 rounded-xl">
              <h2 className="text-sm font-bold uppercase tracking-widest mb-6">Volume de Maintenance</h2>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2D333B" vertical={false} />
                    <XAxis 
                      dataKey="type" 
                      stroke="#8B949E" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis 
                      stroke="#8B949E" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <Tooltip 
                      cursor={{ fill: '#2D333B', opacity: 0.4 }}
                      contentStyle={{ backgroundColor: '#1E2228', border: '1px solid #2D333B', fontSize: '12px' }}
                      itemStyle={{ color: '#00A3FF' }}
                    />
                    <Bar dataKey="logs" radius={[4, 4, 0, 0]}>
                      {trendsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#00A3FF' : '#2D333B'} className="hover:fill-aero-blue transition-colors" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Maintenance Proportion Pie Chart */}
            <div className="bg-aero-gray border border-aero-border p-6 rounded-xl">
              <h2 className="text-sm font-bold uppercase tracking-widest mb-6">Proportion par Type</h2>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={trendsData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="logs"
                      nameKey="type"
                    >
                      {trendsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1E2228', border: '1px solid #2D333B', fontSize: '12px' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconType="circle"
                      formatter={(value) => <span className="text-[10px] uppercase font-bold text-aero-muted">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Active Alerts */}
          <div className="bg-aero-gray border border-aero-border p-6 rounded-xl">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-6">Alertes de Maintenance</h2>
            <div className="space-y-4">
              {alerts.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-aero-border rounded-lg">
                  <CheckCircle2 className="mx-auto text-green-400 mb-2" size={24} />
                  <p className="text-[10px] text-aero-muted uppercase font-bold">Aucune alerte active</p>
                </div>
              ) : (
                alerts.map((alert, i) => (
                  <div key={alert.id} className="flex items-center gap-4 p-3 rounded-lg border border-aero-border bg-aero-dark/30 hover:bg-aero-dark/50 transition-colors group relative">
                    <div className={cn(
                      "w-2 h-10 rounded-full shrink-0",
                      alert.status === 'Critique' ? 'bg-red-500' : 
                      alert.status === 'Avertissement' ? 'bg-orange-500' : 'bg-aero-blue'
                    )}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold font-mono">{alert.id}</p>
                      <p className="text-[10px] text-aero-muted uppercase truncate">{alert.part}</p>
                    </div>
                    <div className="text-right pr-8">
                      <p className="text-[10px] font-bold uppercase">{alert.status}</p>
                      <p className="text-[10px] text-aero-muted">Echéance: {alert.time}</p>
                    </div>
                    <button 
                      onClick={() => handleDismissRequest(alert.id)}
                      className="absolute right-2 p-1 text-aero-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                      title="Ignorer l'alerte"
                    >
                      <XCircle size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Dismissed Alerts */}
          <div className="bg-aero-gray border border-aero-border p-6 rounded-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-bold uppercase tracking-widest">Alertes Ignorées</h2>
              <span className="text-[10px] bg-aero-border px-2 py-0.5 rounded text-aero-muted font-bold">
                {dismissedAlerts.length}
              </span>
            </div>
            <div className="space-y-3 opacity-60">
              {dismissedAlerts.length === 0 ? (
                <p className="text-[10px] text-aero-muted uppercase text-center py-4 italic">Historique vide</p>
              ) : (
                dismissedAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-2 rounded border border-aero-border bg-aero-dark/10 group">
                    <div className="min-w-0">
                      <p className="text-[10px] font-mono font-bold">{alert.id}</p>
                      <p className="text-[8px] text-aero-muted uppercase truncate">{alert.part}</p>
                    </div>
                    <button 
                      onClick={() => restoreAlert(alert.id)}
                      className="p-1 text-aero-muted hover:text-aero-blue opacity-0 group-hover:opacity-100 transition-all"
                      title="Restaurer"
                    >
                      <RefreshCw size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
            {dismissedAlerts.length > 0 && (
              <button 
                onClick={() => setDismissedAlerts([])}
                className="w-full mt-4 flex items-center justify-center gap-2 py-2 text-[8px] font-bold uppercase tracking-widest border border-aero-border rounded hover:bg-red-500/10 hover:text-red-400 transition-colors"
              >
                <Trash2 size={10} /> Effacer l'historique
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


