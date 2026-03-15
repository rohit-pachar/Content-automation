import { HardDrive } from 'lucide-react';

interface DrivePickerProps {
  fileId: string;
  accessToken: string;
  onFileIdChange: (value: string) => void;
  onAccessTokenChange: (value: string) => void;
}

export default function DrivePicker({
  fileId,
  accessToken,
  onFileIdChange,
  onAccessTokenChange,
}: DrivePickerProps) {
  return (
    <div className="bg-white border-2 border-gray-200 rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
          <HardDrive className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            Google Drive Import
          </h3>
          <p className="text-xs text-gray-500">
            Provide the file ID and access token to import a video
          </p>
        </div>
      </div>

      <div>
        <label
          htmlFor="drive-file-id"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Drive File ID
        </label>
        <input
          id="drive-file-id"
          type="text"
          value={fileId}
          onChange={(e) => onFileIdChange(e.target.value)}
          placeholder="e.g. 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <p className="text-xs text-gray-400 mt-1">
          Find this in the file's sharing URL after /d/
        </p>
      </div>

      <div>
        <label
          htmlFor="drive-access-token"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Access Token
        </label>
        <input
          id="drive-access-token"
          type="text"
          value={accessToken}
          onChange={(e) => onAccessTokenChange(e.target.value)}
          placeholder="OAuth 2.0 access token"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <p className="text-xs text-gray-400 mt-1">
          Obtain this from the Google OAuth 2.0 Playground or your OAuth flow
        </p>
      </div>
    </div>
  );
}
