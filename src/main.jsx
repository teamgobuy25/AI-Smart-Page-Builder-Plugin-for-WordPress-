import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom/client';

async function generateLayout(prompt) {
  const apiUrl = 'http://127.0.0.1:5000/api/blueprint/generate';

  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    let errorText = '';
    try { errorText = await res.text(); } catch {}
    throw new Error(`HTTP ${res.status}: ${errorText || ''}`);
  }

  const data = await res.json();
  return data;
}

const AIBlueprintBuilder = () => {
  const [prompt, setPrompt] = useState('');
  const [htmlCode, setHtmlCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const iframeRef = useRef(null);

  const handleGenerate = useCallback(async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const result = await generateLayout(prompt);

      if (!result || !result.code) {
        setError('No HTML code returned from server');
        setHtmlCode(null);
        return;
      }

      setHtmlCode(result.code);
    } catch (err) {
      console.error("Generate error:", err);
      setError(err.message || 'Connection failed');
      setHtmlCode(null);
    } finally {
      setLoading(false);
    }
  }, [prompt]);

  // Recalculates canvas content viewport heights dynamically with strict null checks
  const adjustIframeHeight = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;

    try {
      if (isMaximized) {
        iframe.style.height = 'calc(85vh - 60px)';
      } else {
        // Reset height before reading scrollHeight to capture size decreases
        iframe.style.height = '500px';
        const doc = iframe.contentWindow.document;
        if (doc && doc.body) {
          const height = doc.body.scrollHeight;
          iframe.style.height = `${height + 40}px`;
        }
      }
    } catch (e) {
      console.warn("Could not adjust iframe height yet:", e);
    }
  }, [isMaximized]);

  // Handle cross-browser height recalculation events safely
  useEffect(() => {
    if (!htmlCode) return;
    
    const iframe = iframeRef.current;
    if (!iframe) return;

    iframe.addEventListener('load', adjustIframeHeight);
    
    // Safely delay execution by 50ms to guarantee DOM layout has calculated
    const timer = setTimeout(adjustIframeHeight, 50);

    return () => {
      if (iframe) iframe.removeEventListener('load', adjustIframeHeight);
      clearTimeout(timer);
    };
  }, [htmlCode, adjustIframeHeight]);

  const canvasWrapperStyle = isMaximized 
    ? {
        position: 'fixed',
        top: '5%',
        left: '5%',
        width: '90vw',
        height: '85vh',
        zIndex: 99999,
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
      }
    : {
        maxWidth: '1000px',
        margin: '0 auto',
        border: '1px solid #ddd',
        background: '#fff',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
      };

  return (
    <div style={{ display: 'flex', height: '85vh', fontFamily: 'sans-serif', background: '#f9f9f9', position: 'relative', width: '100%' }}>
      
      {isMaximized && (
        <div 
          onClick={() => setIsMaximized(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 99998,
            transition: 'opacity 0.2s ease'
          }}
        />
      )}

      {/* SIDEBAR PANEL */}
      <div style={{ width: 340, padding: 20, borderRight: '1px solid #ddd', background: '#fff', boxSizing: 'border-box', flexShrink: 0 }}>
        <h2 style={{ fontSize: 20, marginBottom: 20, marginTop: 0 }}>AI Blueprint Builder</h2>
        <form onSubmit={handleGenerate}>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your website..."
            style={{ width: '100%', height: 140, padding: 12, borderRadius: 6, border: '1px solid #ccc', boxSizing: 'border-box', resize: 'none' }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', marginTop: 12, padding: 12, background: '#0073aa', color: '#fff', border: 0, borderRadius: 6, fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Generating Layout...' : 'Generate Blueprint'}
          </button>
        </form>
        {error && <div style={{ marginTop: 12, color: '#dc3232', fontSize: 14, fontWeight: '500' }}>{error}</div>}
      </div>

      {/* CANVAS DRAWING AREA */}
      <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
        {!htmlCode ? (
          error
            ? <div style={{ color: "#dc3232", textAlign: "center", marginTop: 40 }}>{error}</div>
            : <div style={{ opacity: 0.5, textAlign: "center", marginTop: 40 }}>Enter a prompt in the sidebar to generate a live HTML layout.</div>
        ) : (
          <div style={canvasWrapperStyle}>
            
            {/* TOOLBAR CONTROLS */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 20px',
              background: '#f1f5f9',
              borderBottom: '1px solid #e2e8f0',
              flexShrink: 0
            }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>
                {isMaximized ? 'Immersive Full Preview Mode' : 'Live Canvas Preview'}
              </span>
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                type="button"
                title={isMaximized ? "Minimize Canvas" : "Maximize Canvas"}
                style={{
                  background: 'none',
                  cursor: 'pointer',
                  padding: 6,
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#fff',
                  border: '1px solid #cbd5e1',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                }}
              >
                {isMaximized ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="4 14 10 14 10 20"></polyline>
                    <polyline points="20 10 14 10 14 4"></polyline>
                    <line x1="14" y1="10" x2="21" y2="3"></line>
                    <line x1="10" y1="14" x2="3" y2="21"></line>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <polyline points="9 21 3 21 3 15"></polyline>
                    <line x1="21" y1="3" x2="14" y2="10"></line>
                    <line x1="3" y1="21" x2="10" y2="14"></line>
                  </svg>
                )}
              </button>
            </div>

            {/* PREVIEW CONTAINER WINDOW */}
            <iframe
              ref={iframeRef}
              srcDoc={htmlCode}
              title="Preview Canvas"
              sandbox="allow-scripts"
              style={{
                width: '100%',
                border: 'none',
                display: 'block',
                flex: 1,
                background: '#fff'
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const root = document.getElementById('aib-dashboard-root');
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <AIBlueprintBuilder />
    </React.StrictMode>
  );
}
