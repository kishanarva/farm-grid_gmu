import 'dotenv/config';
import { SUPABASE_URL, supabasePublic } from '../server/lib/supabase.mjs';
import { createAIProvider } from '../server/ai-chatbot/services/ai/index.js';

export default async function handler(_req, res) {
  try {
    const aiProvider = createAIProvider(process.env);
    const { error } = await supabasePublic.from('equipment').select('id').limit(1);
    const aiInfo = aiProvider.getInfo();

    return res.status(200).json({
      status: 'ok',
      service: 'farmgrid-serverless',
      supabaseUrl: SUPABASE_URL,
      supabaseConnected: !error,
      ...aiInfo,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      error: err instanceof Error ? err.message : 'Health check failed',
    });
  }
}

