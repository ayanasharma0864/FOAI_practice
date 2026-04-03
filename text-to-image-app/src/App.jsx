import { useState } from 'react';
import './App.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setGeneratedImage(null);
    setError(null);

    try {
      const token = import.meta.env.VITE_HF_API_TOKEN;
      const headers = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(
        "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0",
        {
          headers: headers,
          method: "POST",
          body: JSON.stringify({ inputs: prompt }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to generate image: ${response.status} ${response.statusText}`);
      }

      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);
      setGeneratedImage(imageUrl);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred while generating the image.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      <div className="generator-card fadeInUp">
        <header className="header">
          <div className="brand-badge">✨ AI Image Studio</div>
          <h1>Bring your ideas to life</h1>
          <p>Harness the power of AI to instantly generate high-quality images from text descriptions.</p>
        </header>

        <form className="input-section" onSubmit={handleGenerate}>
          <div className="input-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city with flying cars at sunset..."
              disabled={isGenerating}
              className="prompt-input"
            />
          </div>
          <button 
            type="submit" 
            className={`generate-btn ${isGenerating ? 'generating' : ''}`}
            disabled={isGenerating || !prompt.trim()}
          >
            {isGenerating ? (
              <>
                <span className="loader"></span>
                Generating...
              </>
            ) : (
              <>
                Generate Art
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </>
            )}
          </button>
        </form>

        <div className="display-section">
          {(!generatedImage && !isGenerating && !error) && (
            <div className="empty-state">
              <div className="icon-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
              </div>
              <h3>Ready to create</h3>
              <p>Your masterpiece will appear exactly here</p>
            </div>
          )}

          {isGenerating && (
            <div className="loading-state">
              <div className="spinner-wrapper">
                <div className="spinner"></div>
              </div>
              <h3>Dreaming up your vision...</h3>
              <p>This usually takes 5-10 seconds</p>
            </div>
          )}

          {error && !isGenerating && (
            <div className="error-state">
              <div className="icon-wrapper error">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <h3>Something went wrong</h3>
              <p>{error}</p>
            </div>
          )}

          {generatedImage && !isGenerating && (
            <div className="image-container animate-in">
              <img src={generatedImage} alt={`Generated image for: ${prompt}`} className="result-image" />
              <div className="image-overlay">
                <button className="icon-btn" onClick={() => {
                  const link = document.createElement('a');
                  link.href = generatedImage;
                  link.download = `ai-art-${Date.now()}.png`;
                  link.click();
                }} title="Download Image">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
