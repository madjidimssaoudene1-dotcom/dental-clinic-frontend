import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { CalendarDays, Plus, Eye, Pencil, Trash2, Search } from "lucide-react";

import { getAppointments, deleteAppointment } from "../../api/appointmentApi";

function AppointmentsPage() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);

  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [appointmentToDelete, setAppointmentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Load appointments
  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {};

      if (status) {
        filters.status = status;
      }

      if (date) {
        filters.date = date;
      }

      const data = await getAppointments(filters);

      setAppointments(data.appointments || []);
    } catch (err) {
      console.error("Appointments loading error:", err);

      setError(err.response?.data?.message || "Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  // Load appointments when filters change
  useEffect(() => {
    loadAppointments();
  }, [status, date]);

  // Delete appointment
  const handleDelete = async () => {
    if (!appointmentToDelete) return;

    try {
      setDeleting(true);

      await deleteAppointment(appointmentToDelete._id);

      setAppointmentToDelete(null);

      await loadAppointments();
    } catch (err) {
      console.error("Delete appointment error:", err);

      setError(err.response?.data?.message || "Failed to delete appointment.");
    } finally {
      setDeleting(false);
    }
  };

  // Format appointment date
  const formatDate = (appointmentDate) => {
    if (!appointmentDate) return "—";

    return new Date(appointmentDate).toLocaleDateString();
  };

  // Format appointment time
  const formatTime = (appointmentDate) => {
    if (!appointmentDate) return "—";

    return new Date(appointmentDate).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Status badge
  const getStatusClass = (appointmentStatus) => {
    if (appointmentStatus === "completed") {
      return "bg-green-100 text-green-700";
    }

    if (appointmentStatus === "cancelled") {
      return "bg-red-100 text-red-700";
    }

    return "bg-blue-100 text-blue-700";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your clinic appointments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/appointments/add")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
        >
          <Plus className="h-4 w-4" />
          Add Appointment
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          {/* Date */}
          <div className="w-full md:max-w-xs">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Date
            </label>

            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>
          </div>

          {/* Status */}
          <div className="w-full md:max-w-xs">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Status
            </label>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            >
              <option value="">All statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Clear filters */}
          {(date || status) && (
            <button
              type="button"
              onClick={() => {
                setDate("");
                setStatus("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Search className="h-4 w-4" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-100 items-center justify-center rounded-xl border border-slate-200 bg-white">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />

            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading appointments...
            </p>
          </div>
        </div>
      ) : appointments.length === 0 ? (
        /* Empty state */
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100">
            <CalendarDays className="h-7 w-7 text-cyan-600" />
          </div>

          <h2 className="mt-4 font-semibold text-slate-800">
            No appointments found
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            There are no appointments matching your filters.
          </p>
        </div>
      ) : (
        /* Appointment table */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-225">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Time
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Reason
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Dentist
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {appointments.map((appointment) => (
                  <tr
                    key={appointment._id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* Patient */}
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {appointment.patient
                          ? `${appointment.patient.firstName || ""} ${
                              appointment.patient.lastName || ""
                            }`.trim()
                          : "Unknown patient"}
                      </p>

                      <p className="text-xs text-slate-500">
                        {appointment.patient?.phone || "No phone"}
                      </p>
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(appointment.date)}
                    </td>

                    {/* Time */}
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatTime(appointment.date)}
                    </td>

                    {/* Reason */}
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {appointment.reason || "—"}
                    </td>

                    {/* Dentist */}
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {appointment.dentist?.name || "—"}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusClass(
                          appointment.status,
                        )}`}
                      >
                        {appointment.status || "scheduled"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* View */}
                        <button
                          type="button"
                          title="View appointment"
                          onClick={() =>
                            navigate(`/appointments/${appointment._id}`)
                          }
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-cyan-50 hover:text-cyan-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          title="Edit appointment"
                          onClick={() =>
                            navigate(`/appointments/${appointment._id}/edit`)
                          }
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          title="Delete appointment"
                          onClick={() => setAppointmentToDelete(appointment)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {appointmentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-800">
              Delete Appointment
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              This action cannot be undone.
            </p>

            <div className="mt-5 rounded-lg bg-red-50 p-4">
              <p className="text-sm text-red-700">
                Are you sure you want to delete this appointment?
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setAppointmentToDelete(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete Appointment
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AppointmentsPage;
