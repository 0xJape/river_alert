import { useEffect, useState } from 'react';
import axios from 'axios';
import { Wifi, WifiOff, Radio } from 'lucide-react';

export default function SystemStatus() {
  const [status, setStatus] = useState(null);

  const fetchStatus = async () => {
    try {
      const res = await axios.get('/api/esp32/status');
      setStatus(res.data);
    } catch {
      setStatus({ online: false, message: 'Server unreachable' });
    }
  };

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, 10000);
    return () => clearInterval(timer);
  }, []);

  if (!status) return null;

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm ${
      status.online
        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
        : 'bg-red-50 border-red-200 text-red-700'
    }`}>
      {/* Pulse dot */}
      <span className="relative flex h-3 w-3">
        {status.online && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        <span className={`relative inline-flex rounded-full h-3 w-3 ${status.online ? 'bg-emerald-500' : 'bg-red-500'}`} />
      </span>

      <div>
        <span className="font-semibold flex items-center gap-1.5">
          {status.online ? <Radio size={14} /> : <WifiOff size={14} />}
          {status.online ? 'Sensor Online' : 'Sensor Offline'}
        </span>
        {status.online ? (
          <span className="text-xs ml-2 opacity-75">
            Last data: {status.minutes_ago === 0 ? 'just now' : `${status.minutes_ago}m ago`}
            {status.last_level !== undefined && ` · ${status.last_level} cm (${status.last_status})`}
          </span>
        ) : (
          <span className="text-xs ml-2 opacity-75">
            {status.last_received
              ? `Last seen: ${new Date(status.last_received + 'Z').toLocaleString()}`
              : 'No data received yet'}
          </span>
        )}
      </div>
    </div>
  );
}
