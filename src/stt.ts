import OpenAI from 'openai';
import { readFile, unlink, access } from 'fs/promises';
import { constants } from 'fs';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

// Verificar se a API key está configurada
if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY não está configurada no arquivo .env');
}

// Inicializar cliente OpenAI
const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Transcreve um arquivo de áudio usando o modelo Whisper da OpenAI
 * @param filePath - Caminho do arquivo de áudio para transcrever
 * @returns Promise com o texto transcrito
 */
export async function transcribeAudio(filePath: string): Promise<string> {
  try {
    console.log(`Iniciando transcrição do arquivo: ${filePath}`);

    // Verificar se o arquivo existe e é acessível
    try {
      await access(filePath, constants.F_OK);
      console.log('Arquivo encontrado e acessível');
    } catch (error) {
      throw new Error(`Arquivo não encontrado: ${filePath}`);
    }

    // Verificar se o arquivo existe
    const audioFile = await readFile(filePath);
    console.log(`Arquivo lido com sucesso. Tamanho: ${audioFile.length} bytes`);

    // Criar objeto File para enviar à API
    const file = new File([new Uint8Array(audioFile)], 'audio.wav', { type: 'audio/wav' });

    // Fazer a requisição para a API de transcrição da OpenAI
    console.log('Enviando para transcrição com modelo gpt-4o-mini-transcribe...');
    const transcription = await openaiClient.audio.transcriptions.create({
      file: file,
      model: 'gpt-4o-mini-transcribe', // Modelo de transcrição da OpenAI
      language: 'pt', // Português do Brasil
      response_format: 'text', // Retornar apenas o texto
    });

    console.log('Transcrição concluída com sucesso');
    
    // Remover o arquivo de áudio após a transcrição
    try {
      await unlink(filePath);
      console.log(`Arquivo de áudio removido: ${filePath}`);
    } catch (unlinkError) {
      console.warn('Não foi possível remover o arquivo de áudio:', unlinkError);
    }

    return transcription;
  } catch (error) {
    console.error('Erro ao transcrever áudio:', error);
    
    // Melhor tratamento de erro
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        throw new Error('Erro na API key da OpenAI. Verifique sua OPENAI_API_KEY');
      } else if (error.message.includes('rate limit')) {
        throw new Error('Limite de taxa da API excedido. Tente novamente mais tarde');
      } else if (error.message.includes('file')) {
        throw new Error('Erro ao processar o arquivo de áudio. Verifique o formato');
      }
    }
    
    throw new Error('Falha na transcrição do áudio');
  }
}
