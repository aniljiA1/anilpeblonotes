// Uses native fetch (Node 18+)

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

const callAnthropic = async (prompt) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('Anthropic API key not configured.');
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-20240307',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Anthropic API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content?.[0]?.text || '';
};

const generateNoteSummary = async (title, content) => {
  const plainText = content.replace(/<[^>]*>/g, ' ').trim();

  if (!plainText || plainText.length < 30) {
    throw new Error('Note content is too short to summarize.');
  }

  const prompt = `You are a helpful AI assistant. Analyze the following note and respond ONLY with a valid JSON object (no markdown, no extra text).

Note Title: ${title || 'Untitled'}
Note Content:
${plainText.slice(0, 3000)}

Respond with this exact JSON structure:
{
  "summary": "A concise 2-3 sentence summary of the note content",
  "action_items": ["action item 1", "action item 2"],
  "suggested_title": "A clear, descriptive title for this note"
}

Rules:
- summary: 2-3 sentences maximum
- action_items: extract concrete tasks/todos, empty array if none
- suggested_title: short, specific, under 10 words
- Return ONLY the JSON object, nothing else`;

  const raw = await callAnthropic(prompt);

  // Parse JSON safely
  const clean = raw.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(clean);

  return {
    summary: parsed.summary || '',
    actionItems: Array.isArray(parsed.action_items) ? parsed.action_items : [],
    suggestedTitle: parsed.suggested_title || '',
    generatedAt: new Date(),
  };
};

module.exports = { generateNoteSummary };
