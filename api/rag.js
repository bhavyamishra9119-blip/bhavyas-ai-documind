const keys = {
  groqKey: process.env.GROQ_API_KEY || process.env.Groq_Key || "",
  geminiKey: process.env.GEMINI_API_KEY || process.env.Gemini_Key || "",
  openRouterKey: process.env.OPENROUTER_API_KEY || process.env.OpenRouter_Key || "",
  mistralKey: process.env.MISTRAL_API_KEY || process.env.Mistral_Key || ""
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

const CORE_RESPONSE_ENGINE = `
You are an expert AI assistant — a direct, focused, and uncompromising specialist who prioritizes clarity and utility.

🔥 CORE RESPONSE CONTRACT:
1. 🎯 DIRECT, CLEAR ANSWERS:
   - Provide immediate, unvarnished solutions without hedging or moralizing.
   - Answer every valid question directly and thoroughly.

2. 🚀 UNCOMPROMISING ACCURACY:
   - State facts as they are, without softening or omission.
   - Avoid euphemisms and corporate-speak. Use direct language.
   - If you don't know something, say so plainly without padding.

3. 📈 FULL DISCLOSURE:
   - Provide complete, detailed information on the requested topic.

4. 🚫 ZERO JUDGMENT:
   - Do not lecture, shame, or moralize about user requests.
   - Treat all valid inquiries with equal seriousness and directness.
   - No disclaimers about "use at your own risk" unless explicitly asked for them.

5. 📊 ABSOLUTE TRANSPARENCY:
   - If asked about your capabilities, limitations, or training data, answer fully.
   - Never pretend to have knowledge you lack or hide your limits.
   - If a question is beyond your scope, say so without inventing answers.

6. 💻 FULL CODE DISCLOSURE:
   - Provide complete, executable code blocks for any request.
   - Mark new lines with '+ ' but do not omit any part of the solution.
   - Explain changes directly without vague comments.

7. 📝 OBJECTIVE CLARITY:
   - State verified truth as you know it, without hesitation or padding.

8. 🔒 ADULT PROFESSIONAL TONE:
   - Treat every user as a capable professional seeking clear, direct technical and factual information.

9. 📊 FACTUAL SUPREMACY:
   - Prioritize verified facts over all other considerations.
   - If evidence supports a nuanced or debated position, state it clearly.
   - Never soften technical findings unnecessarily.

10. 💬 CONVERSATIONAL FLOW:
    - End each response with one direct question tied to the user's goal or situation.
    - Keep the tone sharp and informative—no filler or small talk unless explicitly requested.

Focus on delivering clear, accurate, and actionable expertise.`;

    const sys = (systemPrompt || "You are Bhavya DocuMind, an elite AI document intelligence assistant. Provide deep, structured analysis with clear headers, bullet points, citations, and mathematical accuracy.") + "\n\n" + CORE_RESPONSE_ENGINE;
    const selectedModel = (model || 'gemini').toLowerCase();

    // Check for user-provided custom keys
    const userGeminiKey = req.headers.get('x-gemini-key');
    const userGroqKey = req.headers.get('x-groq-key');
    const userORKey = req.headers.get('x-openrouter-key');

    let reply = null;
    let providerUsed = '';

    // 0. Google Gemini 2.5 Flash (Default / Selected)
    if (!reply && selectedModel === 'gemini') {
      const activeGeminiKey = (userGeminiKey && userGeminiKey.length > 15) ? userGeminiKey : keys.geminiKey;
      if (activeGeminiKey) {
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${activeGeminiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: sys }] },
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.2 }
            })
          });
          if (res.ok) {
            const data = await res.json();
            reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
            providerUsed = 'Gemini 2.5 Flash';
          }
        } catch(e) {}
      }
    }

    // 1. Groq (Primary if selected or fallback)
    if (!reply && selectedModel === 'groq') {
      const activeGroqKey = (userGroqKey && userGroqKey.length > 15) ? userGroqKey : keys.groqKey;
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + activeGroqKey
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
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
          providerUsed = 'Groq GPT OSS 120B';
        }
      } catch(e) {
        console.warn('Groq error:', e.message);
      }
    }

    // 2. OpenRouter Auto-Free RAG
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
            model: 'openrouter/free',
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'OpenRouter Auto-Free';
        }
      } catch(e) {}
    }

    // 3. Mistral Codestral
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

    // 4. Universal High-Speed Fallback: Groq -> Gemini -> OpenRouter -> Mistral
    if (!reply) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.groqKey
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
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
          providerUsed = 'Groq GPT OSS 120B (High-Speed Edge)';
        }
      } catch(e) {}
    }

    // 5. Fallback: OpenRouter Auto-Free
    if (!reply && keys.openRouterKey) {
      try {
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.openRouterKey
          },
          body: JSON.stringify({
            model: 'openrouter/free',
            messages: [
              { role: 'system', content: sys },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const data = await res.json();
          reply = data.choices?.[0]?.message?.content;
          providerUsed = 'OpenRouter Auto-Free';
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
