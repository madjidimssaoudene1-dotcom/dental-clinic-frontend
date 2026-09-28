import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";

import { getTreatments, deleteTreatment } from "../../api/treatmentApi";

function TreatmentsPage() {
  const navigate = useNavigate();

  // Treatments list
  const [treatments, setTreatments] = useState([]);

  // Search
  const [search, setSearch] = useState("");

  // UI states
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  // Treatment selected for deletion
  const [treatmentToDelete, setTreatmentToDelete] = useState(null);

  // Load treatments
  useEffect(() => {
    const loadTreatments = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getTreatments();

        setTreatments(data.treatments || []);
      } catch (err) {
        console.error("Treatments loading error:", err);

        setError(err.response?.data?.message || "Failed to load treatments.");
      } finally {
        setLoading(false);
      }
    };

    loadTreatments();
  }, []);

  // Delete treatment
  const handleDelete = async () => {
    if (!treatmentToDelete) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await deleteTreatment(treatmentToDelete._id);

      // Remove deleted treatment from the list
      setTreatments((previousTreatments) =>
        previousTreatments.filter(
          (treatment) => treatment._id !== treatmentToDelete._id,
        ),
      );

      // Close modal
      setTreatmentToDelete(null);
    } catch (err) {
      console.error("Delete treatment error:", err);

      setError(err.response?.data?.message || "Failed to delete treatment.");
    } finally {
      setDeleting(false);
    }
  };

  // Search treatments
  const filteredTreatments = treatments.filter((treatment) => {
    const patientName = `${treatment.patient?.firstName || ""} ${
      treatment.patient?.lastName || ""
    }`;

    const treatmentType = treatment.type || "";

    const searchValue = search.toLowerCase();

    return (
      patientName.toLowerCase().includes(searchValue) ||
      treatmentType.toLowerCase().includes(searchValue)
    );
  });

  // Format date
  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    return new Date(date).toLocaleDateString();
  };

  // Format cost
  const formatCost = (cost) => {
    return `${Number(cost || 0).toLocaleString()} DA`;
  };

  // Status styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";

      case "in-progress":
        return "bg-yellow-100 text-yellow-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Treatments</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage patient treatments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/treatments/add")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
        >
          <Plus className="h-4 w-4" />
          Add Treatment
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      )}

      {/* Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by patient or treatment type..."
            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          />
        </div>
      </div>

      {/* Treatments table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-62.5 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />
          </div>
        ) : filteredTreatments.length === 0 ? (
          <div className="flex min-h-62.5 items-center justify-center p-6 text-center">
            <div>
              <p className="font-medium text-slate-700">No treatments found</p>

              <p className="mt-1 text-sm text-slate-500">
                Try another search or add a new treatment.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Treatment
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Cost
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Dentist
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredTreatments.map((treatment) => (
                  <tr
                    key={treatment._id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* Patient */}
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {treatment.patient?.firstName}{" "}
                        {treatment.patient?.lastName}
                      </p>
                    </td>

                    {/* Treatment */}
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {treatment.type}
                      </p>

                      {treatment.description && (
                        <p className="mt-1 max-w-55 truncate text-xs text-slate-500">
                          {treatment.description}
                        </p>
                      )}
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(treatment.date)}
                    </td>

                    {/* Cost */}
                    <td className="px-6 py-4 text-sm font-medium text-slate-700">
                      {formatCost(treatment.cost)}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                          treatment.status,
                        )}`}
                      >
                        {treatment.status}
                      </span>
                    </td>

                    {/* Dentist */}
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {treatment.dentist?.name || "N/A"}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        {/* View */}
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/treatments/${treatment._id}`)
                          }
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                          title="View treatment"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/treatments/${treatment._id}/edit`)
                          }
                          className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-50 hover:text-blue-700"
                          title="Edit treatment"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => setTreatmentToDelete(treatment)}
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                          title="Delete treatment"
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
        )}
      </div>

      {/* Delete confirmation modal */}
      {treatmentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-800">
              Delete Treatment
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete this treatment? This action cannot
              be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setTreatmentToDelete(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TreatmentsPage;
