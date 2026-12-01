// 保存してよい内容かを確認する（画面側の入力制限に頼らない）
import { SCOPES, IDS, FIELDS, PHOTO_FIELDS, NUM_FIELDS, HIST_FIELDS, parseHist } from '../../shared/family.js';
import { PREFS } from '../../shared/prefs.js';

const PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
export const MAX_BODY = 900000;
export const MAX_PHOTO = 280000;
export const MAX_HERO = 700000;   // ホームの写真だけ大きめ（画質のため）
export const MAX_TEXT = 2000;

export const validatePut = (scope, id, data) => {
  if (!SCOPES.includes(scope)) return 'bad scope';
  if (!IDS[scope].includes(id)) return 'bad id';
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'bad data';
  const keys = Object.keys(data);
  if (keys.length === 0 || keys.length > FIELDS[scope].length) return 'bad data';
  for (const k of keys) {
    if (!FIELDS[scope].includes(k)) return 'bad field';
    const v = data[k];
    if (typeof v !== 'string') return 'bad value';
    if (PHOTO_FIELDS.includes(k)) {
      if (v !== '' && (v.length > (k === 'heroPhoto' ? MAX_HERO : MAX_PHOTO) || !PHOTO_RE.test(v))) return 'bad photo';
    } else if (NUM_FIELDS[k] && (scope === 'site' || scope === 'people')) {
      const [lo, hi] = NUM_FIELDS[k];
      if (v !== '' && (!/^\d{1,3}(\.\d)?$/.test(v) || +v < lo || +v > hi)) return 'bad value';
    } else if (scope === 'site' && HIST_FIELDS.includes(k)) {
      if (v !== '' && !parseHist(v)) return 'bad value';
    } else if (v.length > MAX_TEXT) {
      return 'too long';
    } else if (scope === 'people' && (k === 'live' || k === 'birth') && v !== '' && !PREFS.includes(v)) {
      return 'bad prefecture';
    } else if (scope === 'people' && k === 'late' && v !== '' && v !== '1') {
      return 'bad value';
    }
  }
  return null;
};
