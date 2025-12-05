import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL as CONFIG_URL, SUPABASE_ANON_KEY as CONFIG_KEY } from '../config';

// 1. Try Config File (Highest Priority)
let url = CONFIG_URL;
let key = CONFIG_KEY;

// 2. Try Vite Environment Variables (Netlify/Vercel)
// @ts-ignore
if (url.includes('YOUR_SUPABASE') && typeof import.meta !== 'undefined' && import.meta.env) {
  // @ts-ignore
  if (import.meta.env.VITE_SUPABASE_URL) url = import.meta.env.VITE_SUPABASE_URL;
  // @ts-ignore
  if (import.meta.env.VITE_SUPABASE_KEY) key = import.meta.env.VITE_SUPABASE_KEY;
}

export const IS_CONFIGURED = url && !url.includes('YOUR_SUPABASE') && !url.includes('placeholder');

// Initialize the client with a fallback to prevent crashes if keys are missing
const finalUrl = IS_CONFIGURED ? url : 'https://placeholder.supabase.co';
const finalKey = IS_CONFIGURED ? key : 'placeholder';

export const supabase = createClient(finalUrl, finalKey);

export const reconnectSupabase = () => {
  console.log("Reconnecting... (Note: In production, this requires a page reload if keys changed)");
};