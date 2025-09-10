import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const OcrPage = () => {
  const [file, setFile] = useState(null);
  const [latestResult, setLatestResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [error, setError] = useState('');

  const { userInfo } = useSelector((state) => state.auth);

  const fetchHistory = async () => {
    setIsHistoryLoading(true);
    const config = {
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    try {
      const { data } = await axios.get('/api/documents', config);
      setHistory(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not fetch history.');
    } finally {
      setIsHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setIsLoading(true);
    setError('');
    setLatestResult(null);

    const formData = new FormData();
    formData.append('document', file);

    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    try {
      const { data } = await axios.post('/api/documents/process', formData, config);
      setLatestResult(data);
      fetchHistory();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An unknown error occurred during processing.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6 text-center">Document Processing</h1>

      {/* Upload Card */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Upload New Document</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select a Document (PDF, PNG, JPG)
            </label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
                Processing...
              </>
            ) : (
              'Process Document'
            )}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>
      )}

      {/* Latest Result */}
      {latestResult && (
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h3 className="text-lg font-bold mb-4">
            Latest Result: {latestResult.originalFilename}
          </h3>
          <div className="mb-4">
            <h4 className="font-semibold">Summary</h4>
            <p className="whitespace-pre-wrap text-gray-700">{latestResult.summary}</p>
          </div>
          <div className="mb-4">
            <h4 className="font-semibold">Extracted Text (OCR)</h4>
            <pre className="max-h-48 overflow-y-auto bg-gray-100 p-3 rounded-lg text-sm text-gray-800">
              {latestResult.extractedText}
            </pre>
          </div>
          {latestResult.processedImage && (
            <div>
              <h4 className="font-semibold mb-2">OCR Boundary Boxes</h4>
              <img
                src={`data:image/png;base64,${latestResult.processedImage}`}
                alt="Processed document with OCR boxes"
                className="w-full rounded-lg border"
              />
            </div>
          )}
        </div>
      )}

      {/* History */}
      <h2 className="text-2xl font-bold mb-4">Processing History</h2>
      {isHistoryLoading ? (
        <div className="flex justify-center">
          <svg
            className="animate-spin h-6 w-6 text-indigo-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            ></path>
          </svg>
        </div>
      ) : history.length === 0 ? (
        <div className="p-4 bg-blue-100 text-blue-700 rounded-lg">
          No processing history found.
        </div>
      ) : (
        <ul className="space-y-3">
          {history.map((item) => (
            <li
              key={item._id}
              className="p-4 bg-white shadow rounded-lg border"
            >
              <strong>{item.originalFilename}</strong>{' '}
              <span className="text-sm text-gray-500">
                (Processed on: {new Date(item.createdAt).toLocaleDateString()})
              </span>
              <p className="mt-2 text-gray-700">
                <strong>Summary:</strong> {item.summary}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default OcrPage;
