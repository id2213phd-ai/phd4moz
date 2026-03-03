import { NextRequest, NextResponse } from 'next/server';
import { chat, ChatMessage } from '@/lib/ai/openai';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { conversationId, content } = body as {
            conversationId: string;
            content: string;
        };

        if (!conversationId || !content) {
            return NextResponse.json(
                { error: 'conversationId and content are required' },
                { status: 400 }
            );
        }

        // Verify conversation belongs to user
        const { data: conversation, error: convError } = await supabase
            .from('conversations')
            .select('id')
            .eq('id', conversationId)
            .eq('student_id', user.id)
            .single();

        if (convError || !conversation) {
            return NextResponse.json({ error: 'Conversation not found or unauthorized' }, { status: 403 });
        }

        // Fetch user profile for context
        const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, area, level, total_xp, wellbeing_score, clans(name)')
            .eq('id', user.id)
            .single();

        let studentContext = '';
        if (profile) {
            const clanName = profile.clans && typeof profile.clans === 'object' && 'name' in profile.clans
                ? profile.clans.name
                : 'Não atribuído';

            studentContext = `Estudante: ${profile.full_name}. Área: ${profile.area || 'Saúde Pública'}. Nível ${profile.level} (${profile.total_xp} XP). Bem-estar: ${profile.wellbeing_score}/10. Clã: ${clanName}.`;
        }

        // Save user message
        const { error: insertUserMsgError } = await supabase
            .from('messages')
            .insert({
                conversation_id: conversationId,
                role: 'user',
                content: content,
            });

        if (insertUserMsgError) {
            console.error('Error saving user message:', insertUserMsgError);
            // Allow to continue even if save fails, but log it
        }

        // Fetch recent messages for history (limit to last 20 docs to avoid context limit)
        const { data: pastMessages } = await supabase
            .from('messages')
            .select('role, content')
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: false })
            .limit(20);

        // Format history for OpenAI (reverse because order is descending)
        const history: ChatMessage[] = (pastMessages || [])
            .reverse()
            .map(msg => ({
                role: msg.role as 'user' | 'assistant' | 'system',
                content: msg.content
            }));

        // If history format includes the just-saved user message, perfect. If not, append it.
        // Wait, the just-inserted message is already fetched in `pastMessages`.
        // Even so, let's make sure history is passed to the chat function correctly.

        const responseContent = await chat(history, studentContext);

        // Save assistant message
        await supabase
            .from('messages')
            .insert({
                conversation_id: conversationId,
                role: 'assistant',
                content: responseContent,
            });

        // Add 5 XP for interaction if applicable (simple rule)
        // Wait, we can implement dynamic points_log here if we want, or just let frontend handle showing +5 XP.
        // Let's add XP in DB for interaction
        await supabase.rpc('add_xp', { user_id: user.id, xp_amount: 5, reason: 'interaction' });
        // NOTE: we haven't created the 'add_xp' RPC yet, so we should do it manually or skip it in MVP sprint.
        // Let's do a simple update
        const newXp = (profile?.total_xp || 0) + 5;
        await supabase.from('profiles').update({ total_xp: newXp }).eq('id', user.id);

        return NextResponse.json({
            message: responseContent,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Chat API error:', error);
        return NextResponse.json(
            { error: 'Failed to process chat message' },
            { status: 500 }
        );
    }
}
