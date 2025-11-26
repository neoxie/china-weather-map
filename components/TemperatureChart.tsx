'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TemperatureDataPoint } from '@/types/weather';

interface TemperatureChartProps {
  data: TemperatureDataPoint[];
  isNight: boolean;
}

const getChartColors = (isNight: boolean) => ({
  grid: isNight ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
  text: isNight ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.8)',
  maxTempLine: '#ef4444', // red-500
  minTempLine: '#3b82f6', // blue-500
  avgTempLine: '#f59e0b', // amber-500
});

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: TemperatureDataPoint }>;
  isNight: boolean;
}

const CustomTooltip = ({ active, payload, isNight }: CustomTooltipProps) => {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;

  return (
    <div className={`backdrop-blur-sm rounded-lg p-3 shadow-lg border ${
      isNight ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-200'
    }`}>
      <p className={`font-semibold mb-2 ${isNight ? 'text-white' : 'text-gray-900'}`}>
        {data.dayName}
      </p>
      <p className={`text-sm ${isNight ? 'text-gray-300' : 'text-gray-600'} mb-1`}>
        {data.description}
      </p>
      <div className="space-y-1">
        <p className="text-sm flex items-center gap-2">
          <span className="w-3 h-3 bg-red-500 rounded-full"></span>
          <span className={isNight ? 'text-white' : 'text-gray-900'}>
            最高: {data.maxTemp}°C
          </span>
        </p>
        <p className="text-sm flex items-center gap-2">
          <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
          <span className={isNight ? 'text-white' : 'text-gray-900'}>
            平均: {data.avgTemp}°C
          </span>
        </p>
        <p className="text-sm flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
          <span className={isNight ? 'text-white' : 'text-gray-900'}>
            最低: {data.minTemp}°C
          </span>
        </p>
      </div>
    </div>
  );
};

const CustomLegend = ({ isNight }: { isNight: boolean }) => {
  return (
    <div className="flex justify-center gap-6 text-sm">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 bg-red-500 rounded-full"></span>
        <span className={isNight ? 'text-white/80' : 'text-gray-700'}>最高温度</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
        <span className={isNight ? 'text-white/80' : 'text-gray-700'}>平均温度</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
        <span className={isNight ? 'text-white/80' : 'text-gray-700'}>最低温度</span>
      </div>
    </div>
  );
};

export default function TemperatureChart({ data, isNight }: TemperatureChartProps) {
  const colors = getChartColors(isNight);

  if (!data || data.length === 0) {
    return (
      <div className={`h-60 flex items-center justify-center rounded-xl ${
        isNight ? 'bg-white/5' : 'bg-gray-100'
      }`}>
        <p className={isNight ? 'text-white/60' : 'text-gray-500'}>
          温度数据加载中...
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full p-4 rounded-xl backdrop-blur-sm ${
      isNight ? 'bg-white/5' : 'bg-white/20'
    }`}>
      <h3 className={`text-lg font-semibold mb-4 text-center ${
        isNight ? 'text-white' : 'text-gray-900'
      }`}>
        一周温度趋势
      </h3>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart
          data={data}
          margin={{ top: 10, right: 20, left: 10, bottom: 40 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={colors.grid}
          />

          <XAxis
            dataKey="dayName"
            stroke={colors.text}
            tick={{ fill: colors.text, fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />

          <YAxis
            stroke={colors.text}
            tick={{ fill: colors.text, fontSize: 12 }}
            tickFormatter={(value) => `${value}°`}
            label={{
              value: '温度 (°C)',
              angle: -90,
              position: 'insideLeft',
              style: { fill: colors.text, fontSize: 12 }
            }}
          />

          <Tooltip
            content={<CustomTooltip isNight={isNight} />}
            isAnimationActive={false}
          />

          <Legend
            content={<CustomLegend isNight={isNight} />}
            verticalAlign="top"
            height={36}
          />

          <Line
            type="monotone"
            dataKey="maxTemp"
            stroke={colors.maxTempLine}
            strokeWidth={3}
            dot={{ fill: colors.maxTempLine, r: 4 }}
            activeDot={{ r: 6 }}
            name="最高温度"
            connectNulls={false}
          />

          <Line
            type="monotone"
            dataKey="avgTemp"
            stroke={colors.avgTempLine}
            strokeWidth={2}
            dot={{ fill: colors.avgTempLine, r: 3 }}
            activeDot={{ r: 5 }}
            name="平均温度"
            connectNulls={false}
          />

          <Line
            type="monotone"
            dataKey="minTemp"
            stroke={colors.minTempLine}
            strokeWidth={3}
            dot={{ fill: colors.minTempLine, r: 4 }}
            activeDot={{ r: 6 }}
            name="最低温度"
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
