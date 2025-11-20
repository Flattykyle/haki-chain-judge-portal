import React, { useState } from 'react';
import './App.css';
import { supabase } from './supabase';
import CryptoJS from 'crypto-js';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState(null);

  // Function to handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setResult(null); // Clear previous results
    }
  };

  // Function to create hash from file
  const createHashFromFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target.result.split(',')[1];
        const hash = CryptoJS.SHA256(base64).toString();
        resolve(hash);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Function to verify evidence
  const verifyEvidence = async () => {
    if (!selectedFile) {
      alert('Please select a file first!');
      return;
    }

    setIsVerifying(true);

    try {
      // Step 1: Calculate hash of uploaded file
      const uploadedHash = await createHashFromFile(selectedFile);

      // Step 2: Search database for matching hash
      const { data, error } = await supabase
        .from('evidence_registry')
        .select('*')
        .eq('evidence_hash', uploadedHash);

      if (error) throw error;

      // Step 3: Prepare result
      if (data.length === 0) {
        // No match found
        setResult({
          status: 'INVALID',
          message: 'This evidence is NOT in the registry or has been tampered with!',
          color: '#f44336',
          icon: '❌',
        });
      } else {
        // Match found!
        const evidence = data[0];
        setResult({
          status: 'VERIFIED',
          message: 'Evidence is AUTHENTIC and has not been tampered with!',
          color: '#4CAF50',
          icon: '✅',
          details: {
            caseNumber: evidence.case_number,
            officer: evidence.officer_name,
            officerId: evidence.officer_id,
            captureDate: new Date(evidence.created_at).toLocaleString(),
            location: `${evidence.location_lat.toFixed(6)}, ${evidence.location_lng.toFixed(6)}`,
            hash: evidence.evidence_hash,
          },
        });
      }
    } catch (error) {
      alert('Verification failed: ' + error.message);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="App">
      {/* Header */}
      <header className="App-header">
        <h1>🇰🇪 HAKI CHAIN</h1>
        <p>Evidence Verification Portal for Kenyan Courts</p>
      </header>

      {/* Main Content */}
      <div className="container">
        <div className="card">
          <h2>Verify Evidence Authenticity</h2>
          <p className="subtitle">
            Upload evidence file to check if it matches the cryptographic record
          </p>

          {/* File Upload */}
          <div className="upload-section">
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleFileSelect}
              id="file-input"
              className="file-input"
            />
            <label htmlFor="file-input" className="file-label">
              📁 Choose Evidence File
            </label>
            {selectedFile && (
              <p className="file-name">Selected: {selectedFile.name}</p>
            )}
          </div>

          {/* Verify Button */}
          <button
            onClick={verifyEvidence}
            disabled={!selectedFile || isVerifying}
            className="verify-button"
          >
            {isVerifying ? '⏳ Verifying...' : '🔍 Verify Evidence'}
          </button>

          {/* Results */}
          {result && (
            <div
              className="result-box"
              style={{ backgroundColor: result.color + '20', borderColor: result.color }}
            >
              <div className="result-header">
                <span className="result-icon">{result.icon}</span>
                <h3 style={{ color: result.color }}>{result.status}</h3>
              </div>
              <p className="result-message">{result.message}</p>

              {/* Show details if verified */}
              {result.details && (
                <div className="details">
                  <h4>Evidence Details:</h4>
                  <table>
                    <tbody>
                      <tr>
                        <td><strong>Case Number:</strong></td>
                        <td>{result.details.caseNumber}</td>
                      </tr>
                      <tr>
                        <td><strong>Captured By:</strong></td>
                        <td>{result.details.officer} (ID: {result.details.officerId})</td>
                      </tr>
                      <tr>
                        <td><strong>Capture Date:</strong></td>
                        <td>{result.details.captureDate}</td>
                      </tr>
                      <tr>
                        <td><strong>Location:</strong></td>
                        <td>{result.details.location}</td>
                      </tr>
                      <tr>
                        <td><strong>Hash (Fingerprint):</strong></td>
                        <td className="hash">{result.details.hash}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="info-section">
          <h3>How It Works:</h3>
          <div className="steps">
            <div className="step">
              <span className="step-number">1</span>
              <p>Upload the evidence file you received from the prosecutor</p>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <p>System calculates cryptographic fingerprint (hash) of the file</p>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <p>System searches the evidence registry for matching fingerprint</p>
            </div>
            <div className="step">
              <span className="step-number">4</span>
              <p>If match found: Evidence is authentic. If not: Evidence was tampered!</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>Built for Kenya's Justice System | Powered by Cryptographic Security</p>
      </footer>
    </div>
  );
}

export default App;