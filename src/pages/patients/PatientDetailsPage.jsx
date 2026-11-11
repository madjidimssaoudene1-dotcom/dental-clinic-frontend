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
  Plus,
  Save,
  X,
  CreditCard,
  Wallet,
} from "lucide-react";
import { useNavigate, useParams } from "react-router";

import { getCompletePatientRecord } from "../../api/patientApi";
import { createTreatment } from "../../api/treatmentApi";
import { updateTooth } from "../../api/dentalChartApi";
import { getPaymentsByPatient, createPayment } from "../../api/paymentApi";

import Tooth from "../../components/dentalChart/Tooth";
import ToothEditor from "../../components/dentalChart/ToothEditor";

const tabs = [
  { id: "overview", label: "Overview", icon: User },
  { id: "treatments", label: "Treatments", icon: Stethoscope },
  { id: "dentalChart", label: "Dental Chart", icon: ClipboardList },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "prescriptions", label: "Prescriptions", icon: Pill },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "payments", label: "Payments", icon: Wallet },
];

const upperTeeth = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
];

const lowerTeeth = [
  48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
];

const getTodayDate = () => new Date().toISOString().split("T")[0];

function PatientDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");

  const [showTreatmentForm, setShowTreatmentForm] = useState(false);
  const [savingTreatment, setSavingTreatment] = useState(false);
  const [treatmentError, setTreatmentError] = useState("");

  const [treatmentForm, setTreatmentForm] = useState({
    type: "",
    description: "",
    cost: "",
    status: "planned",
    date: getTodayDate(),
    notes: "",
  });

  const [selectedTooth, setSelectedTooth] = useState(null);
  const [savingTooth, setSavingTooth] = useState(false);
  const [toothError, setToothError] = useState("");

  // Payment states
  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentError, setPaymentError] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState("");
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    treatment: "",
    amount: "",
    paymentMethod: "cash",
    date: getTodayDate(),
    notes: "",
  });

  const loadPatientRecord = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCompletePatientRecord(id);

      setRecord(data);
    } catch (err) {
      console.error("Patient record loading error:", err);

      setError(err.response?.data?.message || "Failed to load patient record.");
    } finally {
      setLoading(false);
    }
  };

  // Load payment history for this patient.
  const loadPayments = async () => {
    try {
      setPaymentsLoading(true);
      setPaymentError("");

      const data = await getPaymentsByPatient(id);

      setPayments(data.payments || []);
    } catch (err) {
      console.error("Payment loading error:", err);

      setPaymentError(
        err.response?.data?.message || "Failed to load payment history.",
      );
    } finally {
      setPaymentsLoading(false);
    }
  };

  useEffect(() => {
    loadPatientRecord();
    loadPayments();
  }, [id]);

  // Treatment form input changes.
  const handleTreatmentChange = (e) => {
    const { name, value } = e.target;

    setTreatmentForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create a treatment for the current patient.
  const handleCreateTreatment = async (e) => {
    e.preventDefault();

    try {
      setSavingTreatment(true);
      setTreatmentError("");

      await createTreatment({
        patient: record.patient._id,
        ...treatmentForm,
        cost: Number(treatmentForm.cost) || 0,
      });

      setTreatmentForm({
        type: "",
        description: "",
        cost: "",
        status: "planned",
        date: getTodayDate(),
        notes: "",
      });

      setShowTreatmentForm(false);

      await loadPatientRecord();
    } catch (err) {
      console.error("Treatment creation error:", err);

      setTreatmentError(
        err.response?.data?.message || "Failed to create treatment.",
      );
    } finally {
      setSavingTreatment(false);
    }
  };

  // Select a tooth from the dental chart.
  const handleToothSelect = (toothNumber) => {
    setSelectedTooth(toothNumber);
    setToothError("");
  };

  // Save changes to the selected tooth.
  const handleSaveTooth = async (toothData) => {
    try {
      setSavingTooth(true);
      setToothError("");

      const data = await updateTooth(
        record.patient._id,
        selectedTooth,
        toothData,
      );

      setRecord((previous) => {
        const existingChart = previous.dentalChart || [];

        const toothExists = existingChart.some(
          (item) => item.toothNumber === selectedTooth,
        );

        const updatedChart = toothExists
          ? existingChart.map((item) =>
              item.toothNumber === selectedTooth ? data.tooth : item,
            )
          : [...existingChart, data.tooth];

        return {
          ...previous,
          dentalChart: updatedChart.sort(
            (a, b) => a.toothNumber - b.toothNumber,
          ),
        };
      });

      setSelectedTooth(null);
    } catch (err) {
      console.error("Dental chart update error:", err);

      setToothError(err.response?.data?.message || "Failed to update tooth.");
    } finally {
      setSavingTooth(false);
    }
  };

  const getToothRecord = (toothNumber) => {
    return (record?.dentalChart || []).find(
      (tooth) => tooth.toothNumber === toothNumber,
    );
  };

  const selectedToothRecord = selectedTooth
    ? getToothRecord(selectedTooth)
    : null;

  // Calculate payments and balances for each treatment.
  const treatments = record?.treatments || [];

  const treatmentBalances = treatments.map((treatment) => {
    const treatmentPayments = payments.filter(
      (payment) =>
        payment.treatment?._id === treatment._id ||
        payment.treatment === treatment._id,
    );

    const paid = treatmentPayments.reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0,
    );

    const cost = Number(treatment.cost || 0);
    const remaining = Math.max(cost - paid, 0);

    let status = "unpaid";

    if (cost > 0 && remaining <= 0) {
      status = "paid";
    } else if (paid > 0) {
      status = "partially-paid";
    }

    return {
      ...treatment,
      paid,
      remaining,
      paymentStatus: status,
    };
  });

  const totalTreatmentCost = treatmentBalances.reduce(
    (total, treatment) => total + Number(treatment.cost || 0),
    0,
  );

  const totalPaid = payments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0,
  );

  const totalRemaining = Math.max(totalTreatmentCost - totalPaid, 0);

  const selectedTreatmentBalance = treatmentBalances.find(
    (treatment) => treatment._id === paymentForm.treatment,
  );

  // Payment form input changes.
  const handlePaymentChange = (e) => {
    const { name, value } = e.target;

    setPaymentForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPaymentError("");
    setPaymentSuccess("");
  };

  // Record a new payment.
  const handleCreatePayment = async (e) => {
    e.preventDefault();

    const amount = Number(paymentForm.amount);

    if (!paymentForm.treatment) {
      setPaymentError("Please select a treatment.");
      return;
    }

    if (!amount || amount <= 0) {
      setPaymentError("Please enter a valid payment amount.");
      return;
    }

    if (
      selectedTreatmentBalance &&
      amount > selectedTreatmentBalance.remaining
    ) {
      setPaymentError("Payment amount cannot exceed the remaining balance.");
      return;
    }

    try {
      setSavingPayment(true);
      setPaymentError("");
      setPaymentSuccess("");

      await createPayment({
        patient: record.patient._id,
        treatment: paymentForm.treatment,
        amount,
        paymentMethod: paymentForm.paymentMethod,
        date: paymentForm.date,
        notes: paymentForm.notes,
      });

      setPaymentForm({
        treatment: "",
        amount: "",
        paymentMethod: "cash",
        date: getTodayDate(),
        notes: "",
      });

      setShowPaymentForm(false);

      await loadPayments();

      setPaymentSuccess("Payment recorded successfully.");
    } catch (err) {
      console.error("Payment creation error:", err);

      setPaymentError(
        err.response?.data?.message || "Failed to record payment.",
      );
    } finally {
      setSavingPayment(false);
    }
  };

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
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-cyan-600"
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
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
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
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Edit Patient
        </button>
      </div>

      {/* Patient Header */}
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

      {/* Patient Record Tabs */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex min-w-max border-b border-slate-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedTooth(null);
                  setPaymentError("");
                  setPaymentSuccess("");
                }}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "border-cyan-600 text-cyan-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-cyan-100 p-2">
                <User className="h-5 w-5 text-cyan-600" />
              </div>

              <div>
                <h2 className="font-semibold text-slate-800">
                  Personal Information
                </h2>
                <p className="text-xs text-slate-500">
                  Basic patient information
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <InfoItem label="First Name" value={patient.firstName} />
              <InfoItem label="Last Name" value={patient.lastName} />
              <InfoItem label="Birth Date" value={birthDate} />
              <InfoItem label="Gender" value={patient.gender} capitalize />
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-800">
              Contact Information
            </h2>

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
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-800">
              Medical Information
            </h2>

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
          </section>
        </div>
      )}

      {/* Treatments Tab */}
      {activeTab === "treatments" && (
        <section className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Treatment History
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                All treatments recorded for {patientName}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowTreatmentForm(!showTreatmentForm);
                setTreatmentError("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-cyan-700"
            >
              {showTreatmentForm ? (
                <X className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}

              {showTreatmentForm ? "Cancel" : "Add Treatment"}
            </button>
          </div>

          {showTreatmentForm && (
            <form
              onSubmit={handleCreateTreatment}
              className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="font-semibold text-slate-800">New Treatment</h3>

              {treatmentError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {treatmentError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField label="Treatment Type">
                  <input
                    type="text"
                    name="type"
                    value={treatmentForm.type}
                    onChange={handleTreatmentChange}
                    required
                    placeholder="e.g. Dental cleaning"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Cost (DA)">
                  <input
                    type="number"
                    name="cost"
                    min="0"
                    step="0.01"
                    value={treatmentForm.cost}
                    onChange={handleTreatmentChange}
                    placeholder="0"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Date">
                  <input
                    type="date"
                    name="date"
                    value={treatmentForm.date}
                    onChange={handleTreatmentChange}
                    required
                    className="form-input"
                  />
                </FormField>

                <FormField label="Status">
                  <select
                    name="status"
                    value={treatmentForm.status}
                    onChange={handleTreatmentChange}
                    className="form-input"
                  >
                    <option value="planned">Planned</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </FormField>
              </div>

              <FormField label="Description">
                <textarea
                  name="description"
                  value={treatmentForm.description}
                  onChange={handleTreatmentChange}
                  rows="3"
                  placeholder="Treatment description..."
                  className="form-input"
                />
              </FormField>

              <FormField label="Notes">
                <textarea
                  name="notes"
                  value={treatmentForm.notes}
                  onChange={handleTreatmentChange}
                  rows="3"
                  placeholder="Additional notes..."
                  className="form-input"
                />
              </FormField>

              <button
                type="submit"
                disabled={savingTreatment}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingTreatment ? "Saving..." : "Save Treatment"}
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            {record.treatments?.length > 0 ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Treatment</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Cost</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Dentist</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {record.treatments.map((treatment) => (
                    <tr key={treatment._id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {treatment.type}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {treatment.description || "No description"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {treatment.date
                          ? new Date(treatment.date).toLocaleDateString()
                          : "Not provided"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {Number(treatment.cost || 0).toLocaleString()} DA
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={treatment.status} />
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {treatment.dentist?.name || "Not provided"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState message="No treatments recorded for this patient." />
            )}
          </div>
        </section>
      )}

      {/* Dental Chart Tab */}
      {activeTab === "dentalChart" && (
        <section className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Dental Chart
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select a tooth to view or update its condition.
            </p>
          </div>

          {toothError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {toothError}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-6 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Upper Jaw
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-1 sm:gap-2">
                {upperTeeth.map((toothNumber) => {
                  const tooth = getToothRecord(toothNumber);

                  return (
                    <Tooth
                      key={toothNumber}
                      toothNumber={toothNumber}
                      condition={tooth?.condition || "healthy"}
                      hasNotes={Boolean(tooth?.notes)}
                      selected={selectedTooth === toothNumber}
                      onClick={handleToothSelect}
                    />
                  );
                })}
              </div>
            </div>

            <div className="my-8 border-t border-dashed border-slate-200" />

            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Lower Jaw
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-1 sm:gap-2">
                {lowerTeeth.map((toothNumber) => {
                  const tooth = getToothRecord(toothNumber);

                  return (
                    <Tooth
                      key={toothNumber}
                      toothNumber={toothNumber}
                      condition={tooth?.condition || "healthy"}
                      hasNotes={Boolean(tooth?.notes)}
                      selected={selectedTooth === toothNumber}
                      onClick={handleToothSelect}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {selectedTooth && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5">
                <h3 className="font-semibold text-slate-800">
                  Tooth {selectedTooth}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Update the condition and notes for this tooth.
                </p>
              </div>

              {savingTooth ? (
                <p className="text-sm text-slate-500">
                  Saving tooth information...
                </p>
              ) : (
                <ToothEditor
                  toothNumber={selectedTooth}
                  condition={selectedToothRecord?.condition || "healthy"}
                  notes={selectedToothRecord?.notes || ""}
                  onSave={handleSaveTooth}
                  onCancel={() => setSelectedTooth(null)}
                />
              )}
            </div>
          )}

          <p className="text-xs text-slate-500">
            Recorded teeth: {record.dentalChart?.length || 0} / 32
          </p>
        </section>
      )}

      {/* Appointments Tab */}
      {activeTab === "appointments" && (
        <RecordList
          title="Appointment History"
          items={record.appointments}
          emptyMessage="No appointments recorded for this patient."
          renderItem={(appointment) => (
            <div>
              <p className="font-medium text-slate-800">
                {appointment.reason || "Dental appointment"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {appointment.date
                  ? new Date(appointment.date).toLocaleString()
                  : "Date not provided"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Dentist: {appointment.dentist?.name || "Not provided"}
              </p>
            </div>
          )}
        />
      )}

      {/* Prescriptions Tab */}
      {activeTab === "prescriptions" && (
        <RecordList
          title="Prescription History"
          items={record.prescriptions}
          emptyMessage="No prescriptions recorded for this patient."
          renderItem={(prescription) => (
            <div>
              <p className="font-medium text-slate-800">Prescription</p>

              <p className="mt-1 text-xs text-slate-500">
                {prescription.createdAt
                  ? new Date(prescription.createdAt).toLocaleDateString()
                  : "Date not provided"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Dentist: {prescription.dentist?.name || "Not provided"}
              </p>
            </div>
          )}
        />
      )}

      {/* Documents Tab */}
      {activeTab === "documents" && (
        <RecordList
          title="Medical Documents"
          items={record.documents}
          emptyMessage="No medical documents uploaded for this patient."
          renderItem={(document) => (
            <div>
              <p className="font-medium text-slate-800">
                {document.title || document.originalName || "Medical document"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {document.description || "No description"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Uploaded:{" "}
                {document.createdAt
                  ? new Date(document.createdAt).toLocaleDateString()
                  : "Date not provided"}
              </p>
            </div>
          )}
        />
      )}

      {/* Payments Tab */}
      {activeTab === "payments" && (
        <section className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Payment Management
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track treatment costs, partial payments, and outstanding
                balances.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowPaymentForm(!showPaymentForm);
                setPaymentError("");
                setPaymentSuccess("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-cyan-700"
            >
              {showPaymentForm ? (
                <X className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}

              {showPaymentForm ? "Cancel" : "Record Payment"}
            </button>
          </div>

          {/* Payment Summary */}
          {paymentsLoading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Loading payment information...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <PaymentSummaryCard
                label="Total Treatment Costs"
                amount={totalTreatmentCost}
                icon={ClipboardList}
                color="blue"
              />

              <PaymentSummaryCard
                label="Total Paid"
                amount={totalPaid}
                icon={CreditCard}
                color="green"
              />

              <PaymentSummaryCard
                label="Remaining Balance"
                amount={totalRemaining}
                icon={Wallet}
                color="amber"
              />
            </div>
          )}

          {paymentSuccess && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {paymentSuccess}
            </div>
          )}

          {paymentError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {paymentError}
            </div>
          )}

          {/* New Payment Form */}
          {showPaymentForm && (
            <form
              onSubmit={handleCreatePayment}
              className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <h3 className="font-semibold text-slate-800">
                  Record New Payment
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Select a treatment and enter the amount received.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField label="Treatment">
                  <select
                    name="treatment"
                    value={paymentForm.treatment}
                    onChange={handlePaymentChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select a treatment</option>

                    {treatmentBalances
                      .filter(
                        (treatment) =>
                          treatment.remaining > 0 && treatment.cost > 0,
                      )
                      .map((treatment) => (
                        <option key={treatment._id} value={treatment._id}>
                          {treatment.type} — Balance:{" "}
                          {treatment.remaining.toLocaleString()} DA
                        </option>
                      ))}
                  </select>
                </FormField>

                <FormField label="Amount (DA)">
                  <input
                    type="number"
                    name="amount"
                    min="0.01"
                    max={selectedTreatmentBalance?.remaining || undefined}
                    step="0.01"
                    value={paymentForm.amount}
                    onChange={handlePaymentChange}
                    required
                    placeholder="Enter payment amount"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Payment Method">
                  <select
                    name="paymentMethod"
                    value={paymentForm.paymentMethod}
                    onChange={handlePaymentChange}
                    className="form-input"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="bank-transfer">Bank Transfer</option>
                  </select>
                </FormField>

                <FormField label="Payment Date">
                  <input
                    type="date"
                    name="date"
                    value={paymentForm.date}
                    onChange={handlePaymentChange}
                    required
                    className="form-input"
                  />
                </FormField>
              </div>

              {selectedTreatmentBalance && (
                <div className="rounded-lg bg-cyan-50 p-4">
                  <p className="text-sm text-cyan-800">
                    Treatment cost:{" "}
                    <strong>
                      {selectedTreatmentBalance.cost.toLocaleString()} DA
                    </strong>
                  </p>

                  <p className="mt-1 text-sm text-cyan-800">
                    Already paid:{" "}
                    <strong>
                      {selectedTreatmentBalance.paid.toLocaleString()} DA
                    </strong>
                  </p>

                  <p className="mt-1 text-sm text-cyan-800">
                    Remaining balance:{" "}
                    <strong>
                      {selectedTreatmentBalance.remaining.toLocaleString()} DA
                    </strong>
                  </p>
                </div>
              )}

              <FormField label="Notes (Optional)">
                <textarea
                  name="notes"
                  value={paymentForm.notes}
                  onChange={handlePaymentChange}
                  rows="3"
                  placeholder="Additional payment notes..."
                  className="form-input"
                />
              </FormField>

              <button
                type="submit"
                disabled={savingPayment || paymentsLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingPayment ? "Saving Payment..." : "Save Payment"}
              </button>

              {treatmentBalances.filter(
                (treatment) => treatment.remaining > 0 && treatment.cost > 0,
              ).length === 0 && (
                <p className="text-sm text-amber-700">
                  There are no treatments with an outstanding balance. Add a
                  treatment with a cost before recording a payment.
                </p>
              )}
            </form>
          )}

          {/* Treatment Balance Overview */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800">
                Treatment Balances
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Payment status for each patient treatment.
              </p>
            </div>

            {treatmentBalances.length > 0 ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Treatment</th>
                    <th className="px-5 py-4">Total Cost</th>
                    <th className="px-5 py-4">Paid</th>
                    <th className="px-5 py-4">Remaining</th>
                    <th className="px-5 py-4">Payment Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {treatmentBalances.map((treatment) => (
                    <tr key={treatment._id}>
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {treatment.type}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {treatment.cost.toLocaleString()} DA
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-green-700">
                        {treatment.paid.toLocaleString()} DA
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {treatment.remaining.toLocaleString()} DA
                      </td>

                      <td className="px-5 py-4">
                        <PaymentStatusBadge status={treatment.paymentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState message="No treatments available for payment tracking." />
            )}
          </div>

          {/* Payment History */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800">Payment History</h3>

              <p className="mt-1 text-sm text-slate-500">
                {payments.length} payment record(s)
              </p>
            </div>

            {paymentsLoading ? (
              <EmptyState message="Loading payment history..." />
            ) : payments.length > 0 ? (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Treatment</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Received By</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {payment.treatment?.type || "Treatment"}
                        </p>

                        {payment.notes && (
                          <p className="mt-1 text-xs text-slate-500">
                            {payment.notes}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {payment.date
                          ? new Date(payment.date).toLocaleDateString()
                          : "Not provided"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-green-700">
                        {Number(payment.amount || 0).toLocaleString()} DA
                      </td>

                      <td className="px-5 py-4 capitalize text-slate-600">
                        {payment.paymentMethod?.replace("-", " ") || "Cash"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {payment.receivedBy?.name || "Not provided"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <EmptyState message="No payments recorded for this patient." />
            )}
          </div>
        </section>
      )}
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

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      {children}
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    planned: "bg-blue-50 text-blue-700",
    "in-progress": "bg-amber-50 text-amber-700",
    completed: "bg-green-50 text-green-700",
    cancelled: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

function PaymentStatusBadge({ status }) {
  const styles = {
    unpaid: "bg-red-50 text-red-700",
    "partially-paid": "bg-amber-50 text-amber-700",
    paid: "bg-green-50 text-green-700",
  };

  const labels = {
    unpaid: "Unpaid",
    "partially-paid": "Partially Paid",
    paid: "Paid",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {labels[status] || "Unknown"}
    </span>
  );
}

function PaymentSummaryCard({ label, amount, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>

        <div className={`rounded-lg p-2 ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold text-slate-800">
        {Number(amount || 0).toLocaleString()} DA
      </p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="p-8 text-center">
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}

function RecordList({ title, items = [], emptyMessage, renderItem }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>

        <p className="mt-1 text-sm text-slate-500">
          {items?.length || 0} record(s)
        </p>
      </div>

      {items?.length > 0 ? (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              {renderItem(item)}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <EmptyState message={emptyMessage} />
        </div>
      )}
    </section>
  );
}

export default PatientDetailsPage;
