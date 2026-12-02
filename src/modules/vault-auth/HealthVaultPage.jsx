import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../vault-auth/AuthContext';
import db from '../../shared/db';
import {
  HiOutlineFolder,
  HiOutlineDocumentText,
  HiOutlineUpload,
  HiOutlineTrash,
  HiOutlinePrinter,
} from 'react-icons/hi';

const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

const printPrescription = (rx) => {
  const win = window.open('', '_blank', 'width=720,height=800');
  if (!win) {
    window.print();
    return;
  }
  const medsHtml = (rx.medications || [])
    .map(
      (m, i) =>
        `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;">${i + 1}. ${m.name}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;">${m.dosage}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;">${m.frequency}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;">${m.duration}</td></tr>`
    )
    .join('');
  win.document.write(`
    <html><head><title>Prescription - ${rx.doctor?.name || 'Doctor'}</title></head>
    <body style="font-family:system-ui,sans-serif;padding:32px;color:#111827;max-width:680px;margin:0 auto;">
      <div style="display:flex;justify-content:space-between;border-bottom:2px solid #0f766e;padding-bottom:16px;margin-bottom:20px;">
        <div><h2 style="margin:0;color:#0f766e;">HealthConnect Prescription</h2><p style="margin:4px 0 0;font-size:13px;color:#4b5563;">${rx.doctor?.name || 'Doctor'} — ${rx.doctor?.specialty || 'General Physician'}</p></div>
        <div style="text-align:right;font-size:12px;color:#6b7280;"><div>ID: ${rx.id}</div><div>Date: ${new Date(rx.createdAt).toLocaleDateString()}</div></div>
      </div>
      <p style="font-size:14px;"><strong>Patient:</strong> ${rx.patientName || 'Patient'}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;">
        <thead><tr style="background:#f9fafb;text-align:left;"><th style="padding:8px;">Medicine</th><th style="padding:8px;">Dosage</th><th style="padding:8px;">Schedule</th><th style="padding:8px;">Duration</th></tr></thead>
        <tbody>${medsHtml}</tbody>
      </table>
      ${rx.notes ? `<div style="margin-top:20px;padding:12px;background:#f0fdfa;border-radius:8px;font-size:13px;"><strong>Advice:</strong> ${rx.notes}</div>` : ''}
      <script>window.onload = () => window.print();</script>
    </body></html>
  `);
  win.document.close();
};

const HealthVaultPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(() =>
    searchParams.get('tab') === 'prescriptions' ? 'prescription' : 'All'
  );
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('lab_report');
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [doctorName, setDoctorName] = useState('');
  const [facility, setFacility] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const activeCategory = searchParams.get('tab') === 'prescriptions' ? 'prescription' : selectedCategory;

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (searchParams.get('tab')) {
      setSearchParams({});
    }
  };

  useEffect(() => {
    if (!user) return;
    const unsubRec = db.subscribe('health_records', (list) => {
      setRecords((list || []).filter((r) => r.patientId === user.id));
    });
    const unsubRx = db.subscribe('prescriptions', (list) => {
      setPrescriptions((list || []).filter((p) => p.patientId === user.id));
    });
    return () => {
      unsubRec();
      unsubRx();
    };
  }, [user]);

  const handleFileChange = (e) => {
    setUploadError('');
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setUploadError('Invalid file type. Only PDF, JPEG, and PNG files are accepted.');
      setSelectedFile(null);
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File size exceeds the 10MB maximum limit.');
      setSelectedFile(null);
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    setUploadError('');

    if (!title.trim()) {
      setUploadError('Please provide a descriptive document title.');
      return;
    }

    const fileUrl = selectedFile ? URL.createObjectURL(selectedFile) : '#';

    db.add('health_records', {
      patientId: user.id,
      title: title.trim(),
      category,
      date: eventDate,
      doctorName: doctorName.trim() || undefined,
      facility: facility.trim() || undefined,
      fileUrl,
      fileType: selectedFile ? selectedFile.type : 'application/pdf',
      fileSize: selectedFile ? selectedFile.size : 524288,
    });

    setTitle('');
    setDoctorName('');
    setFacility('');
    setSelectedFile(null);
    setShowUploadModal(false);
  };

  const handleDeleteRecord = (id) => {
    if (window.confirm('Are you sure you want to remove this record from your vault?')) {
      db.remove('health_records', id);
    }
  };

  const filteredRecords = records.filter(
    (r) => activeCategory === 'All' || r.category === activeCategory
  );
  const showPrescriptions = activeCategory === 'All' || activeCategory === 'prescription';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">My Medical Records</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Store your lab reports, doctor prescriptions, and medical files in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
        >
          <HiOutlineUpload className="w-4 h-4" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {['All', 'prescription', 'lab_report', 'vaccination', 'scan', 'other'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
              activeCategory === cat
                ? 'bg-primary text-white shadow-xs'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {cat === 'prescription' ? `Prescriptions (${prescriptions.length})` : cat.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Doctor Prescriptions Section */}
      {showPrescriptions && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-gray-900">
            Doctor Prescriptions ({prescriptions.length})
          </h2>
          {prescriptions.length === 0 ? (
            activeCategory === 'prescription' && (
              <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center space-y-2">
                <p className="font-bold text-gray-900 text-sm">No Prescriptions Received Yet</p>
                <p className="text-xs text-gray-500">
                  Prescriptions issued by your doctor after a consultation will appear here automatically.
                </p>
              </div>
            )
          ) : (
            <div className="space-y-3">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="bg-white rounded-3xl border border-gray-100 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm">
                        {rx.doctor?.name || 'Doctor'}
                      </h3>
                      <p className="text-xs text-primary font-medium">
                        {rx.doctor?.specialty || 'General Physician'} • Issued {new Date(rx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => printPrescription(rx)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold cursor-pointer"
                    >
                      <HiOutlinePrinter className="w-4 h-4" /> Print
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {(rx.medications || []).map((m, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                        <span className="font-bold text-gray-900">{m.name}</span> ({m.dosage}) —{' '}
                        <span className="text-gray-600">{m.frequency} for {m.duration}</span>
                      </div>
                    ))}
                  </div>

                  {rx.notes && (
                    <p className="text-xs text-gray-600 bg-teal-50/50 p-3 rounded-xl border border-teal-100/60">
                      <span className="font-bold text-gray-800">Doctor Advice:</span> {rx.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Uploaded Documents List */}
      {activeCategory !== 'prescription' || filteredRecords.length > 0 ? (
        <div className="space-y-3">
          {showPrescriptions && prescriptions.length > 0 && (
            <h2 className="text-base font-bold text-gray-900">Uploaded Documents ({filteredRecords.length})</h2>
          )}

          {filteredRecords.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-gray-50 text-gray-400 mx-auto flex items-center justify-center">
                <HiOutlineFolder className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-gray-900 text-base">No Uploaded Records Yet</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Upload your laboratory tests, previous prescriptions, and medical files to safely share during consultations.
              </p>
              <button
                type="button"
                onClick={() => setShowUploadModal(true)}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer"
              >
                Upload Document
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white rounded-3xl border border-gray-100 p-5 shadow-xs hover:border-gray-200 transition-all flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-primary flex items-center justify-center shrink-0 text-xl">
                      <HiOutlineDocumentText className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-900 text-sm truncate">{rec.title}</h3>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                          {rec.category.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Event Date: <span className="font-medium text-gray-700">{rec.date}</span>
                      </p>
                      {(rec.doctorName || rec.facility) && (
                        <p className="text-[11px] text-gray-400 mt-0.5 truncate">
                          {rec.doctorName && `Dr: ${rec.doctorName}`} {rec.facility && `• ${rec.facility}`}
                        </p>
                      )}
                      <p className="text-[10px] text-gray-400 mt-1">
                        {Number(rec.fileSize) > 0
                          ? `${(Number(rec.fileSize) / (1024 * 1024)).toFixed(2)} MB`
                          : 'Clinical Record'}{' '}
                        • {rec.fileType || 'Document'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteRecord(rec.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer shrink-0"
                    title="Delete document"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-xl border border-gray-100">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Upload Medical Document</h3>
              <p className="text-xs text-gray-500">
                PDF, PNG, or JPEG files up to 10MB.
              </p>
            </div>

            {uploadError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {uploadError}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Document Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Lipid Profile Test or Chest X-Ray"
                  required
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-primary"
                  >
                    <option value="lab_report">Lab Report</option>
                    <option value="prescription">Prescription</option>
                    <option value="vaccination">Vaccination</option>
                    <option value="scan">Radiology Scan</option>
                    <option value="other">Other Document</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Date of Record
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Attending Physician
                  </label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="Dr. Name (Optional)"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Hospital / Lab
                  </label>
                  <input
                    type="text"
                    value={facility}
                    onChange={(e) => setFacility(e.target.value)}
                    placeholder="Facility name (Optional)"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Select File (Max 10MB: PDF, JPG, PNG)
                </label>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={handleFileChange}
                  className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Save to Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthVaultPage;
