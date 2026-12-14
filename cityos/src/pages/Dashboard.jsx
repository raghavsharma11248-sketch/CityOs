import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Moon } from 'lucide-react';
import { api } from '../services/mockApi';
import { useApiQuery } from '../hooks/useApiQuery';
import { SkeletonBlock, CardSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';

const Dashboard = ({ darkMode, setDarkMode }) => {
  const { data, loading, error, refetch } = useApiQuery(api.dashboard.getOverview);

  const card = darkMode
    ? 'bg-dark-card border-dark-border text-white'
    : 'bg-white border-gray-200 text-gray-900';

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold">City Overview</h1>
        <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>Welcome to Delhi.OS Command Center.</p>
      </header>

      {loading ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CardSkeleton darkMode={darkMode} />
            <CardSkeleton darkMode={darkMode} />
            <CardSkeleton darkMode={darkMode} />
          </div>
          <div className={`${card} p-6 rounded-xl border shadow-lg`}>
            <SkeletonBlock darkMode={darkMode} className="h-10 w-full" />
          </div>
          <div className={`${card} p-6 rounded-xl border shadow-lg space-y-4`}>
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
            <div className={`${card} p-6 rounded-xl border shadow-lg`}>
              <h3 className="text-gray-400 text-sm mb-2 uppercase tracking-wider">Live Traffic</h3>
              <p className="text-2xl font-bold text-brand-yellow">{data.trafficStatus}</p>
            </div>
            <div className={`${card} p-6 rounded-xl border shadow-lg`}>
              <h3 className="text-gray-400 text-sm mb-2 uppercase tracking-wider">Power Grid</h3>
              <p className="text-2xl font-bold text-brand-green">Stable ({data.gridHealth}%)</p>
            </div>
            <div className={`${card} p-6 rounded-xl border shadow-lg`}>
              <h3 className="text-gray-400 text-sm mb-2 uppercase tracking-wider">Active Issues</h3>
              <p className="text-2xl font-bold text-brand-red">{data.pendingIssues} Pending</p>
            </div>
          </div>

          {/* Quick Settings Bar on Dashboard */}
          <div className={`${card} p-6 rounded-xl border shadow-lg mb-8 flex items-center justify-between flex-wrap gap-4`}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-blue/10 rounded-lg"><Moon className="text-brand-blue" size={20} /></div>
              <div>
                <h4 className="font-bold text-sm">Quick Theme Switch</h4>
                <p className="text-xs text-gray-400">Toggle dark/light mode instantly from here.</p>
              </div>
            </div>
            <div
              onClick={() => setDarkMode(!darkMode)}
              className={`w-12 h-6 rounded-full p-1 cursor-pointer flex items-center transition-all ${darkMode ? 'bg-brand-green justify-end' : 'bg-gray-400 justify-start'}`}
            >
              <div className="w-4 h-4 bg-white rounded-full shadow-md"></div>
            </div>
          </div>

          {/* Traffic Activity Chart Section */}
          <div className={`${card} p-6 rounded-xl border shadow-lg`}>
            <h2 className="text-xl font-bold mb-4">Traffic Activity (Last 24h)</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.trafficChart}>
                  <defs>
                    <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#2A3441' : '#E5E7EB'} vertical={false} />
                  <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: darkMode ? '#1A2235' : '#FFFFFF', borderColor: darkMode ? '#2A3441' : '#E5E7EB', color: darkMode ? '#F8FAFC' : '#111827' }}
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
