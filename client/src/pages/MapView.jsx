import { useEffect, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';

const socket = io({ transports: ['websocket', 'polling'] });

const statusColor = { Normal: '#10b981', Warning: '#f59e0b', Danger: '#ef4444', Offline: '#9ca3af' };

// Inject pulse keyframes once
if (!document.getElementById('map-pulse-style')) {
  const style = document.createElement('style');
  style.id = 'map-pulse-style';
  style.textContent = `
    @keyframes mapPulse {
      0%   { stroke-opacity: 0.9; stroke-width: 3; }
      50%  { stroke-opacity: 0.2; stroke-width: 18; }
      100% { stroke-opacity: 0.9; stroke-width: 3; }
    }
    .leaflet-pulsing path {
      animation: mapPulse 1.4s ease-out infinite;
    }
  `;
  document.head.appendChild(style);
}

export default function MapView() {
  const [stations, setStations]   = useState([]);
  const [latestMap, setLatestMap] = useState({});

  useEffect(() => {
    const load = async () => {
      const [stRes, lrRes] = await Promise.all([
        axios.get('/api/stations'),
        axios.get('/api/readings/latest'),
      ]);
      setStations(stRes.data);
      const map = {};
      lrRes.data.forEach((r) => { map[r.station_id] = r; });
      setLatestMap(map);
    };
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  // Real-time socket — update marker immediately on new reading
  useEffect(() => {
    socket.on('new_reading', ({ reading }) => {
      setLatestMap((prev) => ({ ...prev, [reading.station_id]: reading }));
    });
    return () => socket.off('new_reading');
  }, []);

  // Tupi, South Cotabato – midpoint of the two monitoring nodes
  const defaultCenter = [6.332224, 124.951376];

  return (
    <div className="p-6 space-y-4 max-w-7xl mx-auto">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-900">Map View</h1>
        <p className="text-sm text-gray-500 mt-0.5">Station locations and real-time status</p>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-sm">
        {[['Normal', '#10b981'], ['Warning', '#f59e0b'], ['Danger', '#ef4444'], ['Offline', '#9ca3af']].map(([s, c]) => (
          <span key={s} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: c }} />
            {s}
          </span>
        ))}
      </div>

      {/* Map */}
      <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm" style={{ height: 520 }}>
        <MapContainer center={defaultCenter} zoom={15} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
          {stations.map((station) => {
            const reading = latestMap[station.id];
            const status  = reading?.status || 'Offline';
            const color   = statusColor[status] || statusColor.Offline;
            const pulsing = status === 'Warning' || status === 'Danger';

            return (
              <CircleMarker
                key={station.id}
                center={[station.latitude, station.longitude]}
                radius={18}
                className={pulsing ? 'leaflet-pulsing' : ''}
                pathOptions={{ color, fillColor: color, fillOpacity: 0.85, weight: pulsing ? 3 : 2 }}
              >
                <Popup>
                  <div className="text-sm space-y-1 min-w-[180px]">
                    <p className="font-semibold text-gray-800 text-base">{station.station_name}</p>
                    <p className="text-gray-500">{station.river_name}</p>
                    <hr className="my-1" />
                    <p>Level: <strong>{reading ? `${reading.water_level_cm.toFixed(1)} cm` : 'N/A'}</strong></p>
                    <p>Status: <strong style={{ color }}>{status}</strong></p>
                    <p>⚡ Warning: {station.warning_level} cm</p>
                    <p>⚠️ Danger: {station.danger_level} cm</p>
                    {reading && (
                      <p className="text-xs text-gray-400">
                        Updated: {new Date(reading.recorded_at + 'Z').toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      {/* Station list below map */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {stations.map((station) => {
          const reading = latestMap[station.id];
          const status  = reading?.status || 'Offline';
          return (
            <div key={station.id} className="bg-white rounded-xl border border-gray-200 p-4 text-sm shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-gray-800">{station.station_name}</p>
                <span className="w-3 h-3 rounded-full" style={{ background: statusColor[status] }} />
              </div>
              <p className="text-gray-500 text-xs">{station.river_name}</p>
              <p className="text-2xl font-bold mt-2 text-gray-900">
                {reading ? `${reading.water_level_cm.toFixed(1)} cm` : '—'}
              </p>
              <p className="text-xs text-gray-400">
                {reading ? new Date(reading.recorded_at + 'Z').toLocaleTimeString() : 'No data'}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
