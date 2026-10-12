import React, { useRef } from 'react';
import { X, Download } from 'lucide-react';

type MemberStats = {
  efficiencyScore: number;
  issuesAssigned: number;
  issuesResolved: number;
  avgResolutionDays: number;
  bugRate: number;
  throughputPerWeek: number;
  commentCount: number;
  priorityBreakdown: { high: number; medium: number; low: number };
  typeBreakdown: { bug: number; task: number; story: number; epic: number };
  monthlyScores: number[];
};

type RangeFilter = 'this-month' | 'last-3-months' | 'all-time';

type Member = {
  id: string;
  name: string;
  initials: string;
  role: 'owner' | 'maintainer' | 'member';
  avatarColor: string;
  stats: MemberStats;
};

const clamp = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, v));

const scoreColor = (s: number) => {
  if (s >= 80) return '#059669';
  if (s >= 60) return '#D97706';
  return '#DC2626';
};

const getCategory = (s: number) => {
  if (s >= 90) return 'Outstanding';
  if (s >= 75) return 'Strong';
  if (s >= 60) return 'Developing';
  return 'At risk';
};

// ---- Radar Chart — all SVG props use string concat, no template literals ----
const PrintRadarChart: React.FC<{ stats: MemberStats; color: string }> = ({ stats, color }) => {
  const axes = ['Speed', 'Volume', 'Quality', 'Engagement', 'Consistency'];
  const values = [
    clamp(Math.round((1 / stats.avgResolutionDays) * 100)),
    clamp(Math.round((stats.issuesResolved / 40) * 100)),
    clamp(Math.round((1 - stats.bugRate / 100) * 100)),
    clamp(Math.round((stats.commentCount / 80) * 100)),
    clamp(stats.monthlyScores[stats.monthlyScores.length - 1] ?? 0),
  ];
  const size = 260;
  const center = size / 2;
  const radius = 90;
  const steps = [0.33, 0.66, 1];

  const getPoint = (i: number, scale: number) => {
    const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * radius * scale,
      y: center + Math.sin(angle) * radius * scale,
    };
  };

  const toPoints = (scales: number[]) =>
    scales.map((_s, i) => {
      const p = getPoint(i, scales[i]);
      return p.x.toFixed(2) + ',' + p.y.toFixed(2);
    }).join(' ');

  const valueScales = values.map((v) => v / 100);
  const vbStr = '0 0 ' + size + ' ' + size;

  return (
    <svg viewBox={vbStr} width={size} height={size} style={{ display: 'block', margin: '0 auto' }}>
      {steps.map((step) => (
        <polygon key={step} points={toPoints(axes.map(() => step))} fill="none" stroke="#D1D5DB" strokeWidth={1} />
      ))}
      {axes.map((_axis, i) => {
        const p = getPoint(i, 1);
        return <line key={i} x1={center} y1={center} x2={p.x} y2={p.y} stroke="#D1D5DB" strokeWidth={1} />;
      })}
      <polygon points={toPoints(valueScales)} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={2} />
      {axes.map((axis, i) => {
        const lp = getPoint(i, 1.22);
        const vp = getPoint(i, Math.max(0.1, valueScales[i]));
        return (
          <g key={axis}>
            <circle cx={vp.x} cy={vp.y} r={4} fill={color} />
            <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fontSize={11} fill="#374151" fontWeight={600}>
              {axis}
            </text>
            <text x={vp.x} y={vp.y - 10} textAnchor="middle" fontSize={10} fill="#111827" fontWeight={700}>
              {values[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ---- Monthly bar sparkline ----
const MonthlyBars: React.FC<{ scores: number[]; color: string }> = ({ scores, color }) => {
  const BAR_W = 28;
  const GAP = 8;
  const H = 60;
  const totalW = (BAR_W + GAP) * scores.length - GAP;
  const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'].slice(-scores.length);
  const vbStr = '0 0 ' + totalW + ' ' + (H + 20);

  return (
    <svg viewBox={vbStr} width={totalW} height={H + 20} style={{ display: 'block', margin: '0 auto' }}>
      {scores.map((s, i) => {
        const barH = (clamp(s) / 100) * H;
        const x = i * (BAR_W + GAP);
        const y = H - barH;
        return (
          <g key={i}>
            <rect x={x} y={y} width={BAR_W} height={barH} rx={3} fill={color} fillOpacity={0.85} />
            <text x={x + BAR_W / 2} y={y - 4} textAnchor="middle" fontSize={9} fill="#374151" fontWeight={600}>
              {s}
            </text>
            <text x={x + BAR_W / 2} y={H + 14} textAnchor="middle" fontSize={9} fill="#6B7280">
              {MONTHS[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ---- Stacked bar row ----
const StackedBarRow: React.FC<{
  label: string;
  segments: { label: string; value: number; color: string }[];
}> = ({ label, segments }) => {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#374151', marginBottom: 4 }}>
        <span style={{ fontWeight: 600 }}>{label}</span>
        <span style={{ color: '#6B7280' }}>{total} issues</span>
      </div>
      <div style={{ display: 'flex', height: 14, borderRadius: 7, overflow: 'hidden', background: '#F3F4F6' }}>
        {segments.map((seg) => (
          <div
            key={seg.label}
            style={{ width: ((seg.value / total) * 100).toFixed(1) + '%', background: seg.color }}
            title={seg.label + ': ' + seg.value}
          />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
        {segments.map((seg) => (
          <span key={seg.label} style={{ fontSize: 10, color: '#6B7280', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: seg.color, display: 'inline-block' }} />
            {seg.label}: {seg.value}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---- Score ring ----
const ScoreRing: React.FC<{ score: number; color: string }> = ({ score, color }) => {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const dashStr = dash.toFixed(2) + ' ' + circ.toFixed(2);
  return (
    <svg width={100} height={100} viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={50} cy={50} r={r} fill="none" stroke="#E5E7EB" strokeWidth={8} />
      <circle cx={50} cy={50} r={r} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={dashStr} />
      <text
        x={50} y={50} textAnchor="middle" dominantBaseline="middle"
        fontSize={18} fontWeight={700} fill="#111827"
        style={{ transform: 'rotate(90deg)', transformOrigin: '50px 50px' }}
      >
        {score}
      </text>
    </svg>
  );
};

// ---- Report content (rendered hidden, cloned into print window) ----
interface ReportContentProps {
  member: Member;
  score: number;
  rangeLabel: string;
  printDate: string;
}

const ReportContent: React.FC<ReportContentProps> = ({ member, score, rangeLabel, printDate }) => {
  const color = member.avatarColor;
  const cat = getCategory(score);
  const ringColor = scoreColor(score);
  const resRate = member.stats.issuesAssigned > 0
    ? Math.round((member.stats.issuesResolved / member.stats.issuesAssigned) * 100)
    : 0;

  const prioritySegs = [
    { label: 'High', value: member.stats.priorityBreakdown.high, color: '#EF4444' },
    { label: 'Medium', value: member.stats.priorityBreakdown.medium, color: '#F59E0B' },
    { label: 'Low', value: member.stats.priorityBreakdown.low, color: '#94A3B8' },
  ];
  const typeSegs = [
    { label: 'Bug', value: member.stats.typeBreakdown.bug, color: '#EF4444' },
    { label: 'Task', value: member.stats.typeBreakdown.task, color: '#4F46E5' },
    { label: 'Story', value: member.stats.typeBreakdown.story, color: '#8B5CF6' },
    { label: 'Epic', value: member.stats.typeBreakdown.epic, color: '#0891B2' },
  ];
  const radarValues = [
    clamp(Math.round((1 / member.stats.avgResolutionDays) * 100)),
    clamp(Math.round((member.stats.issuesResolved / 40) * 100)),
    clamp(Math.round((1 - member.stats.bugRate / 100) * 100)),
    clamp(Math.round((member.stats.commentCount / 80) * 100)),
    clamp(member.stats.monthlyScores[member.stats.monthlyScores.length - 1] ?? 0),
  ];

  const catColors: Record<string, { bg: string; text: string }> = {
    Outstanding: { bg: '#D1FAE5', text: '#065F46' },
    Strong: { bg: '#E0E7FF', text: '#3730A3' },
    Developing: { bg: '#FEF3C7', text: '#92400E' },
    'At risk': { bg: '#FEE2E2', text: '#991B1B' },
  };
  const catStyle = catColors[cat] || catColors['Developing'];

  const benchRows = [
    { dim: 'Resolution Rate', val: resRate + '%', bench: '>= 80%', ok: resRate >= 80 },
    { dim: 'Avg Resolution Time', val: member.stats.avgResolutionDays + 'd', bench: '<= 3d', ok: member.stats.avgResolutionDays <= 3 },
    { dim: 'Bug Rate', val: member.stats.bugRate + '%', bench: '<= 15%', ok: member.stats.bugRate <= 15 },
    { dim: 'Throughput / Week', val: String(member.stats.throughputPerWeek), bench: '>= 5 / wk', ok: member.stats.throughputPerWeek >= 5 },
    { dim: 'Engagement (Comments)', val: String(member.stats.commentCount), bench: '>= 30', ok: member.stats.commentCount >= 30 },
    { dim: 'Overall SCIR Score', val: String(score), bench: '>= 75', ok: score >= 75 },
  ];

  return (
    <div id="report-content" style={{ fontFamily: 'Inter, system-ui, sans-serif', background: '#fff', color: '#111827', padding: '40px', maxWidth: '800px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, borderBottom: '2px solid #E5E7EB', paddingBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: '#6B7280', textTransform: 'uppercase', marginBottom: 4 }}>
            Employee Performance Report
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#111827', margin: 0 }}>{member.name}</h1>
          <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ background: '#F3F4F6', color: '#374151', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>
              {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
            </span>
            <span style={{ background: catStyle.bg, color: catStyle.text, borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>
              {cat}
            </span>
            <span style={{ background: '#EEF2FF', color: '#4338CA', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>
              Period: {rangeLabel}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, color: '#9CA3AF', marginBottom: 6 }}>Generated: {printDate}</div>
          <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>UNCLUTTERED</div>
          <div style={{ fontSize: 10, color: '#9CA3AF' }}>Confidential - Admin use only</div>
        </div>
      </div>

      {/* Score + KPIs */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <div style={{ flex: '0 0 auto', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20, minWidth: 200 }}>
          <ScoreRing score={score} color={ringColor} />
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#6B7280', textTransform: 'uppercase', marginBottom: 2 }}>SCIR Score</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: ringColor }}>{score}</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>out of 100</div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, minWidth: 300 }}>
          {[
            { label: 'Issues Resolved', value: member.stats.issuesResolved + ' / ' + member.stats.issuesAssigned },
            { label: 'Avg Resolution', value: member.stats.avgResolutionDays + 'd' },
            { label: 'Bug Rate', value: member.stats.bugRate + '%' },
            { label: 'Throughput / Wk', value: String(member.stats.throughputPerWeek) },
            { label: 'Comments Posted', value: String(member.stats.commentCount) },
            { label: 'Resolution Rate', value: resRate + '%' },
          ].map((stat) => (
            <div key={stat.label} style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 10, padding: '12px 14px' }}>
              <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>{stat.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>{stat.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 12 }}>Performance Radar (SCIR Dimensions)</div>
          <PrintRadarChart stats={member.stats} color={color} />
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 }}>
            {['Speed', 'Volume', 'Quality', 'Engagement', 'Consistency'].map((axis, i) => (
              <span key={axis} style={{ fontSize: 10, background: '#E0E7FF', color: '#3730A3', borderRadius: 20, padding: '2px 8px', fontWeight: 600 }}>
                {axis}: {radarValues[i]}
              </span>
            ))}
          </div>
        </div>
        <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 12 }}>Monthly Efficiency Score Trend</div>
          <MonthlyBars scores={member.stats.monthlyScores} color={color} />
          <div style={{ marginTop: 12, fontSize: 12, color: '#6B7280' }}>
            Peak: <strong style={{ color: '#111827' }}>{Math.max(...member.stats.monthlyScores)}</strong>
            {' | '}
            Low: <strong style={{ color: '#111827' }}>{Math.min(...member.stats.monthlyScores)}</strong>
            {' | '}
            Latest: <strong style={{ color: color }}>{member.stats.monthlyScores[member.stats.monthlyScores.length - 1] ?? 'N/A'}</strong>
          </div>
        </div>
      </div>

      {/* Issue breakdown */}
      <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px', marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 16 }}>Issue Breakdown</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <StackedBarRow label="Priority Distribution" segments={prioritySegs} />
          <StackedBarRow label="Type Distribution" segments={typeSegs} />
        </div>
      </div>

      {/* Appraisal table */}
      <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 12, padding: '20px', marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 14 }}>Appraisal Benchmark Summary</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: '#E0E7FF' }}>
              {['Dimension', 'Score', 'Benchmark', 'Status'].map((h) => (
                <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 700, color: '#3730A3', fontSize: 11 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {benchRows.map((row, i) => (
              <tr key={row.dim} style={{ background: i % 2 === 0 ? '#fff' : '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                <td style={{ padding: '8px 12px', fontWeight: 600, color: '#374151' }}>{row.dim}</td>
                <td style={{ padding: '8px 12px', fontWeight: 700, color: '#111827' }}>{row.val}</td>
                <td style={{ padding: '8px 12px', color: '#6B7280' }}>{row.bench}</td>
                <td style={{ padding: '8px 12px' }}>
                  <span style={{ background: row.ok ? '#D1FAE5' : '#FEE2E2', color: row.ok ? '#065F46' : '#991B1B', borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                    {row.ok ? 'Met' : 'Below target'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#9CA3AF' }}>
        <span>Generated by Uncluttered - Admin Report - {printDate}</span>
        <span>CONFIDENTIAL - For internal use only</span>
      </div>
    </div>
  );
};

// ---- Mock data (mirrors EmployeeAppraisalCard) ----
const MOCK_MEMBERS: Member[] = [
  { id: '1', name: 'Priya Sharma', initials: 'PS', role: 'member', avatarColor: '#4F46E5', stats: { efficiencyScore: 87, issuesAssigned: 34, issuesResolved: 30, avgResolutionDays: 2.4, bugRate: 12, throughputPerWeek: 7.5, commentCount: 48, priorityBreakdown: { high: 10, medium: 14, low: 6 }, typeBreakdown: { bug: 4, task: 18, story: 6, epic: 2 }, monthlyScores: [72, 75, 80, 78, 85, 87] } },
  { id: '2', name: 'Arjun Mehta', initials: 'AM', role: 'maintainer', avatarColor: '#0891B2', stats: { efficiencyScore: 74, issuesAssigned: 28, issuesResolved: 21, avgResolutionDays: 3.8, bugRate: 21, throughputPerWeek: 5.2, commentCount: 31, priorityBreakdown: { high: 8, medium: 10, low: 3 }, typeBreakdown: { bug: 6, task: 10, story: 4, epic: 1 }, monthlyScores: [68, 70, 69, 73, 72, 74] } },
  { id: '3', name: 'Sneha Iyer', initials: 'SI', role: 'member', avatarColor: '#059669', stats: { efficiencyScore: 93, issuesAssigned: 40, issuesResolved: 38, avgResolutionDays: 1.9, bugRate: 7, throughputPerWeek: 9.5, commentCount: 72, priorityBreakdown: { high: 15, medium: 18, low: 5 }, typeBreakdown: { bug: 3, task: 22, story: 10, epic: 3 }, monthlyScores: [85, 88, 89, 91, 92, 93] } },
  { id: '4', name: 'Rohan Das', initials: 'RD', role: 'member', avatarColor: '#DC2626', stats: { efficiencyScore: 61, issuesAssigned: 22, issuesResolved: 14, avgResolutionDays: 5.1, bugRate: 34, throughputPerWeek: 3.5, commentCount: 19, priorityBreakdown: { high: 3, medium: 8, low: 3 }, typeBreakdown: { bug: 8, task: 4, story: 2, epic: 0 }, monthlyScores: [55, 58, 60, 57, 62, 61] } },
];

const APPRAISAL_SCORES: Record<string, Record<RangeFilter, number>> = {
  '1': { 'this-month': 95, 'last-3-months': 90, 'all-time': 87 },
  '2': { 'this-month': 82, 'last-3-months': 78, 'all-time': 74 },
  '3': { 'this-month': 97, 'last-3-months': 93, 'all-time': 90 },
  '4': { 'this-month': 68, 'last-3-months': 64, 'all-time': 61 },
};

const RANGE_LABELS: Record<RangeFilter, string> = {
  'this-month': 'This Month',
  'last-3-months': 'Last 3 Months',
  'all-time': 'All Time',
};

interface EmployeeReportModalProps {
  onClose: () => void;
  defaultRangeFilter?: RangeFilter;
  initialMemberId?: string;
}

// ---- Main Modal ----
const EmployeeReportModal: React.FC<EmployeeReportModalProps> = ({ onClose, defaultRangeFilter = 'this-month', initialMemberId }) => {
  const [selectedMemberId, setSelectedMemberId] = React.useState(initialMemberId || MOCK_MEMBERS[0].id);
  const [rangeFilter, setRangeFilter] = React.useState<RangeFilter>(defaultRangeFilter);
  const [isPrinting, setIsPrinting] = React.useState(false);
  const printContainerRef = useRef<HTMLDivElement>(null);

  const member = MOCK_MEMBERS.find((m) => m.id === selectedMemberId) ?? MOCK_MEMBERS[0];
  const score = APPRAISAL_SCORES[member.id]?.[rangeFilter] ?? 70;
  const printDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  const firstName = member.name.split(' ')[0];

  const handlePrint = () => {
    setIsPrinting(true);
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      alert('Please allow popups to download the report.');
      setIsPrinting(false);
      return;
    }
    const reportHTML = printContainerRef.current?.innerHTML ?? '';
    const css = [
      '@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap");',
      '*{box-sizing:border-box;margin:0;padding:0;}',
      'body{font-family:Inter,system-ui,sans-serif;background:#fff;color:#111827;}',
      '@page{size:A4;margin:10mm;}',
      '@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact;}}',
    ].join('');
    const script = 'window.addEventListener("load",function(){window.print();window.onafterprint=function(){window.close();};});';
    const html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Employee Report - '
      + member.name + '</title><style>' + css + '</style></head><body>'
      + reportHTML + '<script>' + script + '<\/script></body></html>';
    printWindow.document.write(html);
    printWindow.document.close();
    setIsPrinting(false);
  };

  return (
    <>
      {/* Hidden render area — HTML is captured and sent to print window */}
      <div ref={printContainerRef} style={{ display: 'none' }}>
        <ReportContent
          member={member}
          score={score}
          rangeLabel={RANGE_LABELS[rangeFilter]}
          printDate={printDate}
        />
      </div>

      {/* Modal overlay */}
      <div
        style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }} onClick={onClose} />

        {/* Dialog card */}
        <div style={{ position: 'relative', zIndex: 1, background: '#fff', borderRadius: 16, boxShadow: '0 25px 60px rgba(0,0,0,0.25)', width: '100%', maxWidth: 520, fontFamily: 'Inter, system-ui, sans-serif', overflow: 'hidden' }}>

          {/* Dialog header */}
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Download style={{ width: 18, height: 18, color: '#fff' }} />
                <h2 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: 0 }}>Download Employee Report</h2>
              </div>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>Admin - PDF export with SCIR score and all charts</p>
            </div>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: 8, cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <X style={{ width: 16, height: 16 }} />
            </button>
          </div>

          {/* Dialog body */}
          <div style={{ padding: '24px' }}>

            {/* Employee selector */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Select Employee</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {MOCK_MEMBERS.map((m) => {
                  const isSelected = selectedMemberId === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMemberId(m.id)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10, border: isSelected ? '2px solid ' + m.avatarColor : '2px solid #E5E7EB', background: isSelected ? m.avatarColor + '18' : '#F9FAFB', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}
                    >
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: m.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                        {m.initials}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{m.name}</div>
                        <div style={{ fontSize: 11, color: '#6B7280' }}>
                          Score: <strong style={{ color: m.avatarColor }}>{APPRAISAL_SCORES[m.id]?.[rangeFilter] ?? 70}</strong>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Period selector */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Report Period</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {(['this-month', 'last-3-months', 'all-time'] as RangeFilter[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRangeFilter(r)}
                    style={{ flex: 1, padding: '8px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600, border: rangeFilter === r ? '2px solid #4F46E5' : '2px solid #E5E7EB', background: rangeFilter === r ? '#EEF2FF' : '#F9FAFB', color: rangeFilter === r ? '#3730A3' : '#6B7280', cursor: 'pointer', transition: 'all 0.15s' }}
                  >
                    {RANGE_LABELS[r]}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div style={{ background: '#F9FAFB', borderRadius: 12, border: '1px solid #E5E7EB', padding: '16px', marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>Report Preview</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: member.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff' }}>
                  {member.initials}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#111827' }}>{member.name}</div>
                  <div style={{ fontSize: 12, color: '#6B7280' }}>{member.role} - {RANGE_LABELS[rangeFilter]}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: scoreColor(score) }}>{score}</div>
                  <div style={{ fontSize: 10, color: '#6B7280' }}>SCIR Score</div>
                </div>
              </div>
              <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['SCIR Score Ring', 'Radar Chart', 'Monthly Trend Bars', 'Priority Breakdown', 'Type Breakdown', 'Appraisal Table'].map((item) => (
                  <span key={item} style={{ fontSize: 10, background: '#E0E7FF', color: '#3730A3', borderRadius: 20, padding: '2px 8px', fontWeight: 600 }}>
                    + {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: 10, border: '1px solid #D1D5DB', background: '#fff', fontSize: 14, fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                Cancel
              </button>
              <button
                onClick={handlePrint}
                disabled={isPrinting}
                id="download-report-confirm-btn"
                style={{ flex: 2, padding: '12px', borderRadius: 10, border: 'none', background: isPrinting ? '#9CA3AF' : 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)', fontSize: 14, fontWeight: 700, color: '#fff', cursor: isPrinting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 14px rgba(79,70,229,0.35)' }}
              >
                <Download style={{ width: 16, height: 16 }} />
                {isPrinting ? 'Preparing...' : 'Download ' + firstName + "'s Report"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeReportModal;
