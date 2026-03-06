import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-md p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p className="text-blue-600">Level: <strong>{payload[0]?.value?.toFixed(1)} cm</strong></p>
    </div>
  );
};

export default function WaterLevelChart({ data, warningLevel, dangerLevel, title }) {
  const chartData = (data || []).map((r) => ({
    time: new Date(r.recorded_at + 'Z').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    level: parseFloat(r.water_level_cm),
  }));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <h3 className="font-heading font-semibold text-gray-800 mb-4">
        {title || 'Water Level Trend (Last 24h)'}
      </h3>

      {chartData.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
          No data available yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData} margin={{ top: 8, right: 20, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              unit=" cm"
              width={55}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Threshold lines */}
            {warningLevel && (
              <ReferenceLine
                y={warningLevel}
                stroke="#f59e0b"
                strokeDasharray="5 3"
                label={{ value: `⚡ Warning (${warningLevel}cm)`, fontSize: 11, fill: '#f59e0b', position: 'insideBottomRight' }}
              />
            )}
            {dangerLevel && (
              <ReferenceLine
                y={dangerLevel}
                stroke="#ef4444"
                strokeDasharray="5 3"
                label={{ value: `⚠️ Danger (${dangerLevel}cm)`, fontSize: 11, fill: '#ef4444', position: 'insideBottomRight' }}
              />
            )}

            <Line
              type="monotone"
              dataKey="level"
              name="Water Level"
              stroke="#3b82f6"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#3b82f6' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
