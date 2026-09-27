import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  Stethoscope,
  FileText,
  Pencil,
} from "lucide-react";

import { getAppointmentById } from "../../api/appointmentApi";

function AppointmentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Appointment data
  const [appointment, setAppointment] = useState(null);

  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load appointment
  useEffect(() => {
    const loadAppointment = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAppointmentById(id);

        setAppointment(data.appointment);
      } catch (err) {
        console.error("Appointment loading error:", err);

        setError(err.response?.data?.message || "Failed to load appointment.");
      } finally {
        setLoading(false);
      }
    };

    loadAppointment();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-75 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/appointments")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Appointments
        </button>

        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  // Appointment not found
  if (!appointment) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/appointments")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Appointments
        </button>

        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Appointment not found.</p>
        </div>
      </div>
    );
  }

  // Format date
  const appointmentDate = new Date(appointment.date);

  const formattedDate = appointmentDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Format time
  const formattedTime = appointmentDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Status style
  const statusStyles = {
    scheduled: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/appointments")}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Appointment Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View appointment information.
            </p>
          </div>
        </div>

        {/* Edit button */}
        <button
          type="button"
          onClick={() => navigate(`/appointments/${appointment._id}/edit`)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
        >
          <Pencil className="h-4 w-4" />
          Edit Appointment
        </button>
      </div>

      {/* Appointment overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Date and time */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-cyan-100 p-3 text-cyan-600">
              <CalendarDays className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm text-slate-500">Date</p>

              <p className="font-semibold text-slate-800">{formattedDate}</p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-3 text-slate-600">
              <Clock className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm text-slate-500">Time</p>

              <p className="font-semibold text-slate-800">{formattedTime}</p>
            </div>
          </div>
        </div>

        {/* Patient */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <User className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm text-slate-500">Patient</p>

              <p className="font-semibold text-slate-800">
                {appointment.patient?.firstName} {appointment.patient?.lastName}
              </p>
            </div>
          </div>

          {appointment.patient?.phone && (
            <p className="mt-4 text-sm text-slate-500">
              Phone:{" "}
              <span className="font-medium text-slate-700">
                {appointment.patient.phone}
              </span>
            </p>
          )}
        </div>

        {/* Dentist */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
              <Stethoscope className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm text-slate-500">Dentist</p>

              <p className="font-semibold text-slate-800">
                {appointment.dentist?.name || "N/A"}
              </p>
            </div>
          </div>

          {appointment.dentist?.email && (
            <p className="mt-4 text-sm text-slate-500">
              Email:{" "}
              <span className="font-medium text-slate-700">
                {appointment.dentist.email}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Main information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Status */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-500">Status</p>

            <span
              className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                statusStyles[appointment.status] ||
                "bg-slate-100 text-slate-700"
              }`}
            >
              {appointment.status}
            </span>
          </div>

          {/* Reason */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-500">Reason</p>

            <p className="text-sm font-medium text-slate-800">
              {appointment.reason}
            </p>
          </div>

          {/* Notes */}
          <div className="md:col-span-2">
            <div className="mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4 text-slate-500" />

              <p className="text-sm font-medium text-slate-500">Notes</p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="whitespace-pre-wrap text-sm text-slate-700">
                {appointment.notes || "No notes added."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppointmentDetailsPage;
