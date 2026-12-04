import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { SUPABASE_URL, supabasePublic } from './lib/supabase.mjs';
import weatherRouter from './routes/weather.mjs';
import aiRouter, { voiceRouter } from './routes/ai.mjs';
import bookingsRouter, { healingRouter } from './routes/bookings.mjs';
import paymentsRouter from './routes/payments.mjs';
import adminRouter from './routes/admin.mjs';
import { createAIProvider } from './ai-chatbot/services/ai/index.js';
import { createChatRouter } from './ai-chatbot/routes/chat.routes.js';
import { createVoiceRouter } from './ai-chatbot/routes/voice.routes.js';
import { createTranslateRouter } from './ai-chatbot/routes/translate.routes.js';
import { chatRateLimiter, voiceRateLimiter } from './ai-chatbot/middleware/rateLimit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4000);

const aiProvider = createAIProvider(process.env);
const app = express();
app.use(cors());
app.use(express.json({ limit: '16mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    const { error } = await supabasePublic.from('equipment').select('id').limit(1);
    const aiInfo = aiProvider.getInfo();
    res.json({
      status: 'ok',
      service: 'farmgrid-backend',
      supabaseUrl: SUPABASE_URL,
      supabaseConnected: !error,
      ...aiInfo,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      error: err instanceof Error ? err.message : 'Health check failed',
    });
  }
});

app.use('/api/weather', weatherRouter);
app.use('/api/ai', aiRouter);
app.use('/api/chat', createChatRouter({ provider: aiProvider, rateLimiter: chatRateLimiter }));
app.use('/api/voice', createVoiceRouter({ provider: aiProvider, rateLimiter: voiceRateLimiter }));
app.use('/api/translate', createTranslateRouter({ provider: aiProvider }));
app.use('/api/voice', voiceRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/healing', healingRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/admin', adminRouter);

// Serve Vite production bundle when dist/ exists in production mode
const distDir = path.resolve(__dirname, '..', 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  const statusCode = err?.status || err?.statusCode || 500;
  res.status(statusCode).json({
    error: err?.code || (statusCode === 400 ? 'Invalid JSON request body' : 'Internal server error'),
    message: err instanceof Error ? err.message : 'Unexpected failure',
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    const aiInfo = aiProvider.getInfo();
    console.log(
      `FarmGrid backend running on http://localhost:${PORT} (Supabase: ${SUPABASE_URL} | AI: ${aiInfo.model}, configured=${aiInfo.aiConfigured})`
    );
  });
}

export default app;
