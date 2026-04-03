const SYSTEM = `You are a niche research analyst for developers going indie. Given a developer's stack, experience, and frustrations, generate exactly 4 monetizable product ideas tailored to them.

Respond ONLY with a JSON array. No markdown, no backticks, no preamble. Each item:
- title: string (3-5 words)
- tagline: string (one punchy sentence)
- effort: "low" | "medium" | "high"
- timeToRevenue: string (e.g. "2-4 weeks")
- monetization: string
- whyYou: string (why this person specifically)
- firstStep: string (one concrete action today)`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { stack, years, tired } = req.body;

  if (!stack) {
    return res.status(400).json({ error: 'Stack is required' });
  }

  const userMsg = `Stack: ${stack}\nYears of experience: ${years || 'not specified'}\nWhat I'm tired of: ${tired || 'not specified'}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM,
        messages: [{ role: 'user', content: userMsg }]
      })
    });

    const data = await response.json();
    const text = (data.content || []).map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const niches = JSON.parse(clean);

    res.status(200).json({ niches });
  } catch (e) {
    res.status(500).json({ error: 'Research failed. Please try again.' });
  }
}
