
// ------------------------------------------------------------------
// APP CONFIGURATION
// ------------------------------------------------------------------

// SAFETY WARNING:
// If you are pushing this code to GitHub, DO NOT paste your keys here.
// Instead, use "Environment Variables" in Netlify or Vercel.

// 1. Database Keys (Supabase)
// If using Netlify, add variables: VITE_SUPABASE_URL, VITE_SUPABASE_KEY
export const SUPABASE_URL: string = ''; 
export const SUPABASE_ANON_KEY: string = '';

// 2. AI Robot Key (Google Gemini)
// If using Netlify, add variable: VITE_API_KEY
export const GEMINI_API_KEY: string = '';

// ------------------------------------------------------------------
// Internal Logic (Do not edit below)
// ------------------------------------------------------------------

// This checks if keys are present in Config OR Environment Variables
export const IS_SUPABASE_CONFIGURED = 
  (SUPABASE_URL !== '' && !SUPABASE_URL.includes('YOUR_SUPABASE')) || 
  // @ts-ignore
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_SUPABASE_URL);
