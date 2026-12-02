import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../vault-auth/AuthContext';
import db from '../../shared/db';
import {
  HiOutlineDocumentText,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineCheckCircle,
  HiOutlinePrinter,
} from 'react-icons/hi';

const EMPTY_MED = { name: '', dosage: '', frequency: '1-0-1', duration: '5 days' };

const matchesDoctorAppointment = (apt, user, doctorProfile) =>
  apt.doctorId === user.id ||
  apt.doctorDocId === user.id ||
  (doctorProfile && (apt.doctorId === doctorProfile.id || apt.doctorDocId === doctorProfile.id)) ||
  (user.email && apt.doctorEmail?.toLowerCase() === user.email.toLowerCase()) ||
  (user.name && apt.doctorName?.toLowerCase().includes(user.name.toLowerCase()));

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
    <html><head><title>Prescription - ${rx.patientName}</title></head>
    <body style="font-family:system-ui,sans-serif;padding:32px;color:#111827;max-width:680px;margin:0 auto;">
      <div style="display:flex;justify-content:space-between;border-bottom:2px solid #0f766e;padding-bottom:16px;margin-bottom:20px;">
        <div><h2 style="margin:0;color:#0f766e;">HealthConnect Prescription</h2><p style="margin:4px 0 0;font-size:13px;color:#4b5563;">${rx.doctor?.name || 'Doctor'} — ${rx.doctor?.specialty || 'General Physician'}</p></div>
        <div style="text-align:right;font-size:12px;color:#6b7280;"><div>ID: ${rx.id}</div><div>Date: ${new Date(rx.createdAt).toLocaleDateString()}</div></div>
      </div>
      <p style="font-size:14px;"><strong>Patient:</strong> ${rx.patientName}</p>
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

const PrescriptionPage = () => {
  const [searchParams] = useSearchParams();
  const appointmentIdFromUrl = searchParams.get('appointmentId');
  const { user } = useAuth();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [rawAppointments, setRawAppointments] = useState([]);
  const [rawPrescriptions, setRawPrescriptions] = useState([]);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(appointmentIdFromUrl || '');

  const [medications, setMedications] = useState([{ ...EMPTY_MED }]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsubDoc = db.subscribe('doctors', (list) => {
      const matches = (list || []).filter(
        (d) =>
          d.id === user.id ||
          d.userId === user.id ||
          (user.email && d.email?.toLowerCase() === user.email.toLowerCase())
      );
      setDoctorProfile(matches.find((d) => d.isVerified) || matches[0] || null);
    });
    const unsubApts = db.subscribe('appointments', (list) => setRawAppointments(list || []));
    const unsubRx = db.subscribe('prescriptions', (list) => setRawPrescriptions(list || []));

    return () => {
      unsubDoc();
      unsubApts();
      unsubRx();
    };
  }, [user]);

  const appointments = useMemo(() => {
    if (!user) return [];
    return rawAppointments.filter((a) => matchesDoctorAppointment(a, user, doctorProfile));
  }, [rawAppointments, user, doctorProfile]);

  const pastPrescriptions = useMemo(() => {
    if (!user) return [];
    return rawPrescriptions.filter(
      (p) => p.doctorId === user.id || (doctorProfile && p.doctorId === doctorProfile.id)
    );
  }, [rawPrescriptions, user, doctorProfile]);

  const effectiveAppointmentId = useMemo(() => {
    if (selectedAppointmentId && appointments.some((a) => a.id === selectedAppointmentId)) {
      return selectedAppointmentId;
    }
    if (appointmentIdFromUrl && appointments.some((a) => a.id === appointmentIdFromUrl)) {
      return appointmentIdFromUrl;
    }
    return appointments[0]?.id || '';
  }, [selectedAppointmentId, appointmentIdFromUrl, appointments]);

  const addMedicationRow = () => setMedications((prev) => [...prev, { ...EMPTY_MED }]);

  const removeMedicationRow = (index) => {
    if (medications.length <= 1) return;
    setMedications((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMedChange = (index, field, value) => {
    setMedications((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (medications.length === 0) {
      setError('Please add at least one medication.');
      return;
    }

    const cleanedMeds = medications.map((m) => ({
      name: m.name.trim(),
      dosage: m.dosage.trim(),
      frequency: m.frequency.trim(),
      duration: m.duration.trim(),
    }));

    if (cleanedMeds.some((m) => !m.name || !m.dosage || !m.frequency || !m.duration)) {
      setError('All medication fields (Name, Dosage, Schedule, Duration) are required.');
      return;
    }

    const currentApt = appointments.find((a) => a.id === effectiveAppointmentId);
    if (!currentApt) {
      setError('Please select a patient appointment first.');
      return;
    }

    setIsSubmitting(true);
    try {
      await db.addAsync('prescriptions', {
        patientId: currentApt.patientId,
        patientName: currentApt.patientName,
        appointmentId: currentApt.id,
        doctorId: user.id,
        doctor: {
          id: user.id,
          name: doctorProfile?.name || `Dr. ${user.name}`,
          specialty: doctorProfile?.specialty || 'General Physician',
        },
        medications: cleanedMeds,
        notes: notes.trim(),
      });

      db.update('appointments', currentApt.id, { status: 'completed' });
      setSuccess(true);
      setMedications([{ ...EMPTY_MED }]);
      setNotes('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      const msg = err?.code === 'permission-denied'
        ? 'Permission denied by Firestore. Ensure this account is registered with the doctor role.'
        : err?.message || 'Failed to send prescription. Please try again.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Write Prescription</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Add medicines, dosage instructions, and advice for the patient.
        </p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
          <HiOutlineCheckCircle className="w-5 h-5 text-emerald-600" />
          Prescription issued and delivered to the patient.
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
            Select Patient Consultation
          </label>
          {appointments.length === 0 ? (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              No patient appointments found in your queue yet. A patient must book an appointment before you can send a prescription.
            </p>
          ) : (
            <select
              value={effectiveAppointmentId}
              onChange={(e) => setSelectedAppointmentId(e.target.value)}
              required
              className="w-full sm:max-w-md px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold focus:outline-none focus:border-primary"
            >
              {appointments.map((apt) => (
                <option key={apt.id} value={apt.id}>
                  {apt.patientName} — {apt.date} at {apt.time} ({apt.status})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">
              Prescribed Medications
            </label>
            <button
              type="button"
              onClick={addMedicationRow}
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              <HiOutlinePlus className="w-4 h-4" /> Add Medication
            </button>
          </div>

          <div className="space-y-3">
            {medications.map((med, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-gray-50/70 border border-gray-200/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Drug Name *
                  </label>
                  <input
                    type="text"
                    value={med.name}
                    onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                    placeholder="Paracetamol, Amoxicillin"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Dosage *
                  </label>
                  <input
                    type="text"
                    value={med.dosage}
                    onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                    placeholder="500mg"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Schedule *
                  </label>
                  <input
                    type="text"
                    value={med.frequency}
                    onChange={(e) => handleMedChange(idx, 'frequency', e.target.value)}
                    placeholder="1-0-1 after meal"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">
                    Duration *
                  </label>
                  <input
                    type="text"
                    value={med.duration}
                    onChange={(e) => handleMedChange(idx, 'duration', e.target.value)}
                    placeholder="5 days"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeMedicationRow(idx)}
                    disabled={medications.length <= 1}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-xl disabled:opacity-30 cursor-pointer"
                    title="Remove item"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
            Medical Advice & Instructions
          </label>
          <textarea
            rows={3}
            value={notes}
            maxLength={800}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Drink plenty of fluids and follow up in 5 days if symptoms persist."
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-primary"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || appointments.length === 0}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <HiOutlineDocumentText className="w-4 h-4" />
            <span>{isSubmitting ? 'Sending...' : 'Issue & Send Prescription'}</span>
          </button>
        </div>
      </form>

      <div className="space-y-4 pt-4">
        <h2 className="text-lg font-bold text-gray-900">Issued Prescriptions ({pastPrescriptions.length})</h2>
        {pastPrescriptions.length === 0 ? (
          <p className="text-xs text-gray-400 bg-white p-6 rounded-3xl border border-gray-100 text-center">
            No prescriptions issued yet.
          </p>
        ) : (
          <div className="space-y-3">
            {pastPrescriptions.map((rx) => (
              <div key={rx.id} className="bg-white rounded-3xl border border-gray-100 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">Patient: {rx.patientName}</h4>
                    <p className="text-[10px] text-gray-400">
                      #{rx.id} • Issued {new Date(rx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => printPrescription(rx)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      <HiOutlinePrinter className="w-3.5 h-3.5" /> Print
                    </button>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      Issued
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(rx.medications || []).map((m, i) => (
                    <div key={i} className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                      <span className="font-bold text-gray-800">{m.name}</span> ({m.dosage}),{' '}
                      <span className="text-gray-500">{m.frequency} for {m.duration}</span>
                    </div>
                  ))}
                </div>

                {rx.notes && (
                  <p className="text-xs text-gray-500 bg-teal-50/40 p-2.5 rounded-xl border border-teal-100/50">
                    Advice: {rx.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PrescriptionPage;
