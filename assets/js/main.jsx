import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { library } from '@fortawesome/fontawesome-svg-core';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

library.add(fas);

// Then render your app as usual
// ReactDOM.createRoot(root).render(<App />);
/* STAGE 1: ASYNCHRONOUS BACKEND CORE INTEGRATION API COMMUNICATION HUB */


async function generateLayout(prompt, siteType) {
  // ✅ Use WordPress AJAX endpoint from localized script
  const apiUrl = window.aibSettings?.ajaxUrl || '/wp-admin/admin-ajax.php';
  
  // ✅ Use FormData for WordPress AJAX compatibility
  const formData = new FormData();
  formData.append('action', 'aib_generate_layout');
  formData.append('nonce', window.aibSettings?.nonce || '');
  formData.append('prompt', prompt);
  formData.append('siteType', siteType);

  const res = await fetch(apiUrl, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    let errorText = '';
    try { 
      const errorData = await res.json();
      errorText = errorData.data || errorText;
    } catch {}
    throw new Error(`HTTP ${res.status}: ${errorText || 'Request failed'}`);
  }

  const data = await res.json();
  
  // ✅ WordPress AJAX wraps response in { success: true, data: {...} }
  if (!data.success) {
    throw new Error(data.data || 'Generation failed');
  }
  
  return data.data; // Return the actual response data
}



const AIBlueprintBuilder = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedType, setSelectedType] = useState(null);
  const [htmlCode, setHtmlCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const iframeRef = useRef(null);

  /* INTERACTIVE FLOATING POPUP ENGINE STATE CAPTURES MATRICES */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'text' | 'button' | 'image' | 'background' | 'logo'
  const [modalTarget, setModalTarget] = useState(null);
  const [fieldValText, setFieldValText] = useState('');
  const [fieldValColor, setFieldValColor] = useState('#000000');
  const [fieldValBgColor, setFieldValBgColor] = useState('#ffffff');
  const [fieldValLink, setFieldValLink] = useState('#');

  /* STAGE 2: EXTENSIVE COMPONENT CATEGORIES Blueprints DATA MATRIX */
const siteTemplates = [
  { id: 'ecommerce', name: 'E-commerce', icon: 'shopping-cart', desc: 'Storefront grids with modern card galleries.' },
  { id: 'shopfront', name: 'Shop Front', icon: 'store', desc: 'High-end professional retail catalog grids and filtered views.' },
  { id: 'productpage', name: 'Product Page', icon: 'tag', desc: 'High-conversion interactive item feature specifications specs.' },
  { id: 'dashboard', name: 'Product Dashboard', icon: 'chart-bar', desc: 'Inventory & product management dashboards with stock analytics.' },
  { id: 'receipt', name: 'Generate Receipt', icon: 'file-invoice-dollar', desc: 'Professional invoice-style purchase receipt with full transaction details.' },
  { id: 'landing', name: 'Landing Page', icon: 'bullseye', desc: 'Premium, non-store corporate product showcase architectures.' },
  { id: 'hotel', name: 'Hotel Website', icon: 'hotel', desc: 'Luxury resort hero setups and booking grids.' },
  { id: 'school', name: 'School Webpage', icon: 'graduation-cap', desc: 'Academic dynamic portal hero panels and highlights.' },
  { id: 'hospital', name: 'Hospital', icon: 'hospital', desc: 'Clean medical services layout matrix systems.' },
  { id: 'bank', name: 'Bank', icon: 'building', desc: 'Secure corporate premium fintech design systems.' },
  { id: 'simple', name: 'Just a Simple Page', icon: 'file-alt', desc: 'Minimalist clean semantic basic structure sections.' }
];

  // Helper utility to safely convert computed rgb() text colors into clean hex variables
  const rgbToHex = (rgbString) => {
    if (!rgbString) return '#000000';
    const rgb = rgbString.match(/\d+/g);
    if (!rgb || rgb.length < 3) return '#000000';
    return "#" + ((1 << 24) + (parseInt(rgb[0]) << 16) + (parseInt(rgb[1]) << 8) + parseInt(rgb[2])).toString(16).slice(1);
  };

  /* STAGE 3: RUN BLUEPRINT LAYOUT ASSEMBLY GENERATION PIPELINE */
  const handleGenerate = useCallback(async (e) => {
    if (e) e.preventDefault();
    if (!selectedType) {
      setError('Please choose a website category type from the grid menu first.');
      return;
    }

    setLoading(true);
    setError(null);
    setModalOpen(false);

    try {
      const finalPrompt = prompt.trim() || `A beautiful premium modern style website layout for a ${selectedType} project.`;
      const result = await generateLayout(finalPrompt, selectedType);

      if (!result || !result.code) {
        setError('No HTML code returned from backend server.');
        setHtmlCode(null);
        return;
      }

      setHtmlCode(result.code);
      setIsMaximized(true); 
    } catch (err) {
      console.error("Generate error:", err);
      setError(err.message || 'Connection to Node microservice failed.');
      setHtmlCode(null);
    } finally {
      setLoading(false);
    }
  }, [prompt, selectedType]);

  /* STAGE 4: parent BASELINE CANVASES BOUNDS HEIGHT RECALCULATOR */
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
          // FORCES baseline parent window layout viewport canvas to at least 70vh high on browser load
          iframe.style.height = `max(${height + 60}px, 70vh)`;
        }
      }
    } catch (e) {
      console.warn("Frame bounding adjustments delayed:", e);
    }
  }, [isMaximized]);

  /* STAGE 5: ADVANCED CAPTURE ROUTINES WITH CUSTOM STATE-DRIVEN MODAL POPUP BINDINGS */
  const setupInlineEditor = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;
    const doc = iframe.contentWindow.document;
    if (!doc || !doc.body) return;

    adjustIframeHeight();

    // Block standard browser hyperlink navigations over workspace preview elements
    const preventAction = (e) => {
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'a' || tag === 'button' || e.target.closest('a') || e.target.closest('button')) {
        e.preventDefault(); e.stopPropagation();
      }
    };
    doc.body.removeEventListener('click', preventAction, true);
    doc.body.addEventListener('click', preventAction, true);

    /* DETECT DELETION CONTROLS DIRECTLY ON PREVIEW LOAD FOR BRAND LOGOS */
    const logoBox = doc.querySelector('.brand-logo') || doc.querySelector('.aib-logo-container');
    if (logoBox && !doc.querySelector('.aib-logo-del-trigger')) {
      logoBox.style.position = 'relative';
      const delIcon = doc.createElement('span');
      delIcon.className = 'aib-logo-del-trigger';
      delIcon.innerHTML = '✕';
      delIcon.style.cssText = 'position:absolute;top:-8px;right:-8px;background:#ef4444;color:#fff;width:16px;height:16px;border-radius:50%;font-size:10px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:999;font-weight:bold;line-height:1;box-shadow:0 2px 4px rgba(0,0,0,0.2);';
      delIcon.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (window.confirm("Delete the logo completely?")) logoBox.remove();
      });
      logoBox.appendChild(delIcon);
    }

    // Capture precise non-bubbling developer double-clicks inside canvas document tree
    doc.body.addEventListener('dblclick', (e) => {
      const target = e.target;
      if (!target) return;
      e.preventDefault(); e.stopPropagation();

      setModalTarget(target);
      const tag = target.tagName.toLowerCase();

      // CATEGORY A: LOGO RECONSTRUCTION TRACKS
      if (target.classList.contains('aib-logo-title') || target.closest('.aib-logo-container') || target.closest('.brand-logo')) {
        const titleNode = target.classList.contains('aib-logo-title') ? target : (target.querySelector('.aib-logo-title') || target);
        setModalType('logo');
        setFieldValText(titleNode ? (titleNode.innerText || titleNode.textContent).trim() : '');
        setFieldValColor(rgbToHex(window.getComputedStyle(titleNode || target).color));
        setModalOpen(true);
        return;
      }

      // CATEGORY B: HERO BACKGROUND IMAGE CLICKS
      if (target.classList.contains('aib-hero-bg') || target.closest('.aib-hero-bg') || target.classList.contains('hero-section') || target.closest('.hero-section')) {
        const heroNode = target.classList.contains('aib-hero-bg') || target.classList.contains('hero-section') ? target : (target.closest('.aib-hero-bg') || target.closest('.hero-section'));
        setModalType('background');
        setModalTarget(heroNode);
        setModalOpen(true);
        return;
      }

      // CATEGORY C: SELECTION TARGET REPRESENTS AN IMAGE NODE OR STRUCTURAL VECTOR SVG
      if (tag === 'img' || (target.closest('svg') && !target.closest('.aib-logo-container') && !target.closest('.brand-logo'))) {
        setModalType('image');
        setModalTarget(tag === 'img' ? target : target.closest('svg'));
        setModalOpen(true);
        return;
      }

      // CATEGORY D: TARGET IS AN ACTION BUTTON LINK ANCHOR MODULE
      if (tag === 'a' || tag === 'button' || target.closest('a')) {
        const linkNode = tag === 'a' || tag === 'button' ? target : target.closest('a');
        const style = window.getComputedStyle(linkNode);
        setModalType('button');
        setModalTarget(linkNode);
        setFieldValText(linkNode.innerText.trim());
        setFieldValColor(rgbToHex(style.color));
        setFieldValBgColor(rgbToHex(style.backgroundColor));
        setFieldValLink(linkNode.getAttribute('href') || '#');
        setModalOpen(true);
        return;
      }

           // CATEGORY E: STANDARD TEXT FIELDS TARGET STACK ASSIGNMENTS
      const textWrapperTags = ['p', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'td', 'label'];
      const nearestTextContainer = target.closest(textWrapperTags.join(','));
      if (nearestTextContainer) {
        setModalType('text');
        setModalTarget(nearestTextContainer);
        setFieldValText(nearestTextContainer.innerText.trim());
        setFieldValColor(rgbToHex(window.getComputedStyle(nearestTextContainer).color));
        setModalOpen(true);
      }
    });

    // Injected stylesheet definitions to highlight hovers inside canvas viewport frame
    const styles = doc.createElement('style');
    styles.innerHTML = `
      a, p, span, h1, h2, h3, h4, h5, h6, svg, img, .aib-hero-bg, .hero-section { transition: outline 0.1s ease !important; }
      a:hover, p:hover, span:hover, h1:hover, h2:hover, h3:hover, h4:hover, h5:hover, h6:hover, svg:hover, img:hover, .aib-hero-bg:hover, .hero-section:hover { outline: 2px dashed #6366f1 !important; cursor: pointer !important; }
    `;
    doc.head.appendChild(styles);
  }, [adjustIframeHeight]);

  useEffect(() => {
    if (!htmlCode) return;
    const iframe = iframeRef.current;
    if (!iframe) return;
    iframe.addEventListener('load', setupInlineEditor);
    const timer = setTimeout(setupInlineEditor, 250);
    return () => { if (iframe) iframe.removeEventListener('load', setupInlineEditor); clearTimeout(timer); };
  }, [htmlCode, setupInlineEditor]);

  /* STAGE 5: REWRITTEN STATE-DRIVEN MODAL SAVE COMMIT ACTION */
  const handleSaveModalChanges = () => {
    if (!modalTarget) return;

    if (modalType === 'text' || modalType === 'button' || modalType === 'logo') {
      if (fieldValText.trim() !== '') {
        if (modalTarget.classList.contains('brand-logo') || modalTarget.classList.contains('aib-logo-container')) {
          const textNode = modalTarget.querySelector('.aib-logo-title') || modalTarget;
          textNode.innerText = fieldValText.trim();
        } else {
          modalTarget.innerText = fieldValText.trim();
        }
      }
      modalTarget.style.color = fieldValColor;

      if (modalType === 'button') {
        modalTarget.style.backgroundColor = fieldValBgColor;
        modalTarget.style.borderColor = fieldValBgColor;
        modalTarget.setAttribute('href', fieldValLink);
      }
    }
    setModalOpen(false);
  };

  // Dedicated file reader uploader asset handler
  const handleModalFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !modalTarget) return;

    const reader = new FileReader();
    reader.onload = (fileEvent) => {
      const dataUrl = fileEvent.target?.result;
      if (!dataUrl) return;

      if (modalType === 'background') {
        modalTarget.style.backgroundImage = `url('${dataUrl}')`;
        modalTarget.style.backgroundSize = 'cover';
        modalTarget.style.backgroundPosition = 'center';
      } else if (modalTarget.tagName.toLowerCase() === 'img') {
        modalTarget.setAttribute('src', dataUrl);
      } else {
        const iframe = iframeRef.current;
        const doc = iframe.contentWindow.document;
        const newImgNode = doc.createElement('img');
        newImgNode.src = dataUrl;
        newImgNode.style.width = '100%';
        newImgNode.style.height = modalTarget.style.height || modalTarget.getAttribute('height') || 'auto';
        newImgNode.style.objectFit = 'cover';
        if (modalTarget.className) newImgNode.className = modalTarget.className;
        modalTarget.parentNode?.replaceChild(newImgNode, modalTarget);
      }
      setModalOpen(false);
    };
    reader.readAsDataURL(file);
  };

  /* STAGE 6: GLOBAL SOURCE CODE COPY-TO-CLIPBOARD MANAGEMENT UTILITY */
  const handleCopyCode = useCallback(() => {
    const iframe = iframeRef.current;
    let finalSourceCode = htmlCode;

    if (iframe && iframe.contentWindow) {
      const doc = iframe.contentWindow.document;
      if (doc && doc.documentElement) {
        finalSourceCode = "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
      }
    }

    navigator.clipboard.writeText(finalSourceCode)
      .then(() => alert('📋 Success: Current canvas source code copied directly to your clipboard!'))
      .catch((err) => console.error('Could not copy system code profiles down: ', err));
  }, [htmlCode]);

  const canvasWrapperStyle = isMaximized 
    ? {
        position: 'fixed', top: '5%', left: '5%', width: '90vw', height: '90vh', zIndex: 99999,
        background: '#fff', borderRadius: '16px', display: 'flex', flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)', overflow: 'hidden', transition: 'all 0.3s ease'
      }
    : {
        width: '100%', minHeight: '70vh', border: '1px solid #e2e8f0', background: '#fff',
        borderRadius: '16px', display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)', transition: 'all 0.3s ease'
      };

  return (
    <div style={{ display: 'flex', height: '92vh', fontFamily: 'system-ui, sans-serif', background: '#f8fafc', width: '100%', position: 'relative' }}>
      
      {isMaximized && (
        <div onClick={() => setIsMaximized(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', zIndex: 99998 }} />
      )}

      {/* STAGE 7: CONFIGURATION SIDEBAR PANEL */}
      <div style={{ width: 360, padding: '32px 24px', borderRight: '1px solid #e2e8f0', background: '#fff', boxSizing: 'border-box', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.025em' }}>Blueprint Workspace</h2>
          <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>Configure and review dynamic page models.</p>
        </div>

        {selectedType && (
          <div style={{ padding: '10px 14px', background: '#e0e7ff', border: '1px solid #c7d2fe', borderRadius: '8px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: 16 }}>
            <FontAwesomeIcon icon={["fas", siteTemplates.find(t => t.id === selectedType)?.icon]} />
          </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#4338ca' }}>Template Target: {siteTemplates.find(t => t.id === selectedType)?.name}</span>
          </div>
        )}

        <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your website storefront theme (e.g. A premium winter shoe boutique)..."
              style={{ 
                width: '100%', height: '100%',
                minHeight: '340px',
                padding: '16px', borderRadius: '12px', border: '1px solid #cbd5e1', 
                boxSizing: 'border-box', resize: 'none', fontSize: '14px', color: '#334155', outline: 'none',
                backgroundColor: '#f8fafc', transition: 'all 0.2s ease', fontFamily: 'inherit'
              }}
              onFocus={(e) => e.target.style.border = '1px solid #4f46e5'}
              onBlur={(e) => e.target.style.border = '1px solid #cbd5e1'}
            />
          </div>
          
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

            {/* STAGE 8: CANVAS VIEWPORT HUB */}
      <div style={{ flex: 1, padding: 32, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        
        {/* VIEW ARCHITECTURE BRANCH A: DIRECT CATEGORY COMPONENT MENU GRID ROUTER */}
        <div style={{ width: '100%', maxWidth: '900px', margin: htmlCode || loading ? '0 auto 24px auto' : 'auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <h3 style={{ fontSize: 24, fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Select Website Canvas Type</h3>
            <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>Pick a layout profile, customize text, and generate parameters below.</p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {siteTemplates.map((template) => (
              <div
                key={template.id}
                onClick={() => setSelectedType(template.id)}
                style={{
                  background: '#fff', padding: '16px 20px', borderRadius: '14px', 
                  border: selectedType === template.id ? '2.5px solid #4f46e5' : '1px solid #e2e8f0', 
                  cursor: 'pointer', boxShadow: selectedType === template.id ? '0 8px 20px -3px rgba(79, 70, 229, 0.15)' : '0 4px 6px -1px rgba(0,0,0,0.03)', 
                  transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
                onMouseEnter={(e) => { if(selectedType !== template.id) e.currentTarget.style.borderColor = '#cbd5e1'; }}
                onMouseLeave={(e) => { if(selectedType !== template.id) e.currentTarget.style.borderColor = '#e2e8f0'; }}
              >
                <div style={{ fontSize: '26px', marginBottom: '8px' }}>
                  <FontAwesomeIcon icon={["fas", template.icon]} />
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', margin: '0 0 4px 0' }}>{template.name}</h4>
                <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: '1.4' }}>{template.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* VIEW ARCHITECTURE BRANCH B: GENERATION ASSEMBLE PORTAL STATUS LOADING FRAME */}
        {loading ? (
          <div style={{ width: '100%', minHeight: '70vh', background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
            <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: '14px', fontWeight: 500, color: '#475569' }}>AI is rendering your custom blueprint layout dashboard canvas...</span>
          </div>
        ) : htmlCode ? (
          
          /* VIEW ARCHITECTURE BRANCH C: LIVE MESH ENGINE CANVAS */
          <div style={canvasWrapperStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 24px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#4338ca', background: '#e0e7ff', padding: '4px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>
                  Active layout: {selectedType}
                </span>
                <span style={{ fontSize: '12px', color: '#4f46e5', fontWeight: 600 }}>✨ Developer Mode Active: Double click layout assets to modify via custom controls dashboard!</span>
                <button 
                  onClick={() => { setHtmlCode(null); setSelectedType(null); setIsMaximized(false); setModalOpen(false); }}
                  style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '13px', fontWeight: 500, padding: 0, marginLeft: '12px' }}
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

            <iframe ref={iframeRef} srcDoc={htmlCode} title="Preview Canvas" sandbox="allow-scripts allow-modals allow-same-origin" style={{ width: '100%', border: 'none', display: 'block', flex: 1, background: '#fff' }} />
          </div>
        ) : null}
      </div>

      {/* STAGE 9: FLOATING SOURCE CODE COPY ACTION TRIGGER */}
      {htmlCode && (
        <button
          onClick={handleCopyCode}
          type="button"
          style={{
            position: 'fixed', bottom: '32px', right: '32px', zIndex: 999998,
            background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', color: '#fff',
            border: 'none', padding: '14px 24px', borderRadius: '30px', fontWeight: 600, fontSize: '14px',
            boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.4)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', transition: 'all 0.2s ease'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          Copy Modified Source Code
        </button>
      )}

      {/* STAGE 10: MODERN RECAUGHT REACT DEVELOPER EDITING MODAL WINDOW POPUP OVERLAY */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', zIndex: 999999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '360px', background: '#fff', borderRadius: '16px', padding: '28px', border: '1px solid #e2e8f0', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>⚙️ Element Style Panel</h4>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>

            {/* FIELD RENDER BRANCH A: MEDIA MANIPULATION FILE ASSET UPLOADERS */}
            {(modalType === 'image' || modalType === 'background') && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Upload a compressed image file from your device:</p>
                <input type="file" accept="image/*" onChange={handleModalFileUpload} style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }} />
              </div>
            )}

            {/* FIELD RENDER BRANCH B: CONTENT TEXT COPIES REWRITERS */}
            {(modalType === 'text' || modalType === 'button' || modalType === 'logo') && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase' }}>Display Text Copy:</label>
                  <input type="text" value={fieldValText} onChange={(e) => setFieldValText(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase' }}>Text Hex Color Code:</label>
                  <input type="color" value={fieldValColor} onChange={(e) => setFieldValColor(e.target.value)} style={{ width: '100%', height: '38px', background: 'none', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', padding: 0 }} />
                </div>
              </div>
            )}

                        {/* FIELD RENDER BRANCH C: SPECIAL PARAMETERS EXTENSIONS FOR BUTTON MODULES */}
            {modalType === 'button' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase' }}>Button Background Color:</label>
                  <input type="color" value={fieldValBgColor} onChange={(e) => setFieldValBgColor(e.target.value)} style={{ width: '100%', height: '38px', background: 'none', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', padding: 0 }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase' }}>Hyperlink URL Target Path:</label>
                  <input type="text" value={fieldValLink} onChange={(e) => setFieldValLink(e.target.value)} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }} />
                </div>
              </div>
            )}

            {/* ACTION TRIGGERS ROWS STRUT PANEL BASELINE */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '10px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '500', color: '#64748b' }}>Cancel</button>
              {(modalType !== 'image' && modalType !== 'background') && (
                <button onClick={handleSaveModalChanges} style={{ flex: 1, padding: '10px', background: '#4f46e5', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#fff' }}>Save Changes</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 11: SYSTEM CORE TRANSITION FRAMES STYLE LAYER */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        #aib-custom-editor-popup input[type="text"]::placeholder { color: #94a3b8; }
        #aib-custom-editor-popup button:hover { opacity: 0.9; }
      `}</style>
    </div>
  );
};

{/* STAGE 11: CORE APPLICATION REGISTRATION & TARGET DOM MOUNTING POINT */}
const root = document.getElementById('aib-dashboard-root');
if (root) { ReactDOM.createRoot(root).render(<React.StrictMode><AIBlueprintBuilder /></React.StrictMode>); }
