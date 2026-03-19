-- =============================================
-- PhD4Moz Co-Mentor Digital — Database Schema
-- Supabase / PostgreSQL
-- =============================================
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- =============================================
-- ENUMS
-- =============================================
CREATE TYPE user_role AS ENUM ('student', 'mentor', 'admin');
CREATE TYPE risk_level AS ENUM ('low', 'medium', 'high');
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed');
CREATE TYPE message_channel AS ENUM ('web', 'whatsapp', 'email');
CREATE TYPE meeting_status AS ENUM ('scheduled', 'completed', 'cancelled');
-- =============================================
-- PROFILES (extends Supabase auth.users)
-- =============================================
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    area TEXT,
    -- e.g., 'Saúde Pública', 'Epidemiologia'
    institution TEXT DEFAULT 'INS Moçambique',
    phone TEXT,
    avatar_url TEXT,
    clan_id UUID,
    level INTEGER DEFAULT 1,
    total_xp INTEGER DEFAULT 0,
    streak_days INTEGER DEFAULT 0,
    last_active_at TIMESTAMPTZ DEFAULT NOW(),
    wellbeing_score DECIMAL(3, 1) DEFAULT 5.0,
    risk_status risk_level DEFAULT 'low',
    onboarding_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- CLANS (Scientific Houses)
-- =============================================
CREATE TABLE clans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    -- e.g., 'Malária', 'TB', 'HIV', 'Saúde Materna'
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    total_points INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE profiles
ADD CONSTRAINT fk_clan FOREIGN KEY (clan_id) REFERENCES clans(id);
-- Insert default clans
INSERT INTO clans (name, icon, color)
VALUES ('Malária', '🦟', '#10b981'),
    ('TB', '🫁', '#6366f1'),
    ('HIV', '🧬', '#f43f5e'),
    ('Saúde Materna', '🤱', '#f59e0b');
-- =============================================
-- COURSE MODULES (5 blocks)
-- =============================================
CREATE TABLE course_modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_number INTEGER NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    sync_hours DECIMAL(3, 1) DEFAULT 0,
    async_hours DECIMAL(3, 1) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
INSERT INTO course_modules (
        module_number,
        name,
        description,
        sync_hours,
        async_hours
    )
VALUES (
        1,
        'Diagnóstico e Contrato Pedagógico',
        'Expectativas, contexto Moçambique, desafios de escrita e bem-estar',
        2,
        0
    ),
    (
        2,
        'Fundamentos da Escrita Científica em Saúde',
        'Estrutura IMRyD, ética, integridade, contexto INS/ORPHEUS',
        0,
        8
    ),
    (
        3,
        'Estratégias de Busca e Revisão da Literatura',
        'Análise automatizada, estratégias de busca, visualização com Python',
        2,
        8
    ),
    (
        4,
        'Escrita de Secções da Tese/Artigo',
        'Oficinas: Introdução, Métodos, Resultados, Discussão, Abstract',
        4,
        12
    ),
    (
        5,
        'Comunicação Multimodal e Carreira',
        'Comunicação de ciência, pitches, posters, saúde mental e carreira',
        2,
        2
    );
-- =============================================
-- TASKS (Micro-tasks)
-- =============================================
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID REFERENCES course_modules(id),
    title TEXT NOT NULL,
    description TEXT,
    points INTEGER DEFAULT 10,
    estimated_minutes INTEGER DEFAULT 30,
    priority TEXT DEFAULT 'medium',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- TASK COMPLETIONS
-- =============================================
CREATE TABLE task_completions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id),
    student_id UUID NOT NULL REFERENCES profiles(id),
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    score INTEGER,
    feedback TEXT,
    UNIQUE(task_id, student_id)
);
-- =============================================
-- BADGES
-- =============================================
CREATE TABLE badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    category TEXT,
    -- 'integrity', 'communication', 'writing', 'wellbeing', 'peer'
    required_action TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
INSERT INTO badges (name, description, icon, category)
VALUES (
        'Guardião da Integridade',
        'Completou módulo de ética e integridade',
        '🛡️',
        'integrity'
    ),
    (
        'Embaixador da Comunicação',
        'Completou módulo de comunicação multimodal',
        '🗣️',
        'communication'
    ),
    (
        'Master da Revisão',
        'Completou revisão da literatura completa',
        '📖',
        'writing'
    ),
    (
        'Mentor de Pares',
        'Ajudou 5 colegas',
        '🤝',
        'peer'
    ),
    (
        'Guerreiro do Bem-Estar',
        '4 check-ins consecutivos',
        '💚',
        'wellbeing'
    ),
    (
        'Escritor Iniciante',
        'Submeteu primeiro rascunho',
        '✍️',
        'writing'
    ),
    (
        'Analista de Dados',
        'Completou exercícios de análise com Python',
        '📊',
        'writing'
    ),
    (
        'Explorador da Literatura',
        'Completou 5 buscas bibliográficas',
        '🔍',
        'writing'
    ),
    (
        'Estratega da Tese',
        'Completou planeamento integral da tese',
        '🎯',
        'writing'
    ),
    (
        'Académico Exemplar',
        'Completou todos os módulos do curso',
        '🌟',
        'writing'
    );
-- =============================================
-- STUDENT BADGES
-- =============================================
CREATE TABLE student_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES profiles(id),
    badge_id UUID NOT NULL REFERENCES badges(id),
    earned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, badge_id)
);
-- =============================================
-- POINTS LOG
-- =============================================
CREATE TABLE points_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES profiles(id),
    points INTEGER NOT NULL,
    reason TEXT NOT NULL,
    source_type TEXT,
    -- 'task', 'checkin', 'badge', 'interaction'
    source_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- WELLBEING CHECK-INS
-- =============================================
CREATE TABLE wellbeing_checkins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES profiles(id),
    score INTEGER NOT NULL CHECK (
        score >= 1
        AND score <= 10
    ),
    emoji TEXT,
    note TEXT,
    risk_level risk_level DEFAULT 'low',
    ai_analysis TEXT,
    alert_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- CONVERSATIONS (AI Chat Sessions)
-- =============================================
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES profiles(id),
    channel message_channel DEFAULT 'web',
    title TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- MESSAGES
-- =============================================
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    channel message_channel DEFAULT 'web',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- MEETINGS (Supervisor)
-- =============================================
CREATE TABLE meetings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES profiles(id),
    supervisor_name TEXT NOT NULL,
    date TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    meeting_type TEXT DEFAULT 'Orientação Regular',
    status meeting_status DEFAULT 'scheduled',
    ai_prep_summary TEXT,
    ai_prep_questions JSONB DEFAULT '[]',
    ai_prep_actions JSONB DEFAULT '[]',
    post_meeting_notes TEXT,
    post_meeting_actions JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- NOTIFICATIONS
-- =============================================
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    -- 'info', 'warning', 'danger', 'success'
    read BOOLEAN DEFAULT FALSE,
    link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- MICRO CREDENTIALS
-- =============================================
CREATE TABLE micro_credentials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES profiles(id),
    module_id UUID NOT NULL REFERENCES course_modules(id),
    credential_name TEXT NOT NULL,
    issued_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, module_id)
);
-- =============================================
-- AGENT JOBS (Background tasks for AI)
-- =============================================
CREATE TABLE agent_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    task_type TEXT NOT NULL,
    prompt_payload JSONB DEFAULT '{}',
    status TEXT DEFAULT 'pending' CHECK (
        status IN ('pending', 'processing', 'completed', 'failed')
    ),
    result JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_risk ON profiles(risk_status);
CREATE INDEX idx_profiles_clan ON profiles(clan_id);
CREATE INDEX idx_task_completions_student ON task_completions(student_id);
CREATE INDEX idx_wellbeing_student ON wellbeing_checkins(student_id);
CREATE INDEX idx_wellbeing_created ON wellbeing_checkins(created_at DESC);
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_conversations_student ON conversations(student_id);
CREATE INDEX idx_points_student ON points_log(student_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, read);
-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE wellbeing_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_log ENABLE ROW LEVEL SECURITY;
-- Students can read/write their own data
CREATE POLICY "Users can view own profile" ON profiles FOR
SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR
UPDATE USING (auth.uid() = id);
-- Admins/mentors can view all profiles (uses JWT metadata to avoid infinite recursion)
CREATE POLICY "Admins can view all profiles" ON profiles FOR
SELECT USING (
        (auth.jwt()->'user_metadata'->>'role') IN ('admin', 'mentor')
    );
-- Users can insert their own profile (needed for signup trigger)
CREATE POLICY "Users can insert own profile" ON profiles FOR
INSERT WITH CHECK (auth.uid() = id);
-- Students own data policies
CREATE POLICY "Own task completions" ON task_completions FOR ALL USING (student_id = auth.uid());
CREATE POLICY "Own checkins" ON wellbeing_checkins FOR ALL USING (student_id = auth.uid());
CREATE POLICY "Own conversations" ON conversations FOR ALL USING (student_id = auth.uid());
CREATE POLICY "Own messages" ON messages FOR ALL USING (
    EXISTS (
        SELECT 1
        FROM conversations
        WHERE id = messages.conversation_id
            AND student_id = auth.uid()
    )
);
CREATE POLICY "Own meetings" ON meetings FOR ALL USING (student_id = auth.uid());
CREATE POLICY "Own notifications" ON notifications FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Own badges" ON student_badges FOR ALL USING (student_id = auth.uid());
CREATE POLICY "Own points" ON points_log FOR ALL USING (student_id = auth.uid());
-- Public read for reference tables
CREATE POLICY "Anyone can read tasks" ON tasks FOR
SELECT USING (true);
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read badges" ON badges FOR
SELECT USING (true);
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read clans" ON clans FOR
SELECT USING (true);
ALTER TABLE clans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read modules" ON course_modules FOR
SELECT USING (true);
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
-- =============================================
-- FUNCTION: Auto-create profile on signup
-- =============================================
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER AS $$ BEGIN
INSERT INTO public.profiles (id, full_name, email, role)
VALUES (
        NEW.id,
        COALESCE(
            NEW.raw_user_meta_data->>'full_name',
            'Novo Utilizador'
        ),
        NEW.email,
        COALESCE(
            (NEW.raw_user_meta_data->>'role')::public.user_role,
            'student'::public.user_role
        )
    );
RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public;
CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER
INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
-- =============================================
-- FUNCTION: Atomic XP increment (prevents race conditions)
-- =============================================
CREATE OR REPLACE FUNCTION public.increment_xp(
        p_user_id UUID,
        p_amount INTEGER,
        p_reason TEXT DEFAULT 'interaction',
        p_source_type TEXT DEFAULT NULL,
        p_source_id UUID DEFAULT NULL
    ) RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public AS $$
DECLARE new_xp INTEGER;
BEGIN
UPDATE profiles
SET total_xp = total_xp + p_amount,
    updated_at = NOW()
WHERE id = p_user_id
RETURNING total_xp INTO new_xp;
INSERT INTO points_log (
        student_id,
        points,
        reason,
        source_type,
        source_id
    )
VALUES (
        p_user_id,
        p_amount,
        p_reason,
        p_source_type,
        p_source_id
    );
RETURN new_xp;
END;
$$;