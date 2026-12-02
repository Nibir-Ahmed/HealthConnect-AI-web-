import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../vault-auth/AuthContext';
import db from '../../shared/db';
import {
  HiOutlineCalendar,
  HiOutlineClock,
  HiOutlineChatAlt2,
  HiOutlineXCircle,
  HiOutlineDocumentText,
} from 'react-icons/hi';
import { resolveAvatar } from '../../shared/avatar';

const AppointmentsPage = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [openRxId, setOpenRxId] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    if (!user) return;
    const unsubApt = db.subscribe('appointments', (list) => {
      setAppointments((list || []).filter((apt) => apt.patientId === user.id));
    });
    const unsubRx = db.subscribe('prescriptions', (list) => {
      setPrescriptions((list || []).filter((p) => p.patientId === user.id));
    });
    return () => {
      unsubApt();
      unsubRx();
    };
  }, [user]);

  const handleCancel = (appointmentId) => {
    const confirmed = window.confirm(
      'Are you sure you wish to cancel this appointment? This action will free your reserved consultation slot.'
    );
    if (confirmed) {
      db.update('appointments', appointmentId, { status: 'cancelled' });
    }
  };

  const filteredAppointments = appointments.filter((apt) => {
    if (activeTab === 'upcoming') return apt.status === 'upcoming';
    if (activeTab === 'completed') return apt.status === 'completed';
    if (activeTab === 'cancelled') return apt.status === 'cancelled';
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">My Appointments</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Track upcoming consultations, past prescriptions, and physician chat channels.
          </p>
        </div>
        <Link
          to="/patient/doctors"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-all shadow-xs"
        >
          + Book New Consultation
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
        {['upcoming', 'completed', 'cancelled'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
              activeTab === tab
                ? 'bg-primary/10 text-primary'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            {tab} (
            {
              appointments.filter((a) =>
                tab === 'upcoming'
                  ? a.status === 'upcoming'
                  : tab === 'completed'
                  ? a.status === 'completed'
                  : a.status === 'cancelled'
              ).length
            }
            )
          </button>
        ))}
      </div>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-gray-50 text-gray-400 mx-auto flex items-center justify-center">
            <HiOutlineCalendar className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-gray-900 text-base">No {activeTab} appointments</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            You do not have any appointments in the '{activeTab}' category.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => {
            const aptRx = prescriptions.find((p) => p.appointmentId === apt.id);
            const isRxOpen = openRxId === apt.id;
            return (
            <div
              key={apt.id}
              className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs hover:border-gray-200 transition-all space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <img
                  src={resolveAvatar(apt.doctorAvatar, apt.doctorName)}
                  alt={apt.doctorName}
                  className="w-16 h-16 rounded-2xl object-cover border border-gray-100 shrink-0"
                />

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-base">{apt.doctorName}</h3>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        apt.status === 'upcoming'
                          ? 'bg-amber-50 text-amber-700'
                          : apt.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-primary">{apt.doctorSpecialty}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-1">
                    <span className="flex items-center gap-1 font-medium">
                      <HiOutlineCalendar className="w-4 h-4 text-gray-400" /> {apt.date}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium">
                      <HiOutlineClock className="w-4 h-4 text-gray-400" /> {apt.time}
                    </span>
                    <span>•</span>
                    <span className="font-extrabold text-gray-800">৳{apt.fee}</span>
                  </div>

                  {apt.notes && (
                    <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-xl mt-2 max-w-lg">
                      <span className="font-bold text-gray-700">Patient Notes:</span> {apt.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 self-end md:self-center shrink-0">
                {aptRx && (
                  <button
                    type="button"
                    onClick={() => setOpenRxId(isRxOpen ? null : apt.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <HiOutlineDocumentText className="w-4 h-4" />
                    <span>{isRxOpen ? 'Hide Rx' : 'View Rx'}</span>
                  </button>
                )}

                <Link
                  to={`/patient/chat/${apt.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-all shadow-xs"
                >
                  <HiOutlineChatAlt2 className="w-4 h-4" />
                  <span>Consultation Chat</span>
                </Link>

                {apt.status === 'upcoming' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(apt.id)}
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer"
                    title="Cancel consultation"
                  >
                    <HiOutlineXCircle className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>
              </div>

              {aptRx && isRxOpen && (
                <div className="pt-4 border-t border-gray-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-gray-800">
                      Prescription from {aptRx.doctor?.name || apt.doctorName}
                    </p>
                    <Link
                      to="/patient/vault?tab=prescriptions"
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Open in Records
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {(aptRx.medications || []).map((m, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                        <span className="font-bold text-gray-900">{m.name}</span> ({m.dosage}) —{' '}
                        <span className="text-gray-600">{m.frequency} for {m.duration}</span>
                      </div>
                    ))}
                  </div>
                  {aptRx.notes && (
                    <p className="text-xs text-gray-600 bg-teal-50/50 p-2.5 rounded-xl">
                      Advice: {aptRx.notes}
                    </p>
                  )}
                </div>
              )}
            </div>
          );})}
        </div>
      )}
    </div>
  );
};

export default AppointmentsPage;
