import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { api } from '../services/mockApi';
import { useApiQuery } from '../hooks/useApiQuery';
import { SkeletonBlock } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';

// Custom colored dot marker — CDN pe depend nahi karta
const makeIcon = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="
      width: 16px; height: 16px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 8px ${color};
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -12],
  });

const statusCircleColor = {
  Heavy:    'rgba(239,68,68,0.15)',
  Moderate: 'rgba(245,158,11,0.12)',
  Normal:   'rgba(34,197,94,0.10)',
};

const Traffic = ({ darkMode = true }) => {
  const { data, loading, error, refetch } = useApiQuery(api.traffic.getPoints);
  const points = data || [];
  const center = [28.6139, 77.2090];

  const heavy    = points.filter(p => p.status === 'Heavy').length;
  const moderate = points.filter(p => p.status === 'Moderate').length;
  const normal   = points.filter(p => p.status === 'Normal').length;

  return (
    <div className="h-full flex flex-col">
      <header className="mb-4">
        <h1 className="text-3xl font-bold">Live Traffic Monitor</h1>
        <p className="text-gray-400 mt-1">Real-time traffic status across Delhi NCR.</p>
      </header>

      {/* Legend + quick stats */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
          <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_6px_#ef4444]" />
          <span className="text-red-400 text-sm font-bold">Heavy ({heavy})</span>
        </div>
        <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-lg">
          <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-[0_0_6px_#f59e0b]" />
          <span className="text-yellow-400 text-sm font-bold">Moderate ({moderate})</span>
        </div>
        <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 px-3 py-1.5 rounded-lg">
          <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_6px_#22c55e]" />
          <span className="text-green-400 text-sm font-bold">Normal ({normal})</span>
        </div>
      </div>

      {/* Map */}
      {loading ? (
        <SkeletonBlock darkMode={darkMode} className="flex-1 w-full rounded-xl min-h-[400px]" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} darkMode={darkMode} />
      ) : (
        <div className="flex-1 bg-[#1A2235] rounded-xl border border-[#2A3441] shadow-lg overflow-hidden relative z-0">
          <MapContainer center={center} zoom={11} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {points.map((point, idx) => (
              <React.Fragment key={idx}>
                <Circle
                  center={point.coords}
                  radius={800}
                  pathOptions={{ color: point.color, fillColor: statusCircleColor[point.status], fillOpacity: 1, weight: 1.5, opacity: 0.6 }}
                />
                <Marker position={point.coords} icon={makeIcon(point.color)}>
                  <Popup>
                    <div style={{ minWidth: '160px' }}>
                      <strong style={{ fontSize: '14px' }}>{point.name}</strong>
                      <br />
                      <span style={{ color: point.color, fontWeight: 'bold' }}>{point.status} Traffic</span>
                      <br />
                      <span style={{ fontSize: '12px', color: '#555' }}>{point.desc}</span>
                    </div>
                  </Popup>
                </Marker>
              </React.Fragment>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
};

export default Traffic;
