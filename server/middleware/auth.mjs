import { createUserSupabaseClient, supabasePublic } from '../lib/supabase.mjs';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (header.toLowerCase().startsWith('bearer ')) {
    return header.slice(7).trim();
  }
  return '';
}

export async function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    req.user = null;
    req.userProfile = null;
    req.supabase = supabasePublic;
    return next();
  }

  try {
    const { data, error } = await supabasePublic.auth.getUser(token);
    if (error || !data?.user) {
      req.user = null;
      req.userProfile = null;
      req.supabase = supabasePublic;
      return next();
    }

    const client = createUserSupabaseClient(token);
    const { data: profile } = await client
      .from('user_profiles')
      .select('id, role, full_name, phone, email, location, verification_status, account_status')
      .eq('id', data.user.id)
      .maybeSingle();

    req.user = data.user;
    req.userProfile = profile || null;
    req.supabase = client;
    return next();
  } catch {
    req.user = null;
    req.userProfile = null;
    req.supabase = supabasePublic;
    return next();
  }
}

export async function requireAuth(req, res, next) {
  await optionalAuth(req, res, () => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required. Missing or invalid Supabase token.' });
    }
    if (req.userProfile?.account_status && req.userProfile.account_status !== 'active') {
      return res.status(403).json({ error: 'Account is suspended or deactivated.' });
    }
    return next();
  });
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const role = req.userProfile?.role || 'farmer';
    if (!allowedRoles.includes(role)) {
      return res.status(403).json({
        error: `Forbidden: requires role [${allowedRoles.join(', ')}], current role is "${role}".`,
      });
    }
    return next();
  };
}

