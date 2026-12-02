/**
 * ══════════════════════════════════════════════════════════════════
 * APPLICATION: Bhavya's AI DocuMind (app.js)
 * ARCHITECTURE: Bhavya's Multi-Agent Ecosystem Standard
 *
 * 📋 MASTER TABLE OF CONTENTS:
 * 📍 [SECTION 1] - LATEX MATH & MARKDOWN PRE-PROCESSOR
 *    👉 Normalizes display and inline KaTeX math expressions and Marked.js integration
 *
 * 📍 [SECTION 2] - 3D NEURAL VECTOR SPACE & THREE.JS VISUALIZER
 *    👉 1536-D simulated embedding cube with interactive node links and camera orbit
 *
 * 📍 [SECTION 3] - DOCUMENT INGESTION, OCR & VECTOR MEMORY
 *    👉 PDF.js stream extraction, Tesseract OCR fallback, and text chunking
 *
 * 📍 [SECTION 4] - MULTI-PAGE DESIGNER PDF EXPORTER & DIFF ENGINE
 *    👉 Audit-ready PDF generator, document diff analyzer, and flashcard creator
 *
 * 📍 [SECTION 5] - MULTI-MODEL RAG EXECUTION ENGINE & API GATEWAY
 *    👉 Context-injected querying across Groq, OpenAI, Gemini with fallback bridge
 *
 * 📍 [SECTION 6] - UI EVENT LISTENERS, SHORTCUTS & DRAFT AUTO-SAVE
 *    👉 Ctrl+Enter query runner, Esc dismiss, and document state persistence
 *
 * ══════════════════════════════════════════════════════════════════
 */


// ══════════════════════════════════════════════════════════════════
// UNIVERSAL ECOSYSTEM KEY BRIDGE (Pillar 1: Single Source of Truth)
// Resolves API keys across all 24 apps seamlessly from localStorage
// ══════════════════════════════════════════════════════════════════
function getGlobalApiKey(provider) {
  if (!provider) return '';
  const p = provider.toLowerCase().trim();
  const direct = localStorage.getItem('bhavya_global_' + p + '_key');
  if (direct) return direct;
  if (p === 'gemini' || p === 'google') {
    return localStorage.getItem('bhavya_ai_gemini_key') || localStorage.getItem('bhavya_gemini_key') || localStorage.getItem('tutor_gemini_key') || '';
  }
  if (p === 'groq') {
    return localStorage.getItem('bhavya_ai_groq_key') || localStorage.getItem('bhavya_groq_key') || localStorage.getItem('tutor_groq_key') || '';
  }
  if (p === 'openrouter') {
    return localStorage.getItem('bhavya_ai_openrouter_key') || localStorage.getItem('bhavya_openrouter_key') || localStorage.getItem('tutor_openrouter_key') || '';
  }
  if (p === 'openai') {
    return localStorage.getItem('bhavya_ai_openai_key') || localStorage.getItem('bhavya_openai_key') || localStorage.getItem('tutor_openai_key') || '';
  }
  if (p === 'anthropic') {
    return localStorage.getItem('bhavya_ai_anthropic_key') || localStorage.getItem('tutor_anthropic_key') || '';
  }
  return localStorage.getItem('tutor_' + p + '_key') || '';
}


// ══════════════════════════════════════════════════════════════════
// UNIVERSAL PRODUCTIVITY SHORTCUTS & SESSION PRESERVATION
// Features: Ctrl+Enter (Execute), Esc (Stop/Dismiss), Draft Auto-Save
// ══════════════════════════════════════════════════════════════════
(function initEcosystemProductivity() {
  if (typeof window === 'undefined') return;
  window.addEventListener('DOMContentLoaded', () => {
    // 1. Auto-Draft Restore & Persistence
    const draftKey = 'bhavya_draft_documind';
    const inputEl = document.getElementById('documindQueryInput') || document.querySelector('textarea, input[type="text"]');
    if (inputEl) {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft && !inputEl.value) {
        inputEl.value = savedDraft;
      }
      inputEl.addEventListener('input', () => {
        localStorage.setItem(draftKey, inputEl.value);
      });
    }

    // 2. Universal Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      // Ctrl+Enter or Cmd+Enter to execute primary action
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const btn = document.getElementById('btnRunDocumindQuery') || document.querySelector('.btn-primary, button[type="submit"]');
        if (btn && !btn.disabled) {
          e.preventDefault();
          btn.click();
        }
      }
      // Escape to close active modals
      if (e.key === 'Escape') {
        const closeBtn = document.querySelector('.modal.active .close, .modal-close, [data-dismiss="modal"]');
        if (closeBtn) closeBtn.click();
      }
    });
  });
})();



/**
 * ══════════════════════════════════════════════════════════════════
 * APPLICATION: Bhavya's AI DocuMind (app.js)
 * SUBSYSTEM: Neural Vector Intelligence, OCR & Document RAG Engine
 * 
 * CORE CAPABILITIES:
 * 1. Document Extraction & OCR: Ingests PDFs, images, code files, and plain text.
 *    Features hybrid extraction: native PDF.js stream extraction with automatic
 *    Tesseract.js OCR fallback for scanned and rasterized PDF pages.
 * 2. 3D Neural Vector Space (Three.js): Renders real-time interactive 1536-D
 *    simulated embedding cube with dynamic node links and camera orbit.
 * 3. High-Fidelity Math & Code Typesetting: KaTeX inline/display LaTeX parser
 *    and Marked.js integration for academic and engineering papers.
 * 4. Multi-Model RAG Execution: Dispatches queries across Groq, OpenAI,
 *    Anthropic, and Gemini with injected context windows.
 * 5. Multi-Page Designer PDF Exporter: Custom zero-clipping HTML-to-PDF compiler
 *    rendering audit-ready reports with headers, page counters, and watermark seals.
 * ══════════════════════════════════════════════════════════════════
 */

/* ══════════════════════════════════════════════════════════════════
   SECTION 1: LATEX MATH & MARKDOWN PRE-PROCESSOR
   Purpose: Normalizes display and inline math expressions before Marked.js
   compilation to prevent syntax corruption by HTML escaping.
══════════════════════════════════════════════════════════════════ */
function preProcessMathAndCode(text) {
  if (!text) return '';
  let res = text;

  // 1. Explicit display math
  res = res.replace(/\$\$([\s\S]*?)\$\$/g, (m, eq) => '<div class="katex-display-math" data-math="' + encodeURIComponent(eq.trim()) + '"></div>');
  res = res.replace(/\\\[([\s\S]*?)\\\]/g, (m, eq) => '<div class="katex-display-math" data-math="' + encodeURIComponent(eq.trim()) + '"></div>');

  // 2. Bracketed LaTeX
  res = res.replace(/(?:^|\n)\s*\[\s*([\s\S]*?\\(?:mathbf|frac|sum|int|boxed|quad|alpha|beta|omega|gamma|partial|sqrt|in|times|mathbb|vec|hat|dot|ddot|pm|mp|le|ge|neq|approx|equiv|to|rightarrow|infty|sin|cos|tan)[\s\S]*?)\s*\](?:\s*|$)/gm, (m, eq) => {
    return '\n\n<div class="katex-display-math" data-math="' + encodeURIComponent(eq.trim()) + '"></div>\n\n';
  });

  // 3. Explicit inline math \(\) or $$
  res = res.replace(/\\\(([\s\S]*?)\\\)/g, (m, eq) => '<span class="katex-inline-math" data-math="' + encodeURIComponent(eq.trim()) + '"></span>');
  res = res.replace(/\$([^\$\n]+)\$/g, (m, eq) => '<span class="katex-inline-math" data-math="' + encodeURIComponent(eq.trim()) + '"></span>');

  // 4. Parenthesized LaTeX formulas e.g. ( YV = J ), ( J = \sum... ), ( Y_r = \frac{1}{R} )
  res = res.replace(/\(\s*([a-zA-Z0-9_\-\s\+\=\/\*\^\,\{\}\.\<\>\:\;]*\\(?:mathbf|frac|sum|int|boxed|quad|alpha|beta|omega|gamma|partial|sqrt|in|times|mathbb|vec|hat|dot|ddot|pm|mp|le|ge|neq|approx|equiv|to|rightarrow|infty|sin|cos|tan)[a-zA-Z0-9_\-\s\+\=\/\*\^\,\{\}\.\<\>\:\;\\]*)\s*\)/g, (m, eq) => {
    return '<span class="katex-inline-math" data-math="' + encodeURIComponent(eq.trim()) + '"></span>';
  });

  // 5. Parenthesized simple algebraic equations e.g. ( Ax = b ), ( YV = J ), ( Y_c = sC ), ( x ), ( b )
  res = res.replace(/\(\s*([A-Za-z]\w*(?:\s*[\=\+\-\*\/\^]\s*[A-Za-z0-9_\{\}\^\-]+)+)\s*\)/g, (m, eq) => {
    return '<span class="katex-inline-math" data-math="' + encodeURIComponent(eq.trim()) + '"></span>';
  });

  // 6. Single variable notation e.g. ( A ), ( x ), ( b ), ( J ), ( V ), ( k )
  res = res.replace(/\(\s*([A-Za-z](?:_[a-zA-Z0-9]+|\^\{[^\}]+\}|\^[0-9]+)?)\s*\)/g, (m, eq) => {
    return '<span class="katex-inline-math" data-math="' + encodeURIComponent(eq.trim()) + '"></span>';
  });

  // 7. Standalone matrix/index expressions e.g. Y^{-1}J_i
  res = res.replace(/(?:^|\s)([a-zA-Z0-9]+(?:\^\{[^\}]+\}|_[a-zA-Z0-9]+|\^[-0-9a-zA-Z]+)[a-zA-Z0-9_]*)(?=[,\.\s]|$)/g, (m, eq) => {
    return ' <span class="katex-inline-math" data-math="' + encodeURIComponent(eq.trim()) + '"></span>';
  });

  return res;
}

function renderKaTeXNodes(container) {
  if (!container || !window.katex) return;
  container.querySelectorAll('.katex-display-math').forEach(el => {
    try {
      const math = decodeURIComponent(el.getAttribute('data-math'));
      katex.render(math, el, { displayMode: true, throwOnError: false });
    } catch(e) {}
  });
  container.querySelectorAll('.katex-inline-math').forEach(el => {
    try {
      const math = decodeURIComponent(el.getAttribute('data-math'));
      katex.render(math, el, { displayMode: false, throwOnError: false });
    } catch(e) {}
  });
}


if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
}


// ── CHAT MESSAGE & MARKDOWN / KATEX RENDERING ────────────────────────────
let msgIndex = 0;
function appendChatMessage(role, text) {
  const id = 'msg-' + (msgIndex++);
  const box = document.getElementById('chat-messages');
  if (!box) return id;

  const div = document.createElement('div');
  div.id = id;
  div.className = 'msg ' + role + '-msg';

  const avatar = role === 'user' ? '👤' : (role === 'ai' ? '🧠' : '🤖');
  
  let formattedText = text;
  if (role !== 'system' && window.marked && !text.includes('<div') && !text.includes('<em>⏳')) {
    formattedText = marked.parse(text);
  }

  div.innerHTML = '<span class="msg-avatar">' + avatar + '</span><div class="msg-body">' + formattedText + '</div>';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  saveDocuMindState();
  return id;
}

function updateChatMessage(id, text, provider) {
  const el = document.getElementById(id);
  if (el) {
    const body = el.querySelector('.msg-body');
    if (body) {
      if (window.marked) {
        const mathProcessed = preProcessMathAndCode(text);
        let parsed = marked.parse(mathProcessed);
        if (provider) {
          parsed = '<div style="font-size: 11px; color: #00f0ff; margin-bottom: 6px; font-family: monospace; font-weight: 600;">⚡ Synthesized via ' + provider + '</div>' + parsed;
        }
        body.innerHTML = parsed;
      } else {
        body.innerHTML = text.replace(/\n/g, '<br>');
      }

      renderKaTeXNodes(body);
      // Auto-render math in response if KaTeX is available
      if (window.renderMathInElement) {
        try {
          renderMathInElement(body, {
            delimiters: [
              {left: '$$', right: '$$', display: true},
              {left: '$', right: '$', display: false},
              {left: '\\(', right: '\\)', display: false},
              {left: '\\[', right: '\\]', display: true}
            ],
            throwOnError: false
          });
        } catch(e) {}
      }

      const box = document.getElementById('chat-messages');
      if (box) box.scrollTop = box.scrollHeight;
      saveDocuMindState();
    }
  }
}

/**
 * BHAVYA'S DOCUMIND — 3D NEURAL VECTOR ENGINE & MULTI-MODEL RAG
 */

// ==========================================
// 1. THREE.JS 3D VECTOR KNOWLEDGE CUBE SCENE
// ==========================================
let scene, camera, renderer, vectorPoints, cubeMatrix, linkLines;
let mouseX = 0, mouseY = 0;
let lastFrameTime = performance.now();
let frameCount = 0;

function init3DWebGLScene() {
  const canvas = document.getElementById('webgl-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050811, 0.0015);

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 2000);
  camera.position.z = 750;

  renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 1. 3D Vector Embedding Cube Matrix
  const cubeGeo = new THREE.BoxGeometry(260, 260, 260, 4, 4, 4);
  const cubeMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    wireframe: true,
    transparent: true,
    opacity: 0.18
  });
  cubeMatrix = new THREE.Mesh(cubeGeo, cubeMat);
  scene.add(cubeMatrix);

  // 2. High-Dimensional Vector Data Points (1536-D Simulated Projections)
  const pointCount = 600;
  const pointGeo = new THREE.BufferGeometry();
  const pointPositions = new Float32Array(pointCount * 3);
  const pointColors = new Float32Array(pointCount * 3);

  const colCyan = new THREE.Color(0x00f0ff);
  const colPurple = new THREE.Color(0x9d4edd);
  const colEmerald = new THREE.Color(0x00ff88);

  for (let i = 0; i < pointCount; i++) {
    pointPositions[i * 3] = (Math.random() - 0.5) * 600;
    pointPositions[i * 3 + 1] = (Math.random() - 0.5) * 600;
    pointPositions[i * 3 + 2] = (Math.random() - 0.5) * 600;

    let c = colCyan;
    if (i % 3 === 1) c = colPurple;
    if (i % 3 === 2) c = colEmerald;

    pointColors[i * 3] = c.r;
    pointColors[i * 3 + 1] = c.g;
    pointColors[i * 3 + 2] = c.b;
  }

  pointGeo.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));
  pointGeo.setAttribute('color', new THREE.BufferAttribute(pointColors, 3));

  const pMaterial = new THREE.PointsMaterial({
    size: 4.5,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending
  });

  vectorPoints = new THREE.Points(pointGeo, pMaterial);
  scene.add(vectorPoints);

  // 3. Dynamic Neural Vector Links
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending
  });

  const lineGeo = new THREE.BufferGeometry();
  const linePositions = [];
  for (let i = 0; i < 80; i++) {
    const idxA = Math.floor(Math.random() * pointCount);
    const idxB = Math.floor(Math.random() * pointCount);
    linePositions.push(
      pointPositions[idxA * 3], pointPositions[idxA * 3 + 1], pointPositions[idxA * 3 + 2],
      pointPositions[idxB * 3], pointPositions[idxB * 3 + 1], pointPositions[idxB * 3 + 2]
    );
  }
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  linkLines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(linkLines);

  window.addEventListener('resize', () => {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - window.innerWidth / 2) * 0.35;
    mouseY = (e.clientY - window.innerHeight / 2) * 0.35;
  });

  animate3D();
}

function animate3D() {
  requestAnimationFrame(animate3D);

  const now = performance.now();
  frameCount++;
  if (now - lastFrameTime >= 1000) {
    const fps = ((frameCount * 1000) / (now - lastFrameTime)).toFixed(1);
    const fpsEl = document.getElementById('stat-fps');
    if (fpsEl) fpsEl.textContent = fps;
    frameCount = 0;
    lastFrameTime = now;
  }

  camera.position.x += (mouseX - camera.position.x) * 0.03;
  camera.position.y += (-mouseY - camera.position.y) * 0.03;
  camera.lookAt(scene.position);

  if (cubeMatrix) {
    cubeMatrix.rotation.x += 0.002;
    cubeMatrix.rotation.y += 0.003;
  }
  if (vectorPoints) {
    vectorPoints.rotation.y += 0.001;
    vectorPoints.rotation.x -= 0.0005;
  }
  if (linkLines) {
    linkLines.rotation.y += 0.001;
    linkLines.rotation.x -= 0.0005;
  }

  renderer.render(scene, camera);
}

// ==========================================
// 2. AUDIO SYNTHESIS SFX
// ==========================================
const audioCtx = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) ? new (window.AudioContext || window.webkitAudioContext)() : null;

function playCyberSfx(type = 'click') {
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'query') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch(e) {}
}

// ==========================================
// 3. DOCUMENT PARSER & NEURAL OCR LOGIC
// ==========================================
let currentDocumentText = '';
let currentDocName = '';

async function handleFileSelect(event) {
  playCyberSfx('click');
  const file = event.target.files[0];
  if (!file) return;
  await processUploadedFile(file);
}

async function handleDrop(event) {
  event.preventDefault();
  playCyberSfx('click');
  const file = event.dataTransfer.files[0];
  if (!file) return;
  await processUploadedFile(file);
}

async function processUploadedFile(file) {
  currentDocName = file.name;
  const badge = document.getElementById('doc-status-badge');
  if (badge) {
    badge.textContent = 'VECTORIZING...';
    badge.style.color = 'var(--accent-cyan)';
  }

  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    await parsePDFFile(file);
  } else if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(file.name)) {
    if (badge) {
      badge.textContent = 'RUNNING NEURAL OCR...';
      badge.style.color = 'var(--accent-purple)';
    }
    appendChatMessage('system', '🔍 <strong>Image Detected:</strong> Extracting text from <code>' + file.name + '</code> via Neural OCR...');

    if (window.Tesseract) {
      try {
        const res = await Tesseract.recognize(file, 'eng');
        currentDocumentText = res.data.text || 'No text recognized.';
        displayParsedDoc(file.name, 'Image OCR', currentDocumentText);
      } catch(imgErr) {
        alert('Error reading image OCR: ' + imgErr.message);
      }
    } else {
      alert('OCR engine is loading. Please retry in a moment.');
    }
  } else {
    const reader = new FileReader();
    reader.onload = (e) => {
      currentDocumentText = e.target.result;
      displayParsedDoc(file.name, '1 File', currentDocumentText);
    };
    reader.readAsText(file);
  }
}

async function parsePDFFile(file) {
  const badge = document.getElementById('doc-status-badge');
  if (badge) {
    badge.textContent = 'PARSING PDF...';
    badge.style.color = 'var(--accent-cyan)';
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const typedarray = new Uint8Array(arrayBuffer);
    const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageStrings = textContent.items.map(item => item.str).filter(s => s && s.trim()).join(' ');
      if (pageStrings.trim()) {
        fullText += '--- [PAGE ' + i + '] ---\n' + pageStrings + '\n\n';
      }
    }

    const cleanExtracted = fullText.replace(/---\s*\[PAGE\s*\d+\]\s*---/g, '').trim();

    // 1. If standard vector PDF with selectable text streams
    if (cleanExtracted.length > 50) {
      currentDocumentText = fullText;
      displayParsedDoc(file.name, pdf.numPages + ' Pages', fullText);
      return;
    }

    // 2. If PDF contains canvas/raster images (e.g. from html2pdf / scans), run high-speed OCR!
    if (badge) {
      badge.textContent = 'NEURAL OCR (' + pdf.numPages + ' Pages)...';
      badge.style.color = 'var(--accent-purple)';
    }
    appendChatMessage('system', '🔍 <strong>Canvas/Image PDF Detected:</strong> Running Neural OCR across ' + pdf.numPages + ' pages to extract text into 3D vector memory...');

    let ocrFullText = '';
    const textArea = document.getElementById('doc-text-content');

    for (let i = 1; i <= pdf.numPages; i++) {
      if (badge) badge.textContent = 'OCR EXTRACTING: Page ' + i + ' of ' + pdf.numPages + '...';
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 }); // 2.0x scale for sharp OCR accuracy
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: ctx, viewport: viewport }).promise;

      if (window.Tesseract) {
        try {
          const ocrResult = await Tesseract.recognize(canvas, 'eng');
          const pageText = ocrResult.data.text ? ocrResult.data.text.trim() : '';
          if (pageText) {
            ocrFullText += '--- [PAGE ' + i + '] ---\n' + pageText + '\n\n';
            if (textArea) {
              textArea.value = ocrFullText.slice(0, 5000) + (ocrFullText.length > 5000 ? '\n...[Extracting live: ' + ocrFullText.length + ' chars]' : '');
            }
          }
        } catch(ocrErr) {
          console.warn('OCR failed on page ' + i + ':', ocrErr);
        }
      }
    }

    if (ocrFullText.trim()) {
      currentDocumentText = ocrFullText;
      displayParsedDoc(file.name, pdf.numPages + ' Pages (OCR Indexed)', ocrFullText);
    } else {
      currentDocumentText = fullText || 'No text extracted.';
      displayParsedDoc(file.name, pdf.numPages + ' Pages', currentDocumentText);
    }
  } catch(err) {
    alert('Error reading PDF: ' + err.message);
  }
}

function displayParsedDoc(name, pagesStr, text) {
  const nameEl = document.getElementById('doc-name');
  const pagesEl = document.getElementById('doc-pages');
  const textEl = document.getElementById('doc-text-content');
  const metaEl = document.getElementById('doc-meta');
  const badge = document.getElementById('doc-status-badge');

  if (nameEl) nameEl.textContent = 'File: ' + name;
  if (pagesEl) pagesEl.textContent = pagesStr;
  if (textEl) textEl.value = text.slice(0, 5000) + (text.length > 5000 ? '\n...[Indexed ' + text.length + ' characters in 3D memory]' : '');
  if (metaEl) metaEl.classList.remove('hidden');

  if (badge) {
    badge.textContent = 'INDEXED 3D';
    badge.style.color = 'var(--accent-emerald)';
  }

  saveDocuMindState();
  appendChatMessage('system', '📄 <strong>' + name + '</strong> successfully ingested and indexed into high-dimensional vector space (' + pagesStr + '). Ask questions or trigger executive summaries!');
}

async function generateSummary() {
  if (!currentDocumentText) {
    alert('Please upload a document first!');
    return;
  }
  playCyberSfx('query');
  const prompt = `Please provide a comprehensive, structured Executive Summary of the following document with clear bullet points, critical metrics, and conclusions:\n\n` + currentDocumentText.slice(0, 25000);
  await executeRAGQuery(prompt, '📑 Generating Executive Summary...');
}

async function extractTakeaways() {
  if (!currentDocumentText) {
    alert('Please upload a document first!');
    return;
  }
  playCyberSfx('query');
  const prompt = `Extract the top 5-7 actionable key takeaways, strategic insights, and core decisions from this document:\n\n` + currentDocumentText.slice(0, 25000);
  await executeRAGQuery(prompt, '🎯 Extracting Key Takeaways...');
}





/* ═══════════════════════════════════════════════════════════
   PERMANENT ZERO-CLIPPING MULTI-PAGE DESIGNER PDF ENGINE
═══════════════════════════════════════════════════════════ */
function inlineStrictSolidStyles(element) {
  const all = element.querySelectorAll('*');
  all.forEach(el => {
    const tag = el.tagName.toLowerCase();
    el.style.boxSizing = 'border-box';
    el.style.opacity = '1';
    el.style.textShadow = 'none';
    el.style.boxShadow = 'none';

    if (tag === 'h1') {
      el.style.color = '#0369a1';
      el.style.fontWeight = '800';
    } else if (tag === 'h2') {
      el.style.color = '#4338ca';
      el.style.fontWeight = '800';
    } else if (tag === 'h3' || tag === 'h4') {
      el.style.color = '#0f766e';
      el.style.fontWeight = '700';
    } else if (tag === 'strong' || tag === 'b') {
      el.style.color = '#000000';
      el.style.fontWeight = '800';
    } else if (tag === 'p' || tag === 'li' || tag === 'td' || tag === 'span' || tag === 'div') {
      if (el.closest('.user-msg')) {
        el.style.color = '#065f46';
        el.style.fontWeight = '600';
      } else if (!el.style.color || el.style.color.includes('148') || el.style.color.includes('203') || el.style.color.includes('var(')) {
        el.style.color = '#0f172a';
      }
    }
  });
}

function buildDesignerDocuMindPdfContainer(docTitle, chatMessages) {
  const container = document.createElement('div');
  container.className = 'designer-pdf-export';
  container.style.cssText = 'width: 700px; max-width: 700px; margin: 0 auto; background: #ffffff !important; color: #0f172a !important; font-family: Inter, system-ui, -apple-system, sans-serif; box-sizing: border-box; padding: 12px;';

  const clone = chatMessages.cloneNode(true);

  // Remove temporary loading states
  clone.querySelectorAll('.msg').forEach(m => {
    if (m.innerText.includes('⏳')) {
      m.remove();
    }
  });

  let messagesHtml = clone.innerHTML;

  // Convert blockquotes into Designer Callout Cards
  messagesHtml = messagesHtml.replace(/<blockquote>([\s\S]*?)<\/blockquote>/g, function(m, content) {
    let borderColor = '#0284c7';
    let bgColor = '#f0f9ff';
    let icon = '💡';
    let title = 'Strategic Insight';

    if (/warning|critical|caution|risk/i.test(content)) {
      borderColor = '#f59e0b';
      bgColor = '#fffbeb';
      icon = '⚠️';
      title = 'Critical Notice / Risk';
    } else if (/key|success|takeaway|conclusion|action/i.test(content)) {
      borderColor = '#10b981';
      bgColor = '#f0fdf4';
      icon = '🎯';
      title = 'Key Takeaway / Conclusion';
    }

    return '<div class="callout-card" style="margin: 16px 0; padding: 14px 18px; background: ' + bgColor + '; border-left: 5px solid ' + borderColor + '; border-radius: 8px; page-break-inside: avoid; break-inside: avoid; box-sizing: border-box;">' +
      '<div style="font-size: 11.5px; font-weight: 800; color: ' + borderColor + '; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 5px;">' +
      icon + ' ' + title + '</div>' +
      '<div style="font-size: 13.5px; color: #0f172a; font-weight: 500; line-height: 1.65;">' + content + '</div>' +
      '</div>';
  });

  const nowStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  container.innerHTML = '<div style="font-family: Inter, system-ui, -apple-system, sans-serif; color: #0f172a; background: #ffffff; width: 100%; box-sizing: border-box;">' +
    '<!-- HERO BANNER -->' +
    '<div class="hero-banner" style="background: #f8fafc; border-radius: 12px; padding: 22px 26px; margin-bottom: 24px; border: 2px solid #0284c7; color: #0f172a; page-break-inside: avoid; break-inside: avoid; box-sizing: border-box;">' +
      '<div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 10px; margin-bottom: 12px;">' +
        '<div style="display: flex; align-items: center; gap: 8px;">' +
          '<span style="font-size: 22px;">🧠</span>' +
          '<span style="font-size: 14px; font-weight: 800; color: #0284c7; letter-spacing: 0.5px; text-transform: uppercase;">Bhavya\'s DocuMind</span>' +
        '</div>' +
        '<div style="display: flex; gap: 8px;">' +
          '<span style="background: #e0f2fe; border: 1px solid #0284c7; color: #0369a1; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">NEURAL VECTOR RAG</span>' +
          '<span style="background: #dcfce7; border: 1px solid #16a34a; color: #15803d; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 6px;">OCR VERIFIED</span>' +
        '</div>' +
      '</div>' +
      '<h1 style="font-size: 22px; font-weight: 800; color: #0f172a !important; margin: 0 0 6px 0; line-height: 1.3;">Document Intelligence Dossier</h1>' +
      '<div style="font-size: 13.5px; color: #0369a1; font-weight: 700; margin-bottom: 8px;">Source: ' + docTitle + '</div>' +
      '<div style="display: flex; flex-wrap: wrap; gap: 16px; font-size: 11.5px; color: #64748b; margin-top: 8px; padding-top: 8px; border-top: 1px solid #e2e8f0;">' +
        '<span>📅 Generated: ' + nowStr + '</span>' +
        '<span>📊 Vector Space: 3D Embeddings</span>' +
        '<span>🔒 Classification: Executive Dossier</span>' +
      '</div>' +
    '</div>' +
    '<!-- DOSSIER BODY -->' +
    '<div class="designer-report-body" style="font-size: 13.5px; color: #0f172a !important; width: 100%; box-sizing: border-box;">' +
      messagesHtml +
    '</div>' +
    '<!-- RUNNING FOOTER -->' +
    '<div style="margin-top: 36px; padding-top: 14px; border-top: 2px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; align-items: center; page-break-inside: avoid; break-inside: avoid;">' +
      '<span style="font-weight: 700; color: #0284c7;">Bhavya\'s DocuMind • Neural Vector Intelligence Engine</span>' +
      '<span>Verified Intelligence Dossier</span>' +
    '</div>' +
  '</div>';

  inlineStrictSolidStyles(container);
  return container;
}



/* ═══════════════════════════════════════════════════════════
   CLEAN NATIVE VECTOR PDF EXPORT (100% PERFECT ALIGNMENT & CONTRAST)
═══════════════════════════════════════════════════════════ */
function exportReportPDF() {
  playCyberSfx('click');
  const chatMessages = document.getElementById('chat-messages');
  if (!chatMessages) return;

  const docTitle = currentDocName || 'Document Intelligence Dossier';
  const nowStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  // Extract clean text and markdown content without dark theme artifacts
  let cleanContentHtml = '';
  chatMessages.querySelectorAll('.msg').forEach(msg => {
    const isUser = msg.classList.contains('user-msg');
    const isAi = msg.classList.contains('ai-msg');
    const isSys = msg.classList.contains('system-msg');
    const bodyEl = msg.querySelector('.msg-body');

    if (!bodyEl) return;
    const innerText = bodyEl.innerText.trim();
    if (!innerText || innerText.includes('⏳') || innerText.includes('DocuMind Neural Engine Online')) return;

    if (isUser) {
      cleanContentHtml += '<div class="user-box"><strong>User Query:</strong> ' + bodyEl.innerHTML + '</div>';
    } else if (isAi) {
      cleanContentHtml += '<div class="ai-box">' + bodyEl.innerHTML + '</div>';
    } else if (isSys && !innerText.includes('Image/Canvas PDF')) {
      cleanContentHtml += '<div class="system-box">' + bodyEl.innerHTML + '</div>';
    }
  });

  if (!cleanContentHtml.trim() && currentDocumentText) {
    const processedDoc = preProcessMathAndCode(currentDocumentText.slice(0, 15000));
    cleanContentHtml = '<div class="ai-box"><h3>Document Content</h3><pre>' + (window.marked ? marked.parse(processedDoc) : processedDoc) + '</pre></div>';
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to download/print your PDF dossier.');
    return;
  }

  printWindow.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${docTitle} - DocuMind Dossier</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 16mm 18mm 16mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      background: #ffffff !important;
      color: #111827 !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
      font-size: 13.5px !important;
      line-height: 1.65 !important;
      padding: 20px !important;
      max-width: 800px !important;
      margin: 0 auto !important;
      -webkit-font-smoothing: antialiased !important;
    }
    .header-banner {
      border: 2px solid #0284c7;
      background: #f8fafc;
      border-radius: 10px;
      padding: 18px 22px;
      margin-bottom: 24px;
      page-break-inside: avoid;
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .brand-title {
      font-size: 16px;
      font-weight: 800;
      color: #0284c7;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .badge {
      background: #e0f2fe;
      border: 1px solid #0284c7;
      color: #0369a1;
      font-size: 10.5px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
    }
    .doc-title {
      font-size: 22px;
      font-weight: 800;
      color: #111827;
      margin-bottom: 4px;
    }
    .doc-source {
      font-size: 13.5px;
      color: #0369a1;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .doc-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 11.5px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 8px;
    }
    .user-box {
      background: #f0fdf4;
      border: 1px solid #86efac;
      border-radius: 8px;
      padding: 12px 16px;
      margin: 16px 0;
      color: #065f46;
      font-size: 13.5px;
      page-break-inside: avoid;
    }
    .ai-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 18px 0;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      page-break-inside: avoid;
    }
    .system-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      padding: 10px 14px;
      margin: 12px 0;
      font-size: 12.5px;
      color: #1e40af;
      page-break-inside: avoid;
    }
    h1, h2, h3, h4 {
      color: #111827 !important;
      font-weight: 800 !important;
      margin-top: 1.2em !important;
      margin-bottom: 0.5em !important;
      page-break-after: avoid;
    }
    h1 { font-size: 19px !important; color: #0284c7 !important; border-bottom: 2px solid #e0f2fe !important; padding-bottom: 4px !important; }
    h2 { font-size: 16px !important; color: #4338ca !important; border-left: 4px solid #6366f1 !important; padding-left: 8px !important; }
    h3 { font-size: 14.5px !important; color: #0f766e !important; }
    p {
      color: #1f2937 !important;
      margin: 8px 0 !important;
    }
    strong, b {
      color: #000000 !important;
      font-weight: 700 !important;
    }
    ul, ol {
      margin: 8px 0 8px 24px !important;
      padding-left: 0 !important;
    }
    li {
      color: #1f2937 !important;
      margin-bottom: 5px !important;
    }
    table {
      width: 100% !important;
      border-collapse: collapse !important;
      margin: 16px 0 !important;
      font-size: 12.5px !important;
      page-break-inside: avoid;
    }
    th {
      background: #0f172a !important;
      color: #ffffff !important;
      font-weight: 700 !important;
      padding: 9px 12px !important;
      text-align: left !important;
    }
    td {
      border: 1px solid #cbd5e1 !important;
      padding: 8px 12px !important;
      color: #1f2937 !important;
    }
    tr:nth-child(even) td { background-color: #f8fafc !important; }
    .katex-display-block, .katex-display-math {
      margin: 14px 0 !important;
      padding: 10px 14px !important;
      background: #f8fafc !important;
      border-left: 4px solid #0284c7 !important;
      border-radius: 6px !important;
      text-align: center !important;
      page-break-inside: avoid;
    }
    .katex { color: #111827 !important; font-size: 1.1em !important; }
    pre {
      background: #0f172a !important;
      color: #38bdf8 !important;
      padding: 12px 16px !important;
      border-radius: 8px !important;
      font-family: monospace !important;
      font-size: 11.5px !important;
      line-height: 1.5 !important;
      margin: 12px 0 !important;
      page-break-inside: avoid;
      overflow-x: auto;
    }
    code {
      font-family: monospace !important;
      background: #f1f5f9 !important;
      color: #0284c7 !important;
      padding: 2px 5px !important;
      border-radius: 4px !important;
      font-size: 12px !important;
    }
    pre code { background: transparent !important; color: #38bdf8 !important; }
    .footer {
      margin-top: 36px;
      padding-top: 14px;
      border-top: 2px solid #e2e8f0;
      font-size: 11px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      align-items: center;
      page-break-inside: avoid;
    }
    @media print {
      body { padding: 0 !important; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="header-banner">
    <div class="header-top">
      <div class="brand-title">🧠 Bhavya's DocuMind</div>
      <div class="badge">VERIFIED INTELLIGENCE DOSSIER</div>
    </div>
    <div class="doc-title">Document Intelligence Dossier</div>
    <div class="doc-source">Source: ${docTitle}</div>
    <div class="doc-meta">
      <span>📅 Generated: ${nowStr}</span>
      <span>📊 3D Vector Embeddings</span>
      <span>🔒 Executive Confidential</span>
    </div>
  </div>

  <div class="content-area">
    ${cleanContentHtml}
  </div>

  <div class="footer">
    <span>Bhavya's DocuMind • Neural Vector Intelligence Engine</span>
    <span>Official Research Dossier</span>
  </div>

  <script>
    function renderMath() {
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '$', right: '$', display: false},
            {left: '\\(', right: '\\)', display: false},
            {left: '\\[', right: '\\]', display: true}
          ],
          throwOnError: false
        });
      }
      if (window.katex) {
        document.querySelectorAll('.katex-display-math').forEach(function(el) {
          try {
            var math = decodeURIComponent(el.getAttribute('data-math'));
            katex.render(math, el, { displayMode: true, throwOnError: false });
          } catch(e) {}
        });
        document.querySelectorAll('.katex-inline-math').forEach(function(el) {
          try {
            var math = decodeURIComponent(el.getAttribute('data-math'));
            katex.render(math, el, { displayMode: false, throwOnError: false });
          } catch(e) {}
        });
      }
    }

    window.onload = function() {
      renderMath();
      setTimeout(function() {
        window.print();
      }, 400);
    };
  </script>
</body>
</html>`);
  printWindow.document.close();
}

function exportReportMD() {
  exportReportPDF();
}


async function sendMessage() {
  const input = document.getElementById('user-input');
  const query = input.value.trim();
  if (!query) return;

  playCyberSfx('query');
  input.value = '';
  appendChatMessage('user', query);

  let fullPrompt = query;
  if (currentDocumentText) {
    fullPrompt = `[STRICT DOCUMENT GROUNDING & VERBATIM CITATION PROTOCOL]
You are DocuMind. Answer the user's question using ONLY the provided document text.

RULES:
1. Ground every claim in the text.
2. Quote exact verbatim snippets as evidence: > "exact quote".
3. If the answer is NOT in the document text below, state: "⚠️ This fact is not mentioned in the provided document." Do not extrapolate or hallucinate outside the text.

DOCUMENT CONTEXT:
${currentDocumentText.slice(0, 28000)}

USER QUESTION:
${query}`;
  }

  await executeRAGQuery(fullPrompt, 'Verifying document context with strict grounding...');
}

async function executeRAGQuery(prompt, loadingMsg) {
  const modelSelect = document.getElementById('rag-model-select') ? document.getElementById('rag-model-select').value : 'gemini';
  const loadingId = appendChatMessage('ai', '<em>⏳ ' + loadingMsg + '</em>');

  try {
    const headers = { 'Content-Type': 'application/json' };
    const geminiKey = localStorage.getItem('bhavya_gemini_key');
    const groqKey = localStorage.getItem('bhavya_groq_key');
    const openrouterKey = localStorage.getItem('bhavya_openrouter_key');

    if (geminiKey) headers['x-gemini-key'] = geminiKey;
    if (groqKey) headers['x-groq-key'] = groqKey;
    if (openrouterKey) headers['x-openrouter-key'] = openrouterKey;

    const res = await fetch('/api/rag', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        prompt: prompt,
        model: modelSelect,
        systemPrompt: 'You are Bhavya DocuMind, an elite AI document intelligence and verification engine. Ground all statements strictly in the provided document with verbatim quote anchors. Never hallucinate facts outside the provided document text.'
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.content) {
        updateChatMessage(loadingId, data.content, data.provider);
        return;
      }
    }

    const errData = await res.json().catch(() => ({}));
    updateChatMessage(loadingId, '⚠️ Notice: ' + (errData.error || 'Server response delayed. Please try asking again.'));
  } catch(err) {
    updateChatMessage(loadingId, '⚠️ Query Error: ' + err.message + '. Please check your connection.');
  }
}

// Modal
function openKeySyncModal() {
  playCyberSfx('click');
  document.getElementById('sync-gemini').value = localStorage.getItem('bhavya_gemini_key') || '';
  document.getElementById('sync-groq').value = localStorage.getItem('bhavya_groq_key') || '';
  document.getElementById('sync-openrouter').value = localStorage.getItem('bhavya_openrouter_key') || '';
  document.getElementById('key-sync-modal').classList.remove('hidden');
}

function closeKeySyncModal() {
  playCyberSfx('click');
  document.getElementById('key-sync-modal').classList.add('hidden');
}

function saveKeySync() {
  playCyberSfx('click');
  localStorage.setItem('bhavya_gemini_key', document.getElementById('sync-gemini').value.trim());
  localStorage.setItem('bhavya_groq_key', document.getElementById('sync-groq').value.trim());
  localStorage.setItem('bhavya_openrouter_key', document.getElementById('sync-openrouter').value.trim());
  closeKeySyncModal();
  alert('✅ Universal API Keys synchronized across all Bhavya AI Ecosystem apps!');
}

document.addEventListener('DOMContentLoaded', () => {
  restoreDocuMindState();
  initDocuMind3DHelix();
});


// ══════════════════════════════════════════════════════════
// THREE.JS 3D VECTOR DOCUMENT HELIX & OCR MATRIX
// ══════════════════════════════════════════════════════════
function initDocuMind3DHelix() {
  const canvas = document.getElementById('webgl-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040711, 0.0014);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 3000);
  camera.position.set(0, 40, 700);

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 1. Vector Document Helix Vortex
  const helixGroup = new THREE.Group();
  scene.add(helixGroup);

  const docCount = 45;
  const docGeo = new THREE.PlaneGeometry(18, 26);
  for (let i = 0; i < docCount; i++) {
    const angle = i * 0.35;
    const y = (i - docCount / 2) * 16;
    const r = 220;
    const docMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x00f2fe : 0x6366f1,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const docMesh = new THREE.Mesh(docGeo, docMat);
    docMesh.position.set(r * Math.cos(angle), y, r * Math.sin(angle));
    docMesh.rotation.y = -angle + Math.PI / 2;
    helixGroup.add(docMesh);
  }

  // 2. Semantic Embedding Vector Cloud
  const pCount = 750;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount * 3; i++) {
    pPos[i] = (Math.random() - 0.5) * 1800;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ size: 3.0, color: 0x00f2fe, transparent: true, opacity: 0.6 });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  // 3. Laser Scanner Ring
  const ringGeo = new THREE.TorusGeometry(320, 1.5, 8, 60);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.3 });
  const scanRing = new THREE.Mesh(ringGeo, ringMat);
  scanRing.rotation.x = Math.PI / 2;
  scene.add(scanRing);

  let mouseX = 0, mouseY = 0;
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - window.innerWidth / 2) * 0.35;
    mouseY = (e.clientY - window.innerHeight / 2) * 0.35;
  });

  function renderLoop() {
    requestAnimationFrame(renderLoop);
    camera.position.x += (mouseX - camera.position.x) * 0.03;
    camera.position.y += (-mouseY + 40 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);

    helixGroup.rotation.y += 0.002;
    points.rotation.y -= 0.0005;
    scanRing.position.y = Math.sin(Date.now() * 0.0015) * 200;

    renderer.render(scene, camera);
  }
  renderLoop();
}


// ── FULL SESSION & DOCUMENT PERSISTENCE ENGINE ───────────────────────────
let savedChatMessages = [];

function saveDocuMindState() {
  try {
    if (currentDocumentText) {
      localStorage.setItem('bhavya_documind_text', currentDocumentText);
      localStorage.setItem('bhavya_documind_name', currentDocName || 'Document');
      const pagesEl = document.getElementById('doc-pages');
      if (pagesEl) localStorage.setItem('bhavya_documind_pages', pagesEl.textContent);
    }
    
    // Save chat messages array
    const chatBox = document.getElementById('chat-messages');
    if (chatBox) {
      const msgs = [];
      chatBox.querySelectorAll('.msg').forEach(div => {
        const isUser = div.classList.contains('user-msg');
        const isAi = div.classList.contains('ai-msg');
        const isSys = div.classList.contains('system-msg');
        const role = isUser ? 'user' : (isAi ? 'ai' : 'system');
        const bodyEl = div.querySelector('.msg-body');
        if (bodyEl && !bodyEl.innerText.includes('⏳')) {
          msgs.push({
            role: role,
            html: bodyEl.innerHTML
          });
        }
      });
      localStorage.setItem('bhavya_documind_chat', JSON.stringify(msgs));
    }
  } catch(e) {
    console.warn("Storage save notice:", e);
  }
}

function restoreDocuMindState() {
  try {
    // 1. Restore Document State
    const savedText = localStorage.getItem('bhavya_documind_text');
    const savedName = localStorage.getItem('bhavya_documind_name');
    const savedPages = localStorage.getItem('bhavya_documind_pages') || 'Indexed';

    if (savedText && savedName) {
      currentDocumentText = savedText;
      currentDocName = savedName;

      const nameEl = document.getElementById('doc-name');
      const pagesEl = document.getElementById('doc-pages');
      const textEl = document.getElementById('doc-text-content');
      const metaEl = document.getElementById('doc-meta');
      const badge = document.getElementById('doc-status-badge');

      if (nameEl) nameEl.textContent = 'File: ' + savedName;
      if (pagesEl) pagesEl.textContent = savedPages;
      if (textEl) textEl.value = savedText.slice(0, 5000) + (savedText.length > 5000 ? '\n...[Restored ' + savedText.length + ' chars in 3D memory]' : '');
      if (metaEl) metaEl.classList.remove('hidden');
      if (badge) {
        badge.textContent = 'INDEXED 3D';
        badge.style.color = 'var(--accent-emerald)';
      }
    }

    // 2. Restore Chat History
    const savedChatRaw = localStorage.getItem('bhavya_documind_chat');
    if (savedChatRaw) {
      const msgs = JSON.parse(savedChatRaw);
      const box = document.getElementById('chat-messages');
      if (box && Array.isArray(msgs) && msgs.length > 0) {
        box.innerHTML = '';
        msgs.forEach(m => {
          const div = document.createElement('div');
          div.className = 'msg ' + m.role + '-msg';
          const avatar = m.role === 'user' ? '👤' : (m.role === 'ai' ? '🧠' : '🤖');
          div.innerHTML = '<span class="msg-avatar">' + avatar + '</span><div class="msg-body">' + m.html + '</div>';
          box.appendChild(div);
        });
        box.scrollTop = box.scrollHeight;
      }
    }
  } catch(e) {
    console.warn("Storage restore notice:", e);
  }
}

function clearDocuMindSession() {
  playCyberSfx('click');
  if (!confirm('Are you sure you want to clear your current document and chat history?')) return;

  currentDocumentText = '';
  currentDocName = '';
  localStorage.removeItem('bhavya_documind_text');
  localStorage.removeItem('bhavya_documind_name');
  localStorage.removeItem('bhavya_documind_pages');
  localStorage.removeItem('bhavya_documind_chat');

  const metaEl = document.getElementById('doc-meta');
  const textEl = document.getElementById('doc-text-content');
  const badge = document.getElementById('doc-status-badge');
  const box = document.getElementById('chat-messages');

  if (metaEl) metaEl.classList.add('hidden');
  if (textEl) textEl.value = '';
  if (badge) {
    badge.textContent = 'READY';
    badge.style.color = 'var(--accent-cyan)';
  }

  if (box) {
    box.innerHTML = `
      <div class="msg system-msg">
        <span class="msg-avatar">🤖</span>
        <div class="msg-body">
          <strong>DocuMind Neural Engine Online.</strong><br>
          Upload your PDF, dataset, or notes on the left. I will vectorize the contents in 3D and provide pinpoint citations with page references.
        </div>
      </div>
    `;
  }
}

/* ══════════════════════════════════════════════════════════════════
   NEW FEATURE: AI FLASHCARD GENERATOR
   ══════════════════════════════════════════════════════════════════ */
let generatedFlashcards = [];

async function generateFlashcards() {
  if (!window.currentDocumentText || window.currentDocumentText.length < 80) {
    alert('Please upload and parse a document first before generating flashcards.'); return;
  }
  const modal = document.getElementById('flashcard-modal');
  const body = document.getElementById('flashcard-modal-body');
  modal.classList.remove('hidden');
  body.innerHTML = `<div style="text-align:center;padding:30px;"><div style="width:36px;height:36px;border:3px solid rgba(0,240,255,0.2);border-top-color:#00f0ff;border-radius:50%;animation:dmSpin 0.7s linear infinite;margin:0 auto 14px;"></div><p style="color:#8899b5;font-size:13px;">🧠 Generating flashcards from your document…</p></div>`;
  const style = document.createElement('style');
  style.textContent = '@keyframes dmSpin{to{transform:rotate(360deg)}}';
  document.head.appendChild(style);

  const chunk = window.currentDocumentText.slice(0, 6000);
  const apiKey = localStorage.getItem('bhavya_gemini_key') || localStorage.getItem('ai_ecosystem_gemini') || localStorage.getItem('bhavya_ai_gemini_key');

  if (!apiKey) {
    generatedFlashcards = generateFlashcardsLocally(window.currentDocumentText);
    renderFlashcardDeck(generatedFlashcards); return;
  }

  const prompt = `Read this document and create exactly 10 study flashcards. Return ONLY a JSON array:
[{"q":"Question?","a":"Answer."}]
DOCUMENT: ${chunk}
Return only the JSON array, nothing else.`;

  try {
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await resp.json();
    let raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '').replace(/```json\n?/g,'').replace(/```\n?/g,'').trim();
    generatedFlashcards = JSON.parse(raw);
    renderFlashcardDeck(generatedFlashcards);
  } catch(e) {
    generatedFlashcards = generateFlashcardsLocally(window.currentDocumentText);
    renderFlashcardDeck(generatedFlashcards);
  }
}

function generateFlashcardsLocally(text) {
  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 30 && s.length < 200);
  const cards = [];
  for (let i = 0; i < Math.min(18, sentences.length); i += 2) {
    const s = sentences[i];
    const words = s.split(' ');
    const key = words.find(w => w.length > 5 && /^[A-Z]/.test(w)) || words.slice(-1)[0];
    cards.push({ q: `What is the concept of "${key}" as described in the document?`, a: s });
  }
  return cards.slice(0, 10);
}

function renderFlashcardDeck(cards) {
  const body = document.getElementById('flashcard-modal-body');
  const exportBtn = document.getElementById('btn-export-flashcards');
  const dlBtn = document.getElementById('btn-dl-flashcards');
  if (exportBtn) exportBtn.style.display = 'flex';
  if (dlBtn) dlBtn.style.display = 'flex';
  body.innerHTML = `
    <div class="flashcard-deck-header">
      <span class="fc-count">📇 ${cards.length} cards · Click to flip</span>
      <span class="fc-progress" id="fc-score">0/${cards.length} reviewed</span>
    </div>
    <div class="flashcard-deck">
      ${cards.map((c,i) => `<div class="flashcard-item" onclick="flipCard(this,${i})" id="fc-${i}">
        <div class="flashcard-inner">
          <div class="flashcard-front"><div class="fc-q-label">❓ Q${i+1}</div><div class="fc-text">${escFc(c.q)}</div><div class="fc-hint">👆 Click to flip</div></div>
          <div class="flashcard-back"><div class="fc-a-label">✅ ANSWER</div><div class="fc-text">${escFc(c.a)}</div></div>
        </div></div>`).join('')}
    </div>`;
}

let fcReviewed = new Set();
function flipCard(el, idx) {
  el.classList.toggle('flipped');
  if (el.classList.contains('flipped')) {
    fcReviewed.add(idx);
    const s = document.getElementById('fc-score');
    if (s) s.textContent = `${fcReviewed.size}/${generatedFlashcards.length} reviewed`;
  }
}
function downloadFlashcardsMD() {
  if (!generatedFlashcards.length) return;
  const name = window.currentDocName || 'Document';
  const md = `# 📇 Flashcards — ${name}\n\n` + generatedFlashcards.map((c,i) => `## Card ${i+1}\n**Q:** ${c.q}\n\n**A:** ${c.a}\n\n---`).join('\n\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([md],{type:'text/markdown'})), download: `flashcards.md` });
  a.click();
}
function exportFlashcardsToCollegeNotes() {
  if (!generatedFlashcards.length) return;
  window.open(`https://all-college-notes.vercel.app?flashcards=${encodeURIComponent(JSON.stringify(generatedFlashcards))}`, '_blank');
}

/* ══════════════════════════════════════════════════════════════════
   NEW FEATURE: DOCUMENT DIFF COMPARATOR
   ══════════════════════════════════════════════════════════════════ */
let diffDoc2Text = '';

function openDiffMode() {
  document.getElementById('diff-modal').classList.remove('hidden');
  const inp = document.getElementById('diff-file-input');
  if (inp && !inp._wired) {
    inp._wired = true;
    inp.addEventListener('change', async (e) => {
      const file = e.target.files[0]; if (!file) return;
      const lbl = document.getElementById('diff-doc2-name');
      if (lbl) lbl.textContent = `✅ ${file.name}`;
      if (file.type === 'application/pdf' && window.pdfjsLib) {
        const ab = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({data:ab}).promise;
        let t = '';
        for (let i = 1; i <= Math.min(pdf.numPages, 20); i++) {
          const p = await pdf.getPage(i);
          const tc = await p.getTextContent();
          t += tc.items.map(x => x.str).join(' ') + '\n';
        }
        diffDoc2Text = t;
      } else { diffDoc2Text = await file.text(); }
    });
  }
}

async function runDocumentDiff() {
  if (!window.currentDocumentText || window.currentDocumentText.length < 50) { alert('Load a primary document first.'); return; }
  if (!diffDoc2Text || diffDoc2Text.length < 50) { alert('Upload a second document to compare.'); return; }
  const el = document.getElementById('diff-results');
  el.innerHTML = `<p style="color:#8899b5;font-size:13px;">🔄 Analyzing differences…</p>`;
  const apiKey = localStorage.getItem('bhavya_gemini_key') || localStorage.getItem('ai_ecosystem_gemini') || localStorage.getItem('bhavya_ai_gemini_key');
  if (!apiKey) { runLocalDiff(window.currentDocumentText.slice(0,3000), diffDoc2Text.slice(0,3000), el); return; }
  const prompt = `Compare these two documents. Return ONLY JSON: {"added":["..."],"removed":["..."],"changed":["Old: X → New: Y"]}
DOC1: ${window.currentDocumentText.slice(0,2500)}
DOC2: ${diffDoc2Text.slice(0,2500)}
JSON only:`;
  try {
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({contents:[{parts:[{text:prompt}]}]})
    });
    const data = await resp.json();
    let raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text||'{}').replace(/```json\n?/g,'').replace(/```\n?/g,'').trim();
    renderDiffResults(JSON.parse(raw), el);
  } catch(e) { runLocalDiff(window.currentDocumentText.slice(0,3000), diffDoc2Text.slice(0,3000), el); }
}

function runLocalDiff(d1, d2, el) {
  const w1 = new Set(d1.toLowerCase().split(/\W+/).filter(w=>w.length>4));
  const w2 = new Set(d2.toLowerCase().split(/\W+/).filter(w=>w.length>4));
  renderDiffResults({
    added: [...w2].filter(w=>!w1.has(w)).slice(0,8).map(w=>`New term introduced: "${w}"`),
    removed: [...w1].filter(w=>!w2.has(w)).slice(0,8).map(w=>`Term no longer present: "${w}"`),
    changed: []
  }, el);
}

function renderDiffResults(diff, el) {
  el.innerHTML = `
    ${diff.added?.length ? `<div class="diff-section"><div class="diff-section-title diff-added">➕ Added (${diff.added.length})</div>${diff.added.map(i=>`<div class="diff-item added">+ ${escFc(i)}</div>`).join('')}</div>` : ''}
    ${diff.removed?.length ? `<div class="diff-section"><div class="diff-section-title diff-removed">➖ Removed (${diff.removed.length})</div>${diff.removed.map(i=>`<div class="diff-item removed">- ${escFc(i)}</div>`).join('')}</div>` : ''}
    ${diff.changed?.length ? `<div class="diff-section"><div class="diff-section-title diff-changed">🔄 Changed (${diff.changed.length})</div>${diff.changed.map(i=>`<div class="diff-item changed">~ ${escFc(i)}</div>`).join('')}</div>` : ''}
    ${!diff.added?.length && !diff.removed?.length && !diff.changed?.length ? '<p style="color:#8899b5;font-size:13px;">No significant differences detected.</p>' : ''}`;
}

/* ══════════════════════════════════════════════════════════════════
   NEW FEATURE: CITATION SOURCE MAP
   ══════════════════════════════════════════════════════════════════ */
function showCitationMap() {
  const modal = document.getElementById('citation-modal');
  const body = document.getElementById('citation-modal-body');
  modal.classList.remove('hidden');
  const msgs = document.querySelectorAll('#chat-messages .ai-msg .msg-body, #chat-messages .msg.ai-msg .msg-body');
  const citations = [];
  msgs.forEach((msg, idx) => {
    const text = msg.innerText || '';
    const pageRefs = [...text.matchAll(/\[(?:Page|p\.?|§|Section|Chunk)\s*(\d+[a-zA-Z]?)\]/gi)];
    const snippet = text.split(/[.!?]+/).find(s => s.trim().length > 20)?.trim() || text.slice(0,120);
    if (snippet) citations.push({ n: idx+1, text: snippet, refs: pageRefs.map(m=>m[0]), doc: window.currentDocName||'Loaded Document' });
  });
  if (!citations.length) { body.innerHTML = `<p style="color:#8899b5;font-size:13px;padding:10px;">Ask a question in chat first, then return here to see citations.</p>`; return; }
  body.innerHTML = `<p style="color:#8899b5;font-size:12px;margin-bottom:12px;">${citations.length} AI response(s) cited:</p>` +
    citations.map(c => `<div class="citation-chip"><div class="citation-num">#${c.n}</div><div><div class="citation-text">${escFc(c.text.slice(0,160))}…</div><div class="citation-meta">📄 ${escFc(c.doc)} ${c.refs.length ? '· '+c.refs.join(', ') : '· Full document'}</div></div></div>`).join('');
}

/* ══════════════════════════════════════════════════════════════════
   NEW FEATURE: READING PROGRESS BAR
   ══════════════════════════════════════════════════════════════════ */
(function() {
  const obs = new MutationObserver(() => {
    const ta = document.getElementById('doc-text-content');
    if (ta && !ta._rpb) {
      ta._rpb = true;
      ta.addEventListener('scroll', () => {
        const bar = document.getElementById('reading-progress-bar');
        const fill = document.getElementById('rpb-fill');
        const summary = document.getElementById('rpb-summary');
        if (!bar || !fill) return;
        bar.classList.remove('hidden');
        const { scrollTop, scrollHeight, clientHeight } = ta;
        const pct = scrollHeight <= clientHeight ? 100 : Math.round(scrollTop / (scrollHeight - clientHeight) * 100);
        fill.style.width = pct + '%';
        const lbl = document.getElementById('rpb-label');
        if (lbl) lbl.textContent = `${pct}% read`;
        const text = ta.value || '';
        const pos = Math.round(pct / 100 * text.length);
        const snippet = text.slice(pos, pos+100).split('.')[0];
        if (summary && snippet.length > 8) summary.textContent = `"${snippet.trim()}…"`;
      });
    }
  });
  obs.observe(document.body, { childList: true, subtree: true });
})();

function escFc(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

/* ══════════════════════════════════════════════════════════════════
   NEW FEATURE: CONFIDENCE SUMMARY
   Gemini summarizes document + scores confidence per claim
   ══════════════════════════════════════════════════════════════════ */
async function summarizeWithConfidence() {
  const docText = document.getElementById('doc-text-content')?.value?.trim();
  if (!docText) { alert('Load a document first.'); return; }

  const geminiKey = localStorage.getItem('bhavya_gemini_key') || localStorage.getItem('ai_ecosystem_gemini') || localStorage.getItem('bhavya_ai_gemini_key');
  if (!geminiKey) { alert('Set your Gemini API key first (Settings tab).'); return; }

  // Use the existing chat area to display
  const chatArea = document.getElementById('chat-messages') || document.querySelector('.chat-messages-box');
  if (chatArea) {
    const msg = document.createElement('div');
    msg.className = 'message assistant-message';
    msg.innerHTML = '<span style="color:#8899b5;font-size:11px;">🎯 Generating confidence-scored summary…</span>';
    chatArea.appendChild(msg);
    chatArea.scrollTop = chatArea.scrollHeight;
  }

  const prompt = `Analyze this document and provide a confidence-scored executive summary.
For each key claim or finding, rate your confidence on a scale of 1-5 stars (⭐) and flag low-confidence claims.

Format each bullet as:
• [Finding/Claim] — Confidence: ⭐⭐⭐⭐ (HIGH) / ⭐⭐⭐ (MEDIUM) / ⭐⭐ (LOW) — [brief note on why uncertain if low]

Then add a section: "⚠️ Claims to Verify:" listing anything that might need double-checking.

Document (first 8000 chars):
${docText.slice(0, 8000)}`;

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await res.json();
    const result = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No result.';

    if (chatArea) {
      chatArea.lastChild.innerHTML = `<div style="font-size:11px;color:#34d399;margin-bottom:6px;">🎯 CONFIDENCE-SCORED SUMMARY</div><div style="font-size:13px;line-height:1.7;color:#e2e8f0;white-space:pre-wrap;">${escFc(result)}</div>`;
      chatArea.scrollTop = chatArea.scrollHeight;
    }
  } catch(e) { alert('Confidence summary failed: ' + e.message); }
}

/* ══════════════════════════════════════════════════════════════════
   NEW FEATURE: MULTI-DOC COMPARATOR
   Side-by-side comparison of two document texts
   ══════════════════════════════════════════════════════════════════ */
function openMultiDocComparator() {
  const existing = document.getElementById('multidoc-modal');
  if (existing) { existing.style.display = 'flex'; return; }

  const modal = document.createElement('div');
  modal.id = 'multidoc-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);';
  modal.innerHTML = `
    <div style="background:#0a0f1e;border:1px solid rgba(0,240,255,0.3);border-radius:16px;width:90vw;max-width:1100px;max-height:90vh;overflow:hidden;display:flex;flex-direction:column;">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.08);">
        <h3 style="margin:0;font-size:14px;color:#f0f4fc;">⚖️ Multi-Document Comparator</h3>
        <button onclick="document.getElementById('multidoc-modal').style.display='none'" style="background:none;border:none;color:#8899b5;cursor:pointer;font-size:16px;">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;flex:1;overflow:hidden;">
        <div style="padding:14px;border-right:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;">
          <label style="font-size:10.5px;color:#8899b5;margin-bottom:6px;text-transform:uppercase;">Document A</label>
          <textarea id="multidoc-a" style="flex:1;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:10px;color:#e2e8f0;font-size:12px;resize:none;min-height:200px;" placeholder="Paste Document A text here..."></textarea>
        </div>
        <div style="padding:14px;display:flex;flex-direction:column;">
          <label style="font-size:10.5px;color:#8899b5;margin-bottom:6px;text-transform:uppercase;">Document B</label>
          <textarea id="multidoc-b" style="flex:1;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:10px;color:#e2e8f0;font-size:12px;resize:none;min-height:200px;" placeholder="Paste Document B text here..."></textarea>
        </div>
      </div>
      <div style="padding:12px 16px;border-top:1px solid rgba(255,255,255,0.08);display:flex;gap:8px;">
        <button onclick="runMultiDocComparison()" style="padding:8px 18px;background:linear-gradient(135deg,rgba(251,191,36,0.3),rgba(217,119,6,0.2));border:1px solid rgba(251,191,36,0.5);color:#fbbf24;border-radius:8px;cursor:pointer;font-size:13px;font-weight:600;">⚖️ Compare Now</button>
        <button onclick="loadCurrentDoc()" style="padding:8px 14px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#94a3b8;border-radius:8px;cursor:pointer;font-size:12px;">📄 Load Current Doc into A</button>
      </div>
      <div id="multidoc-result" style="padding:14px 18px;background:rgba(0,0,0,0.3);display:none;max-height:280px;overflow-y:auto;font-size:12px;line-height:1.7;color:#e2e8f0;border-top:1px solid rgba(255,255,255,0.08);white-space:pre-wrap;"></div>
    </div>
  `;
  document.body.appendChild(modal);
}

function loadCurrentDoc() {
  const docText = document.getElementById('doc-text-content')?.value?.trim() || '';
  const ta = document.getElementById('multidoc-a');
  if (ta) ta.value = docText;
}

async function runMultiDocComparison() {
  const a = document.getElementById('multidoc-a')?.value?.trim();
  const b = document.getElementById('multidoc-b')?.value?.trim();
  if (!a || !b) { alert('Paste text in both Document A and Document B.'); return; }

  const geminiKey = localStorage.getItem('bhavya_gemini_key') || localStorage.getItem('ai_ecosystem_gemini') || localStorage.getItem('bhavya_ai_gemini_key');
  if (!geminiKey) { alert('Set your Gemini API key first.'); return; }

  const resultDiv = document.getElementById('multidoc-result');
  if (resultDiv) { resultDiv.style.display = 'block'; resultDiv.textContent = '⏳ Comparing documents…'; }

  const prompt = `Compare these two documents. Provide:
1. **Key Agreements** — Points both documents agree on
2. **Contradictions** — Where they directly disagree
3. **Unique to Doc A** — Important points only in Document A
4. **Unique to Doc B** — Important points only in Document B
5. **Shared Citations / References** — Common sources mentioned
6. **Overall Conclusion** — Which document is more comprehensive and why

Document A (first 4000 chars):
${a.slice(0, 4000)}

Document B (first 4000 chars):
${b.slice(0, 4000)}`;

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await res.json();
    const result = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No result.';
    if (resultDiv) resultDiv.textContent = result;
  } catch(e) { if (resultDiv) resultDiv.textContent = 'Comparison failed: ' + e.message; }
}
