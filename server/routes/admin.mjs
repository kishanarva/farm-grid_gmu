import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.mjs';

const router = Router();

function toCsv(rows) {
  if (!rows || rows.length === 0) return 'No data available\n';
  const headers = Object.keys(rows[0]);
  const escape = (val) => {
    const s = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(',')),
  ].join('\n');
}

router.get('/summary', requireAuth, requireRole('admin'), async (req, res) => {
  const { data, error } = await req.supabase.rpc('admin_dashboard_summary');
  if (error) {
    return res.status(400).json({ error: error.message });
  }
  return res.json({ summary: data });
});

router.get('/reports/:type', requireAuth, requireRole('admin'), async (req, res) => {
  const { type } = req.params;
  let query;

  switch (type) {
    case 'farmers':
      query = req.supabase.from('user_profiles').select('*').eq('role', 'farmer');
      break;
    case 'owners':
      query = req.supabase.from('user_profiles').select('*').eq('role', 'owner');
      break;
    case 'equipment':
      query = req.supabase.from('equipment').select('*');
      break;
    case 'bookings':
      query = req.supabase.from('bookings').select('*').order('created_at', { ascending: false });
      break;
    case 'revenue':
      query = req.supabase.from('payments').select('*').order('created_at', { ascending: false });
      break;
    case 'activity':
      query = req.supabase.from('activity_logs').select('*').order('created_at', { ascending: false });
      break;
    default:
      return res.status(400).json({ error: `Unsupported report type "${type}".` });
  }

  const { data, error } = await query;
  if (error) {
    return res.status(400).json({ error: error.message });
  }

  const csv = toCsv(data || []);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="farmgrid-${type}-report-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  return res.send(csv);
});

export default router;

