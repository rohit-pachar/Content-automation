import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, X } from 'lucide-react';

interface FileDropzoneProps {
  file: File | null;
  onFileSelected: (file: File | null) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export default function FileDropzone({ file, onFileSelected }: FileDropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFileSelected(acceptedFiles[0]);
      }
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/mp4': ['.mp4'],
      'video/quicktime': ['.mov'],
      'video/webm': ['.webm'],
    },
    maxFiles: 1,
    multiple: false,
  });

  if (file) {
    return (
      <div className="border-2 border-gray-200 rounded-xl p-6 bg-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center shrink-0">
            <File className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {file.name}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatFileSize(file.size)}
            </p>
          </div>
          <button
            onClick={() => onFileSelected(null)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Remove file"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
        isDragActive
          ? 'border-indigo-500 bg-indigo-50'
          : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
      }`}
    >
      <input {...getInputProps()} />
      <UploadCloud
        className={`w-10 h-10 mx-auto mb-3 ${
          isDragActive ? 'text-indigo-500' : 'text-gray-400'
        }`}
      />
      {isDragActive ? (
        <p className="text-sm text-indigo-600 font-medium">Drop the video here...</p>
      ) : (
        <>
          <p className="text-sm text-gray-700 font-medium">
            Drag & drop a video file here, or click to select
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Supports MP4, MOV, and WebM
          </p>
        </>
      )}
    </div>
  );
}
