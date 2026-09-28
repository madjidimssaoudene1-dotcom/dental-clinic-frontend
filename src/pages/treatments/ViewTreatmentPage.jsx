import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Pencil } from "lucide-react";

import { getTreatmentById } from "../../api/treatmentApi";

function ViewTreatmentPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  // Treatment data
  const [treatment, setTreatment] = useState(null);

  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load treatment
  useEffect(() => {
    const loadTreatment = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getTreatmentById(id);

        setTreatment(data.treatment);
      } catch (err) {
        console.error("Treatment loading error:", err);

        setError(err.response?.data?.message || "Failed to load treatment.");
      } finally {
        setLoading(false);
      }
    };

    loadTreatment();
  }, [id]);

  // Format date
  const formatDate = (date) => {
    if (!date) {
      return "Not provided";
    }

    return new Date(date).toLocaleString();
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-slate-500">Loading treatment...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/treatments")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Treatments
        </button>

        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  // Treatment not found
  if (!treatment) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/treatments")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Treatments
        </button>

        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Treatment not found.</p>
        </div>
      </div>
    );
  }

  // Patient name
  const patientName = treatment.patient
    ? `${treatment.patient.firstName || ""} ${
        treatment.patient.lastName || ""
      }`.trim()
    : "Unknown patient";

  // Dentist name
  const dentistName = treatment.dentist?.name || "Unknown dentist";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/treatments")}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Treatment Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View complete treatment information.
            </p>
          </div>
        </div>

        {/* Edit button */}
        <button
          type="button"
          onClick={() => navigate(`/treatments/${id}/edit`)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
        >
          <Pencil className="h-4 w-4" />
          Edit Treatment
        </button>
      </div>

      {/* Main information card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Patient */}
        <div className="border-b border-slate-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800">
            Patient Information
          </h2>

          <div className="mt-4">
            <p className="text-sm text-slate-500">Patient</p>

            <p className="mt-1 text-base font-medium text-slate-800">
              {patientName}
            </p>
          </div>
        </div>

        {/* Treatment information */}
        <div className="p-6">
          <h2 className="text-lg font-semibold text-slate-800">
            Treatment Information
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Treatment type */}
            <div>
              <p className="text-sm text-slate-500">Treatment Type</p>

              <p className="mt-1 font-medium text-slate-800">
                {treatment.type || "Not provided"}
              </p>
            </div>

            {/* Cost */}
            <div>
              <p className="text-sm text-slate-500">Cost</p>

              <p className="mt-1 font-medium text-slate-800">
                {Number(treatment.cost || 0).toLocaleString()} DA
              </p>
            </div>

            {/* Status */}
            <div>
              <p className="text-sm text-slate-500">Status</p>

              <span
                className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                  treatment.status === "completed"
                    ? "bg-green-100 text-green-700"
                    : treatment.status === "in-progress"
                      ? "bg-blue-100 text-blue-700"
                      : treatment.status === "cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {treatment.status || "planned"}
              </span>
            </div>

            {/* Date */}
            <div>
              <p className="text-sm text-slate-500">Treatment Date</p>

              <p className="mt-1 font-medium text-slate-800">
                {formatDate(treatment.date)}
              </p>
            </div>

            {/* Dentist */}
            <div>
              <p className="text-sm text-slate-500">Dentist</p>

              <p className="mt-1 font-medium text-slate-800">{dentistName}</p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="border-t border-slate-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800">Description</h2>

          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {treatment.description || "No description provided."}
          </p>
        </div>

        {/* Notes */}
        <div className="border-t border-slate-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800">Notes</h2>

          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {treatment.notes || "No additional notes."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ViewTreatmentPage;
