import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  CalendarDays,
  Clock,
  LogOut,
  Plus,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";
import {
  bookPatientAppointment,
  getMyAppointments,
} from "../../api/appointmentApi";

function PatientPortalPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [formData, setFormData] = useState({
    date: "",
    reason: "",
  });

  // Get the patient's appointments from the backend.
  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const data = await getMyAppointments();

      setAppointments(data.appointments || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load your appointments",
      );
    } finally {
      setLoading(false);
    }
  };

  // Load appointments when the page opens.
  useEffect(() => {
    fetchAppointments();
  }, []);

  // Update booking form fields.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit a new appointment request.
  const handleBooking = async (event) => {
    event.preventDefault();

    try {
      setBooking(true);

      await bookPatientAppointment(formData);

      toast.success("Appointment request submitted successfully!");

      setFormData({
        date: "",
        reason: "",
      });

      await fetchAppointments();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to book your appointment",
      );
    } finally {
      setBooking(false);
    }
  };

  // Log out the patient.
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Format appointment dates for display.
  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  // Display a different color for each appointment status.
  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-700",
      scheduled: "bg-blue-100 text-blue-700",
      completed: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  // Get the current local date and time for the minimum booking date.
  const getMinimumDate = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    return now.toISOString().slice(0, 16);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
              <Stethoscope size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-800">
                Dental Clinic
              </h1>
              <p className="text-xs text-slate-500">Patient Portal</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 font-medium"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome section */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            Welcome, {user?.name || "Patient"}!
          </h2>

          <p className="text-slate-500 mt-2">
            Manage your dental appointments from home.
          </p>
        </section>

        {/* Booking form */}
        <section className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <Plus className="text-blue-600" size={22} />

            <h3 className="text-lg font-semibold text-slate-800">
              Book a New Appointment
            </h3>
          </div>

          <form onSubmit={handleBooking} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Appointment Date and Time
              </label>

              <input
                type="datetime-local"
                name="date"
                value={formData.date}
                onChange={handleChange}
                min={getMinimumDate()}
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Reason for Appointment
              </label>

              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows={3}
                required
                placeholder="Describe why you need an appointment..."
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={booking}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium px-6 py-3 rounded-lg flex items-center gap-2 transition"
            >
              <CalendarDays size={18} />

              {booking ? "Submitting..." : "Request Appointment"}
            </button>

            <p className="text-xs text-slate-500">
              Your appointment request will remain pending until clinic staff
              reviews it.
            </p>
          </form>
        </section>

        {/* Appointments list */}
        <section className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                My Appointments
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                View your appointment requests and their status.
              </p>
            </div>

            <button
              onClick={fetchAppointments}
              disabled={loading}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
              title="Refresh appointments"
            >
              <RefreshCw size={19} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-10 text-slate-500">
              Loading appointments...
            </div>
          ) : appointments.length === 0 ? (
            <div className="text-center py-10">
              <CalendarDays size={40} className="mx-auto text-slate-300 mb-3" />

              <p className="text-slate-600 font-medium">No appointments yet.</p>

              <p className="text-sm text-slate-400 mt-1">
                Use the form above to request your first appointment.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-slate-800 font-medium">
                      <CalendarDays size={18} className="text-blue-600" />

                      {formatDate(appointment.date)}
                    </div>

                    <p className="text-sm text-slate-500 mt-2">
                      {appointment.reason}
                    </p>

                    <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                      <Clock size={14} />
                      Appointment request
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize self-start sm:self-center ${getStatusStyle(
                      appointment.status,
                    )}`}
                  >
                    {appointment.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default PatientPortalPage;
