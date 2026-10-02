import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Search, Stethoscope, Eye, Users } from "lucide-react";

import { getPatients } from "../../api/patientApi";

function DentalChartPatientsPage() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load patients from the backend.
  const loadPatients = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const data = await getPatients(searchValue);

      console.log("GET PATIENTS RESPONSE:", data);

      // Make sure patients is always an array.
      if (Array.isArray(data)) {
        setPatients(data);
      } else if (Array.isArray(data.patients)) {
        setPatients(data.patients);
      } else {
        setPatients([]);
      }
    } catch (err) {
      console.error("Dental chart patients loading error:", err);

      setError(err.response?.data?.message || "Failed to load patients.");
    } finally {
      setLoading(false);
    }
  };

  // Load patients when the page opens.
  useEffect(() => {
    loadPatients();
  }, []);

  // Search patients.
  const handleSearch = (event) => {
    const value = event.target.value;

    setSearch(value);
    loadPatients(value);
  };

  // Open the selected patient's dental chart.
  const handleOpenChart = (patientId) => {
    navigate(`/patients/${patientId}/dental-chart`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-purple-100 p-2 text-purple-600">
            <Stethoscope className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dental Chart</h1>

            <p className="mt-1 text-sm text-slate-500">
              Select a patient to view their dental chart.
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search by name, phone or email..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
          />
        </div>

        {/* Patient count */}
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Users className="h-4 w-4" />

          <span>
            {patients.length} patient
            {patients.length !== 1 ? "s" : ""}
          </span>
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
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-purple-600" />

            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading patients...
            </p>
          </div>
        </div>
      ) : patients.length === 0 ? (
        /* Empty state */
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-purple-100">
            <Users className="h-7 w-7 text-purple-600" />
          </div>

          <h2 className="mt-4 font-semibold text-slate-800">
            No patients found
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {search
              ? "No patients match your search."
              : "There are no patients registered yet."}
          </p>
        </div>
      ) : (
        /* Patients table */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-175">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Phone
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Gender
                  </th>

                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Birth Date
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {patients.map((patient) => {
                  const patientName = `${patient.firstName || ""} ${
                    patient.lastName || ""
                  }`.trim();

                  return (
                    <tr
                      key={patient._id}
                      className="transition hover:bg-slate-50"
                    >
                      {/* Patient */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 font-semibold text-purple-700">
                            {patient.firstName?.charAt(0).toUpperCase() || "P"}
                          </div>

                          <div>
                            <p className="font-medium text-slate-800">
                              {patientName || "Unknown patient"}
                            </p>

                            <p className="text-xs text-slate-500">
                              {patient.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {patient.phone || "—"}
                      </td>

                      {/* Gender */}
                      <td className="px-5 py-4 text-sm capitalize text-slate-600">
                        {patient.gender || "—"}
                      </td>

                      {/* Birth date */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {patient.birthDate
                          ? new Date(patient.birthDate).toLocaleDateString()
                          : "—"}
                      </td>

                      {/* Action */}
                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            title="View Dental Chart"
                            onClick={() => handleOpenChart(patient._id)}
                            className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-purple-700"
                          >
                            <Eye className="h-4 w-4" />
                            View Chart
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default DentalChartPatientsPage;
