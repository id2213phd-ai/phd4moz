/**
 * PhD4Moz — Configuração Central de Modelos OpenAI
 * =================================================
 * Todos os modelos utilizados na plataforma estão definidos aqui.
 * Atualizar neste ficheiro propaga a mudança a toda a aplicação.
 */

export const AI_MODELS = {
    /**
     * Modelo principal: Co-Mentor Digital (chat/completions)
     * Utilizado em: Mentor IA, Check-in de Bem-Estar (análise), Preparação de Reuniões.
     */
    CHAT: 'gpt-4o-mini',

    /**
     * Modelo de embeddings para RAG (Retrieval-Augmented Generation)
     * Utilizado em (futuro): indexação de documentos académicos, busca semântica.
     * Dimensão: 3072 (text-embedding-3-large)
     */
    EMBEDDING: 'text-embedding-3-large',

    /**
     * Modelo de transcrição de áudio/vídeo (Speech-to-Text)
     * Utilizado em (futuro): transcrição de gravações de reuniões, análise de vídeo.
     */
    TRANSCRIPTION: 'whisper-1',

    /**
     * Modelo de geração e análise de imagens
     * Utilizado em (futuro): análise de figuras de teses, geração de infográficos.
     */
    IMAGE: 'dall-e-3',
} as const;

export type AiModel = (typeof AI_MODELS)[keyof typeof AI_MODELS];
