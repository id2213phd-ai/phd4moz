import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error('Missing environment variables. Check .env.local');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

const personas = [
    {
        email: 'admin@phd4moz.mz',
        password: 'adminadmin',
        full_name: 'Administrador PhD4Moz',
        role: 'admin'
    },
    {
        email: 'mentor@phd4moz.mz',
        password: 'mentormentor',
        full_name: 'Mentor Exemplo',
        role: 'mentor'
    },
    {
        email: 'aluno@phd4moz.mz',
        password: 'alunoaluno',
        full_name: 'Aluno de Doutoramento',
        role: 'student'
    },
    {
        email: 'coord@phd4moz.mz',
        password: 'coordcoord',
        full_name: 'Coordenador Científico',
        role: 'admin'
    },
    {
        email: 'investigador@phd4moz.mz',
        password: 'investigador123',
        full_name: 'Investigador Sénior',
        role: 'mentor'
    }
];

async function seed() {
    console.log('🚀 Seeding personas...');

    for (const persona of personas) {
        console.log(`Checking ${persona.email}...`);

        // Check if user exists
        const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
        if (listError) {
            console.error('Error listing users:', listError);
            return;
        }

        const existingUser = users.find(u => u.email === persona.email);

        if (existingUser) {
            console.log(`User ${persona.email} already exists. Updating password...`);
            const { error: updateError } = await supabase.auth.admin.updateUserById(
                existingUser.id,
                {
                    password: persona.password,
                    user_metadata: {
                        full_name: persona.full_name,
                        role: persona.role
                    },
                    email_confirm: true
                }
            );
            if (updateError) console.error(`Error updating ${persona.email}:`, updateError.message);
        } else {
            console.log(`Creating user ${persona.email}...`);
            const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
                email: persona.email,
                password: persona.password,
                user_metadata: {
                    full_name: persona.full_name,
                    role: persona.role
                },
                email_confirm: true
            });

            if (createError) {
                console.error(`Error creating ${persona.email}:`, createError.message);
            } else {
                console.log(`User ${persona.email} created successfully.`);
            }
        }
    }

    console.log('✅ Seeding complete!');
}

seed();
