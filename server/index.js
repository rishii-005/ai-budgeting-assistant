import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json({ limit: '1mb' }));

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function buildLocalAdvice(message, expenses = [], budgetGoal = 0) {
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const byCategory = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount || 0);
    return acc;
  }, {});
  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  const remaining = Number(budgetGoal || 0) - total;

  return [
    `I am running in free demo mode, so here is a local AI-style budget review based on your data.`,
    `You have tracked ${money.format(total)} in spending${budgetGoal ? ` against a goal of ${money.format(budgetGoal)}` : ''}.`,
    topCategory ? `Your highest category is ${topCategory[0]} at ${money.format(topCategory[1])}. Start there for the fastest savings.` : `Add a few expenses first and I can make the advice more personal.`,
    remaining < 0
      ? `You are over budget by ${money.format(Math.abs(remaining))}. Pause flexible spending for 48 hours, then move one non-essential category into a weekly cap.`
      : `You still have ${money.format(Math.max(remaining, 0))} left. Try splitting it into weekly limits so the month stays predictable.`,
    `For your question: "${message}" - a practical next step is to set one category limit, review it every Sunday, and automate a small saving before spending begins.`,
  ].join('\n\n');
}

function extractGeminiText(data) {
  return (
    data?.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text)
      .filter(Boolean)
      .join('\n') || ''
  );
}

function parseJsonSafely(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function extractGeminiErrorMessage(errorText) {
  const parsed = parseJsonSafely(errorText);
  return parsed?.error?.message || errorText || 'Gemini request failed.';
}

function buildTemporaryAiFallback(message, expenses, budgetGoal, serviceMessage) {
  return [
    serviceMessage || 'Gemini abhi temporary unavailable hai, isliye local budgeting fallback dikhaya gaya hai.',
    '',
    buildLocalAdvice(message, expenses, budgetGoal),
  ].join('\n');
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchGeminiWithRetry(url, options, retries = 2) {
  let response = await fetch(url, options);

  for (let attempt = 0; attempt < retries; attempt += 1) {
    if (response.status !== 429 && response.status !== 503) {
      return response;
    }

    await wait(1200 * (attempt + 1));
    response = await fetch(url, options);
  }

  return response;
}

function createFinancePrompt({ message, expenses, budgetGoal, totals }) {
  return [
    {
      role: 'system',
      content:
        'You are AI Budgeting Assistant, a helpful personal finance coach. Give clear, beginner-friendly budgeting advice. Do not provide investment, tax, or legal advice. Keep answers practical, warm, and concise.',
    },
    {
      role: 'user',
      content: JSON.stringify(
        {
          userQuestion: message,
          budgetGoal,
          totals,
          localExpenses: expenses,
          instruction:
            'Analyze the spending data, mention the strongest pattern, and suggest 3 specific actions. Use INR currency when amounts are present.',
        },
        null,
        2,
      ),
    },
  ];
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, provider: process.env.AI_PROVIDER || 'mock' });
});

app.post('/api/chat', async (req, res) => {
  const { message, expenses = [], budgetGoal = 0, totals = {} } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const provider = (process.env.AI_PROVIDER || 'mock').toLowerCase();

  if (provider === 'mock') {
    return res.json({ reply: buildLocalAdvice(message, expenses, budgetGoal), provider: 'mock' });
  }

  const isOpenRouter = provider === 'openrouter';
  const isGemini = provider === 'gemini';
  const apiKey = isOpenRouter ? process.env.OPENROUTER_API_KEY : process.env.OPENAI_API_KEY;
  const model = isOpenRouter
    ? process.env.OPENROUTER_MODEL || 'qwen/qwen3-235b-a22b:free'
    : process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const url = isOpenRouter
    ? process.env.AI_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';

  if (isGemini) {
    const geminiKey = process.env.GEMINI_API_KEY;
    const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (!geminiKey) {
      return res.json({
        reply: buildLocalAdvice(message, expenses, budgetGoal),
        provider: 'mock',
        note: 'Missing GEMINI_API_KEY, so demo mode answered instead.',
      });
    }

    try {
      const response = await fetchGeminiWithRetry(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': geminiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: 'You are AI Budgeting Assistant, a helpful personal finance coach. Give clear, beginner-friendly budgeting advice. Do not provide investment, tax, or legal advice. Keep answers practical, warm, and concise.',
                },
              ],
            },
            generationConfig: {
              temperature: 0.45,
            },
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: JSON.stringify(
                      {
                        userQuestion: message,
                        budgetGoal,
                        totals,
                        localExpenses: expenses,
                        instruction:
                          'Analyze the spending data, mention the strongest pattern, and suggest 3 specific actions. Use INR currency when amounts are present.',
                      },
                      null,
                      2,
                    ),
                  },
                ],
              },
            ],
          }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        const errorMessage = extractGeminiErrorMessage(errorText);

        if (response.status === 429 || response.status === 503) {
          return res.json({
            reply: buildTemporaryAiFallback(message, expenses, budgetGoal, errorMessage),
            provider: 'mock',
            note: 'Gemini temporary unavailable.',
          });
        }

        return res.status(response.status).json({ error: errorMessage || 'Gemini request failed.' });
      }

      const data = await response.json();
      const reply = extractGeminiText(data) || 'I could not generate a response.';
      return res.json({ reply, provider: 'gemini' });
    } catch (error) {
      return res.status(500).json({ error: error.message || 'Server error.' });
    }
  }

  if (!apiKey) {
    return res.json({
      reply: buildLocalAdvice(message, expenses, budgetGoal),
      provider: 'mock',
      note: `Missing ${isOpenRouter ? 'OPENROUTER_API_KEY' : 'OPENAI_API_KEY'}, so demo mode answered instead.`,
    });
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        ...(isOpenRouter
          ? {
              'HTTP-Referer': 'http://localhost:5173',
              'X-Title': 'AI Budgeting Assistant',
            }
          : {}),
      },
      body: JSON.stringify({
        model,
        messages: createFinancePrompt({ message, expenses, budgetGoal, totals }),
        temperature: 0.45,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText || 'AI request failed.' });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content || 'I could not generate a response.';
    res.json({ reply, provider });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Server error.' });
  }
});

app.listen(PORT, () => {
  console.log(`AI Budgeting Assistant server running on http://localhost:${PORT}`);
});
