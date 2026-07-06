import React, { useState, useCallback } from 'react';
import ReactDOM from 'react-dom/client';

/**
 * STATIC PHOTO DEFINITIONS
 * Decoupled from dynamic network engines to guarantee rendering durability.
 */
const STATIC_IMAGES = {
  hero: "https://unsplash.com",
  services: "https://unsplash.com",
  features: "https://unsplash.com",
  testimonial: "https://unsplash.com",
  cta: "https://unsplash.com",
  footer: "https://unsplash.com",
  columnDefault: "https://unsplash.com"
};

/**
 * API CALL TO WORDPRESS AJAX ROUTER
 */
async function generateLayout(prompt, ajaxUrl) {
  const formData = new URLSearchParams();
  formData.append('action', 'aib_generate_layout');
  formData.append('prompt', prompt);
  formData.append('nonce', window.aibSettings?.nonce || '');

  const res = await fetch(ajaxUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString(),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const text = await res.text();

  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error("Invalid server response format");
  }
}

/**
 * 🧠 RECURSIVE BLOCK RENDERER
 * Processes WordPress layout hierarchies while respecting dynamic styling guidelines.
 */
/**
 * 🧠 RECURSIVE BLOCK RENDERER (PRODUCTION-READY)
 * Normalizes e-commerce taxonomy tags and maps layout states to prevent empty unsupported blocks.
 */
function renderBlock(block, key = '0', colors = {}) {
  if (!block || typeof block !== 'object') return null;

  // 🧩 ADVANCED SEMANTIC TRANSLATION LAYER
  // Intercepts and normalizes Gemini's layout tags into standard core Gutenberg modules
  const rawType = String(block.type || '').toLowerCase().trim();
  
  if (
    rawType === 'hero' || 
    rawType === 'hero-section' || 
    rawType === 'brand-story' || 
    rawType === 'promo-banner' || 
    rawType === 'promotional-banner' || 
    rawType === 'cta-footer'
  ) {
    block.type = 'core/group';
    block.attributes = { section: 'hero', ...block.attributes };
  } else if (
    rawType === 'featured-categories' || 
    rawType === 'product-grid' || 
    rawType === 'features-grid' || 
    rawType === 'new-arrivals'
  ) {
    block.type = 'core/group';
    block.attributes = { section: 'features', ...block.attributes };
  } else if (rawType === 'testimonials' || rawType === 'customer-testimonials') {
    block.type = 'core/group';
    block.attributes = { section: 'testimonial', ...block.attributes };
  } else if (rawType === 'newsletter-signup' || rawType === 'cta') {
    block.type = 'core/group';
    block.attributes = { section: 'cta', ...block.attributes };
  }

  const inner = block.innerBlocks || [];
  const currentSection = block.attributes?.section || 'hero';

  // 🖼️ DYNAMIC IMAGE RESOLUTION
  const imageKeyword = block.attributes?.image;
  const isSafeString = typeof imageKeyword === 'string';
  const resolvedGroupImage = isSafeString
    ? (imageKeyword.startsWith('http') ? imageKeyword : `https://unsplash.com{key}`)
    : STATIC_IMAGES[currentSection] || STATIC_IMAGES.hero;

  switch (block.type) {
    case 'core/heading':
      return (
        <h2 key={key} style={{ margin: '14px 0', color: colors.text || '#111', fontWeight: 700 }}>
          {block.attributes?.content || block.attributes?.text || 'Premium Title Copy'}
        </h2>
      );

    case 'core/paragraph':
      return (
        <p key={key} style={{ lineHeight: 1.6, color: colors.text ? `${colors.text}dd` : '#444', marginBottom: 12 }}>
          {block.attributes?.content || block.attributes?.text || 'Premium layout content block descriptive copy.'}
        </p>
      );

    case 'core/group':
      return (
        <div
          key={key}
          style={{
            padding: '28px',
            border: '1px solid #e5e5e5',
            borderRadius: 14,
            marginBottom: 20,
            background: colors.background || '#ffffff',
            boxShadow: '0 4px 6px rgba(0,0,0,0.02)',
            overflow: 'hidden'
          }}
        >
          {block.attributes?.image && (
            <img
              src={resolvedGroupImage}
              alt=""
              style={{
                width: '100%',
                maxHeight: '280px',
                objectFit: 'cover',
                borderRadius: 8,
                marginBottom: 16,
                display: 'block',
                backgroundColor: '#f5f5f5'
              }}
            />
          )}

          {block.attributes?.section && (
            <div style={{ fontSize: 11, letterSpacing: '1px', color: colors.primary || '#0073aa', marginBottom: 12, fontWeight: 'bold' }}>
              {block.attributes.section.toUpperCase()}
            </div>
          )}

          {inner.length > 0 ? (
            // FIXED: Dynamically passes down design tokens recursively into inner blocks layout nodes
            inner.map((b, i) => renderBlock(b, `${key}-${i}`, colors))
          ) : (
            <em style={{ color: '#aaa', fontSize: 13 }}>Empty section spacing</em>
          )}
        </div>
      );

    case 'core/columns':
      return (
        <div key={key} style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
          {inner.map((b, i) => renderBlock(b, `${key}-${i}`, colors))}
        </div>
      );

    case 'core/column':
      return (
        <div key={key} style={{ flex: 1, minWidth: '220px', padding: 16, border: '1px dashed #ddd', borderRadius: 8, background: '#fafafa' }}>
          {block.attributes?.image && (
            <img
              src={STATIC_IMAGES.columnDefault || "https://unsplash.com"}
              alt=""
              style={{
                width: '100%',
                maxHeight: '140px',
                objectFit: 'cover',
                borderRadius: 6,
                marginBottom: 12,
                display: 'block',
                backgroundColor: '#f0f0f0'
              }}
            />
          )}
          {inner.map((b, i) => renderBlock(b, `${key}-${i}`, colors))}
        </div>
      );

    case 'core/buttons':
      return (
        <div key={key} style={{ display: 'flex', gap: 12, marginTop: 12, marginBottom: 12 }}>
          {inner.map((b, i) => renderBlock(b, `${key}-${i}`, colors))}
        </div>
      );

    case 'core/button':
      return (
        <button
          key={key}
          style={{
            padding: '12px 22px',
            background: colors.primary || '#0073aa',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          {block.attributes?.text || block.attributes?.content || 'Discover Collection'}
        </button>
      );

    default:
      return (
        <div key={key} style={{ color: '#777', fontSize: 12, padding: 8, background: '#f5f5f5', border: '1px solid #ddd', borderRadius: 6, marginBottom: 10 }}>
          <strong>Block Node:</strong> {block.type || 'Generic Content Layout Element'}
        </div>
      );
  }
}

/**
 * MAIN APP WITH FLOATING CANVAS MODE
 */
const AIBlueprintBuilder = () => {
  const [prompt, setPrompt] = useState('');
  const [layout, setLayout] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMaximized, setIsMaximized] = useState(false);

  // Dynamic Theme Extraction mapping logic
  const theme = layout?.theme || {};
  const colors = {
    primary: theme.primaryColor || "#0073aa",
    secondary: theme.secondaryColor || "#F59E0B",
    background: theme.backgroundColor || "#FFFFFF",
    text: theme.textColor || "#111827"
  };

  const ajaxUrl = window.aibSettings?.ajaxUrl || '/wp-admin/admin-ajax.php';

  const handleGenerate = useCallback(async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const result = await generateLayout(prompt, ajaxUrl);

      if (result && result.blocks) {
        setLayout(result);
      } else if (result && result.success && result.data) {
        const layoutData = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
        setLayout(layoutData);
      } else {
        setError(result?.data || 'Generation process failed');
      }
    } catch (err) {
      setError(err.message || 'Connection failed');
    } finally {
      setLoading(false);
    }
  }, [prompt, ajaxUrl]);

  // Combined conditional stage panels styling matrices
  const canvasPanelStyle = isMaximized ? {
    position: 'fixed',
    top: '5%',
    left: '5%',
    width: '90%',
    height: '90%',
    zIndex: 999999,
    background: '#fff',
    borderRadius: '16px',
    boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
    padding: '30px',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column'
  } : {
    flex: 1,
    padding: 24,
    display: 'flex',
    flexDirection: 'column'
  };

  return (
    <div style={{ display: 'flex', height: '85vh', fontFamily: 'sans-serif', background: '#f9f9f9', position: 'relative' }}>
      
      {isMaximized && (
        <div 
          onClick={() => setIsMaximized(false)} 
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.5)', zIndex: 999998, cursor: 'pointer' }}
        />
      )}

      {/* SIDEBAR EDIT PANEL */}
      <div style={{ width: 340, padding: 20, borderRight: '1px solid #ddd', background: '#fff', zIndex: 10 }}>
        <h2 style={{ fontSize: 20, marginBottom: 20 }}>AI Blueprint Builder</h2>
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

      {/* PREVIEW CANVAS */}
{/* PREVIEW CANVAS */}
<div style={canvasPanelStyle}>
  {/* ACTION HEADER BAR */}
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottom: '1px solid #eee', paddingBottom: 10 }}>
    <h3 style={{ margin: 0, color: '#23282d' }}>
      {layout && Array.isArray(layout.blocks) ? `Generated Canvas Plan (${layout.blocks.length} Sections)` : 'Visual Canvas'}
    </h3>
    
    {layout && Array.isArray(layout.blocks) && (
      <button 
        type="button"
        onClick={() => setIsMaximized(!isMaximized)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px',
          background: '#f0f0f0',
          border: '1px solid #ccc',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '13px'
        }}
      >
        {isMaximized ? <>🗗 Minimize Canvas</> : <>🗖 Maximize Canvas</>}
      </button>
    )}
  </div>

  {/* INTERMEDIARY DISPLAY CONTROLS */}
  <div style={{ flex: 1, overflowY: 'auto', paddingRight: isMaximized ? '10px' : '0' }}>
    {/* FIXED: Defensive array type guarding guarantees your app can never crash here */}
    {!layout || !Array.isArray(layout.blocks) || layout.blocks.length === 0 ? (
      <div style={{ opacity: 0.5, textAlign: 'center', marginTop: 40 }}>
        Enter a prompt in the sidebar to generate a live block layout.
      </div>
    ) : (
      <div style={{ maxWidth: isMaximized ? '1200px' : '800px', margin: '0 auto', transition: 'max-width 0.2s ease-in-out' }}>
        {layout.blocks.map((b, i) => {
          // Double check individual block structure safety inside loop execution boundaries
          if (!b || typeof b !== 'object') return null;
          return renderBlock(b, `root-block-${i}`, colors);
        })}
      </div>
    )}
  </div>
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
