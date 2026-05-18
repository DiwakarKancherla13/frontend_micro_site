import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import {
  getMir,
  uploadMirDocuments,
  deleteMirDocument,
  getMirDocumentViewUrl,
  MIRResponse,
} from '../api/mirApi';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const MIRPage: React.FC = () => {
  const { loan_id } = useParams<{ loan_id: string }>();
  const { role } = useAuth();

  const [mir, setMir] = useState<MIRResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMir = () => {
    if (!loan_id) return;
    setLoading(true);
    getMir(loan_id)
      .then((res) => setMir(res.data))
      .catch(() => toast.error('Failed to load MIR data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loan_id]);

  // Fetch document as a blob and open inline in a new tab (avoids forced download from server)
  const handlePreview = async (docId: string) => {
    try {
      const response = await axios.get(getMirDocumentViewUrl(docId), { responseType: 'blob' });
      const blob = response.data as Blob;
      // Detect MIME from response; fall back to Content-Type header or octet-stream
      const contentType = (response.headers['content-type'] as string) || blob.type || 'application/octet-stream';
      const inlineBlob = new Blob([blob], { type: contentType });
      const url = URL.createObjectURL(inlineBlob);
      const win = window.open(url, '_blank');
      // Revoke the object URL after the tab has had time to load
      if (win) {
        win.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
      } else {
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
    } catch {
      toast.error('Failed to load document preview');
    }
  };

  // Admin: upload files via backend multipart endpoint
  const handleUpload = async () => {
    if (!loan_id || uploadFiles.length === 0) return;
    setUploading(true);
    try {
      await uploadMirDocuments(loan_id, uploadFiles);
      toast.success(`${uploadFiles.length} file(s) uploaded successfully`);
      setUploadFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchMir();
    } catch {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Admin: delete a single document
  const handleDelete = async (docId: string) => {
    if (!loan_id) return;
    if (!window.confirm('Delete this document? This cannot be undone.')) return;
    try {
      await deleteMirDocument(loan_id, docId);
      toast.success('Document deleted');
      fetchMir();
    } catch {
      toast.error('Failed to delete document');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" message="Loading MIR documents…" />
      </div>
    );
  }

  if (!mir) return <p className="text-center text-gray-500 py-20">MIR data not found.</p>;

  return (
    <div>
      {/* Header */}
      <div className="mb-6 border-l-4 border-usb-navy pl-4">
        <h1 className="text-2xl font-bold text-usb-navy">MIR – Document Viewer</h1>
        <p className="text-sm text-gray-500 mt-1">Loan ID: {mir.loan_id}</p>
      </div>

      {/* Upload section — admin only */}
      {role === 'admin' && (
        <div className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5 mb-6">
          <h2 className="text-sm font-semibold text-usb-navy mb-3 uppercase tracking-wide">
            Upload Documents
          </h2>
          <div className="flex items-center gap-3 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setUploadFiles(Array.from(e.target.files ?? []))}
              className="text-sm text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-usb-navy file:text-white file:font-medium file:text-xs cursor-pointer"
            />
            <button
              onClick={handleUpload}
              disabled={uploadFiles.length === 0 || uploading}
              className="bg-usb-navy text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap flex items-center gap-2"
            >
              {uploading && (
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {uploading ? 'Uploading…' : 'Upload'}
            </button>
          </div>
          {uploadFiles.length > 0 && (
            <p className="mt-2 text-xs text-gray-500">
              {uploadFiles.length} file{uploadFiles.length !== 1 ? 's' : ''} selected:{' '}
              {uploadFiles.map((f) => f.name).join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Document cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {mir.documents.map((doc) => (
          <div
            key={doc.Doc_Id}
            className="bg-white rounded-xl shadow-sm border border-[#E2E8F0] p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-semibold text-usb-navy uppercase tracking-wide">
                  {doc.Doc_Type}
                </p>
                <p className="font-mono text-xs text-gray-500 mt-0.5">{doc.Doc_Id}</p>
              </div>
              <span className="bg-usb-lightblue text-usb-navy text-xs font-semibold px-2 py-0.5 rounded-full">
                {doc.Page_Count} pages
              </span>
            </div>

            <dl className="text-sm space-y-1 mb-4">
              <div className="flex gap-2">
                <dt className="text-gray-500 w-24 shrink-0">Received</dt>
                <dd className="text-gray-700">
                  {doc.Document_Received_Time
                    ? new Date(doc.Document_Received_Time).toLocaleString()
                    : '—'}
                </dd>
              </div>
            
            </dl>

            <div className="flex gap-2">
              <button
                onClick={() => handlePreview(doc.Doc_Id)}
                className="flex-1 bg-usb-navy text-white text-sm font-semibold py-2 rounded-lg hover:bg-blue-900 transition-colors flex items-center justify-center gap-2"
              >
                <FontAwesomeIcon icon={faEye} />
                Preview
              </button>
              {role === 'admin' && (
                <button
                  onClick={() => handleDelete(doc.Doc_Id)}
                  title="Delete document"
                  className="bg-red-50 text-red-600 border border-red-200 text-sm font-semibold px-3 py-2 rounded-lg hover:bg-red-100 transition-colors"
                >
                  🗑
                </button>
              )}
            </div>
          </div>
        ))}
        {mir.documents.length === 0 && (
          <p className="text-gray-400 col-span-3 text-center py-12">
            {role === 'admin'
              ? 'No documents yet. Upload files above to get started.'
              : 'No documents found for this loan.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default MIRPage;
