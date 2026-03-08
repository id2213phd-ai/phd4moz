import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase URL or Service Key');
    process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function createTestUser() {
    const email = `test_admin_${Date.now()}@example.com`;
    const password = 'password123';

    console.log(`Creating user ${email}...`);
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: 'Test Administrator', role: 'admin' }
    });

    if (error) {
        console.error('Error creating user:', error);
        process.exit(1);
    }

    console.log('User created successfully:', data.user.id);
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);

    // Write the credentials to a temporary file for the Playwright script to read
    fs.writeFileSync('tests/test-credentials.json', JSON.stringify({ email, password }, null, 2));
}

createTestUser();
