import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  console.error('Missing VITE_SUPABASE_URL!');
  process.exit(1);
}

const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

// Try with service key first, fallback to anon key
const supabase = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey);

async function createTestAdmin() {
  console.log('Creating test admin user...');

  const email = 'admin@admin.com';
  const password = 'admin123';

  try {
    // Try to create user with admin API if service key is available
    if (supabaseServiceKey) {
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          role: 'admin'
        }
      });

      if (authError) {
        console.error('Error creating auth user:', authError.message);
        return;
      }

      console.log('✓ Test admin user created successfully!');
    } else {
      // Fallback: use sign up
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role: 'admin'
          }
        }
      });

      if (authError) {
        console.error('Error creating auth user:', authError.message);
        return;
      }

      console.log('✓ Test admin user created successfully!');
      console.log('Note: You may need to confirm the email in Supabase Dashboard');
    }

    console.log('\nTest Admin Credentials:');
    console.log('Login: admin@admin.com');
    console.log('Senha: admin123');
    console.log('\nAccess: http://localhost:5173/admin');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

createTestAdmin();
