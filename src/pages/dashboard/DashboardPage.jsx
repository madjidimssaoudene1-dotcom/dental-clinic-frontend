import { useEffect, useState } from "react";
import StatCard from "../../components/dashboard/StatCard";
import {
  getDashboardStats,
  getTodayAppointments,
  getMonthlyRevenue,
} from "../../api/dashboardApi";

import StatusBadge from "../../components/dashboard/StatusBadge";

import RevenueChart from "../../components/dashboard/RevenueChart";

import {
  Users,
  CalendarDays,
  DollarSign,
  Stethoscope,
  UserPlus,
  CalendarPlus,
  ClipboardPlus,
  Pill,
} from "lucide-react";

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [revenue, setRevenue] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [statsData, appointmentsData, revenueData] = await Promise.all([
          getDashboardStats(),
          getTodayAppointments(),
          getMonthlyRevenue(),
        ]);

        setStats(statsData);

        setAppointments(appointmentsData.appointments || []);

        const formattedRevenue = (revenueData.revenue || []).map((item) => ({
          month: `${item._id.month}/${item._id.year}`,
          revenue: item.revenue,
          treatments: item.treatments,
        }));

        setRevenue(formattedRevenue);
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          err.response?.data?.message || "Failed to load dashboard data.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />

          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">Unable to load dashboard</h2>

        <p className="mt-2 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

        <p className="mt-1 text-sm text-slate-500">
          Welcome back. Here's what's happening in your clinic today.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={stats?.totalPatients ?? 0}
          icon={Users}
          description="Registered patients"
        />

        <StatCard
          title="Today's Appointments"
          value={appointments.length}
          icon={CalendarDays}
          description="Appointments today"
        />

        <StatCard
          title="Active Treatments"
          value={
            (stats?.totalTreatments ?? 0) - (stats?.completedTreatments ?? 0)
          }
          icon={Stethoscope}
          description="Ongoing treatments"
        />

        <StatCard
          title="Total Revenue"
          value={`${stats?.totalRevenue ?? 0} DA`}
          icon={DollarSign}
          description="Completed treatments"
        />
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Today's appointments */}
        <div className="xl:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Today's Appointments
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {appointments.length} appointment
                  {appointments.length !== 1 ? "s" : ""} scheduled
                </p>
              </div>
            </div>

            {appointments.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-4xl">📅</div>

                <p className="mt-3 font-medium text-slate-700">
                  No appointments today
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  There are no appointments scheduled for today.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {appointments.map((appointment) => {
                  const patient = appointment.patient;

                  const patientName = patient
                    ? `${patient.firstName || ""} ${
                        patient.lastName || ""
                      }`.trim()
                    : "Unknown patient";

                  const appointmentDate = new Date(appointment.date);

                  const time = appointmentDate.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <div
                      key={appointment._id}
                      className="flex items-center justify-between p-5"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-100 font-semibold text-cyan-700">
                          {patientName.charAt(0).toUpperCase() || "P"}
                        </div>

                        <div>
                          <p className="font-medium text-slate-800">
                            {patientName}
                          </p>

                          <p className="text-xs text-slate-500">
                            {appointment.reason ||
                              appointment.type ||
                              "Dental appointment"}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold text-slate-700">
                          {time}
                        </p>

                        <StatusBadge
                          status={appointment.status || "scheduled"}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-800">Quick Actions</h2>

            <p className="mt-1 text-xs text-slate-500">
              Frequently used actions
            </p>

            <div className="mt-5 space-y-3">
              <button className="flex w-full items-center gap-3 rounded-lg border border-slate-200 p-3 text-left transition hover:border-cyan-300 hover:bg-cyan-50">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-100">
                  <UserPlus className="h-5 w-5 text-cyan-600" />
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Add Patient
                  </p>

                  <p className="text-xs text-slate-500">
                    Register a new patient
                  </p>
                </div>
              </button>

              <button className="flex w-full items-center gap-3 rounded-lg border border-slate-200 p-3 text-left transition hover:border-cyan-300 hover:bg-cyan-50">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100">
                  <CalendarPlus className="h-5 w-5 text-blue-600" />
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-800">
                    New Appointment
                  </p>

                  <p className="text-xs text-slate-500">
                    Schedule an appointment
                  </p>
                </div>
              </button>

              <button className="flex w-full items-center gap-3 rounded-lg border border-slate-200 p-3 text-left transition hover:border-cyan-300 hover:bg-cyan-50">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100">
                  <ClipboardPlus className="h-5 w-5 text-purple-600" />
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Add Treatment
                  </p>

                  <p className="text-xs text-slate-500">
                    Create a new treatment
                  </p>
                </div>
              </button>

              <button className="flex w-full items-center gap-3 rounded-lg border border-slate-200 p-3 text-left transition hover:border-cyan-300 hover:bg-cyan-50">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-pink-100">
                  <Pill className="h-5 w-5 text-pink-600" />
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-800">
                    New Prescription
                  </p>

                  <p className="text-xs text-slate-500">
                    Create a prescription
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Revenue */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-800">Monthly Revenue</h2>

          <p className="mt-1 text-xs text-slate-500">
            Revenue from completed treatments
          </p>
        </div>

        {revenue.length === 0 ? (
          <div className="flex h-80 items-center justify-center">
            <div className="text-center">
              <div className="text-4xl">📊</div>

              <p className="mt-3 font-medium text-slate-700">
                No revenue data available
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Revenue will appear here when completed treatments are recorded.
              </p>
            </div>
          </div>
        ) : (
          <RevenueChart data={revenue} />
        )}
      </div>
    </div>
  );
}

export default DashboardPage;
