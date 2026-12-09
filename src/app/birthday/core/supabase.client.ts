import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://wkrwxsvbpxyfkjxeuejx.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_b1T9tQEfpI3Q6FRkJb5oSQ_dA75lpsx';
export const SUPABASE_STORAGE_BUCKET = 'surprise-assets';
export const SUPABASE_MAX_FILE_BYTES = 50 * 1024 * 1024;

export const SUPABASE_ALLOWED_FILE_TYPES = [
  'image/png',
  'image/jpeg',
  'audio/mpeg',
  'audio/mp4',
  'video/mp4'
] as const;

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
