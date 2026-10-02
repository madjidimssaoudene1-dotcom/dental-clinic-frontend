import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, ClipboardList } from "lucide-react";

import { getTreatmentsByPatient } from "../../api/treatmentApi";

function PatientTreatmentHistoryPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [patient, setPatient] = useState(null);
  const [treatments, setTreatments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the selected patient's treatment history.
  useEffect(() => {
    const loadTreatmentHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getTreatmentsByPatient(id);

        setPatient(data.patient);
        setTreatments(data.treatments || []);
      } catch (err) {
        console.error("Treatment history error:", err);

        setError(
          err.response?.data?.message || "Failed to load treatment history.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadTreatmentHistory();
  }, [id]);

  // Format treatment date.
  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString();
  };

  // Display a readable status.
  const formatStatus = (status) => {
    const labels = {
      planned: "Planned",
      "in-progress": "In Progress",
      completed: "Completed",
      cancelled: "Cancelled",
    };

    return labels[status] || status || "Planned";
  };

  // Status badge colors.
  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";

      case "in-progress":
        return "bg-blue-100 text-blue-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-slate-500">Loading treatment history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate("/patients")}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Back to patients"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Patient Treatment History
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            All treatments recorded for this patient.
          </p>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Patient information */}
      {!error && patient && (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Patient</p>

            <h2 className="mt-1 text-xl font-semibold text-slate-800">
              {patient.firstName} {patient.lastName}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Total treatments: {treatments.length}
            </p>
          </div>

          {/* Treatment history */}
          {treatments.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <ClipboardList className="mx-auto h-10 w-10 text-slate-400" />

              <h3 className="mt-4 font-semibold text-slate-800">
                No treatment history
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                No treatments have been recorded for this patient yet.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Treatment</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Cost</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Dentist</th>
                      <th className="px-5 py-4 font-semibold">Description</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {treatments.map((treatment) => (
                      <tr key={treatment._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4 font-medium text-slate-800">
                          {treatment.type}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {formatDate(treatment.date)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {Number(treatment.cost || 0).toLocaleString()} DA
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                              treatment.status,
                            )}`}
                          >
                            {formatStatus(treatment.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {treatment.dentist?.name || "Unknown"}
                        </td>

                        <td className="max-w-xs px-5 py-4 text-slate-600">
                          <p className="line-clamp-2">
                            {treatment.description || "No description"}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PatientTreatmentHistoryPage;
