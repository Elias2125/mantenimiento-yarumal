import React from 'react';

export interface BarDataPoint {
  label: string;
  value: number;
  color?: string;
  secondaryLabel?: string;
}

interface SimpleBarChartProps {
  data: BarDataPoint[];
  title?: string;
  height?: number;
  unit?: string;
}

export const SimpleBarChart: React.FC<SimpleBarChartProps> = ({
  data,
  title,
  height = 180,
  unit = '',
}) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="w-full">
      {title && <h3 className="text-xs font-semibold text-slate-700 mb-3">{title}</h3>}
      <div
        className="flex items-end gap-3 sm:gap-4 w-full pt-4 pb-2 border-b border-slate-200"
        style={{ height }}
      >
        {data.map((item, idx) => {
          const barHeightPercent = Math.max(8, (item.value / maxValue) * 100);
          return (
            <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
              <span className="text-[11px] font-mono tabular-nums text-slate-600 mb-1 opacity-90 group-hover:font-bold">
                {item.value}
                {unit}
              </span>
              <div
                className="w-full max-w-[48px] rounded-t transition-all duration-300 group-hover:brightness-95"
                style={{
                  height: `${barHeightPercent}%`,
                  backgroundColor: item.color || '#0d9488',
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-3 sm:gap-4 mt-2">
        {data.map((item, idx) => (
          <div key={idx} className="flex-1 text-center">
            <span className="text-[11px] font-medium text-slate-600 block truncate" title={item.label}>
              {item.label}
            </span>
            {item.secondaryLabel && (
              <span className="text-[10px] text-slate-500 block truncate">
                {item.secondaryLabel}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
