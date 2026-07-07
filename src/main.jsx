import React, { useState, useCallback } from 'react';
import ReactDOM from 'react-dom/client';

/**
 * STATIC PHOTO DEFINITIONS
 * Use working image URLs instead of plain unsplash.com
 */
const STATIC_IMAGES = {
  hero: "https://picsum.photos/1200/800?random=1",
  services: "https://picsum.photos/1200/800?random=2",
  features: "https://picsum.photos/1200/800?random=3",
  testimonial: "https://picsum.photos/1200/800?random=4",
  cta: "https://picsum.photos/1200/800?random=5",
  footer: "https://picsum.photos/1200/800?random=6",
  columnDefault: "https://picsum.photos/1200/800?random=7"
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
    // Try to get error body for better message
    let errorText = '';
    try {
      errorText = await res.text();
    } catch {
      errorText = '';
    }
    throw new Error(`HTTP ${res.status}: ${errorText || ''}`);
  }

  const text = await res.text();

  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`Invalid server response format: ${text.slice(0, 200)}`);
  }
}

/**
 * 🧠 RECURSIVE BLOCK RENDERER
 * Processes WordPress layout hierarchies while respecting dynamic styling guidelines.
 */
function renderBlock(block, key = '0', colors = {}) {
  if (!block || typeof block !== 'object') return null;

  const attributes = block.attributes || {};
  const rawType = String(block.type || '').toLowerCase().trim();

  const section = attributes.section || "";

  const inner = Array.isArray(block.innerBlocks)
    ? block.innerBlocks.filter(Boolean)
    : [];

  /**
   * IMAGE RESOLVER
   * Uses picsum instead of deprecated source.unsplash.com
   */
  const resolveImage = (keyword, fallback = "ecommerce") => {
    if (!keyword) {
      return `https://picsum.photos/1200/800?random=${Math.floor(Math.random() * 1e6)}`;
    }

    if (keyword.startsWith("http")) {
      // If it's already the Node-provided URL, use it directly
      return keyword;
    }

    // Use picsum instead of unsplash source
    return `https://picsum.photos/1200/800?random=${Math.floor(Math.random() * 1e6)}`;
  };

  /**
   * DESIGN TOKENS
   */
  const designStyle = {
    borderRadius:
      attributes.borderRadius || "24px",

    padding:
      attributes.padding || "60px",

    boxShadow:
      attributes.shadow === "large"
        ? "0 25px 50px rgba(0,0,0,.15)"
        : attributes.shadow === "medium"
          ? "0 15px 30px rgba(0,0,0,.10)"
          : "0 5px 15px rgba(0,0,0,.05)",

    background:
      attributes.backgroundStyle === "gradient"
        ? `linear-gradient(
            135deg,
            ${attributes.gradient?.from || "#2563eb"},
            ${attributes.gradient?.to || "#60a5fa"}
          )`
        : colors.background || "#fff"
  };

  /**
   * HERO SECTION
   */
  if (
    section === "hero" ||
    rawType.includes("hero")
  ) {

    return (
      <section
        key={key}
        style={{
          ...designStyle,
          minHeight:"500px",
          color:"#fff",
          position:"relative",
          overflow:"hidden",
          marginBottom:"40px"
        }}
      >

        <div
          style={{
            position:"absolute",
            inset:0,
            background:
              "linear-gradient(90deg,rgba(0,0,0,.55),transparent)"
          }}
        />

        <div
          style={{
            position:"relative",
            zIndex:2,
            maxWidth:"700px"
          }}
        >

          {attributes.badge && (
            <span
              style={{
                background:"#fff",
                color:"#2563eb",
                padding:"8px 16px",
                borderRadius:"30px",
                fontWeight:700
              }}
            >
              {attributes.badge}
            </span>
          )}

          <h1
            style={{
              fontSize:"56px",
              margin:"20px 0",
              fontWeight:800
            }}
          >
            {attributes.content ||
             attributes.text ||
             "Premium Collection"}
          </h1>


          {inner.map((child,i)=>
            renderBlock(
              child,
              `${key}-${i}`,
              colors
            )
          )}


        </div>

      </section>
    );
  }


  /**
   * PRODUCT GRID
   */
  if (
    section === "product-grid" ||
    section === "new-arrivals" ||
    rawType.includes("product")
  ){

    return (
      <section
        key={key}
        style={{
          marginBottom:"50px"
        }}
      >

        <h2>
          {attributes.title ||
           attributes.content ||
           "Featured Products"}
        </h2>

        <div
          style={{
            display:"grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(240px,1fr))",
            gap:"24px"
          }}
        >

        {
          inner.length
          ?
          inner.map((product,i)=>
            renderBlock(
              product,
              `${key}-${i}`,
              colors
            )
          )

          :

          [1,2,3,4].map(i=>

            <div
              key={i}
              style={{
                background:"#fff",
                borderRadius:"20px",
                boxShadow:
                  "0 10px 30px rgba(0,0,0,.08)",
                overflow:"hidden"
              }}
            >

              <img
                src={resolveImage("product")}
                style={{
                  width:"100%",
                  height:"220px",
                  objectFit:"cover"
                }}
              />

              <div style={{padding:"20px"}}>
                <h3>
                  Premium Product
                </h3>

                <strong>
                  $99
                </strong>

              </div>

            </div>

          )
        }

        </div>

      </section>
    );
  }


  /**
   * CATEGORY GRID
   */
  if (
    section === "features" ||
    section === "featured-categories"
  ){

    return (

      <section
        key={key}
        style={{
          padding:"40px 0"
        }}
      >

      <div
        style={{
          display:"grid",
          gridTemplateColumns:
          "repeat(auto-fit,minmax(220px,1fr))",
          gap:"24px"
        }}
      >

      {
        inner.map((item,i)=>

          <div
            key={i}
            style={{
              padding:"30px",
              borderRadius:"24px",
              background:"#f8fafc",
              textAlign:"center",
              boxShadow:
              "0 10px 30px rgba(0,0,0,.05)"
            }}
          >

            <img
              src={resolveImage(
                item.attributes?.image ||
                "category"
              )}
              style={{
                width:"100%",
                height:"160px",
                objectFit:"cover",
                borderRadius:"16px"
              }}
            />

            <h3>
              {item.attributes?.content ||
               "Category"}
            </h3>

          </div>

        )
      }

      </div>

      </section>
    );
  }


  /**
   * PROMO BANNER
   */
  if (
    section === "promo-banner" ||
    section === "promotional-banner"
  ){

    return (

      <section
        key={key}
        style={{
          padding:"50px",
          borderRadius:"30px",
          background:
          "linear-gradient(135deg,#111827,#374151)",
          color:"#fff",
          marginBottom:"40px"
        }}
      >

        <h2>
          {attributes.content ||
           "Special Offer"}
        </h2>

        {inner.map((child,i)=>
          renderBlock(
            child,
            `${key}-${i}`,
            colors
          )
        )}

      </section>

    );
  }


  /**
   * NORMAL GUTENBERG BLOCKS
   */
  switch(block.type){

    case "core/heading":

      return (
        <h2 key={key}>
          {
          attributes.content ||
          attributes.text
          }
        </h2>
      );

    case "core/paragraph":

      return (
        <p key={key}>
          {
          attributes.content ||
          attributes.text
          }
        </p>
      );

    case "core/button":

      return (


        <button
          key={key}
          style={{
            padding:"14px 28px",
            borderRadius:"30px",
            background:
            colors.primary || "#2563eb",
            color:"#fff",
            border:0,
            fontWeight:700
          }}
        >

        {
        attributes.text ||
        "Shop Now"
        }

        </button>


      );


    case "core/group":

      return (


        <div
          key={key}
          style={{
            ...designStyle,
            marginBottom:"40px"
          }}
        >

        {
          attributes.image &&
          typeof attributes.image === "string" &&
          <img
            src={resolveImage(attributes.image)}
            style={{
              width:"100%",
              borderRadius:"20px"
            }}
          />
        }

        {
        inner.map((child,i)=>
          renderBlock(
            child,
            `${key}-${i}`,
            colors
          )
        )
        }

        </div>


      );

    default:

      return null;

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

      // Handle both direct { blocks } and { success: true, data: { blocks } }
      if (result && Array.isArray(result.blocks)) {
        if (result.blocks.length === 0) {
          setError("Server returned an empty layout (no blocks). Try a different prompt.");
          setLayout(null);
          setLoading(false);
          return;
        }
        setLayout(result);
      } else if (result && result.success && result.data) {
        const layoutData =
          typeof result.data === 'string'
            ? JSON.parse(result.data)
            : result.data;

        if (layoutData && Array.isArray(layoutData.blocks)) {
          if (layoutData.blocks.length === 0) {
            setError("Server returned an empty layout (no blocks). Try a different prompt.");
            setLayout(null);
            setLoading(false);
            return;
          }
          setLayout(layoutData);
        } else {
          setError('Invalid layout data structure from server');
          setLayout(null);
        }
      } else {
        setError(result?.data || 'Generation process failed');
        setLayout(null);
      }
    } catch (err) {
      setError(err.message || 'Connection failed');
      setLayout(null);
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
          {!layout || !Array.isArray(layout.blocks) || layout.blocks.length === 0 ? (
            error
              ? <div style={{ color: "#dc3232", textAlign: "center", marginTop: 40 }}>{error}</div>
              : <div style={{ opacity: 0.5, textAlign: "center", marginTop: 40 }}>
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
