import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  FileText,
  Mail,
  MapPin,
  Phone,
  Pill,
  Stethoscope,
  User,
} from "lucide-react";
import { useNavigate, useParams } from "react-router";

import { getCompletePatientRecord } from "../../api/patientApi";

function PatientDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPatientRecord = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getCompletePatientRecord(id);

        setRecord(data);
      } catch (err) {
        console.error("Patient record loading error:", err);

        setError(
          err.response?.data?.message || "Failed to load patient record.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadPatientRecord();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />

          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading patient record...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/patients")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-cyan-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Patients
        </button>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">Unable to load patient</h2>

          <p className="mt-2 text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!record?.patient) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="font-medium text-slate-700">Patient not found.</p>
      </div>
    );
  }

  const { patient } = record;

  const patientName =
    `${patient.firstName || ""} ${patient.lastName || ""}`.trim();

  const birthDate = patient.birthDate
    ? new Date(patient.birthDate).toLocaleDateString()
    : "Not provided";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            title="Back to patients"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Patient Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Complete patient information and clinical record.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/patients/${patient._id}/edit`)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Edit Patient
        </button>
      </div>

      {/* Patient header card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-xl font-bold text-cyan-700">
            {patient.firstName?.charAt(0).toUpperCase() || "P"}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {patientName || "Unknown patient"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Patient ID: {patient._id}
            </p>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-cyan-100 p-2">
            <User className="h-5 w-5 text-cyan-600" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-800">
              Personal Information
            </h2>

            <p className="text-xs text-slate-500">Basic patient information</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem label="First Name" value={patient.firstName} />

          <InfoItem label="Last Name" value={patient.lastName} />

          <InfoItem label="Birth Date" value={birthDate} />

          <InfoItem label="Gender" value={patient.gender} capitalize />
        </div>
      </div>

      {/* Contact Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800">Contact Information</h2>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          <ContactItem
            icon={Phone}
            label="Phone"
            value={patient.phone || "Not provided"}
          />

          <ContactItem
            icon={Mail}
            label="Email"
            value={patient.email || "Not provided"}
          />

          <ContactItem
            icon={MapPin}
            label="Address"
            value={patient.address || "Not provided"}
          />
        </div>
      </div>

      {/* Medical Information */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800">Medical Information</h2>

        <div className="mt-5 space-y-5">
          <InfoItem
            label="Blood Type"
            value={patient.bloodType || "Not provided"}
          />

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Allergies
            </p>

            {patient.allergies?.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {patient.allergies.map((allergy, index) => (
                  <span
                    key={`${allergy}-${index}`}
                    className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600"
                  >
                    {allergy}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-sm text-slate-600">
                No known allergies recorded.
              </p>
            )}
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Medical History
            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {patient.medicalHistory || "No medical history recorded."}
            </p>
          </div>
        </div>
      </div>

      {/* Clinical Record */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Clinical Record
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Overview of this patient's dental records.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
          <RecordCard
            icon={Stethoscope}
            title="Treatments"
            count={record.treatments?.length || 0}
          />

          <RecordCard
            icon={CalendarDays}
            title="Appointments"
            count={record.appointments?.length || 0}
          />

          <RecordCard
            icon={Pill}
            title="Prescriptions"
            count={record.prescriptions?.length || 0}
          />

          <RecordCard
            icon={ClipboardList}
            title="Dental Chart"
            count={record.dentalChart?.length || 0}
          />

          <RecordCard
            icon={FileText}
            title="Documents"
            count={record.documents?.length || 0}
          />
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value, capitalize = false }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p
        className={`mt-1 text-sm font-medium text-slate-700 ${
          capitalize ? "capitalize" : ""
        }`}
      >
        {value || "Not provided"}
      </p>
    </div>
  );
}

function ContactItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-slate-100 p-2">
        <Icon className="h-4 w-4 text-slate-500" />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 wrap-break-word text-sm font-medium text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

function RecordCard({ icon: Icon, title, count }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="rounded-lg bg-cyan-100 p-2">
          <Icon className="h-5 w-5 text-cyan-600" />
        </div>

        <span className="text-2xl font-bold text-slate-800">{count}</span>
      </div>

      <p className="mt-4 text-sm font-medium text-slate-700">{title}</p>
    </div>
  );
}

export default PatientDetailsPage;
