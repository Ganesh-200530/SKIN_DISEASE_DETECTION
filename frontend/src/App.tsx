import React, { useState, useRef, useCallback } from 'react';
import { Upload, AlertCircle, Camera, ImageIcon, Mic, Volume2 } from 'lucide-react';
import Webcam from 'react-webcam';

interface PredictionResult {
  disease: string;
  accuracy: number;
  imageUrl: string;
}

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isWebcam, setIsWebcam] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const webcamRef = useRef<Webcam>(null);

  // Function to speak the result
  const speak = (text: string) => {
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file');
        return;
      }
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setError(null);
      setIsWebcam(false);
    }
  };

  // Capture image from webcam
  const captureWebcam = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setPreview(imageSrc);
        // Convert base64 to blob
        fetch(imageSrc)
          .then((res) => res.blob())
          .then((blob) => {
            setSelectedFile(new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' }));
          });
      }
    }
  }, [webcamRef]);

  // Handle form submission
  const handleSubmit = async () => {
    if (!selectedFile) {
      setError('Please select an image or capture from webcam');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://localhost:5000/uploaded', {
        method: 'POST',
        body: formData,
      });
      console.log("response", response);
      if (!response.ok) {
        throw new Error('Failed to process image');
      }

      const data = await response.json();
      const resultData = {
        disease: data.predictions,
        accuracy: data.acc,
        imageUrl: `http://localhost:5000/static/data/${data.imageUrl}`,
      };
      setResult(resultData);

      // Speak the result
      speak(`I detected ${resultData.disease} with ${resultData.accuracy.toFixed(1)}% confidence`);
    } catch (err) {
      console.error(err);
      setError('Failed to process image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 animate-gradient-x">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl font-bold text-gray-800 mb-4 hover:scale-105 transition-transform">
            Skin Disease Classifier
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Upload a photo or use your webcam to get an instant AI-powered diagnosis.
            Our advanced model can detect various skin conditions with high accuracy.
          </p>
        </header>

        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-8 transform hover:shadow-2xl transition-all duration-300">
          <div className="flex gap-4 mb-8 justify-center">
            <button
              onClick={() => setIsWebcam(false)}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${!isWebcam
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              <ImageIcon className="w-5 h-5" />
              Upload Image
            </button>
            <button
              onClick={() => setIsWebcam(true)}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${isWebcam
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              <Camera className="w-5 h-5" />
              Use Webcam
            </button>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-center w-full">
              {isWebcam ? (
                <div className="relative w-full max-w-lg mx-auto">
                  <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full rounded-lg shadow-md"
                  />
                  <button
                    onClick={captureWebcam}
                    className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Camera className="w-5 h-5" />
                    Capture
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all hover:border-blue-300">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Preview"
                        className="max-h-52 object-contain mb-4 rounded-lg shadow-md"
                      />
                    ) : (
                      <>
                        <Upload className="w-12 h-12 text-gray-400 mb-4 animate-bounce" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">PNG, JPG, JPEG (MAX. 800x400px)</p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileChange}
                    accept="image/*"
                  />
                </label>
              )}
            </div>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 rounded-lg flex items-center text-red-800 animate-shake">
              <AlertCircle className="w-5 h-5 mr-2" />
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!selectedFile || loading}
            className={`w-full py-3 px-4 rounded-lg flex items-center justify-center text-white font-medium transition-all duration-300 transform hover:scale-105 ${!selectedFile || loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
              }`}
          >
            {loading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                Processing...
              </div>
            ) : (
              <>
                <Upload className="w-5 h-5 mr-2" />
                Analyze Image
              </>
            )}
          </button>

          {result && (
            <div className="mt-8 p-6 bg-gray-50 rounded-lg animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Analysis Results</h2>
                <button
                  onClick={() => speak(`I detected ${result.disease} with ${result.accuracy.toFixed(1)}% confidence`)}
                  className="p-2 rounded-full hover:bg-gray-200 transition-colors"
                  title="Read Result"
                >
                  {isSpeaking ? (
                    <Volume2 className="w-6 h-6 text-blue-600 animate-pulse" />
                  ) : (
                    <Mic className="w-6 h-6 text-gray-600" />
                  )}
                </button>
              </div>
              <div className="space-y-4">
                <div className="transform hover:scale-105 transition-transform">
                  <p className="text-gray-600 mb-1">Detected Condition:</p>
                  <p className="font-medium text-gray-900">{result.disease}</p>
                </div>
                <div className="transform hover:scale-105 transition-transform">
                  <p className="text-gray-600 mb-1">Confidence Level:</p>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${result.accuracy}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {result.accuracy.toFixed(2)}% confidence
                  </p>
                </div>
                <div className="transform hover:scale-105 transition-transform">
                  <img
                    src={result.imageUrl}
                    alt="Uploaded"
                    className="max-h-52 object-contain mb-4 rounded-lg shadow-md"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="mt-12 text-center text-gray-500 text-sm animate-fade-in">
          <p>
            This tool is for educational purposes only. Always consult a healthcare
            professional for medical advice.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;