import React, { useState, useEffect } from 'react';
import { useAuth } from '../modules/vault-auth/AuthContext';
import db from './db';
import Navbar from './Navbar';
import Footer from './Footer';
import { HiOutlineCheckCircle, HiOutlineExclamationCircle } from 'react-icons/hi';

const CATEGORIES = [
  'Bug / Technical',
  'Appointment',
  'Prescription',
  'Account',
  'General Feedback',
];

const STATUS_BADGES = {
  open: 'bg-amber-50 text-amber-700',
  in_progress: 'bg-blue-50 text-blue-700',
  resolved: 'bg-emerald-50 text-emerald-700',
};

const FeedbackPage = ({ standalone = false }) => {
  const { user } = useAuth();
  const [reporterName, setReporterName] = useState(user?.name || '');
  const [reporterEmail, setReporterEmail] = useState(user?.email || '');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState('medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [myReports, setMyReports] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;
    return db.subscribe('feedback_reports', (list) => {
      setMyReports((list || []).filter((r) => r.userId === user.id));
    });
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    const name = (user?.name || reporterName).trim();
    const email = (user?.email || reporterEmail).trim();
    if (!name || !email || !subject.trim() || !description.trim()) {
      setError('Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      await db.addAsync('feedback_reports', {
        userId: user?.id || null,
        reporterName: name,
        reporterEmail: email,
        reporterRole: user?.role || 'guest',
        category,
        priority,
        subject: subject.trim(),
        description: description.trim(),
        status: 'open',
      });
      setSubject('');
      setDescription('');
      setPriority('medium');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3500);
    } catch (err) {
      setError(
        err?.code === 'permission-denied'
          ? 'Unable to submit right now. Firestore rules for feedback_reports need to be deployed.'
          : err?.message || 'Could not submit your report. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const content = (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Report a Problem or Feedback</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Let the HealthConnect team know about any issue, bug, or suggestion.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
          <HiOutlineCheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          Report submitted. Our team will review it shortly.
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
          <HiOutlineExclamationCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs space-y-4">
        {!user && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Your Name *
              </label>
              <input
                type="text"
                value={reporterName}
                maxLength={100}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Full name"
                required
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={reporterEmail}
                maxLength={150}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
            Subject *
          </label>
          <input
            type="text"
            value={subject}
            maxLength={120}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of the issue or feedback"
            required
            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
            Details *
          </label>
          <textarea
            rows={4}
            value={description}
            maxLength={1000}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened or what you would like improved..."
            required
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-primary"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>

      {user && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900">Your Submitted Reports ({myReports.length})</h2>
          {myReports.length === 0 ? (
            <p className="text-xs text-gray-400 bg-white p-6 rounded-3xl border border-gray-100 text-center">
              You have not filed any reports yet.
            </p>
          ) : (
            <div className="space-y-3">
              {myReports.map((r) => (
                <div key={r.id} className="bg-white rounded-3xl border border-gray-100 p-5 shadow-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-gray-900 text-sm">{r.subject}</h3>
                    <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${STATUS_BADGES[r.status] || STATUS_BADGES.open}`}>
                      {(r.status || 'open').replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">{r.description}</p>
                  <p className="text-[11px] text-gray-400">
                    {r.category} • Priority: {r.priority} • {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                  {r.adminNote && (
                    <p className="text-xs text-teal-800 bg-teal-50/60 border border-teal-100 p-2.5 rounded-xl">
                      <span className="font-bold">Admin Reply:</span> {r.adminNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!standalone) return content;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      <Navbar />
      <main className="flex-1 p-6 sm:py-10">{content}</main>
      <Footer />
    </div>
  );
};

export default FeedbackPage;
