// Script to inject environment variables into index.html during build
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

const indexPath = resolve('dist/index.html');
let html = readFileSync(indexPath, 'utf-8');

// Inject Supabase URL and Key
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

html = html.replace(
  '<meta name="supabase-url" id="supabase-url" content="">',
  `<meta name="supabase-url" id="supabase-url" content="${supabaseUrl}">`
);

html = html.replace(
  '<meta name="supabase-key" id="supabase-key" content="">',
  `<meta name="supabase-key" id="supabase-key" content="${supabaseKey}">`
);

writeFileSync(indexPath, html);
console.log('Environment variables injected successfully!');
