import { useEffect, useState, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Bell, AlertOctagon, AlertTriangle, MousePointerClick, Volume2, VolumeX } from 'lucide-react';
import { useAlertSound } from '../hooks/useAlertSound';
import StatusCard from '../components/StatusCard';
import WaterLevelChart from '../components/WaterLevelChart';
import AlertBanner from '../components/AlertBanner';
import SystemStatus from '../components/SystemStatus';

const socket = io({ transports: ['websocket', 'polling'] });

export default function Dashboard() {
  const [stations, setStations]     = useState([]);
  const [latestMap, setLatestMap]   = useState({});   // station_id → reading
  const [chartData, setChartData]   = useState([]);
  const [selectedStation, setSelectedStation] = useState(null);
  const [alerts, setAlerts]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [muted, setMuted]           = useState(false);
  const mutedRef          = useRef(false);   // readable inside socket closures
  const initializedRef    = useRef(false);   // guard: only auto-select station once
  const { playWarning, playDanger, stopSiren } = useAlertSound();

  // loadData has NO selectedStation dependency — the interval always gets a fresh copy
  const loadData = useCallback(async () => {
    try {
      const [stRes, lrRes, alRes] = await Promise.all([
        axios.get('/api/stations'),
        axios.get('/api/readings/latest'),
        axios.get('/api/alerts?resolved=0&limit=5'),
      ]);

      setStations(stRes.data);
      const map = {};
      lrRes.data.forEach((r) => { map[r.station_id] = r; });
      setLatestMap(map);
      setAlerts(alRes.data);

      // Only auto-select Node 1 on the very first load — never override the user's choice
      if (!initializedRef.current && stRes.data.length > 0) {
        initializedRef.current = true;
        setSelectedStation(stRes.data[0]);
      }
    } finally {
      setLoading(false);
    }
  }, []);   // ← no deps, stable reference, safe for interval

  const loadChart = useCallback(async (stationId) => {
    const res = await axios.get(`/api/readings/chart/${stationId}?hours=24`);
    setChartData(res.data);
  }, []);

  useEffect(() => {
    loadData();
    const poll = setInterval(loadData, 5000);
    return () => clearInterval(poll);
  }, [loadData]);

  useEffect(() => {
    if (selectedStation) loadChart(selectedStation.id);
  }, [selectedStation]);

  // Keep mutedRef in sync so socket closures always read the current value
  useEffect(() => { mutedRef.current = muted; }, [muted]);

  // Real-time socket
  useEffect(() => {
    socket.on('new_reading', ({ reading }) => {
      setLatestMap((prev) => ({ ...prev, [reading.station_id]: reading }));
      if (selectedStation?.id === reading.station_id) {
        setChartData((prev) => [...prev.slice(-287), reading]);
      }
      // Play sound on every status-level reading so siren isn't silenced by
      // the server deduplicating alerts (it only creates one alert per event)
      if (!mutedRef.current) {
        if (reading.status === 'Danger')   playDanger();
        else if (reading.status === 'Warning') playWarning();
      }
    });
    socket.on('new_alert', (alert) => {
      setAlerts((prev) => [alert, ...prev.slice(0, 4)]);
    });
    return () => { socket.off('new_reading'); socket.off('new_alert'); };
  }, [selectedStation]);

  const currentStation = selectedStation;
  const currentReading = currentStation ? latestMap[currentStation.id] : null;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Real-time river water level monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setMuted((m) => { if (!m) stopSiren(); return !m; }); }}
            title={muted ? 'Unmute alerts' : 'Mute alerts'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors ${
              muted
                ? 'bg-gray-100 text-gray-400 border-gray-200 hover:bg-gray-200'
                : 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100'
            }`}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            {muted ? 'Muted' : 'Sound On'}
          </button>
          <SystemStatus />
        </div>
      </div>

      {/* Active alert banner */}
      <AlertBanner alerts={alerts} />

      {/* Station Cards Grid */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading stations...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stations.map((station) => (
            <button
              key={station.id}
              onClick={() => setSelectedStation(station)}
              className="text-left focus:outline-none"
            >
              <div className={`transition-all rounded-2xl ${selectedStation?.id === station.id ? 'ring-2 ring-blue-500' : ''}`}>
                <StatusCard station={station} reading={latestMap[station.id]} />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Chart section */}
      {currentStation && (
        <div>
          <div className="flex items-center gap-3 mb-3">
            <h2 className="font-heading font-semibold text-gray-700">
              {currentStation.station_name} – {currentStation.river_name}
            </h2>
            <span className="text-xs text-gray-400 flex items-center gap-1"><MousePointerClick size={12} /> Click a station card to change</span>
          </div>
          <WaterLevelChart
            data={chartData}
            warningLevel={currentStation.warning_level}
            dangerLevel={currentStation.danger_level}
          />
        </div>
      )}

      {/* Active alerts summary */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-heading font-semibold text-gray-800 mb-4 flex items-center gap-2"><Bell size={16} /> Active Alerts</h2>
          <div className="space-y-2">
            {alerts.map((a) => (
              <div key={a.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
                a.alert_type === 'Danger' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
              }`}>
                <span>{a.alert_type === 'Danger' ? <AlertOctagon size={15} /> : <AlertTriangle size={15} />}</span>
                <span className="flex-1">{a.message}</span>
                <span className="text-xs opacity-60">
                  {new Date(a.created_at + 'Z').toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
