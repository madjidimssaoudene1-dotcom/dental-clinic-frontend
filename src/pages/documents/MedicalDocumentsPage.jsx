import { useEffect, useState } from "react";

import { getPatients } from "../../api/patientApi";

import {
  deleteMedicalDocument,
  getPatientDocuments,
  uploadMedicalDocument,
} from "../../api/medicalDocumentApi";

function MedicalDocumentsPage() {
  // Store the list of patients.
  const [patients, setPatients] = useState([]);

  // Store the currently selected patient.
  const [selectedPatient, setSelectedPatient] = useState("");

  // Store documents belonging to the selected patient.
  const [documents, setDocuments] = useState([]);

  // Loading states.
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingDocuments, setLoadingDocuments] = useState(false);

  // General error message.
  const [error, setError] = useState("");

  // Upload form states.
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  // Delete states.
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  /**
   * Load all patients when the page opens.
   */
  useEffect(() => {
    const loadPatients = async () => {
      try {
        setLoadingPatients(true);
        setError("");

        const data = await getPatients();

        setPatients(data.patients || data);
      } catch (error) {
        console.error("Error loading patients:", error);

        setError("Failed to load patients.");
      } finally {
        setLoadingPatients(false);
      }
    };

    loadPatients();
  }, []);

  /**
   * Load documents whenever the selected patient changes.
   */
  useEffect(() => {
    const loadDocuments = async () => {
      if (!selectedPatient) {
        setDocuments([]);
        return;
      }

      try {
        setLoadingDocuments(true);
        setError("");
        setUploadMessage("");

        const data = await getPatientDocuments(selectedPatient);

        setDocuments(data.documents || []);
      } catch (error) {
        console.error("Error loading documents:", error);

        setError("Failed to load patient documents.");
      } finally {
        setLoadingDocuments(false);
      }
    };

    loadDocuments();
  }, [selectedPatient]);

  /**
   * Handle patient selection.
   */
  const handlePatientChange = (event) => {
    setSelectedPatient(event.target.value);

    // Clear upload form when changing patient.
    setTitle("");
    setDescription("");
    setSelectedFile(null);
    setUploadMessage("");
  };

  /**
   * Upload a new medical document.
   */
  const handleUpload = async (event) => {
    event.preventDefault();

    if (!selectedPatient) {
      setUploadMessage("Please select a patient.");
      return;
    }

    if (!title.trim()) {
      setUploadMessage("Please enter a document title.");
      return;
    }

    if (!selectedFile) {
      setUploadMessage("Please select a file.");
      return;
    }

    try {
      setUploading(true);
      setUploadMessage("");
      setError("");

      await uploadMedicalDocument(
        selectedPatient,
        selectedFile,
        title,
        description,
      );

      // Clear the form after successful upload.
      setTitle("");
      setDescription("");
      setSelectedFile(null);

      // Reset the file input.
      event.target.reset();

      setUploadMessage("Medical document uploaded successfully.");

      // Reload the patient's documents.
      const data = await getPatientDocuments(selectedPatient);

      setDocuments(data.documents || []);
    } catch (error) {
      console.error("Error uploading document:", error);

      setUploadMessage(
        error.response?.data?.message || "Failed to upload medical document.",
      );
    } finally {
      setUploading(false);
    }
  };

  /**
   * Delete a medical document.
   */
  const handleDelete = async () => {
    if (!documentToDelete) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await deleteMedicalDocument(documentToDelete._id);

      // Remove the deleted document from the list.
      setDocuments((currentDocuments) =>
        currentDocuments.filter(
          (document) => document._id !== documentToDelete._id,
        ),
      );

      // Close the confirmation dialog.
      setDocumentToDelete(null);
    } catch (error) {
      console.error("Error deleting document:", error);

      setError(
        error.response?.data?.message || "Failed to delete medical document.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Medical Documents</h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage medical files and documents for your patients.
        </p>
      </div>

      {/* Patient selector */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <label
          htmlFor="patient"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Select Patient
        </label>

        <select
          id="patient"
          value={selectedPatient}
          onChange={handlePatientChange}
          disabled={loadingPatients}
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 md:max-w-xl"
        >
          <option value="">
            {loadingPatients ? "Loading patients..." : "Select a patient"}
          </option>

          {patients.map((patient) => (
            <option key={patient._id} value={patient._id}>
              {patient.firstName} {patient.lastName}
            </option>
          ))}
        </select>
      </div>

      {/* General error message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Upload document form */}
      {selectedPatient && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Upload Medical Document
            </h2>

            <p className="text-sm text-slate-500">
              Upload an X-ray, medical report, image, or PDF.
            </p>
          </div>

          <form onSubmit={handleUpload} className="space-y-4">
            {/* Document title */}
            <div>
              <label
                htmlFor="document-title"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Document Title
              </label>

              <input
                id="document-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Example: Dental X-Ray"
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="document-description"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Description
              </label>

              <textarea
                id="document-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Optional description"
                rows="3"
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>

            {/* File */}
            <div>
              <label
                htmlFor="medical-file"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                File
              </label>

              <input
                id="medical-file"
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(event) =>
                  setSelectedFile(event.target.files[0] || null)
                }
                className="block w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-2.5 file:text-sm file:font-medium"
              />

              <p className="mt-1 text-xs text-slate-500">
                JPG, PNG or PDF — maximum 5 MB.
              </p>
            </div>

            {/* Upload message */}
            {uploadMessage && (
              <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                {uploadMessage}
              </div>
            )}

            {/* Upload button */}
            <button
              type="submit"
              disabled={uploading}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Document"}
            </button>
          </form>
        </div>
      )}

      {/* Documents section */}
      {selectedPatient && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-800">
              Patient Documents
            </h2>

            <p className="text-sm text-slate-500">
              {loadingDocuments
                ? "Loading documents..."
                : `${documents.length} document(s) found`}
            </p>
          </div>

          {/* Loading state */}
          {loadingDocuments && (
            <div className="rounded-lg bg-slate-50 p-6 text-center">
              <p className="text-sm text-slate-500">Loading documents...</p>
            </div>
          )}

          {/* Empty state */}
          {!loadingDocuments && documents.length === 0 && (
            <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
              <p className="text-slate-500">
                No medical documents found for this patient.
              </p>
            </div>
          )}

          {/* Documents list */}
          {!loadingDocuments && documents.length > 0 && (
            <div className="space-y-3">
              {documents.map((document) => (
                <div
                  key={document._id}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    {/* Document information */}
                    <div className="min-w-0">
                      <h3 className="font-medium text-slate-800">
                        {document.title}
                      </h3>

                      {document.description && (
                        <p className="mt-1 text-sm text-slate-500">
                          {document.description}
                        </p>
                      )}

                      {/* File information */}
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span>📄 {document.originalName}</span>

                        <span>📁 {document.fileType}</span>

                        <span>
                          📦 {(document.fileSize / 1024 / 1024).toFixed(2)} MB
                        </span>

                        <span>
                          📅 {new Date(document.createdAt).toLocaleDateString()}
                        </span>

                        {document.uploadedBy && (
                          <span>
                            👤{" "}
                            {document.uploadedBy.name ||
                              document.uploadedBy.email}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {/* Open document */}
                      <a
                        href={`${import.meta.env.VITE_API_URL.replace(
                          "/api",
                          "",
                        )}/${document.filePath.replace(/\\/g, "/")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                      >
                        Open
                      </a>

                      {/* Delete document */}
                      <button
                        type="button"
                        onClick={() => setDocumentToDelete(document)}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete confirmation modal */}
      {documentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-800">
              Delete Medical Document
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-medium">{documentToDelete.title}</span>?
            </p>

            <p className="mt-2 text-xs text-slate-500">
              This will permanently delete the document and its stored file.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDocumentToDelete(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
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

export default MedicalDocumentsPage;
