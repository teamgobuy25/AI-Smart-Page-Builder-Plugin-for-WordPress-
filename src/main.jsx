import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';

const AIBlueprintBuilder = () => {
  const [prompt, setPrompt] = useState('');
  const [layout, setLayout] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateLayout = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);

    // Fetch variables natively from the global WordPress localized settings map
    const ajaxUrl = window.aibSettings?.ajaxUrl || '/wp-admin/admin-ajax.php';
    const nonce = window.aibSettings?.nonce || '';

    const formData = new URLSearchParams();
    formData.append('action', 'aib_generate_layout');
    formData.append('prompt', prompt);
    formData.append('nonce', nonce);

    try {
      const res = await fetch(ajaxUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      });
      const result = await res.json();
      
      if (result.success) {
        setLayout(result.data);
      } else {
        alert(result.data?.message || 'Error processing layout payload.');
      }
    } catch {
      alert('Failed to connect to the WordPress core API gateway.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '85vh', fontFamily: 'sans-serif', backgroundColor: '#f0f2f5', margin: '20px 0 0 0' }}>
      
      {/* Configuration Sidebar */}
      <div style={{ width: '350px', backgroundColor: '#fff', borderRight: '1px solid #e0e0e0', padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px', boxSizing: 'border-box' }}>
        <div>
          <h2 style={{ margin: '0 0 5px 0', fontSize: '20px', color: '#23282d' }}>AI Blueprint</h2>
          <p style={{ color: '#666', fontSize: '13px', margin: 0, lineHeight: '1.4' }}>Describe your ideal layout to synthesize native WordPress block components instantly.</p>
        </div>

        <form onSubmit={handleGenerateLayout} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A minimalist hero banner with a luxury dark background, golden headings, and an e-commerce item grid layout below it..."
            style={{ width: '100%', height: '140px', padding: '12px', border: '1px solid #ccc', borderRadius: '8px', resize: 'none', boxSizing: 'border-box', fontFamily: 'inherit', fontSize: '13px' }}
          />
          <button 
            type="submit" 
            disabled={loading} 
            style={{ padding: '12px', backgroundColor: '#0073aa', color: '#fff', border: 'none', borderRadius: '6px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold', fontSize: '14px', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Synthesizing Blueprint...' : 'Generate Layout Structure'}
          </button>
        </form>
      </div>

      {/* Preview Viewport Canvas */}
      <div style={{ flex: 1, padding: '0 30px', overflowY: 'auto', boxSizing: 'border-box' }}>
        <div style={{ backgroundColor: '#fff', minHeight: '100%', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '40px', boxSizing: 'border-box' }}>
          
          {!layout || !layout.blocks ? (
            <div style={{ textAlign: 'center', color: '#aaa', marginTop: '150px' }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>📋</div>
              <div>Your AI design blueprint is unassigned. Enter a description in the panel to begin rendering.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ fontSize: '14px', color: '#464b50', borderBottom: '1px dashed #ccd0d4', paddingBottom: '10px', marginBottom: '10px', fontWeight: '600' }}>
                ✨ Generated Section Blocks ({layout.blocks.length})
              </div>
              {layout.blocks.map((block, i) => (
                <div key={i} style={{ border: '2px dashed #0073aa33', padding: '24px', borderRadius: '8px', position: 'relative', backgroundColor: '#f9f9f9' }}>
                  <span style={{ position: 'absolute', top: '-11px', left: '15px', backgroundColor: '#0073aa', color: '#fff', fontSize: '10px', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                    {block.type || 'core/unknown'}
                  </span>
                  
                  {block.type === 'core/heading' && (
                    <h1 style={{ margin: 0, color: '#23282d' }}>{block.attributes?.content || 'Heading Placeholder'}</h1>
                  )}
                  {block.type === 'core/paragraph' && (
                    <p style={{ margin: 0, color: '#555d66', lineHeight: '1.6' }}>{block.attributes?.content || 'Paragraph details content.'}</p>
                  )}
                  {block.type !== 'core/heading' && block.type !== 'core/paragraph' && (
                    <div style={{ color: '#0073aa', fontSize: '13px', fontStyle: 'italic' }}>
                      [Component block structure container for {block.type}]
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

const root = document.getElementById('aib-dashboard-root');
if (root) {
  ReactDOM.createRoot(root).render(<AIBlueprintBuilder />);
}
