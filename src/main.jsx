import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';

/**
 * API CALL
 */
async function generateLayout(prompt, ajaxUrl) {
  const formData = new URLSearchParams();
  formData.append('action', 'aib_generate_layout');
  formData.append('prompt', prompt);
  formData.append('nonce', window.aibSettings?.nonce || '');

  const res = await fetch(ajaxUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  const text = await res.text();

  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error("Invalid server response");
  }
}

/**
 * 🧠 RECURSIVE BLOCK RENDERER
 */
function renderBlock(block, index = 0) {
  if (!block) return null;

  const inner = block.innerBlocks || [];

  switch (block.type) {

    case 'core/heading':
      return (
        <h2 key={index} style={{ margin: '10px 0' }}>
          {block.attributes?.content}
        </h2>
      );

    case 'core/paragraph':
      return (
        <p key={index} style={{ lineHeight: 1.6, color: '#444' }}>
          {block.attributes?.content}
        </p>
      );

    /**
     * 🧩 GROUP (NOW ALSO HANDLES IMAGES)
     */
    case 'core/group':
      return (
        <div
          key={index}
          style={{
            padding: 16,
            border: '1px solid #e5e5e5',
            borderRadius: 10,
            marginBottom: 14,
            background: '#fff'
          }}
        >

          {/* 🖼️ IMAGE FROM ATTRIBUTES (NEW SYSTEM) */}
          {block.attributes?.image && (
            <img
              src={block.attributes.image}
              alt=""
              style={{
                width: '100%',
                borderRadius: 8,
                marginBottom: 12
              }}
            />
          )}

          {/* SECTION LABEL (optional debug) */}
          {block.attributes?.section && (
            <div style={{ fontSize: 11, color: '#0073aa', marginBottom: 8 }}>
              {block.attributes.section.toUpperCase()}
            </div>
          )}

          {/* CHILDREN */}
          {inner.length > 0 ? (
            inner.map((b, i) => renderBlock(b, i))
          ) : (
            <em style={{ color: '#aaa', fontSize: 12 }}>Empty section</em>
          )}
        </div>
      );

    /**
     * 🧱 COLUMNS
     */
    case 'core/columns':
      return (
        <div
          key={index}
          style={{
            display: 'flex',
            gap: 12,
            marginBottom: 12
          }}
        >
          {inner.map((b, i) => renderBlock(b, i))}
        </div>
      );


          /**
     * 📦 COLUMN (NOW HANDLES SERVICE & FEATURE PICTURES)
     */
    case 'core/column':
      return (
        <div
          key={index}
          style={{
            flex: 1,
            padding: 10,
            border: '1px dashed #ccc',
            borderRadius: 6
          }}
        >
          {/* Render individual column graphics if present */}
          {block.attributes?.image && (
            <img
              src={block.attributes.image}
              alt=""
              style={{
                width: '100%',
                borderRadius: 6,
                marginBottom: 10,
                objectFit: 'cover',
                maxHeight: '150px'
              }}
            />
          )}
          {inner.map((b, i) => renderBlock(b, i))}
        </div>
      );
      

    /**
     * 🔘 BUTTONS
     */
    case 'core/buttons':
      return (
        <div
          key={index}
          style={{
            display: 'flex',
            gap: 10,
            marginTop: 10
          }}
        >
          {inner.map((b, i) => renderBlock(b, i))}
        </div>
      );



        /**
     * 🔘 BUTTON (UPDATED ATTRIBUTE ASSIGNMENT)
     */
    case 'core/button':
      return (
        <button
          key={index}
          style={{
            padding: '10px 14px',
            background: '#0073aa',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer'
          }}
        >
          {/* FIX: Read from .text instead of .content, fallback securely to CTA phrasing */}
          {block.attributes?.text || 'Get Started Now'}
        </button>
      );
      
        
    /**
     * ❌ CLEAN FALLBACK (NO MORE IMAGE SPAM)
     */
    default:
      return (
        <div
          key={index}
          style={{
            color: '#999',
            fontSize: 12,
            padding: 6
          }}
        >
          Unsupported: {block.type}
        </div>
      );
  }
}

/**
 * MAIN APP
 */
const AIBlueprintBuilder = () => {
  const [prompt, setPrompt] = useState('');
  const [layout, setLayout] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const ajaxUrl =
    window.aibSettings?.ajaxUrl ||
    '/wp-admin/admin-ajax.php';

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const result = await generateLayout(prompt, ajaxUrl);

      if (result.success) {
        setLayout(result.data);
      } else {
        setError('Generation failed');
      }
    } catch (err) {
      setError('Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '85vh', fontFamily: 'sans-serif' }}>

      {/* SIDEBAR */}
      <div style={{ width: 340, padding: 20, borderRight: '1px solid #ddd' }}>
        <h2>AI Blueprint Builder</h2>

        <form onSubmit={handleGenerate}>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your website..."
            style={{
              width: '100%',
              height: 140,
              padding: 10
            }}
          />

          <button
            disabled={loading}
            style={{
              width: '100%',
              marginTop: 10,
              padding: 10,
              background: '#0073aa',
              color: '#fff',
              border: 0,
              borderRadius: 6
            }}
          >
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </form>

        {error && (
          <div style={{ marginTop: 10, color: 'red' }}>
            {error}
          </div>
        )}
      </div>

      {/* PREVIEW */}
      <div style={{ flex: 1, padding: 20, overflowY: 'auto' }}>
        {!layout?.blocks ? (
          <div style={{ opacity: 0.5 }}>No layout yet</div>
        ) : (
          <>
            <h3>Generated Blocks ({layout.blocks.length})</h3>

            {layout.blocks.map((b, i) => renderBlock(b, i))}
          </>
        )}
      </div>
    </div>
  );
};

const root = document.getElementById('aib-dashboard-root');

if (root) {
  ReactDOM.createRoot(root).render(<AIBlueprintBuilder />);
}
