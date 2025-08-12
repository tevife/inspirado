import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' }); // <- carrega .env.local

if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.error('Faltam envs. Confira .env.local');
  console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('ANON (começo):', (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').slice(0, 12), '...');
  process.exit(1);
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY // só leitura
);

const { data, error } = await supabase
  .from('pins')
  .select('*')
  .limit(10);

console.log('Error:', error);
console.log('Data:', data);