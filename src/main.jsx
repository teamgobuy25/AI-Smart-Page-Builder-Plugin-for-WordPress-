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
    console.error("Invalid JSON:", text);
    throw new Error("Server returned invalid JSON");
  }
}

/**
 * SAFE RECURSIVE BLOCK RENDERER
 */
function renderBlock(block, index = 0) {
  if (!block) return null;

  const type = block.type;
  const inner = block.innerBlocks || [];

  const wrap = (children, style = {}) => (
    <div
      key={index}
      style={{
        padding: 12,
        marginBottom: 10,
        borderRadius: 8,
        border: '1px solid #e0e0e0',
        background: '#fafafa',
        ...style,
      }}
    >
      {children}
    </div>
  );

  switch (type) {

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
     * GROUP (container block)
     */
    case 'core/group':
      return wrap(
        <>
          <div style={{ fontSize: 11, color: '#0073aa', marginBottom: 8 }}>
            GROUP
          </div>
          {inner.map((b, i) => renderBlock(b, i))}
        </>,
        { background: '#fff' }
      );

    /**
     * COLUMNS (layout row)
     */
    case 'core/columns':
      return wrap(
        <div style={{ display: 'flex', gap: 10 }}>
          {inner.map((col, i) => renderBlock(col, i))}
        </div>,
        { background: '#fff' }
      );

    /**
     * COLUMN (single column inside columns)
     */
    case 'core/column':
      return (
        <div
          key={index}
          style={{
            flex: 1,
            padding: 10,
            border: '1px dashed #ccc',
            borderRadius: 6,
            background: '#fff',
          }}
        >
          {inner.length > 0
            ? inner.map((b, i) => renderBlock(b, i))
            : <em style={{ fontSize: 12, color: '#999' }}>Empty column</em>}
        </div>
      );

    /**
     * BUTTONS CONTAINER
     */
    case 'core/buttons':
      return (
        <div
          key={index}
          style={{
            display: 'flex',
            gap: 10,
            marginTop: 10,
          }}
        >
          {inner.map((btn, i) => renderBlock(btn, i))}
        </div>
      );

    /**
     * SINGLE BUTTON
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
            cursor: 'pointer',
          }}
        >
          {block.attributes?.content || 'Button'}
        </button>
      );

    /**
     * IMAGE
     */
    case 'core/image':
      return (
        <img
          key={index}
          src={block.attributes?.url || 'https://via.placeholder.com/800x300'}
          alt=""
          style={{
            maxWidth: '100%',
            borderRadius: 8,
          }}
        />
      );

    /**
     * FALLBACK
     */
    default:
      return (
        <div key={index} style={{ color: '#999', fontSize: 12 }}>
          Unsupported block: {type}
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

  const ajaxUrl = window.aibSettings?.ajaxUrl || '/wp-admin/admin-ajax.php';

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
        setError(result?.data?.message || 'Generation failed');
      }
    } catch (err) {
      setError(err.message);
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
              padding: 10,
              marginTop: 10
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 10,
              width: '100%',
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
          <div style={{ color: 'red', marginTop: 10 }}>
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

            {layout.blocks.map((block, i) =>
              renderBlock(block, i)
            )}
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
