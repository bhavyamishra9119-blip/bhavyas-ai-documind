const keys = {
  groqKey: process.env.GROQ_API_KEY || process.env.Groq_Key || "",
  geminiKey: process.env.GEMINI_API_KEY || process.env.Gemini_Key || "",
  openRouterKey: process.env.OPENROUTER_API_KEY || process.env.OpenRouter_Key || "",
  mistralKey: process.env.MISTRAL_API_KEY || process.env.Mistral_Key || "",
  sambaNovaKey: process.env.SAMBANOVA_API_KEY || process.env.SambaNova_Key || "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || process.env.Anthropic_Key || ""
};

export const config = {
  runtime: 'edge'
};

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-gemini-key, x-groq-key, x-openrouter-key'
      }
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'POST required' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
  }

  try {
    const { prompt, model, systemPrompt } = await req.json();

    if (!prompt || !prompt.trim()) {
      return new Response(JSON.stringify({ error: 'Prompt is required' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    const sys = systemPrompt || "You are Bhavya DocuMind, an elite AI document intelligence assistant. Provide deep, structured analysis with clear headers, bullet points, citations, and mathematical accuracy.";
    const selectedModel = (model || 'gemini').toLowerCase();

    // Check for user-provided custom keys
    const userGeminiKey = req.headers.get('x-gemini-key');
    const userGroqKey = req.headers.get('x-groq-key');
    const userORKey = req.headers.get('x-openrouter-key');

    let reply = null;
    let providerUsed = '';

    // 1. Groq Llama 3.3 70B (Primary if selected or fallback)
    if (selectedModel === 'groq') {
      const activeGroqKey = (userGroqKey && userGroqKey.length > 15) ? userGroqKey : keys.groqKey;
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + activeGroqKey
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            temperature: 0.2,
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'Groq Llama 3.3 70B';
        }
      } catch(e) {
        console.warn('Groq error:', e.message);
      }
    }

    // 2. OpenRouter DeepSeek R1 / Auto-RAG
    if (!reply && selectedModel === 'openrouter') {
      const activeORKey = (userORKey && userORKey.length > 15) ? userORKey : keys.openRouterKey;
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + activeORKey
          },
          body: JSON.stringify({
            model: 'deepseek/deepseek-r1:free',
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'OpenRouter DeepSeek-R1';
        }
      } catch(e) {}
    }

    // 3. Mistral Codestral / Large
    if (!reply && selectedModel === 'mistral') {
      try {
        const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.mistralKey
          },
          body: JSON.stringify({
            model: 'codestral-latest',
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'Mistral Codestral';
        }
      } catch(e) {}
    }

    // 4. SambaNova Llama 3.3
    if (!reply && selectedModel === 'sambanova') {
      try {
        const res = await fetch('https://api.sambanova.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.sambaNovaKey
          },
          body: JSON.stringify({
            model: 'Meta-Llama-3.3-70B-Instruct',
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'SambaNova Llama 3.3';
        }
      } catch(e) {}
    }

    // 5. Universal High-Speed Fallback: Groq Llama 3.3 70B
    if (!reply) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.groqKey
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            temperature: 0.2,
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'Groq Llama 3.3 70B (High-Speed Edge)';
        }
      } catch(e) {}
    }

    // 6. Secondary Fallback: Mistral Codestral
    if (!reply) {
      try {
        const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.mistralKey
          },
          body: JSON.stringify({
            model: 'codestral-latest',
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'Mistral Codestral';
        }
      } catch(e) {}
    }

    if (!reply) {
      return new Response(JSON.stringify({ error: 'All AI RAG reasoning engines are currently busy. Please retry.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      content: reply,
      provider: providerUsed
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch(err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}
