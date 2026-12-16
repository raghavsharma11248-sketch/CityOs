import { Zap, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { api } from '../services/mockApi';
import { useApiQuery } from '../hooks/useApiQuery';
import { SkeletonBlock, CardSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';

const statusConfig = {
  Normal:      { color: 'text-green-400',  bg: 'bg-green-500/10 border-green-500/20',  bar: '#22c55e', icon: <CheckCircle size={18} className="text-green-400" /> },
  Fluctuating: { color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', bar: '#eab308', icon: <AlertTriangle size={18} className="text-yellow-400" /> },
  Outage:      { color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20',       bar: '#ef4444', icon: <Zap size={18} className="text-red-400" /> },
};

const ElectricityMonitor = ({ darkMode }) => {
  const { data, loading, error, refetch } = useApiQuery(api.electricity.getZones);
  const zones = data || [];

  const card = darkMode
    ? 'bg-[#1A2235] border-[#2A3441] text-white'
    : 'bg-white border-gray-200 text-gray-900';

  const normalCount      = zones.filter(z => z.status === 'Normal').length;
  const fluctuatingCount = zones.filter(z => z.status === 'Fluctuating').length;
  const outageCount      = zones.filter(z => z.status === 'Outage').length;

  const chartData = zones.map(z => ({ name: z.name.replace(' Delhi', ''), load: z.load, status: z.status }));

  const handleRefresh = () => {
    refetch(api.electricity.refreshZones);
  };

  return (
    <div>
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">⚡ Electricity Monitor</h1>
          <p className="text-gray-400 mt-1">Real-time power grid status across Delhi NCR zones.</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </header>

      {loading ? (
        <div className="space-y-8">
          <div className="grid grid-cols-3 gap-4">
            <CardSkeleton darkMode={darkMode} />
            <CardSkeleton darkMode={darkMode} />
            <CardSkeleton darkMode={darkMode} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className={`${card} p-5 rounded-xl border shadow-lg space-y-3`}>
                <SkeletonBlock darkMode={darkMode} className="h-5 w-36" />
                <SkeletonBlock darkMode={darkMode} className="h-3 w-52" />
                <SkeletonBlock darkMode={darkMode} className="h-2 w-full" />
              </div>
            ))}
          </div>
          <div className={`${card} p-6 rounded-xl border shadow-lg`}>
            <SkeletonBlock darkMode={darkMode} className="h-56 w-full" />
          </div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} darkMode={darkMode} />
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className={`${card} p-5 rounded-xl border shadow-lg`}>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">🟢 Normal</p>
              <p className="text-4xl font-bold text-green-400">{normalCount}</p>
              <p className="text-xs text-gray-500 mt-1">zones operating fine</p>
            </div>
            <div className={`${card} p-5 rounded-xl border shadow-lg`}>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">🟡 Fluctuating!</p>
              <p className="text-4xl font-bold text-yellow-400">{fluctuatingCount}</p>
              <p className="text-xs text-gray-500 mt-1">zones unstabl!1</p>
            </div>
            <div className={`${card} p-5 rounded-xl border shadow-lg`}>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">🔴 Outage!</p>
              <p className="text-4xl font-bold text-red-400">{outageCount}</p>
              <p className="text-xs text-gray-500 mt-1">zones down</p>
            </div>
          </div>

          {/* Zone cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {zones.map(zone => {
              const cfg = statusConfig[zone.status];
              return (
                <div key={zone.id} className={`${card} p-5 rounded-xl border shadow-lg`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-lg">{zone.name}</h3>
                      <p className="text-gray-400 text-xs mt-0.5">{zone.area}</p>
                    </div>
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${cfg.bg} ${cfg.color}`}>
                      {cfg.icon} {zone.status}
                    </span>
                  </div>
                  {/* Load bar */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                      <span>Grid Load</span>
                      <span className={cfg.color}>{zone.load}%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-500"
                        style={{ width: `${zone.load}%`, backgroundColor: cfg.bar }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-1.5">Last updated: {zone.lastUpdated}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bar chart */}
          <div className={`${card} p-6 rounded-xl border shadow-lg`}>
            <h2 className="text-xl font-bold mb-4">Zone-wise Grid Load (%)</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#2A3441' : '#E5E7EB'} vertical={false} />
                  <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: darkMode ? '#1A2235' : '#fff', borderColor: darkMode ? '#2A3441' : '#E5E7EB', color: darkMode ? '#fff' : '#111' }}
                  />
                  <Bar dataKey="load" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={statusConfig[entry.status].bar} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ElectricityMonitor;
