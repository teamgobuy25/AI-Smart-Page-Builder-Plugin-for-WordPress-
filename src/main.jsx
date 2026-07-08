import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom/client';

async function generateLayout(prompt, siteType) {
  const apiUrl = 'http://127.0.0.1:5000/api/blueprint/generate';

  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, siteType }), // Sends both the prompt and chosen template down the line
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
  const [selectedType, setSelectedType] = useState(null);
  const [htmlCode, setHtmlCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const iframeRef = useRef(null);

  // Predefined grid selections
  const siteTemplates = [
    { id: 'landing', name: 'Landing Page', icon: '🎯', desc: 'High-converting modern product landing layouts.' },
    { id: 'ecommerce', name: 'E-commerce', icon: '🛍️', desc: 'Storefront grids with modern card galleries.' },
    { id: 'hotel', name: 'Hotel Website', icon: '🏨', desc: 'Luxury resort hero setups and booking grids.' },
    { id: 'school', name: 'School Webpage', icon: '🎓', desc: 'Academic dynamic portal hero panels and highlights.' },
    { id: 'hospital', name: 'Hospital', icon: '🏥', desc: 'Clean medical services layout matrix systems.' },
    { id: 'bank', name: 'Bank', icon: '🏦', desc: 'Secure corporate premium fintech design systems.' },
    { id: 'simple', name: 'Just a Simple Page', icon: '📄', desc: 'Minimalist clean semantic basic structure sections.' }
  ];

  const handleGenerate = useCallback(async (e) => {
    if (e) e.preventDefault();
    if (!selectedType) {
      setError('Please choose a website category type from the grid menu first.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Use fallback descriptions if user hasn't typed a custom prompt override yet
      const finalPrompt = prompt.trim() || `A beautiful premium modern style website layout for a ${selectedType} project.`;
      const result = await generateLayout(finalPrompt, selectedType);

      if (!result || !result.code) {
        setError('No HTML code returned from backend server.');
        setHtmlCode(null);
        return;
      }

      setHtmlCode(result.code);
    } catch (err) {
      console.error("Generate error:", err);
      setError(err.message || 'Connection to Node microservice failed.');
      setHtmlCode(null);
    } finally {
      setLoading(false);
    }
  }, [prompt, selectedType]);

  const adjustIframeHeight = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;

    try {
      if (isMaximized) {
        iframe.style.height = 'calc(90vh - 60px)';
      } else {
        const doc = iframe.contentWindow.document;
        if (doc && doc.body) {
          const height = doc.body.scrollHeight;
          // FIXED: Forces parent canvas viewport frame to at least 70vh high on load
          iframe.style.height = `max(${height + 60}px, 70vh)`;
        }
      }
    } catch (e) {
      console.warn("Frame bounding adjustments delayed:", e);
    }
  }, [isMaximized]);

  useEffect(() => {
    if (!htmlCode) return;
    const iframe = iframeRef.current;
    if (!iframe) return;

    iframe.addEventListener('load', adjustIframeHeight);
    const timer = setTimeout(adjustIframeHeight, 150);

    return () => {
      if (iframe) iframe.removeEventListener('load', adjustIframeHeight);
      clearTimeout(timer);
    };
  }, [htmlCode, adjustIframeHeight]);

  const canvasWrapperStyle = isMaximized 
    ? {
        position: 'fixed',
        top: '5%', left: '5%', width: '90vw', height: '90vh', zIndex: 99999,
        background: '#fff', borderRadius: '16px', display: 'flex', flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)', overflow: 'hidden', transition: 'all 0.3s ease'
      }
    : {
        width: '100%', minHeight: '70vh', border: '1px solid #e2e8f0', background: '#fff',
        borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', transition: 'all 0.3s ease'
      };

  return (
    <div style={{ display: 'flex', height: '92vh', fontFamily: 'system-ui, sans-serif', background: '#f8fafc', width: '100%' }}>
      
      {isMaximized && (
        <div onClick={() => setIsMaximized(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 99998 }} />
      )}

      {/* MODERNIZED SIDEBAR PANEL */}
      <div style={{ width: 360, padding: '32px 24px', borderRight: '1px solid #e2e8f0', background: '#fff', boxSizing: 'border-box', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.025em' }}>Blueprint Workspace</h2>
          <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Configure and review dynamic page models.</p>
        </div>

        {/* Selected Strategy Module Indicator */}
        {selectedType && (
          <div style={{ padding: '10px 14px', background: '#e0e7ff', border: '1px solid #c7d2fe', borderRadius: '8px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: 16 }}>{siteTemplates.find(t => t.id === selectedType)?.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#4338ca' }}>Template Target: {siteTemplates.find(t => t.id === selectedType)?.name}</span>
          </div>
        )}

        <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type custom prompt layout tweaks here (Optional)..."
            style={{ 
              width: '100%', height: '140px', padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1', 
              boxSizing: 'border-box', resize: 'none', fontSize: '14px', color: '#334155', outline: 'none',
              backgroundColor: '#f8fafc', transition: 'all 0.2s ease', fontFamily: 'inherit'
            }}
            onFocus={(e) => e.target.style.border = '1px solid #6366f1'}
            onBlur={(e) => e.target.style.border = '1px solid #cbd5e1'}
          />
          
          <button
            type="submit"
            disabled={loading || !selectedType}
            style={{ 
              width: '100%', marginTop: 16, padding: '14px', 
              background: loading || !selectedType ? '#cbd5e1' : 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)', 
              color: '#fff', border: 0, borderRadius: '12px', fontWeight: 600, fontSize: '14px',
              cursor: loading || !selectedType ? 'not-allowed' : 'pointer', boxShadow: loading || !selectedType ? 'none' : '0 4px 12px rgba(79, 70, 229, 0.25)'
            }}
          >
            {loading ? 'Assembling Canvas Layout...' : 'Run Generation Pipeline'}
          </button>
        </form>
        {error && <div style={{ marginTop: 14, padding: '12px', background: '#fef2f2', border: '1px solid #fee2e2', color: '#b91c1c', borderRadius: '8px', fontSize: '12px' }}>{error}</div>}
      </div>

      {/* CANVAS MAIN VIEWPORT HUB */}
      <div style={{ flex: 1, padding: 32, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        {!htmlCode && !loading ? (
          /* DEFAULT MENU GRID ROUTER CAPTURE VIEW */
          <div style={{ width: '100%', maxWidth: '900px', margin: 'auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <h3 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', margin: '0 0 8px 0' }}>Select Website Canvas Type</h3>
              <p style={{ fontSize: 15, color: '#64748b', margin: 0 }}>Pick a core layout to generate a fully customized homepage framework.</p>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
              {siteTemplates.map((template) => (
                <div
                  key={template.id}
                  onClick={() => {
                    setSelectedType(template.id);
                    // Automatically launch generation on click for snappy user experience
                    setTimeout(() => { setSelectedType(curr => { handleGenerate(); return curr; }); }, 50);
                  }}
                  style={{
                    background: '#fff', padding: '24px', borderRadius: '16px', border: selectedType === template.id ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                    cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.05)'; }}
                >
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}>{template.icon}</div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', margin: '0 0 6px 0' }}>{template.name}</h4>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: 0, lineHeight: '1.4' }}>{template.desc}</p>



                </div>
              ))}
            </div>
          </div>
        ) : loading ? (
          /* WELL-STYLED LOADING SKELETON WITH AT LEAST 70VH HEIGHT BACKGROUND */
          <div style={{ width: '100%', minHeight: '70vh', background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: '14px', fontWeight: 500, color: '#475569' }}>AI is rendering your custom blueprint layout dashboard canvas...</span>
          </div>
        ) : (
          /* PROTOTYPE RUNTIME OUTPUT WITH MANDATORY 70VH CANVAS WRAPPER HEIGHT Baseline */
          <div style={canvasWrapperStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#4338ca', background: '#e0e7ff', padding: '4px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                  {selectedType}
                </span>
                <button 
                  onClick={() => { setHtmlCode(null); setSelectedType(null); }}
                  style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '13px', fontWeight: 500, padding: 0 }}
                >
                  ← Back to Menu
                </button>
              </div>
              <button onClick={() => setIsMaximized(!isMaximized)} type="button" style={{ background: '#fff', cursor: 'pointer', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0' }}>
                {isMaximized ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2.5"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="10" y1="14" x2="3" y2="21"/></svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2.5"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                )}
              </button>
            </div>

            <iframe ref={iframeRef} srcDoc={htmlCode} title="Preview Canvas" sandbox="allow-scripts" style={{ width: '100%', border: 'none', display: 'block', flex: 1, background: '#fff' }} />
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

const root = document.getElementById('aib-dashboard-root');
if (root) { ReactDOM.createRoot(root).render(<React.StrictMode><AIBlueprintBuilder /></React.StrictMode>); }
