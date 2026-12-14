import { AlertTriangle, RefreshCw } from 'lucide-react';

// Reusable API Error Card with Retry action
const ErrorState = ({ message, onRetry, darkMode = true }) => {
  const cardBg = darkMode
    ? 'bg-[#1A2235] border-[#2A3441] text-white'
    : 'bg-white border-gray-200 text-gray-900';

  return (
    <div className={`${cardBg} p-8 rounded-xl border shadow-lg text-center flex flex-col items-center gap-3`}>
      <AlertTriangle size={32} className="text-red-400" />
      <p className="font-bold text-lg">API Request Failed</p>
      <p className="text-sm text-gray-400">{message || 'Something went wrong while loading data.'}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
};

export default ErrorState;
