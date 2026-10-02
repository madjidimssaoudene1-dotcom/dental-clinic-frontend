import { useEffect, useState } from "react";
import { Save, X } from "lucide-react";

/**
 * ToothEditor
 * Allows the user to update one tooth's condition and notes.
 */
function ToothEditor({
  toothNumber,
  condition,
  notes,
  saving,
  onSave,
  onCancel,
}) {
  const [selectedCondition, setSelectedCondition] = useState(
    condition || "healthy",
  );

  const [selectedNotes, setSelectedNotes] = useState(notes || "");

  // Update the form when another tooth is selected.
  useEffect(() => {
    setSelectedCondition(condition || "healthy");
    setSelectedNotes(notes || "");
  }, [toothNumber, condition, notes]);

  // Submit the tooth update.
  const handleSubmit = (event) => {
    event.preventDefault();

    onSave({
      condition: selectedCondition,
      notes: selectedNotes,
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Tooth {toothNumber}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Update the condition and notes.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {/* Condition */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Condition
          </label>

          <select
            value={selectedCondition}
            onChange={(event) => setSelectedCondition(event.target.value)}
            disabled={saving}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 disabled:bg-slate-50"
          >
            <option value="healthy">Healthy</option>
            <option value="cavity">Cavity</option>
            <option value="filled">Filled</option>
            <option value="missing">Missing</option>
            <option value="crown">Crown</option>
            <option value="root-canal">Root Canal</option>
            <option value="implant">Implant</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Notes
          </label>

          <textarea
            value={selectedNotes}
            onChange={(event) => setSelectedNotes(event.target.value)}
            rows="4"
            placeholder="Add notes about this tooth..."
            disabled={saving}
            className="w-full resize-none rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 disabled:bg-slate-50"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Tooth
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ToothEditor;
