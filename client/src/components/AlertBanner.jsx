import { useEffect, useState } from 'react';
import { AlertOctagon, AlertTriangle, X } from 'lucide-react';

export default function AlertBanner({ alerts }) {
  const [visible, setVisible] = useState(true);
  const activeAlerts = (alerts || []).filter((a) => a.resolved === 0);

  useEffect(() => {
    if (activeAlerts.length > 0) setVisible(true);
  }, [activeAlerts.length]);

  if (!visible || activeAlerts.length === 0) return null;

  const danger = activeAlerts.filter((a) => a.alert_type === 'Danger');
  const isDanger = danger.length > 0;

  return (
    <div className={`flex items-start gap-3 px-5 py-4 rounded-xl border animate-pulse ${
      isDanger
        ? 'bg-red-50 border-red-300 text-red-700'
        : 'bg-amber-50 border-amber-300 text-amber-700'
    }`}>
      <span className="mt-0.5">
        {isDanger
          ? <AlertOctagon size={22} />
          : <AlertTriangle size={22} />}
      </span>
      <div className="flex-1">
        <p className="font-semibold font-heading">
          {isDanger ? 'DANGER ALERT – Possible Flooding!' : 'WARNING – Monitor Closely'}
        </p>
        <p className="text-sm mt-0.5">
          {activeAlerts.length} active alert{activeAlerts.length > 1 ? 's' : ''} · {activeAlerts[0]?.station_name} · {activeAlerts[0]?.message}
        </p>
      </div>
      <button
        onClick={() => setVisible(false)}
        className="text-current opacity-50 hover:opacity-100"
      >
        <X size={18} />
      </button>
    </div>
  );
}
