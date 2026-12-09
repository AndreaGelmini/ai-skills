type Json = Record<string, unknown>;
export const profileNames = ['light','balanced','deep'] as const;
const modes = ['immediate','mixed','review','manual'] as const;
const obj = (v: unknown): v is Json => v !== null && typeof v === 'object' && !Array.isArray(v);
function expect(ok: unknown, msg: string): asserts ok { if (!ok) throw new Error(msg); }
function only(v: Json, keys: readonly string[], label: string) { expect(Object.keys(v).every(k=>keys.includes(k)), 'Unknown '+label+' field'); }
export function validateEvolution(v: unknown) {
  expect(obj(v), 'Expected profile_evolution object'); only(v,['mode','review_interval_days'],'profile_evolution');
  expect(modes.includes(v.mode as typeof modes[number]), 'Invalid profile evolution mode');
  expect(v.review_interval_days === null || typeof v.review_interval_days === 'number' && Number.isSafeInteger(v.review_interval_days) && v.review_interval_days > 0 && v.review_interval_days <= 3650, 'Expected review interval in days (1–3650) or null');
}
export function validateDelegation(v: unknown) {
  expect(obj(v), 'Expected delegation object'); only(v,['enabled','profiles','fallback'],'delegation');
  expect(typeof v.enabled === 'boolean' && v.fallback === 'ask', 'Expected delegation enabled boolean and fallback ask');
  expect(obj(v.profiles), 'Expected execution profiles object'); only(v.profiles,profileNames,'execution profile');
  for (const profile of Object.values(v.profiles)) {
    expect(obj(profile), 'Expected execution profile object'); only(profile,['model','reasoning_effort'],'execution profile');
    expect(typeof profile.model === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,199}$/.test(profile.model), 'Expected model identifier, without embedded variant or credentials');
    if (profile.reasoning_effort !== undefined) expect(typeof profile.reasoning_effort === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/.test(profile.reasoning_effort), 'Invalid reasoning effort');
  }
}
export const preferenceDefaults = {
  profile_evolution: {mode:'mixed',review_interval_days:null},
  delegation: {enabled:true,profiles:{},fallback:'ask'}
};
export function reviewStatus(settings: Json, now = new Date()) {
  const policy = settings.profile_evolution ?? preferenceDefaults.profile_evolution;
  validateEvolution(policy);
  const interval = (policy as {review_interval_days:number|null}).review_interval_days;
  const last = settings.last_reviewed_at ?? null;
  expect(last === null || typeof last === 'string' && Number.isFinite(Date.parse(last)) && new Date(last).toISOString() === last,'Invalid last_reviewed_at');
  const next = last !== null && interval !== null ? new Date(Date.parse(last as string)+interval*86400000) : null;
  const enabled = interval !== null;
  const due = settings.configuration === 'approved' && enabled && (next === null || next.getTime() <= now.getTime());
  return {enabled,due,last_reviewed_at:last,next_review_at:next?.toISOString()??null,overdue_days:due&&next!==null?Math.floor((now.getTime()-next.getTime())/86400000):null};
}
