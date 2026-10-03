import { useEffect, useState } from "react";
import {
  Pill,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  FileText,
  Printer,
} from "lucide-react";

import { getPatients } from "../../api/patientApi";
import {
  createPrescription,
  getPatientPrescriptions,
} from "../../api/prescriptionApi";

function PrescriptionsPage() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [prescriptions, setPrescriptions] = useState([]);

  const [medications, setMedications] = useState([
    {
      name: "",
      dosage: "",
      frequency: "",
      duration: "",
    },
  ]);

  const [notes, setNotes] = useState("");

  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingPrescriptions, setLoadingPrescriptions] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Store the prescription currently being printed.
  const [prescriptionToPrint, setPrescriptionToPrint] = useState(null);

  // Load patients using the existing patient API.
  useEffect(() => {
    const loadPatients = async () => {
      try {
        setError("");

        const data = await getPatients();

        // Support either an array or an object containing patients.
        const patientList = Array.isArray(data)
          ? data
          : Array.isArray(data.patients)
            ? data.patients
            : [];

        setPatients(patientList);
      } catch (err) {
        console.error("Loading patients error:", err);

        setError(err.response?.data?.message || "Failed to load patients.");
      } finally {
        setLoadingPatients(false);
      }
    };

    loadPatients();
  }, []);

  // Load prescriptions whenever the selected patient changes.
  useEffect(() => {
    if (!selectedPatient) {
      setPrescriptions([]);
      return;
    }

    const loadPrescriptions = async () => {
      try {
        setLoadingPrescriptions(true);
        setError("");

        const data = await getPatientPrescriptions(selectedPatient);

        setPrescriptions(
          Array.isArray(data.prescriptions) ? data.prescriptions : [],
        );
      } catch (err) {
        console.error("Loading prescriptions error:", err);

        setError(
          err.response?.data?.message || "Failed to load prescriptions.",
        );
      } finally {
        setLoadingPrescriptions(false);
      }
    };

    loadPrescriptions();
  }, [selectedPatient]);

  // Update one medication field.
  const handleMedicationChange = (index, field, value) => {
    setMedications((previous) =>
      previous.map((medication, medicationIndex) =>
        medicationIndex === index
          ? { ...medication, [field]: value }
          : medication,
      ),
    );
  };

  // Add another medication to the prescription.
  const handleAddMedication = () => {
    setMedications((previous) => [
      ...previous,
      {
        name: "",
        dosage: "",
        frequency: "",
        duration: "",
      },
    ]);
  };

  // Remove a medication row.
  const handleRemoveMedication = (index) => {
    setMedications((previous) =>
      previous.filter((_, medicationIndex) => medicationIndex !== index),
    );
  };

  // Save a prescription through the existing backend API.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedPatient) {
      setError("Please select a patient.");
      return;
    }

    const hasEmptyMedication = medications.some(
      (medication) =>
        !medication.name.trim() ||
        !medication.dosage.trim() ||
        !medication.frequency.trim() ||
        !medication.duration.trim(),
    );

    if (hasEmptyMedication) {
      setError("Please complete every field for each medication.");
      return;
    }

    try {
      setSaving(true);

      await createPrescription({
        patient: selectedPatient,
        medications: medications.map((medication) => ({
          name: medication.name.trim(),
          dosage: medication.dosage.trim(),
          frequency: medication.frequency.trim(),
          duration: medication.duration.trim(),
        })),
        notes: notes.trim(),
      });

      setSuccess("Prescription created successfully.");

      // Reset the form after a successful save.
      setMedications([
        {
          name: "",
          dosage: "",
          frequency: "",
          duration: "",
        },
      ]);

      setNotes("");

      // Refresh the list using the existing API.
      const data = await getPatientPrescriptions(selectedPatient);

      setPrescriptions(
        Array.isArray(data.prescriptions) ? data.prescriptions : [],
      );
    } catch (err) {
      console.error("Creating prescription error:", err);

      setError(err.response?.data?.message || "Failed to create prescription.");
    } finally {
      setSaving(false);
    }
  };

  // Display a readable patient name.
  const getPatientName = (patient) => {
    return (
      `${patient.firstName || ""} ${patient.lastName || ""}`.trim() ||
      "Unknown patient"
    );
  };

  // Find the selected patient's name.
  const getSelectedPatientName = () => {
    const patient = patients.find((item) => item._id === selectedPatient);

    return patient ? getPatientName(patient) : "Unknown patient";
  };

  // Open the prescription print view.
  const handlePrintPrescription = (prescription) => {
    setPrescriptionToPrint(prescription);

    // Wait for React to render the printable prescription.
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // Close the print view after printing.
  useEffect(() => {
    const handleAfterPrint = () => {
      setPrescriptionToPrint(null);
    };

    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, []);

  return (
    <>
      {/* Normal application page */}
      <div className={prescriptionToPrint ? "print:hidden" : "space-y-6"}>
        {/* Page header */}
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
            <Pill className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">Prescriptions</h1>

            <p className="mt-1 text-sm text-slate-500">
              Create prescriptions and view a patient's prescription history.
            </p>
          </div>
        </div>

        {/* Feedback messages */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        {/* Patient selection */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label
            htmlFor="prescription-patient"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Select Patient
          </label>

          <select
            id="prescription-patient"
            value={selectedPatient}
            onChange={(event) => {
              setSelectedPatient(event.target.value);
              setSuccess("");
            }}
            disabled={loadingPatients}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-slate-50"
          >
            <option value="">
              {loadingPatients ? "Loading patients..." : "Choose a patient"}
            </option>

            {patients.map((patient) => (
              <option key={patient._id} value={patient._id}>
                {getPatientName(patient)}
              </option>
            ))}
          </select>

          {!loadingPatients && patients.length === 0 && (
            <p className="mt-2 text-sm text-slate-500">
              No patients found. Add a patient first.
            </p>
          )}
        </section>

        {/* Create prescription form */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-2">
            <FileText className="h-5 w-5 text-purple-600" />

            <h2 className="text-lg font-semibold text-slate-800">
              New Prescription
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Medication fields */}
            {medications.map((medication, index) => (
              <div
                key={index}
                className="space-y-4 rounded-lg border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Medication {index + 1}
                  </h3>

                  {medications.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedication(index)}
                      disabled={saving}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">
                      Medication Name
                    </label>

                    <input
                      type="text"
                      required
                      value={medication.name}
                      onChange={(event) =>
                        handleMedicationChange(
                          index,
                          "name",
                          event.target.value,
                        )
                      }
                      disabled={saving}
                      placeholder="Medication name"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">
                      Dosage
                    </label>

                    <input
                      type="text"
                      required
                      value={medication.dosage}
                      onChange={(event) =>
                        handleMedicationChange(
                          index,
                          "dosage",
                          event.target.value,
                        )
                      }
                      disabled={saving}
                      placeholder="As prescribed"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">
                      Frequency
                    </label>

                    <input
                      type="text"
                      required
                      value={medication.frequency}
                      onChange={(event) =>
                        handleMedicationChange(
                          index,
                          "frequency",
                          event.target.value,
                        )
                      }
                      disabled={saving}
                      placeholder="As prescribed"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600">
                      Duration
                    </label>

                    <input
                      type="text"
                      required
                      value={medication.duration}
                      onChange={(event) =>
                        handleMedicationChange(
                          index,
                          "duration",
                          event.target.value,
                        )
                      }
                      disabled={saving}
                      placeholder="As prescribed"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-slate-50"
                    />
                  </div>
                </div>
              </div>
            ))}

            {/* Add medication */}
            <button
              type="button"
              onClick={handleAddMedication}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg border border-purple-200 px-4 py-2.5 text-sm font-medium text-purple-700 transition hover:bg-purple-50 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Another Medication
            </button>

            {/* Prescription notes */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Notes / Instructions
              </label>

              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                disabled={saving}
                placeholder="Additional instructions..."
                className="w-full resize-y rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-slate-50"
              />
            </div>

            {/* Save */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={
                  saving ||
                  loadingPatients ||
                  !selectedPatient ||
                  patients.length === 0
                }
                className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Prescription
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Prescription history */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-800">
            Prescription History
          </h2>

          {!selectedPatient ? (
            <p className="text-sm text-slate-500">
              Select a patient to view their prescriptions.
            </p>
          ) : loadingPrescriptions ? (
            <p className="text-sm text-slate-500">Loading prescriptions...</p>
          ) : prescriptions.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
              No prescriptions found for this patient.
            </p>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((prescription) => (
                <article
                  key={prescription._id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-800">
                        Prescription
                      </h3>

                      <span className="text-xs text-slate-500">
                        {prescription.createdAt
                          ? new Date(
                              prescription.createdAt,
                            ).toLocaleDateString()
                          : "Date unavailable"}
                      </span>
                    </div>

                    {/* Print button */}
                    <button
                      type="button"
                      onClick={() => handlePrintPrescription(prescription)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      <Printer className="h-4 w-4" />
                      Print Prescription
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(prescription.medications || []).map(
                      (medication, index) => (
                        <div
                          key={`${prescription._id}-${index}`}
                          className="rounded-lg bg-slate-50 p-3"
                        >
                          <p className="font-medium text-slate-800">
                            {medication.name}
                          </p>

                          <div className="mt-2 grid grid-cols-1 gap-2 text-sm text-slate-600 sm:grid-cols-3">
                            <p>
                              <span className="font-medium">Dosage:</span>{" "}
                              {medication.dosage}
                            </p>

                            <p>
                              <span className="font-medium">Frequency:</span>{" "}
                              {medication.frequency}
                            </p>

                            <p>
                              <span className="font-medium">Duration:</span>{" "}
                              {medication.duration}
                            </p>
                          </div>
                        </div>
                      ),
                    )}
                  </div>

                  {prescription.notes && (
                    <div className="mt-3 border-t border-slate-100 pt-3">
                      <p className="text-sm font-medium text-slate-700">
                        Notes
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                        {prescription.notes}
                      </p>
                    </div>
                  )}

                  {prescription.dentist && (
                    <p className="mt-3 text-xs text-slate-500">
                      Dentist:{" "}
                      {prescription.dentist.name ||
                        prescription.dentist.firstName ||
                        prescription.dentist.email ||
                        "Unknown"}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Printable prescription */}
      {prescriptionToPrint && (
        <div className="hidden min-h-screen bg-white p-10 text-slate-900 print:block">
          <div className="mx-auto max-w-3xl">
            {/* Clinic header */}
            <div className="border-b-2 border-slate-800 pb-5">
              <h1 className="text-3xl font-bold">DentalCare</h1>

              <p className="mt-1 text-sm text-slate-600">
                Dental Clinic Management
              </p>
            </div>

            {/* Prescription title */}
            <div className="py-8 text-center">
              <h2 className="text-2xl font-bold uppercase tracking-wide">
                Prescription
              </h2>
            </div>

            {/* Patient information */}
            <div className="mb-8 grid grid-cols-2 gap-6 border-b border-slate-300 pb-5">
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Patient
                </p>

                <p className="mt-1 text-base font-semibold">
                  {getSelectedPatientName()}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs font-medium uppercase text-slate-500">
                  Date
                </p>

                <p className="mt-1 text-base font-semibold">
                  {prescriptionToPrint.createdAt
                    ? new Date(
                        prescriptionToPrint.createdAt,
                      ).toLocaleDateString()
                    : "Date unavailable"}
                </p>
              </div>
            </div>

            {/* Medications */}
            <div>
              <h3 className="mb-4 text-lg font-semibold">Medications</h3>

              <div className="space-y-4">
                {(prescriptionToPrint.medications || []).map(
                  (medication, index) => (
                    <div
                      key={`${prescriptionToPrint._id}-print-${index}`}
                      className="border-b border-slate-200 pb-4"
                    >
                      <p className="text-base font-semibold">
                        {index + 1}. {medication.name}
                      </p>

                      <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-slate-500">Dosage</p>
                          <p className="mt-1">{medication.dosage}</p>
                        </div>

                        <div>
                          <p className="font-medium text-slate-500">
                            Frequency
                          </p>
                          <p className="mt-1">{medication.frequency}</p>
                        </div>

                        <div>
                          <p className="font-medium text-slate-500">Duration</p>
                          <p className="mt-1">{medication.duration}</p>
                        </div>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* Notes */}
            {prescriptionToPrint.notes && (
              <div className="mt-8">
                <h3 className="mb-2 text-lg font-semibold">
                  Notes / Instructions
                </h3>

                <p className="whitespace-pre-wrap text-sm leading-6">
                  {prescriptionToPrint.notes}
                </p>
              </div>
            )}

            {/* Dentist */}
            <div className="mt-16 border-t border-slate-300 pt-5">
              <div className="flex justify-between">
                <div>
                  <p className="text-xs text-slate-500">Prescribed by</p>

                  <p className="mt-1 font-semibold">
                    {prescriptionToPrint.dentist?.name ||
                      prescriptionToPrint.dentist?.firstName ||
                      prescriptionToPrint.dentist?.email ||
                      "Dentist"}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500">Signature</p>

                  <div className="mt-8 w-40 border-b border-slate-500" />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-16 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
              DentalCare — Dental Clinic Management
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default PrescriptionsPage;
