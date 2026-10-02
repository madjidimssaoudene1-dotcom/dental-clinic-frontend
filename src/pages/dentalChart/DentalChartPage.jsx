import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Printer } from "lucide-react";

import { getDentalChart, updateTooth } from "../../api/dentalChartApi";

import Tooth from "../../components/dentalChart/Tooth";
import ToothEditor from "../../components/dentalChart/ToothEditor";

function DentalChartPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [patient, setPatient] = useState(null);
  const [chart, setChart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTooth, setSelectedTooth] = useState(null);
  const [saving, setSaving] = useState(false);

  // FDI numbering for the upper jaw.
  const upperTeeth = [
    18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
  ];

  // FDI numbering for the lower jaw.
  const lowerTeeth = [
    48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
  ];

  // Load the patient's dental chart.
  useEffect(() => {
    const loadDentalChart = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDentalChart(id);

        setPatient(data.patient);
        setChart(data.chart || []);
      } catch (err) {
        console.error("Dental chart loading error:", err);

        setError(err.response?.data?.message || "Failed to load dental chart.");
      } finally {
        setLoading(false);
      }
    };

    loadDentalChart();
  }, [id]);

  // Get the condition of a specific tooth.
  const getToothCondition = (toothNumber) => {
    const tooth = chart.find((item) => item.toothNumber === toothNumber);

    return tooth?.condition || "healthy";
  };

  // Count teeth with a specific condition.
  const getConditionCount = (condition) => {
    return chart.filter((tooth) => tooth.condition === condition).length;
  };

  // Check whether a tooth has notes.
  const toothHasNotes = (toothNumber) => {
    const tooth = chart.find((item) => item.toothNumber === toothNumber);

    return Boolean(tooth?.notes?.trim());
  };

  // Select a tooth.
  const handleToothClick = (toothNumber) => {
    const tooth = chart.find((item) => item.toothNumber === toothNumber);

    setSelectedTooth({
      toothNumber,
      condition: tooth?.condition || "healthy",
      notes: tooth?.notes || "",
    });
  };

  // Save tooth changes.
  const handleSaveTooth = async (toothData) => {
    if (!selectedTooth) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data = await updateTooth(id, selectedTooth.toothNumber, toothData);

      const updatedTooth = data.tooth;

      setChart((previousChart) => {
        const existingTooth = previousChart.find(
          (item) => item.toothNumber === updatedTooth.toothNumber,
        );

        if (existingTooth) {
          return previousChart.map((item) =>
            item.toothNumber === updatedTooth.toothNumber ? updatedTooth : item,
          );
        }

        return [...previousChart, updatedTooth].sort(
          (a, b) => a.toothNumber - b.toothNumber,
        );
      });

      setSelectedTooth(null);
    } catch (err) {
      console.error("Update tooth error:", err);

      setError(err.response?.data?.message || "Failed to update tooth.");
    } finally {
      setSaving(false);
    }
  };

  // Loading state.
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-slate-500">Loading dental chart...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dental Chart</h1>

            {patient && (
              <p className="mt-1 text-sm text-slate-500">
                {patient.firstName} {patient.lastName}
              </p>
            )}
          </div>
        </div>

        {/* Print button */}
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
        >
          <Printer className="h-4 w-4" />
          Print Dental Chart
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {!error && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {/* Chart title */}
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Adult Dental Chart
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select a tooth to view or update its condition.
            </p>
            {/* Selected tooth information */}
            {selectedTooth && (
              <div className="mt-4 rounded-lg border border-cyan-200 bg-cyan-50 p-4">
                <p className="text-sm font-semibold text-cyan-800">
                  Selected Tooth: {selectedTooth.toothNumber}
                </p>

                <p className="mt-1 text-xs text-cyan-700">
                  Condition: {selectedTooth.condition}
                </p>

                {selectedTooth.notes && (
                  <p className="mt-1 text-xs text-cyan-700">
                    Notes: {selectedTooth.notes}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Upper jaw */}
          <div className="mt-8">
            <div className="mb-4 text-center">
              <h3 className="text-sm font-semibold text-slate-600">
                Upper Jaw
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Right: 18 → 11 &nbsp; | &nbsp; Left: 21 → 28
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
              {upperTeeth.map((toothNumber) => (
                <Tooth
                  key={toothNumber}
                  toothNumber={toothNumber}
                  condition={getToothCondition(toothNumber)}
                  hasNotes={toothHasNotes(toothNumber)}
                  selected={selectedTooth?.toothNumber === toothNumber}
                  onClick={handleToothClick}
                />
              ))}
            </div>
          </div>

          {/* Separator */}
          <div className="my-8 border-t border-dashed border-slate-300" />

          {/* Lower jaw */}
          <div>
            <div className="mb-4 text-center">
              <h3 className="text-sm font-semibold text-slate-600">
                Lower Jaw
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Right: 48 → 41 &nbsp; | &nbsp; Left: 31 → 38
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
              {lowerTeeth.map((toothNumber) => (
                <Tooth
                  key={toothNumber}
                  toothNumber={toothNumber}
                  condition={getToothCondition(toothNumber)}
                  hasNotes={toothHasNotes(toothNumber)}
                  selected={selectedTooth?.toothNumber === toothNumber}
                  onClick={handleToothClick}
                />
              ))}
            </div>
          </div>

          {/* Dental summary */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="mb-4 text-sm font-semibold text-slate-700">
              Dental Summary
            </h3>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {/* Total teeth */}
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Total Teeth</p>

                <p className="mt-1 text-2xl font-bold text-slate-800">32</p>
              </div>

              {/* Healthy */}
              <div className="rounded-lg bg-white p-4 ring-1 ring-slate-200">
                <p className="text-xs text-slate-500">Healthy</p>

                <p className="mt-1 text-2xl font-bold text-slate-700">
                  {32 -
                    chart.filter((tooth) => tooth.condition !== "healthy")
                      .length}
                </p>
              </div>

              {/* Cavities */}
              <div className="rounded-lg bg-red-50 p-4">
                <p className="text-xs text-red-600">Cavities</p>

                <p className="mt-1 text-2xl font-bold text-red-700">
                  {getConditionCount("cavity")}
                </p>
              </div>

              {/* Filled */}
              <div className="rounded-lg bg-blue-50 p-4">
                <p className="text-xs text-blue-600">Filled</p>

                <p className="mt-1 text-2xl font-bold text-blue-700">
                  {getConditionCount("filled")}
                </p>
              </div>

              {/* Missing */}
              <div className="rounded-lg bg-slate-100 p-4">
                <p className="text-xs text-slate-500">Missing</p>

                <p className="mt-1 text-2xl font-bold text-slate-700">
                  {getConditionCount("missing")}
                </p>
              </div>

              {/* Crowns */}
              <div className="rounded-lg bg-yellow-50 p-4">
                <p className="text-xs text-yellow-600">Crowns</p>

                <p className="mt-1 text-2xl font-bold text-yellow-700">
                  {getConditionCount("crown")}
                </p>
              </div>

              {/* Root canals */}
              <div className="rounded-lg bg-purple-50 p-4">
                <p className="text-xs text-purple-600">Root Canals</p>

                <p className="mt-1 text-2xl font-bold text-purple-700">
                  {getConditionCount("root-canal")}
                </p>
              </div>

              {/* Implants */}
              <div className="rounded-lg bg-green-50 p-4">
                <p className="text-xs text-green-600">Implants</p>

                <p className="mt-1 text-2xl font-bold text-green-700">
                  {getConditionCount("implant")}
                </p>
              </div>
            </div>
          </div>

          {/* Conditions legend */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="mb-4 text-sm font-semibold text-slate-700">
              Conditions
            </h3>

            <div className="flex flex-wrap gap-3">
              <span className="rounded-full bg-white px-3 py-1 text-xs text-slate-600 ring-1 ring-slate-300">
                Healthy
              </span>

              <span className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700">
                Cavity
              </span>

              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
                Filled
              </span>

              <span className="rounded-full bg-slate-200 px-3 py-1 text-xs text-slate-600">
                Missing
              </span>

              <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs text-yellow-700">
                Crown
              </span>

              <span className="rounded-full bg-purple-100 px-3 py-1 text-xs text-purple-700">
                Root Canal
              </span>

              <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                Implant
              </span>
            </div>

            {/* Notes indicator */}
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <span className="h-3 w-3 rounded-full bg-cyan-500 ring-2 ring-white" />

              <span>Tooth has notes</span>
            </div>
          </div>
        </div>
      )}

      {/* Tooth editor */}
      {selectedTooth && (
        <ToothEditor
          toothNumber={selectedTooth.toothNumber}
          condition={selectedTooth.condition}
          notes={selectedTooth.notes}
          saving={saving}
          onSave={handleSaveTooth}
          onCancel={() => setSelectedTooth(null)}
        />
      )}
    </div>
  );
}

export default DentalChartPage;
