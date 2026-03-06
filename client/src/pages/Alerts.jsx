import { useEffect, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Bell, List, CheckCheck, Check, Circle, AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';

const socket = io({ transports: ['websocket', 'polling'] });

const typeStyle = {
  Danger:  'bg-red-100 text-red-700',
  Warning: 'bg-amber-100 text-amber-700',
};

export default function Alerts() {
  const [alerts, setAlerts]   = useState([]);
  const [filter, setFilter]   = useState('active'); // 'active' | 'all'
  const [loading, setLoading] = useState(true);

  const load = async (f = filter) => {
    const params = f === 'active' ? '?resolved=0' : '';
    const res = await axios.get(`/api/alerts${params}&limit=100`);
    setAlerts(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  useEffect(() => {
    socket.on('new_alert', (alert) => {
      setAlerts((prev) => [alert, ...prev]);
    });
    return () => socket.off('new_alert');
  }, []);

  const resolve = async (id, stationId) => {
    await axios.put(`/api/alerts/${stationId}/${id}/resolve`);
    setAlerts((prev) => prev.map((a) => a.id === id && a.station_id === stationId ? { ...a, resolved: 1 } : a));
  };

  const resolveAll = async () => {
    for (const a of alerts.filter((x) => x.resolved === 0)) {
      await axios.put(`/api/alerts/${a.station_id}/${a.id}/resolve`);
    }
    load();
  };

  const active = alerts.filter((a) => a.resolved === 0);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Alert Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {active.length} active alert{active.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          {['active', 'all'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {f === 'active' ? <Bell size={14} /> : <List size={14} />}
                {f === 'active' ? 'Active' : 'All History'}
              </span>
            </button>
          ))}
          {active.length > 0 && filter === 'active' && (
            <button
              onClick={resolveAll}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-all"
            >
              <span className="flex items-center gap-1.5"><CheckCheck size={14} /> Resolve All</span>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : alerts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
          <CheckCircle2 size={44} className="mx-auto mb-3 text-emerald-400" />
          <p className="font-semibold">No alerts{filter === 'active' ? ' active' : ''}!</p>
          <p className="text-sm mt-1">All stations are operating normally.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Station', 'Type', 'Level', 'Message', 'Time', 'Status', 'Action'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {alerts.map((alert) => (
                <tr key={alert.id} className={`hover:bg-gray-50 transition-colors ${alert.resolved ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3 font-medium text-gray-800">{alert.station_name}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${typeStyle[alert.alert_type] || 'bg-gray-100 text-gray-600'}`}>
                      <span className="flex items-center gap-1">
                        {alert.alert_type === 'Danger' ? <AlertOctagon size={11} /> : <AlertTriangle size={11} />}
                        {alert.alert_type}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-700">{alert.water_level_cm} cm</td>
                  <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{alert.message}</td>
                  <td className="px-4 py-3 text-gray-400 whitespace-nowrap text-xs">
                    {new Date(alert.created_at + 'Z').toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    {alert.resolved
                      ? <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold"><Check size={12} /> Resolved</span>
                      : <span className="flex items-center gap-1 text-xs text-red-500 font-semibold"><Circle size={10} className="fill-red-500" /> Active</span>}
                  </td>
                  <td className="px-4 py-3">
                    {!alert.resolved && (
                      <button
                        onClick={() => resolve(alert.id, alert.station_id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium hover:bg-emerald-100 transition-colors"
                      >
                        <span className="flex items-center gap-1"><Check size={12} /> Resolve</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
