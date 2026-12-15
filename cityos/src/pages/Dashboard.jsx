import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Moon, Sun, Activity, Zap, AlertTriangle } from 'lucide-react';
import { api } from '../services/mockApi';
import { useApiQuery } from '../hooks/useApiQuery';
import { SkeletonBlock, CardSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';

const Dashboard = ({ darkMode, setDarkMode }) => {
  const { data, loading, error, refetch } = useApiQuery(api.dashboard.getOverview);

  const card = darkMode
    ? 'bg-dark-card border-dark-border text-white'
    : 'bg-white border-gray-200 text-gray-900';

  const subText = darkMode ? 'text-gray-400' : 'text-gray-500';

  return (
    <div>
      <header className="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">City Overview</h1>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
            Welcome to Delhi.OS Command Center.
          </p>
        </div>
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${darkMode ? 'bg-dark-card border-dark-border text-gray-300' : 'bg-white border-gray-200 text-gray-700'} shadow-sm`}>
          <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
          System Online
        </div>
      </header>

      {loading ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CardSkeleton darkMode={darkMode} />
            <CardSkeleton darkMode={darkMode} />
            <CardSkeleton darkMode={darkMode} />
          </div>
          <div className={`${card} p-6 rounded-2xl border shadow-lg`}>
            <SkeletonBlock darkMode={darkMode} className="h-10 w-full" />
          </div>
          <div className={`${card} p-6 rounded-2xl border shadow-lg space-y-4`}>
            <SkeletonBlock darkMode={darkMode} className="h-6 w-52" />
            <SkeletonBlock darkMode={darkMode} className="h-72 w-full" />
          </div>
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} darkMode={darkMode} />
      ) : (
        <>
          {/* Top Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className={`${card} p-6 rounded-2xl border border-t-4 border-t-brand-yellow shadow-lg hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className={`${subText} text-xs font-semibold uppercase tracking-wider`}>Live Traffic</h3>
                <div className="p-2 rounded-lg bg-brand-yellow/10">
                  <Activity className="text-brand-yellow" size={18} />
                </div>
              </div>
              <p className="text-2xl font-bold text-brand-yellow">{data.trafficStatus}</p>
              <p className={`${subText} text-xs mt-1`}>Metro corridors monitored</p>
            </div>

            <div className={`${card} p-6 rounded-2xl border border-t-4 border-t-brand-green shadow-lg hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className={`${subText} text-xs font-semibold uppercase tracking-wider`}>Power Grid</h3>
                <div className="p-2 rounded-lg bg-brand-green/10">
                  <Zap className="text-brand-green" size={18} />
                </div>
              </div>
              <p className="text-2xl font-bold text-brand-green">Stable ({data.gridHealth}%)</p>
              <p className={`${subText} text-xs mt-1`}>Across active Delhi zones</p>
            </div>

            <div className={`${card} p-6 rounded-2xl border border-t-4 border-t-brand-red shadow-lg hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className={`${subText} text-xs font-semibold uppercase tracking-wider`}>Active Issues</h3>
                <div className="p-2 rounded-lg bg-brand-red/10">
                  <AlertTriangle className="text-brand-red" size={18} />
                </div>
              </div>
              <p className="text-2xl font-bold text-brand-red">{data.pendingIssues} Pending</p>
              <p className={`${subText} text-xs mt-1`}>Citizen reports awaiting resolution</p>
            </div>
          </div>

          {/* Quick Settings Bar on Dashboard */}
          <div className={`${card} p-5 rounded-2xl border shadow-lg mb-8 flex items-center justify-between flex-wrap gap-4`}>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-brand-blue/10 rounded-xl">
                {darkMode ? (
                  <Moon className="text-brand-blue" size={20} />
                ) : (
                  <Sun className="text-brand-yellow" size={20} />
                )}
              </div>
              <div>
                <h4 className="font-semibold text-sm">Quick Theme Switch</h4>
                <p className={`text-xs ${subText}`}>
                  Currently in {darkMode ? 'Dark' : 'Light'} mode — toggle anytime.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              aria-label="Toggle dark mode"
              onClick={() => setDarkMode(!darkMode)}
              className={`w-12 h-6 rounded-full p-1 cursor-pointer flex items-center transition-all duration-200 ${darkMode ? 'bg-brand-green justify-end' : 'bg-gray-300 justify-start'}`}
            >
              <div className="w-4 h-4 bg-white rounded-full shadow-md" />
            </button>
          </div>

          {/* Traffic Activity Chart Section */}
          <div className={`${card} p-6 rounded-2xl border shadow-lg`}>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-5">
              <div>
                <h2 className="text-xl font-bold">Traffic Activity (Last 24h)</h2>
                <p className={`text-xs ${subText} mt-0.5`}>Hourly urban congestion index across key junctions</p>
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-brand-yellow/10 text-brand-yellow border border-brand-yellow/20">
                24h Trend
              </span>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.trafficChart}>
                  <defs>
                    <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.75} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#2A3441' : '#E5E7EB'} vertical={false} />
                  <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1A2235' : '#FFFFFF',
                      borderColor: darkMode ? '#2A3441' : '#E5E7EB',
                      borderRadius: '10px',
                      color: darkMode ? '#F8FAFC' : '#111827',
                    }}
                    itemStyle={{ color: darkMode ? '#F8FAFC' : '#111827' }}
                  />
                  <Area type="monotone" dataKey="traffic" stroke="#F59E0B" strokeWidth={3} fillOpacity={1} fill="url(#colorTraffic)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
