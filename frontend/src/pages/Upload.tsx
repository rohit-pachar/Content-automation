import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, HardDrive, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAccounts } from '../hooks/useAccounts';
import FileDropzone from '../components/FileDropzone';
import DrivePicker from '../components/DrivePicker';
import ScheduleForm from '../components/ScheduleForm';
import { uploadPost, drivePost } from '../api/posts';

type TabType = 'local' | 'drive';

export default function Upload() {
  const navigate = useNavigate();
  const { accounts } = useAccounts();
  const [activeTab, setActiveTab] = useState<TabType>('local');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Local upload state
  const [file, setFile] = useState<File | null>(null);

  // Drive state
  const [driveFileId, setDriveFileId] = useState('');
  const [driveAccessToken, setDriveAccessToken] = useState('');

  const handleLocalSubmit = async (data: {
    caption: string;
    accountIds: string[];
    scheduledAt?: string;
  }) => {
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a video file.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await uploadPost(file, data.caption, data.accountIds, data.scheduledAt);
      setMessage({ type: 'success', text: 'Post uploaded successfully!' });
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Upload failed. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDriveSubmit = async (data: {
    caption: string;
    accountIds: string[];
    scheduledAt?: string;
  }) => {
    if (!driveFileId.trim()) {
      setMessage({ type: 'error', text: 'Please enter a Google Drive file ID.' });
      return;
    }
    if (!driveAccessToken.trim()) {
      setMessage({ type: 'error', text: 'Please enter an access token.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await drivePost(
        driveFileId,
        driveAccessToken,
        data.caption,
        data.accountIds,
        data.scheduledAt
      );
      setMessage({
        type: 'success',
        text: 'Post created from Google Drive successfully!',
      });
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Import failed. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Upload Content</h1>
        <p className="text-sm text-gray-500 mt-1">
          Upload a video from your device or import from Google Drive
        </p>
      </div>

      {/* Status message */}
      {message && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            setActiveTab('local');
            setMessage(null);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'local'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          Local Upload
        </button>
        <button
          onClick={() => {
            setActiveTab('drive');
            setMessage(null);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'drive'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          <HardDrive className="w-4 h-4" />
          Google Drive
        </button>
      </div>

      {/* Tab content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
        {activeTab === 'local' ? (
          <>
            <FileDropzone file={file} onFileSelected={setFile} />
            <ScheduleForm
              accounts={accounts}
              loading={submitting}
              onSubmit={handleLocalSubmit}
            />
          </>
        ) : (
          <>
            <DrivePicker
              fileId={driveFileId}
              accessToken={driveAccessToken}
              onFileIdChange={setDriveFileId}
              onAccessTokenChange={setDriveAccessToken}
            />
            <ScheduleForm
              accounts={accounts}
              loading={submitting}
              onSubmit={handleDriveSubmit}
            />
          </>
        )}
      </div>
    </div>
  );
}
