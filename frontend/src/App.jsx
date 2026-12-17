import { useState, useRef } from 'react';
import UploadView from './components/UploadView';
import PortfolioPreview from './components/PortfolioPreview';

export default function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  const startStepAnimation = () => {
    clearTimers();
    setActiveStep(0);
    timersRef.current.push(setTimeout(() => setActiveStep(1), 450));
    timersRef.current.push(setTimeout(() => setActiveStep(2), 1100));
    timersRef.current.push(setTimeout(() => setActiveStep(3), 2200));
  };

  const handleRequest = async (fetchFn) => {
    setError('');
    setIsProcessing(true);
    startStepAnimation();

    const controller = new AbortController();
    const requestTimeout = setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetchFn(controller.signal);
      clearTimeout(requestTimeout);
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to process resume.');
      }

      clearTimers();
      setActiveStep(4);
      setTimeout(() => {
        setResult(payload);
        setIsProcessing(false);
      }, 250);
    } catch (err) {
      clearTimeout(requestTimeout);
      clearTimers();
      setIsProcessing(false);
      setError(
        err.name === 'AbortError'
          ? 'Request timed out. Please try again.'
          : err.message || 'An unexpected error occurred while processing the resume.'
      );
    }
  };

  const handleFileSelect = (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    handleRequest((signal) =>
      fetch('/api/parse-resume', {
        method: 'POST',
        body: formData,
        signal,
      })
    );
  };

  const handleDriveUrlSubmit = (url) => {
    handleRequest((signal) =>
      fetch('/api/parse-resume-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
        signal,
      })
    );
  };

  const handleTrySample = () => {
    handleRequest((signal) =>
      fetch('/api/sample-resume', {
        method: 'POST',
        signal,
      })
    );
  };

  const handleReset = () => {
    setResult(null);
    setError('');
    setActiveStep(0);
  };

  if (result) {
    return <PortfolioPreview result={result} onUpdateResult={setResult} onReset={handleReset} />;
  }

  return (
    <UploadView
      onFileSelect={handleFileSelect}
      onDriveUrlSubmit={handleDriveUrlSubmit}
      onTrySample={handleTrySample}
      isProcessing={isProcessing}
      activeStep={activeStep}
      error={error}
    />
  );
}
