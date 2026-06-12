import React from 'react';

type MemberStats = {
  avgResolutionDays: number;
  issuesResolved: number;
  bugRate: number;
  commentCount: number;
  monthlyScores: number[];
};

interface RadarChartProps {
  stats: MemberStats;
  color: string;
}

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const RadarChart: React.FC<RadarChartProps> = ({ stats, color }) => {
  const axes = ['Speed', 'Volume', 'Quality', 'Engagement', 'Consistency'];
  const values = [
    clamp(Math.round((1 / stats.avgResolutionDays) * 10 * 10)),
    clamp(Math.round((stats.issuesResolved / 40) * 100)),
    clamp(Math.round((1 - stats.bugRate / 100) * 100)),
    clamp(Math.round((stats.commentCount / 80) * 100)),
    clamp(stats.monthlyScores[stats.monthlyScores.length - 1] ?? 0)
  ];

  const size = 280;
  const center = size / 2;
  const radius = 95;
  const steps = [0.33, 0.66, 1];

  const getPoint = (axisIndex: number, scale: number) => {
    const angle = (Math.PI * 2 * axisIndex) / axes.length - Math.PI / 2;
    const x = center + Math.cos(angle) * radius * scale;
    const y = center + Math.sin(angle) * radius * scale;
    return { x, y };
  };

  const toPolygonPoints = (scales: number[]) =>
    scales.map((scale, index) => {
      const point = getPoint(index, scale);
      return `${point.x},${point.y}`;
    }).join(' ');

  const valueScales = values.map((value) => value / 100);
  const dataPolygon = toPolygonPoints(valueScales);

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-80 w-full max-w-md">
        {steps.map((step) => (
          <polygon
            key={step}
            points={toPolygonPoints(axes.map(() => step))}
            fill="none"
            className="stroke-gray-300 dark:stroke-gray-600"
            strokeWidth={1}
          />
        ))}

        {axes.map((axis, index) => {
          const point = getPoint(index, 1);
          return (
            <line
              key={axis}
              x1={center}
              y1={center}
              x2={point.x}
              y2={point.y}
              className="stroke-gray-300 dark:stroke-gray-600"
              strokeWidth={1}
            />
          );
        })}

        <polygon points={dataPolygon} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2} />

        {axes.map((axis, index) => {
          const labelPoint = getPoint(index, 1.2);
          const valuePoint = getPoint(index, Math.max(0.1, valueScales[index]));
          return (
            <g key={axis}>
              <circle cx={valuePoint.x} cy={valuePoint.y} r={4} fill={color} />
              <text
                x={labelPoint.x}
                y={labelPoint.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-gray-700 text-[11px] font-medium dark:fill-gray-300"
              >
                {axis}
              </text>
              <text
                x={valuePoint.x}
                y={valuePoint.y - 10}
                textAnchor="middle"
                className="fill-gray-800 text-[10px] font-semibold dark:fill-gray-100"
              >
                {values[index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default RadarChart;
