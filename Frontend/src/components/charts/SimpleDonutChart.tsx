import React from 'react';

export interface DonutDataPoint {
  label: string;
  value: number;
  color: string;
}

interface SimpleDonutChartProps {
  data: DonutDataPoint[];
  title?: string;
  size?: number;
}

export const SimpleDonutChart: React.FC<SimpleDonutChartProps> = ({
  data,
  title,
  size = 140,
}) => {
  const total = data.reduce((acc, curr) => acc + curr.value, 0);
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="w-full">
      {title && <h3 className="text-xs font-semibold text-slate-700 mb-3">{title}</h3>}
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* SVG Donut */}
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="#f1f5f9"
              strokeWidth={strokeWidth}
            />
            {total > 0 &&
              data.map((item, idx) => {
                const strokeDasharray = `${(item.value / total) * circumference} ${circumference}`;
                const strokeDashoffset = -accumulatedPercent * circumference;
                accumulatedPercent += item.value / total;

                return (
                  <circle
                    key={idx}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke={item.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300"
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-slate-800 font-mono tabular-nums leading-none">
              {total}
            </span>
            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-1">
              Total
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-2 w-full">
          {data.map((item, idx) => {
            const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-600 truncate">{item.label}</span>
                </div>
                <div className="flex items-center gap-2 font-mono tabular-nums text-slate-700 shrink-0">
                  <span className="font-semibold">{item.value}</span>
                  <span className="text-slate-400 text-[11px]">({percentage}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
