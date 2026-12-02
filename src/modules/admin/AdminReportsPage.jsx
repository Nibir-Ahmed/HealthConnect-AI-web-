import React, { useState, useEffect } from 'react';
import db from '../../shared/db';
import { HiOutlineTrash, HiOutlineExclamationCircle } from 'react-icons/hi';

const STATUS_TABS = ['all', 'open', 'in_progress', 'resolved'];

const STATUS_BADGES = {
  open: 'bg-amber-50 text-amber-700',
  in_progress: 'bg-blue-50 text-blue-700',
  resolved: 'bg-emerald-50 text-emerald-700',
};

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [noteDrafts, setNoteDrafts] = useState({});

  useEffect(() => {
    return db.subscribe('feedback_reports', (list) => {
      setReports(list || []);
    });
  }, []);

  const filtered = reports.filter((r) => activeTab === 'all' || (r.status || 'open') === activeTab);

  const handleStatusChange = (id, status) => {
    db.update('feedback_reports', id, { status });
  };

  const handleSaveNote = (report) => {
    const note = (noteDrafts[report.id] ?? report.adminNote ?? '').trim();
    db.update('feedback_reports', report.id, { adminNote: note });
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this report permanently?')) {
      db.remove('feedback_reports', id);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Problem & Feedback Reports</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Review and resolve issues submitted by patients, doctors, and visitors.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 pb-2">
        {STATUS_TABS.map((tab) => {
          const count = tab === 'all' ? reports.length : reports.filter((r) => (r.status || 'open') === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer ${
                activeTab === tab
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.replace('_', ' ')} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-2">
          <HiOutlineExclamationCircle className="w-8 h-8 text-gray-400 mx-auto" />
          <p className="font-bold text-gray-900 text-sm">No Reports Found</p>
          <p className="text-xs text-gray-500">There are no reports in this status.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <div key={r.id} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-base">{r.subject}</h3>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${STATUS_BADGES[r.status] || STATUS_BADGES.open}`}>
                      {(r.status || 'open').replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {r.priority}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {r.reporterName} ({r.reporterRole || 'guest'}) • {r.reporterEmail} • {r.category} •{' '}
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={r.status || 'open'}
                    onChange={(e) => handleStatusChange(r.id, e.target.value)}
                    className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:outline-none focus:border-primary"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    title="Delete report"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-gray-700 whitespace-pre-line">{r.description}</p>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={noteDrafts[r.id] ?? r.adminNote ?? ''}
                  onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  placeholder="Write a short response for the reporter..."
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => handleSaveNote(r)}
                  className="px-4 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                >
                  Save Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;
