import { useEffect, useState } from 'react';
import axios from 'axios';
import { Download, SlidersHorizontal } from 'lucide-react';

const statusBadge = {
  Normal:  'bg-emerald-100 text-emerald-700',
  Warning: 'bg-amber-100 text-amber-700',
  Danger:  'bg-red-100 text-red-700',
};

export default function Reports() {
  const [stations, setStations]   = useState([]);
  const [readings, setReadings]   = useState([]);
  const [loading, setLoading]     = useState(false);

  // Filters
  const [stationId, setStationId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate]     = useState('');
  const [statusFilter, setStatus] = useState('');

  useEffect(() => {
    axios.get('/api/stations').then((r) => setStations(r.data));
    loadReadings();
  }, []);

  const loadReadings = async () => {
    setLoading(true);
    let url = `/api/readings?limit=200`;
    if (stationId) url += `&station_id=${stationId}`;
    if (startDate && endDate) url += `&start_date=${startDate}T00:00:00&end_date=${endDate}T23:59:59`;
    const res = await axios.get(url);
    setReadings(res.data);
    setLoading(false);
  };

  const filtered = readings.filter((r) =>
    !statusFilter || r.status === statusFilter
  );

  const exportCSV = () => {
    const header = ['ID', 'Station', 'River', 'Water Level (cm)', 'Status', 'Recorded At'];
    const rows = filtered.map((r) => [
      r.id, r.station_name, r.river_name, r.water_level_cm, r.status,
      new Date(r.recorded_at + 'Z').toLocaleString()
    ]);
    const csv = [header, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = `riveralert-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Reports & History</h1>
          <p className="text-sm text-gray-500 mt-0.5">Filter and export water level data</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <span className="flex items-center gap-2"><Download size={15} /> Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <p className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2"><SlidersHorizontal size={15} /> Filters</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Station</label>
            <select
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="">All Stations</option>
              {stations.map((s) => <option key={s.id} value={s.id}>{s.station_name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              <option value="">All Status</option>
              <option>Normal</option>
              <option>Warning</option>
              <option>Danger</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>
        <button
          onClick={loadReadings}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Apply Filters
        </button>
      </div>

      {/* Summary */}
      <div className="flex gap-2 text-sm text-gray-500">
        <span className="bg-white border border-gray-200 rounded-lg px-3 py-1.5">
          Showing <strong className="text-gray-800">{filtered.length}</strong> records
        </span>
        {['Normal','Warning','Danger'].map((s) => (
          <span key={s} className={`border rounded-lg px-3 py-1.5 ${statusBadge[s]}`}>
            {s}: {filtered.filter((r) => r.status === s).length}
          </span>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['#', 'Station', 'River', 'Water Level', 'Status', 'Recorded At'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.slice(0, 200).map((r, i) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{r.station_name}</td>
                    <td className="px-4 py-3 text-gray-600">{r.river_name}</td>
                    <td className="px-4 py-3 font-mono text-gray-700 font-semibold">{r.water_level_cm.toFixed(1)} cm</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge[r.status] || 'bg-gray-100 text-gray-600'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                      {new Date(r.recorded_at + 'Z').toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-gray-400">No data found for selected filters.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
