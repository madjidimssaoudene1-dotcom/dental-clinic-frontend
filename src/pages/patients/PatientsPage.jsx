import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useContext } from "react";

import { AuthContext } from "../../context/AuthContext";

import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  Users,
  Stethoscope,
} from "lucide-react";

import { getPatients, deletePatient } from "../../api/patientApi";

function PatientsPage() {
  const { user } = useContext(AuthContext);

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");

  const [patientToDelete, setPatientToDelete] = useState(null);

  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load patients from the backend.
  const loadPatients = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const data = await getPatients(searchValue);

      setPatients(data.patients || []);
    } catch (err) {
      console.error("Patients loading error:", err);

      setError(err.response?.data?.message || "Failed to load patients.");
    } finally {
      setLoading(false);
    }
  };

  // Load patients when the page opens.
  useEffect(() => {
    loadPatients();
  }, []);

  // Handle patient search.
  const handleSearch = (event) => {
    const value = event.target.value;

    setSearch(value);
    loadPatients(value);
  };

  // Delete patient.
  const handleDelete = async () => {
    if (!patientToDelete) return;

    try {
      setDeleting(true);

      await deletePatient(patientToDelete._id);

      setPatientToDelete(null);

      // Reload the patients list.
      loadPatients();
    } catch (err) {
      console.error("Delete patient error:", err);

      setError(err.response?.data?.message || "Failed to delete patient.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Patients</h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your clinic patients and their information.
          </p>
        </div>

        {/* Add Patient */}
        <button
          type="button"
          onClick={() => navigate("/patients/add")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
        >
          <UserPlus className="h-4 w-4" />
          Add Patient
        </button>
      </div>

      {/* Search and count */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search by name, phone or email..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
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
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />

            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading patients...
            </p>
          </div>
        </div>
      ) : patients.length === 0 ? (
        /* Empty state */
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100">
            <Users className="h-7 w-7 text-cyan-600" />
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
        /* Patient table */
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
                    Actions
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
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-100 font-semibold text-cyan-700">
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

                      {/* Birth Date */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {patient.birthDate
                          ? new Date(patient.birthDate).toLocaleDateString()
                          : "—"}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* View patient */}
                          <button
                            type="button"
                            title="View patient"
                            onClick={() => navigate(`/patients/${patient._id}`)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-cyan-50 hover:text-cyan-600"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          {/* Edit patient */}
                          <button
                            type="button"
                            title="Edit patient"
                            onClick={() =>
                              navigate(`/patients/${patient._id}/edit`)
                            }
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          {/* Dental Chart */}
                          <button
                            type="button"
                            title="Dental Chart"
                            onClick={() =>
                              navigate(`/patients/${patient._id}/dental-chart`)
                            }
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-purple-50 hover:text-purple-600"
                          >
                            <Stethoscope className="h-4 w-4" />
                          </button>

                          {/* Delete patient */}
                          {user?.role === "admin" && (
                            <button
                              type="button"
                              title="Delete patient"
                              onClick={() => setPatientToDelete(patient)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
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

      {/* Delete confirmation modal */}
      {patientToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            {/* Header */}
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Delete Patient
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                This action cannot be undone.
              </p>
            </div>

            {/* Message */}
            <div className="mt-5 rounded-lg bg-red-50 p-4">
              <p className="text-sm text-red-700">
                Are you sure you want to delete{" "}
                <span className="font-semibold">
                  {patientToDelete.firstName} {patientToDelete.lastName}
                </span>
                ?
              </p>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {/* Cancel */}
              <button
                type="button"
                onClick={() => setPatientToDelete(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              {/* Delete */}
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
                    Delete Patient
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

export default PatientsPage;
