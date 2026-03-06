import { CheckCircle2, AlertTriangle, AlertOctagon, CircleDashed, Droplets, Clock } from 'lucide-react';

const statusConfig = {
  Normal:  { bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500', Icon: CheckCircle2,  iconColor: 'text-emerald-600', label: 'Normal' },
  Warning: { bg: 'bg-amber-50',   border: 'border-amber-200',   badge: 'bg-amber-100 text-amber-700',     dot: 'bg-amber-500',   Icon: AlertTriangle, iconColor: 'text-amber-600',   label: 'Warning' },
  Danger:  { bg: 'bg-red-50',     border: 'border-red-200',     badge: 'bg-red-100 text-red-700',         dot: 'bg-red-500',     Icon: AlertOctagon,  iconColor: 'text-red-600',     label: 'Danger' },
  Offline: { bg: 'bg-gray-100',   border: 'border-gray-200',    badge: 'bg-gray-200 text-gray-500',       dot: 'bg-gray-400',    Icon: CircleDashed,  iconColor: 'text-gray-400',    label: 'Offline' },
};

export default function StatusCard({ station, reading }) {
  const status = reading ? reading.status : 'Offline';
  const cfg = statusConfig[status] || statusConfig.Offline;

  const lastUpdated = reading?.recorded_at
    ? new Date(reading.recorded_at + 'Z').toLocaleTimeString()
    : 'N/A';

  return (
    <div className={`rounded-2xl border-2 ${cfg.border} ${cfg.bg} p-5 shadow-sm transition-all`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-heading font-semibold text-gray-800 text-base">{station.station_name}</p>
          <p className="text-xs text-gray-500 mt-0.5">{station.river_name}</p>
        </div>
        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.badge}`}>
          <cfg.Icon size={12} />
          {cfg.label}
        </span>
      </div>

      {/* Water Level */}
      <div className="mb-4 flex items-end gap-2">
        <Droplets size={22} className="text-blue-400 mb-1" />
        <p className="text-4xl font-heading font-bold text-gray-900">
          {reading ? `${reading.water_level_cm.toFixed(1)}` : '—'}
          <span className="text-lg font-normal text-gray-400 ml-1">cm</span>
        </p>
      </div>

      {/* Thresholds */}
      <div className="flex gap-3 text-xs text-gray-500 mb-3">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
          Warning: {station.warning_level}cm
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>
          Danger: {station.danger_level}cm
        </span>
      </div>

      {/* Progress Bar */}
      {reading && (
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all ${
              status === 'Danger' ? 'bg-red-500' : status === 'Warning' ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.min((reading.water_level_cm / station.danger_level) * 100, 100)}%` }}
          />
        </div>
      )}

      {/* Last updated */}
      <p className="text-xs text-gray-400 mt-2 text-right flex items-center justify-end gap-1">
        <Clock size={11} />
        Updated: {lastUpdated}
      </p>
    </div>
  );
}
