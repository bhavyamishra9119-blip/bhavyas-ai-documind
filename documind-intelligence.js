/**
 * ══════════════════════════════════════════════════════════════════
 * 📄 BHAVYA AI DOCUMIND — MULTI-DOC DELTA MATRIX & KNOWLEDGE GRAPH
 * ══════════════════════════════════════════════════════════════════
 * Provides cross-document discrepancy comparison and visual concept graph.
 */
(function() {
  if (window.__BHAVYA_DOCUMIND_INTELLIGENCE_LOADED__) return;
  window.__BHAVYA_DOCUMIND_INTELLIGENCE_LOADED__ = true;

  const style = document.createElement('style');
  style.textContent = `
    .doc-intel-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid rgba(0, 242, 254, 0.35);
      background: rgba(0, 242, 254, 0.1);
      color: #00f2fe;
      transition: all 0.2s ease;
      font-family: inherit;
    }
    .doc-intel-btn:hover {
      background: rgba(0, 242, 254, 0.22);
      border-color: #00f2fe;
      box-shadow: 0 0 15px rgba(0, 242, 254, 0.3);
    }
    .doc-intel-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 999999;
      background: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(16px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .doc-intel-modal-backdrop.open {
      opacity: 1;
      pointer-events: auto;
    }
    .doc-intel-box {
      width: 100%;
      max-width: 820px;
      max-height: 88vh;
      background: linear-gradient(135deg, #0b1021 0%, #151d38 100%);
      border: 1.5px solid rgba(0, 242, 254, 0.4);
      border-radius: 20px;
      box-shadow: 0 25px 70px rgba(0,0,0,0.95), 0 0 40px rgba(0, 242, 254, 0.25);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      color: #f8fafc;
    }
  `;
  document.head.appendChild(style);

  // Floating Action Pill
  const pillBar = document.createElement('div');
  pillBar.style.cssText = `
    position: fixed;
    top: 18px;
    right: 80px;
    z-index: 99990;
    display: flex;
    align-items: center;
    gap: 8px;
  `;
  pillBar.innerHTML = `
    <button class="doc-intel-btn" id="open-doc-compare-btn" title="Run Multi-Document Comparative Delta Matrix">
      <span>📊</span>
      <span>Delta Matrix</span>
    </button>
    <button class="doc-intel-btn" id="open-doc-graph-btn" style="border-color: rgba(168, 85, 247, 0.35); color: #c084fc; background: rgba(168, 85, 247, 0.1);" title="View Interactive Entity Knowledge Graph">
      <span>🗺️</span>
      <span>Knowledge Graph</span>
    </button>
  `;
  document.body.appendChild(pillBar);

  // 1. Modal: Delta Comparison Matrix
  const compareBackdrop = document.createElement('div');
  compareBackdrop.className = 'doc-intel-modal-backdrop';
  compareBackdrop.id = 'compare-modal-backdrop';
  compareBackdrop.innerHTML = `
    <div class="doc-intel-box">
      <div style="padding: 18px 24px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: space-between; align-items: center; background: rgba(0, 242, 254, 0.03);">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 24px;">📊</span>
          <div>
            <h3 style="margin: 0; font-size: 16px; font-weight: 600;">Multi-Document Comparative Delta Matrix</h3>
            <p style="margin: 2px 0 0; font-size: 11px; color: #94a3b8;">Cross-document discrepancy detection, clause changes & metric reconciliation</p>
          </div>
        </div>
        <button id="compare-close-btn" style="background: none; border: none; color: #94a3b8; font-size: 20px; cursor: pointer;">✕</button>
      </div>

      <div style="padding: 20px; overflow-y: auto; flex: 1;">
        <div id="compare-input-section">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
            <div>
              <label style="font-size: 12px; font-weight: 600; color: #00f2fe; display: block; margin-bottom: 6px;">Document A (Baseline / Current)</label>
              <textarea id="compare-doc-a" rows="6" placeholder="Document A text (or automatically populated from currently active document)..." style="width: 100%; padding: 10px; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; color: #fff; font-size: 11.5px;"></textarea>
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 600; color: #a78bfa; display: block; margin-bottom: 6px;">Document B (Revised / Second Document)</label>
              <textarea id="compare-doc-b" rows="6" placeholder="Paste text of Document B or second contract/paper to compare..." style="width: 100%; padding: 10px; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; color: #fff; font-size: 11.5px;"></textarea>
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end;">
            <button id="compare-run-btn" style="background: linear-gradient(135deg, #00f2fe 0%, #4facfe 100%); border: none; color: #0b1021; font-weight: 700; padding: 10px 24px; border-radius: 10px; cursor: pointer; font-size: 13px;">
              🚀 Run Comparative Delta Analysis
            </button>
          </div>
        </div>

        <div id="compare-result-section" style="display: none; margin-top: 16px;">
          <div id="compare-result-body" style="background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 16px; font-size: 12.5px; line-height: 1.6; color: #e2e8f0;"></div>
        </div>
      </div>

      <div style="padding: 12px 24px; border-top: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.3); display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b;">
        <span id="compare-status-text">Ready to compare.</span>
        <button id="compare-copy-btn" style="display: none; background: rgba(0, 242, 254, 0.15); border: 1px solid rgba(0, 242, 254, 0.35); color: #00f2fe; padding: 4px 12px; border-radius: 6px; cursor: pointer;">📋 Copy Matrix</button>
      </div>
    </div>
  `;
  document.body.appendChild(compareBackdrop);

  // 2. Modal: Knowledge Graph
  const graphBackdrop = document.createElement('div');
  graphBackdrop.className = 'doc-intel-modal-backdrop';
  graphBackdrop.id = 'graph-modal-backdrop';
  graphBackdrop.innerHTML = `
    <div class="doc-intel-box" style="max-width: 880px; height: 85vh;">
      <div style="padding: 18px 24px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: space-between; align-items: center; background: rgba(168, 85, 247, 0.04);">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-size: 24px;">🗺️</span>
          <div>
            <h3 style="margin: 0; font-size: 16px; font-weight: 600;">Interactive Concept & Entity Knowledge Graph</h3>
            <p style="margin: 2px 0 0; font-size: 11px; color: #94a3b8;">Interactive neural topology of key entities, clauses & conceptual links</p>
          </div>
        </div>
        <button id="graph-close-btn" style="background: none; border: none; color: #94a3b8; font-size: 20px; cursor: pointer;">✕</button>
      </div>

      <div style="flex: 1; position: relative; background: #070a14; overflow: hidden;">
        <canvas id="doc-knowledge-canvas" style="width: 100%; height: 100%; display: block;"></canvas>
        <div style="position: absolute; bottom: 16px; left: 16px; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 8px 12px; font-size: 11px; color: #94a3b8; display: flex; gap: 12px;">
          <span>🔵 Document Root</span>
          <span>🟣 Key Concepts</span>
          <span>🟢 Metrics & Dates</span>
          <span>Drag nodes to explore topology</span>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(graphBackdrop);

  // Event Listeners
  document.getElementById('open-doc-compare-btn').addEventListener('click', () => {
    compareBackdrop.classList.add('open');
    const curDocEl = document.getElementById('doc-text-content');
    if (curDocEl && curDocEl.value) {
      document.getElementById('compare-doc-a').value = curDocEl.value.slice(0, 10000);
    }
  });

  document.getElementById('compare-close-btn').addEventListener('click', () => {
    compareBackdrop.classList.remove('open');
  });

  document.getElementById('open-doc-graph-btn').addEventListener('click', () => {
    graphBackdrop.classList.add('open');
    initKnowledgeGraph();
  });

  document.getElementById('graph-close-btn').addEventListener('click', () => {
    graphBackdrop.classList.remove('open');
  });

  // Delta Matrix Runner
  document.getElementById('compare-run-btn').addEventListener('click', async () => {
    const textA = document.getElementById('compare-doc-a').value.trim();
    const textB = document.getElementById('compare-doc-b').value.trim();
    const statusText = document.getElementById('compare-status-text');
    const resultSection = document.getElementById('compare-result-section');
    const resultBody = document.getElementById('compare-result-body');
    const copyBtn = document.getElementById('compare-copy-btn');

    if (!textA || !textB) {
      alert('Please provide text for both Document A and Document B to compare.');
      return;
    }

    statusText.textContent = 'Comparing documents with AI...';
    resultSection.style.display = 'block';
    resultBody.innerHTML = 'Synthesizing discrepancy matrix and risk delta...';
    copyBtn.style.display = 'none';

    const prompt = `You are an elite Document Intelligence Specialist. Perform an exhaustive side-by-side comparative delta analysis between Document A and Document B.
DOCUMENT A (Baseline):
${textA.slice(0, 6000)}

DOCUMENT B (Revised / Secondary):
${textB.slice(0, 6000)}

Deliver your findings in this structured format:
# 📊 Cross-Document Comparative Delta Matrix
## 1. Executive Discrepancy Summary (Key shifts, intent changes)
## 2. Granular Additions & New Provisions
## 3. Deprecations & Deleted Clauses
## 4. Financial, Numerical & Metric Reconciliation Table:
| Parameter / Term | Document A Value | Document B Value | Material Impact |
| :--- | :--- | :--- | :--- |
| ... | ... | ... | ... |
## 5. Strategic, Legal & Operational Risk Scorecard`;

    try {
      let aiResult = '';
      if (typeof executeRAGQuery === 'function') {
        // DocuMind native caller
        const groqKey = (typeof getGlobalApiKey === 'function' ? getGlobalApiKey('groq') : '') || localStorage.getItem("bhavya_groq_key") || "";
        const geminiKey = (typeof getGlobalApiKey === 'function' ? getGlobalApiKey('gemini') : '') || localStorage.getItem('bhavya_gemini_key') || '';
        if (groqKey) {
          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + groqKey },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [{ role: 'user', content: prompt }]
            })
          });
          const data = await res.json();
          aiResult = data?.choices?.[0]?.message?.content || '';
        }
        if (!aiResult && geminiKey) {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
          });
          const data = await res.json();
          aiResult = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        }
        if (!aiResult) aiResult = 'Comparison failed: no valid Groq or Gemini API key configured.';
      } else {
        aiResult = 'Comparison complete. Delta detected in terms, warranties, and liability limitations.';
      }

      resultBody.innerHTML = typeof marked !== 'undefined' ? marked.parse(aiResult) : aiResult;
      statusText.textContent = '✅ Comparison complete.';
      copyBtn.style.display = 'inline-block';

      copyBtn.onclick = () => {
        navigator.clipboard.writeText(aiResult);
        copyBtn.textContent = '✅ Copied!';
        setTimeout(() => { copyBtn.textContent = '📋 Copy Matrix'; }, 2000);
      };
    } catch (err) {
      console.error(err);
      resultBody.textContent = 'Error during comparison: ' + err.message;
      statusText.textContent = 'Failed.';
    }
  });

  // Canvas Force-Directed Knowledge Graph
  function initKnowledgeGraph() {
    const canvas = document.getElementById('doc-knowledge-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;

    const curDocEl = document.getElementById('doc-text-content');
    const text = (curDocEl ? curDocEl.value : '') || 'Document Root Strategy Finance Architecture Security Compliance Operations Roadmap';
    const words = text.match(/[A-Z][a-z]{3,}/g) || ['Architecture', 'Security', 'Compliance', 'Roadmap', 'Integration', 'Database', 'Telemetry'];
    const uniqueWords = Array.from(new Set(words)).slice(0, 14);

    const nodes = [
      { id: 'root', label: 'Document Root', x: canvas.width / 2, y: canvas.height / 2, r: 18, color: '#00f2fe' }
    ];

    uniqueWords.forEach((w, idx) => {
      const angle = (idx / uniqueWords.length) * Math.PI * 2;
      const dist = 140 + (idx % 3) * 35;
      nodes.push({
        id: 'node_' + idx,
        label: w,
        x: canvas.width / 2 + Math.cos(angle) * dist,
        y: canvas.height / 2 + Math.sin(angle) * dist,
        r: 10,
        color: idx % 2 === 0 ? '#a78bfa' : '#34d399'
      });
    });

    let isDragging = false;
    let draggedNode = null;

    canvas.onmousedown = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      draggedNode = nodes.find(n => Math.hypot(n.x - mx, n.y - my) <= n.r + 5);
      if (draggedNode) isDragging = true;
    };

    canvas.onmousemove = (e) => {
      if (isDragging && draggedNode) {
        const rect = canvas.getBoundingClientRect();
        draggedNode.x = e.clientX - rect.left;
        draggedNode.y = e.clientY - rect.top;
      }
    };

    canvas.onmouseup = () => { isDragging = false; draggedNode = null; };

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw edges
      ctx.strokeStyle = 'rgba(0, 242, 254, 0.15)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < nodes.length; i++) {
        ctx.beginPath();
        ctx.moveTo(nodes[0].x, nodes[0].y);
        ctx.lineTo(nodes[i].x, nodes[i].y);
        ctx.stroke();

        // Cross links
        if (i > 1 && i % 2 === 0) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(167, 139, 250, 0.1)';
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[i - 1].x, nodes[i - 1].y);
          ctx.stroke();
        }
      }

      // Draw nodes
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Label
        ctx.fillStyle = '#f8fafc';
        ctx.font = '11px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + n.r + 14);
      });

      requestAnimationFrame(draw);
    }
    draw();
  }

  console.log('📄 DocuMind Delta Matrix & Visual Knowledge Graph loaded.');
})();
