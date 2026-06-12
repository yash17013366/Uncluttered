import React, { useMemo, useState } from 'react';
import { Trash2, X } from 'lucide-react';

type SectionKey =
  | 'project'
  | 'members'
  | 'workflow'
  | 'notifications'
  | 'integrations'
  | 'data';

type ConfirmAction = 'archive-project' | 'delete-project' | 'delete-issues' | null;

const SECTIONS: Array<{ key: SectionKey; label: string }> = [
  { key: 'project', label: 'Project' },
  { key: 'members', label: 'Members & Roles' },
  { key: 'workflow', label: 'Workflow' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'integrations', label: 'Integrations (coming soon)' },
  { key: 'data', label: 'Data & Export' }
];

const MEMBERS = [
  { name: 'Sneha Iyer', initials: 'SI', color: '#059669', email: 'sneha@team.com', role: 'Owner', joined: 'Jan 12, 2026', lastActive: '2 hours ago' },
  { name: 'Priya Sharma', initials: 'PS', color: '#4F46E5', email: 'priya@team.com', role: 'Maintainer', joined: 'Jan 15, 2026', lastActive: 'Yesterday' },
  { name: 'Arjun Mehta', initials: 'AM', color: '#0891B2', email: 'arjun@team.com', role: 'Member', joined: 'Feb 3, 2026', lastActive: '3 days ago' },
  { name: 'Rohan Das', initials: 'RD', color: '#DC2626', email: 'rohan@team.com', role: 'Member', joined: 'Feb 10, 2026', lastActive: '1 week ago' }
];

const WORKFLOW_ITEMS = [
  { name: 'To do', color: '#94A3B8', issueCount: 22 },
  { name: 'In progress', color: '#4F46E5', issueCount: 19 },
  { name: 'Peer review', color: '#F59E0B', issueCount: 7 },
  { name: 'Done', color: '#10B981', issueCount: 48 }
];

const EVENT_ROWS = [
  'Issue assigned to me',
  'Someone mentions me',
  'Issue due in 24 hours',
  'Issue becomes overdue',
  'Status changed on my issues',
  'New member joins project',
  'Issue I created is resolved'
];

const inputClassName =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100';

const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
  >
    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${checked ? 'left-5' : 'left-0.5'}`} />
  </button>
);

const ConfirmModal: React.FC<{
  action: ConfirmAction;
  onClose: () => void;
}> = ({ action, onClose }) => {
  if (!action) return null;

  const content = {
    'archive-project': {
      title: 'Archive project?',
      text: 'This will hide the project from active views. You can restore it later.',
      confirmText: 'Archive',
      confirmClass: 'bg-red-600 hover:bg-red-700'
    },
    'delete-project': {
      title: 'Delete project permanently?',
      text: 'This will permanently delete all project data. This cannot be undone.',
      confirmText: 'Delete project',
      confirmClass: 'bg-red-600 hover:bg-red-700'
    },
    'delete-issues': {
      title: 'Delete all issues?',
      text: 'This will permanently remove all 96 issues from this project. This cannot be undone.',
      confirmText: 'Delete all issues',
      confirmClass: 'bg-red-600 hover:bg-red-700'
    }
  }[action];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{content.title}</h3>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{content.text}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-200">
            Cancel
          </button>
          <button type="button" onClick={onClose} className={`rounded-lg px-4 py-2 text-sm text-white ${content.confirmClass}`}>
            {content.confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SectionKey>('project');
  const [workingDays, setWorkingDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [roles, setRoles] = useState(MEMBERS.map((m) => m.role));
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [statusNames, setStatusNames] = useState(WORKFLOW_ITEMS.map((w) => w.name));
  const [statusColors, setStatusColors] = useState(WORKFLOW_ITEMS.map((w) => w.color));
  const [showColorIndex, setShowColorIndex] = useState<number | null>(null);
  const [notifInApp, setNotifInApp] = useState(EVENT_ROWS.map(() => true));
  const [notifEmail, setNotifEmail] = useState(EVENT_ROWS.map((_, idx) => idx < 2 || idx === 6));
  const [priorityToggles, setPriorityToggles] = useState({ urgent: true, high: true, medium: true, low: true });
  const [typeToggles, setTypeToggles] = useState({ bug: true, task: true, story: true, epic: true });
  const [digest, setDigest] = useState('Instant');

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const colorSwatches = ['#94A3B8', '#4F46E5', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6'];

  const rolePillClass = (role: string) => {
    if (role === 'Owner') return 'bg-purple-100 text-purple-700';
    if (role === 'Maintainer') return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-700';
  };

  const sectionContent = useMemo(() => {
    if (activeSection === 'project') {
      return (
        <>
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Project settings</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Project name</label>
                <input className={inputClassName} defaultValue="Project Based Learning (PBL)" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Project key</label>
                <input className={inputClassName} defaultValue="PBL" />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Used in issue IDs e.g. PBL-42</p>
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
              <textarea rows={3} className={inputClassName} placeholder="What is this project about?" />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Default assignee</label>
                <select className={inputClassName} defaultValue="Unassigned">
                  <option>Unassigned</option>
                  <option>Sneha Iyer</option>
                  <option>Priya Sharma</option>
                  <option>Arjun Mehta</option>
                  <option>Rohan Das</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Timezone</label>
                <select className={inputClassName} defaultValue="Asia/Kolkata (IST, UTC+5:30)">
                  <option>Asia/Kolkata (IST, UTC+5:30)</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Working days</label>
              <div className="flex flex-wrap gap-2">
                {days.map((d) => {
                  const active = workingDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setWorkingDays((prev) => (active ? prev.filter((x) => x !== d) : [...prev, d]))}
                      className={`rounded-full px-3 py-1 text-sm ${active ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">Save changes</button>
              <button className="text-sm text-gray-500 dark:text-gray-400">Discard</button>
            </div>
          </div>
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-6 dark:bg-red-900/20">
            <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Danger zone</h3>
            <div className="flex items-start justify-between gap-3 border-b border-red-100 pb-4 dark:border-red-900/40">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">Archive project</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Hides this project from active view. Can be restored.</p>
              </div>
              <button onClick={() => setConfirmAction('archive-project')} className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700">
                Archive project
              </button>
            </div>
            <div className="flex items-start justify-between gap-3 pt-4">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">Delete project</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Permanently deletes all data. This cannot be undone.</p>
              </div>
              <button onClick={() => setConfirmAction('delete-project')} className="rounded-lg bg-red-600 px-3 py-2 text-sm text-white">
                Delete project
              </button>
            </div>
          </div>
        </>
      );
    }

    if (activeSection === 'members') {
      return (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Team members</h3>
            <button onClick={() => setShowInviteForm((s) => !s)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">
              Invite member
            </button>
          </div>
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="grid grid-cols-5 border-b border-gray-200 pb-2 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
              <div>Member</div><div>Role</div><div>Joined</div><div>Last active</div><div>Actions</div>
            </div>
            {MEMBERS.map((member, idx) => (
              <div key={member.email} className="grid grid-cols-5 items-center border-b border-gray-100 py-3 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/30">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white" style={{ backgroundColor: member.color }}>
                    {member.initials}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{member.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{member.email}</p>
                  </div>
                </div>
                <div>
                  <div className={`mb-1 inline-flex rounded-full px-2 py-0.5 text-xs ${rolePillClass(roles[idx])}`}>{roles[idx]}</div>
                  <select
                    disabled={member.role === 'Owner'}
                    value={roles[idx]}
                    onChange={(e) => setRoles((prev) => prev.map((r, i) => (i === idx ? e.target.value : r)))}
                    className={`${inputClassName} ${member.role === 'Owner' ? 'cursor-not-allowed opacity-50' : ''}`}
                  >
                    <option>Owner</option>
                    <option>Maintainer</option>
                    <option>Member</option>
                  </select>
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300">{member.joined}</div>
                <div className="text-sm text-gray-700 dark:text-gray-300">{member.lastActive}</div>
                <div>
                  <button disabled={member.role === 'Owner'} className={`text-sm ${member.role === 'Owner' ? 'cursor-not-allowed text-gray-300' : 'text-red-600'}`}>
                    Remove
                  </button>
                </div>
              </div>
            ))}

            {showInviteForm && (
              <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_160px_120px]">
                  <input className={inputClassName} placeholder="Email address" />
                  <select className={inputClassName}><option>Member</option><option>Maintainer</option><option>Owner</option></select>
                  <button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white">Send invite</button>
                </div>
                <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                  dev@team.com — Invited 2 days ago — Member — <button className="text-indigo-600">Resend</button> | <button className="text-red-600">Cancel</button>
                </div>
              </div>
            )}
          </div>
        </>
      );
    }

    if (activeSection === 'workflow') {
      return (
        <>
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Workflow statuses</h3>
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">Customize the columns on your board</p>
            <div className="space-y-2">
              {WORKFLOW_ITEMS.map((item, idx) => {
                const isProtected = item.name === 'To do' || item.name === 'Done';
                return (
                  <div key={item.name} className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                    <span className="text-gray-400 dark:text-gray-500">::</span>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: statusColors[idx] }} />
                    <input className={inputClassName} value={statusNames[idx]} onChange={(e) => setStatusNames((prev) => prev.map((n, i) => (i === idx ? e.target.value : n)))} />
                    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">{item.issueCount} issues</span>
                    <button type="button" onClick={() => setShowColorIndex((prev) => (prev === idx ? null : idx))} className="h-7 w-7 rounded-full border border-gray-300 dark:border-gray-600" style={{ backgroundColor: statusColors[idx] }} />
                    <button disabled={isProtected} className={`p-1 ${isProtected ? 'cursor-not-allowed text-gray-300' : 'text-red-600'}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                );
              })}
            </div>
            {showColorIndex !== null && (
              <div className="mt-3 flex gap-2">
                {colorSwatches.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    className="h-6 w-6 rounded-full border border-gray-300 dark:border-gray-600"
                    style={{ backgroundColor: swatch }}
                    onClick={() => {
                      setStatusColors((prev) => prev.map((c, i) => (i === showColorIndex ? swatch : c)));
                      setShowColorIndex(null);
                    }}
                  />
                ))}
              </div>
            )}
            <button className="mt-4 rounded-lg border border-indigo-300 px-3 py-2 text-sm text-indigo-700">+ Add status</button>
          </div>

          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Priority levels</h3>
            <div className="space-y-3">
              {[
                { key: 'urgent', label: 'Urgent', color: '#EF4444', locked: true },
                { key: 'high', label: 'High', color: '#F59E0B', locked: true },
                { key: 'medium', label: 'Medium', color: '#4F46E5', locked: false },
                { key: 'low', label: 'Low', color: '#94A3B8', locked: false }
              ].map((p) => (
                <div key={p.key} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                  <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: p.color }} /><span className="text-gray-800 dark:text-gray-200">{p.label}</span></div>
                  <Toggle
                    checked={(priorityToggles as any)[p.key]}
                    onChange={() => !p.locked && setPriorityToggles((prev: any) => ({ ...prev, [p.key]: !prev[p.key] }))}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Issue types</h3>
            <div className="space-y-3">
              {[
                { key: 'bug', label: 'Bug', icon: '!' },
                { key: 'task', label: 'Task', icon: 'T' },
                { key: 'story', label: 'Story', icon: 'S' },
                { key: 'epic', label: 'Epic', icon: 'E' }
              ].map((t) => (
                <div key={t.key} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                  <div className="flex items-center gap-2"><span className="rounded bg-gray-100 px-2 py-1 text-xs dark:bg-gray-700 dark:text-gray-200">{t.icon}</span><span className="text-gray-800 dark:text-gray-200">{t.label}</span></div>
                  <Toggle checked={(typeToggles as any)[t.key]} onChange={() => setTypeToggles((prev: any) => ({ ...prev, [t.key]: !prev[t.key] }))} />
                </div>
              ))}
            </div>
          </div>
        </>
      );
    }

    if (activeSection === 'notifications') {
      return (
        <>
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Notification preferences</h3>
            <div className="grid grid-cols-[1fr_120px_120px] gap-2 border-b border-gray-200 pb-2 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
              <div>Event</div><div>In-app</div><div>Email</div>
            </div>
            <div className="space-y-3 pt-3">
              {EVENT_ROWS.map((row, idx) => (
                <div key={row} className="grid grid-cols-[1fr_120px_120px] items-center gap-2">
                  <p className="text-sm text-gray-800 dark:text-gray-200">{row}</p>
                  <Toggle checked={notifInApp[idx]} onChange={() => setNotifInApp((prev) => prev.map((x, i) => (i === idx ? !x : x)))} />
                  <Toggle checked={notifEmail[idx]} onChange={() => setNotifEmail((prev) => prev.map((x, i) => (i === idx ? !x : x)))} />
                </div>
              ))}
            </div>
          </div>
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Email digest</h3>
            <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              {['Instant', 'Daily summary', 'Weekly summary', 'Never'].map((option) => (
                <label key={option} className="flex items-center gap-2">
                  <input type="radio" name="digest" checked={digest === option} onChange={() => setDigest(option)} />
                  {option}
                </label>
              ))}
            </div>
          </div>
        </>
      );
    }

    if (activeSection === 'integrations') {
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { name: 'GitHub', desc: 'Link commits and PRs to issues', icon: 'G' },
            { name: 'Slack', desc: 'Get notified in your Slack workspace', icon: 'S' },
            { name: 'Google Calendar', desc: 'Sync due dates to your calendar', icon: 'C' },
            { name: 'Webhooks', desc: 'Send events to external systems', icon: 'W' }
          ].map((item) => (
            <div key={item.name} className="rounded-xl border border-dashed border-gray-300 bg-white p-5 opacity-75 dark:border-gray-600 dark:bg-gray-800">
              <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold dark:bg-gray-700 dark:text-gray-200">{item.icon}</div>
              <h4 className="text-base font-semibold text-gray-900 dark:text-gray-100">{item.name}</h4>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{item.desc}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">Coming soon</span>
                <button className="cursor-not-allowed rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-400">Connect</button>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <>
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Data management</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><p className="text-sm text-gray-700 dark:text-gray-300">Download all issues as CSV</p><button className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm text-indigo-700">Export all issues</button></div>
            <div className="flex items-center justify-between"><p className="text-sm text-gray-700 dark:text-gray-300">Download team roster</p><button className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm text-indigo-700">Export members</button></div>
            <div className="flex items-center justify-between"><p className="text-sm text-gray-700 dark:text-gray-300">Download activity history</p><button className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm text-indigo-700">Export audit log</button></div>
          </div>
        </div>
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-6 dark:bg-red-900/20">
          <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-gray-100">Danger zone</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><p className="text-sm text-gray-700 dark:text-gray-300">Archive project</p><button onClick={() => setConfirmAction('archive-project')} className="rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-700">Archive project</button></div>
            <div className="flex items-center justify-between"><p className="text-sm text-gray-700 dark:text-gray-300">Permanently removes all 96 issues. Cannot be undone.</p><button onClick={() => setConfirmAction('delete-issues')} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white">Delete all issues</button></div>
            <div className="flex items-center justify-between"><p className="text-sm text-gray-700 dark:text-gray-300">Delete project permanently</p><button onClick={() => setConfirmAction('delete-project')} className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white">Delete project</button></div>
          </div>
        </div>
      </>
    );
  }, [
    activeSection, workingDays, confirmAction, roles, showInviteForm, statusNames, statusColors, showColorIndex,
    notifInApp, notifEmail, priorityToggles, typeToggles, digest
  ]);

  return (
    <div className="mx-auto max-w-5xl p-6">
      <p className="text-sm text-gray-500 dark:text-gray-400">Projects / Project Based Learning / Settings</p>
      <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
      <p className="mt-1 text-gray-600 dark:text-gray-300">Project Based Learning (PBL) · Manage project configuration</p>

      <div className="mt-6 flex gap-6">
        <aside className="w-56 rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          {SECTIONS.map((section) => (
            <button
              key={section.key}
              type="button"
              onClick={() => setActiveSection(section.key)}
              className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                activeSection === section.key ? 'bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              {section.label}
            </button>
          ))}
        </aside>
        <main className="flex-1">{sectionContent}</main>
      </div>

      <ConfirmModal action={confirmAction} onClose={() => setConfirmAction(null)} />
    </div>
  );
};

export default Settings;
