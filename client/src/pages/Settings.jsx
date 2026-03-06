import { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, X, Check, Pencil, Trash2, Radio, AlertTriangle, AlertOctagon, MapPin } from 'lucide-react';
import { siNodedotjs, siSqlite, siArduino } from 'simple-icons';

function SiIcon({ icon, size = 16, className = '' }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="currentColor"
      dangerouslySetInnerHTML={{ __html: icon.path }}
    />
  );
}

export default function Settings() {
  const [stations, setStations] = useState([]);
  const [editing, setEditing]   = useState(null); // station id being edited
  const [form, setForm]         = useState({});
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(null);

  // New station form
  const [adding, setAdding]     = useState(false);
  const [newStation, setNew]    = useState({
    station_name: '', river_name: '', latitude: '', longitude: '',
    warning_level: 80, danger_level: 120
  });

  useEffect(() => {
    axios.get('/api/stations').then((r) => setStations(r.data));
  }, []);

  const startEdit = (station) => {
    setEditing(station.id);
    setForm({ ...station });
  };

  const saveEdit = async (id) => {
    setSaving(true);
    const res = await axios.put(`/api/stations/${id}`, form);
    setStations((prev) => prev.map((s) => s.id === id ? res.data : s));
    setEditing(null);
    setSaving(false);
    setSaved(id);
    setTimeout(() => setSaved(null), 2000);
  };

  const addStation = async () => {
    const res = await axios.post('/api/stations', newStation);
    setStations((prev) => [...prev, res.data]);
    setAdding(false);
    setNew({ station_name: '', river_name: '', latitude: '', longitude: '', warning_level: 80, danger_level: 120 });
  };

  const deleteStation = async (id) => {
    if (!confirm('Delete this station? All readings and alerts will also be removed.')) return;
    await axios.delete(`/api/stations/${id}`);
    setStations((prev) => prev.filter((s) => s.id !== id));
  };

  const inputCls = 'w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300';

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage stations and threshold levels</p>
        </div>
        <button
          onClick={() => setAdding(!adding)}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            {adding ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Add Station</>}
          </span>
        </button>
      </div>

      {/* Add station form */}
      {adding && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
          <p className="font-semibold text-blue-800 mb-4">New Station</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[['Station Name', 'station_name', 'text'], ['River Name', 'river_name', 'text'],
              ['Latitude', 'latitude', 'number'], ['Longitude', 'longitude', 'number'],
              ['Warning Level (cm)', 'warning_level', 'number'], ['Danger Level (cm)', 'danger_level', 'number']
            ].map(([label, key, type]) => (
              <div key={key}>
                <label className="text-xs text-blue-700 mb-1 block font-medium">{label}</label>
                <input
                  type={type}
                  value={newStation[key]}
                  onChange={(e) => setNew((p) => ({ ...p, [key]: e.target.value }))}
                  className={inputCls}
                  placeholder={label}
                />
              </div>
            ))}
          </div>
          <button
            onClick={addStation}
            className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
          >
            Save Station
          </button>
        </div>
      )}

      {/* Station list */}
      <div className="space-y-4">
        {stations.map((station) => (
          <div key={station.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="font-heading font-semibold text-gray-800">{station.station_name}</p>
                <p className="text-sm text-gray-500">{station.river_name}</p>
              </div>
              <div className="flex gap-2">
                {editing === station.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(station.id)}
                      disabled={saving}
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <span className="flex items-center gap-1.5"><Check size={13} />{saving ? 'Saving…' : 'Save'}</span>
                    </button>
                    <button
                      onClick={() => setEditing(null)}
                      className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    {saved === station.id && (
                      <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold self-center"><Check size={12} /> Saved!</span>
                    )}
                    <button
                      onClick={() => startEdit(station)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-100"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                    <button
                      onClick={() => deleteStation(station.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>

            {editing === station.id ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[['Station Name', 'station_name', 'text'], ['River Name', 'river_name', 'text'],
                  ['Latitude', 'latitude', 'number'], ['Longitude', 'longitude', 'number'],
                  ['Warning Level (cm)', 'warning_level', 'number'],
                  ['Danger Level (cm)', 'danger_level', 'number']
                ].map(([label, key, type]) => (
                  <div key={key}>
                    <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                    <input
                      type={type}
                      value={form[key] ?? ''}
                      onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                <div className="bg-gray-50 rounded-xl px-3 py-2">
                  <p className="flex items-center gap-1 text-xs text-gray-400 mb-0.5"><MapPin size={11} /> Coordinates</p>
                  <p className="font-medium text-gray-700">{station.latitude}, {station.longitude}</p>
                </div>
                <div className="bg-amber-50 rounded-xl px-3 py-2">
                  <p className="flex items-center gap-1 text-xs text-amber-600 mb-0.5"><AlertTriangle size={11} /> Warning Level</p>
                  <p className="font-bold text-amber-700">{station.warning_level} cm</p>
                </div>
                <div className="bg-red-50 rounded-xl px-3 py-2">
                  <p className="flex items-center gap-1 text-xs text-red-600 mb-0.5"><AlertOctagon size={11} /> Danger Level</p>
                  <p className="font-bold text-red-700">{station.danger_level} cm</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ESP32 Info */}
      <div className="bg-gray-800 text-gray-100 rounded-2xl p-5 text-sm">
        <p className="font-heading font-semibold text-white mb-3 flex items-center gap-2">
          <Radio size={16} />
          ESP32 Connection Info
        </p>
        <div className="flex items-center gap-4 mb-4">
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <SiIcon icon={siArduino} size={14} className="text-[#00979D]" /> Arduino/ESP32
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <SiIcon icon={siNodedotjs} size={14} className="text-[#5FA04E]" /> Node.js
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <SiIcon icon={siSqlite} size={14} className="text-[#003B57]" /> SQLite
          </span>
        </div>
        <p className="text-gray-400 mb-2">The ESP32 should POST sensor data to this endpoint:</p>
        <code className="block bg-gray-900 rounded-xl px-4 py-3 text-emerald-400 font-mono text-xs">
          POST http://&lt;YOUR_PC_IP&gt;:3001/api/esp32/data
        </code>
        <div className="mt-3 bg-gray-900 rounded-xl px-4 py-3 font-mono text-xs text-blue-300">
          {'{'}<br />
          &nbsp;&nbsp;"station_id": 1,<br />
          &nbsp;&nbsp;"water_level_cm": 45.5,<br />
          &nbsp;&nbsp;"distance_cm": 54.5<br />
          {'}'}
        </div>
        <p className="text-gray-400 mt-3 text-xs">Find your PC IP: run <code className="text-gray-200">ipconfig</code> in CMD (Windows)</p>
      </div>
    </div>
  );
}
