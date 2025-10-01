import { VoiceConnection, AudioReceiveStream, EndBehaviorType } from '@discordjs/voice';
import { join } from 'path';
import { createWriteStream, mkdirSync, existsSync } from 'fs';
import { pipeline } from 'stream';
import { promisify } from 'util';
import * as prism from 'prism-media';
import { transcribeAudio } from './stt';

const pipelineAsync = promisify(pipeline);

// Garantir que o diretório de gravações exista
const recordingsDir = join(process.cwd(), 'recordings');
if (!existsSync(recordingsDir)) {
  mkdirSync(recordingsDir, { recursive: true });
}

// Variáveis para controle de gravação
let isRecording = false;
let currentUserId: string | null = null;
let audioStream: AudioReceiveStream | null = null;
let audioChunks: Buffer[] = [];

/**
 * Captura o áudio do usuário que fala no canal de voz
 * @param connection - Conexão de voz do Discord
 * @param userId - ID do usuário para capturar o áudio
 */
export function captureUserAudio(connection: VoiceConnection, userId: string) {
  console.log(`Iniciando captura de áudio para o usuário ${userId}`);
  
  currentUserId = userId;
  audioChunks = [];
  isRecording = false; // Começa como false, só grava quando o usuário falar

  // Configurar receptor de áudio para detectar quando usuários começam a falar
  connection.receiver.speaking.on('start', (speakingUserId) => {
    // Capturar áudio de qualquer usuário que falar
    console.log(`Usuário ${speakingUserId} começou a falar`);
    if (!isRecording) {
      startRecording(connection, speakingUserId);
    }
  });

  connection.receiver.speaking.on('end', (speakingUserId) => {
    console.log(`Usuário ${speakingUserId} parou de falar`);
    if (isRecording) {
      stopRecording(speakingUserId);
    }
  });
}

/**
 * Inicia a gravação do áudio do usuário
 * @param connection - Conexão de voz do Discord
 * @param userId - ID do usuário
 */
function startRecording(connection: VoiceConnection, userId: string) {
  if (isRecording) return;

  isRecording = true;
  currentUserId = userId;
  audioChunks = [];

  try {
    // Criar stream de áudio para o usuário específico
    audioStream = connection.receiver.subscribe(userId, {
      end: {
        behavior: EndBehaviorType.AfterSilence,
        duration: 1000 // Parar após 1 segundo de silêncio
      }
    });

    // Configurar decoder para converter Opus para PCM
    const opusDecoder = new prism.opus.Decoder({
      rate: 48000,
      channels: 1, // Mono para melhor compatibilidade
      frameSize: 960
    });

    // Pipeline: Opus stream -> Decoder -> Coletar chunks
    audioStream.pipe(opusDecoder);

    // Coletar chunks de áudio decodificado
    opusDecoder.on('data', (chunk: Buffer) => {
      if (isRecording) {
        audioChunks.push(chunk);
      }
    });

    opusDecoder.on('error', (error) => {
      console.error('Erro no decoder de áudio:', error);
      stopRecording(userId);
    });

    audioStream.on('error', (error) => {
      console.error('Erro no stream de áudio:', error);
      stopRecording(userId);
    });

    audioStream.on('end', () => {
      console.log('Stream de áudio finalizado');
      if (isRecording) {
        stopRecording(userId);
      }
    });

  } catch (error) {
    console.error('Erro ao iniciar gravação:', error);
    isRecording = false;
  }
}

/**
 * Converte buffer PCM para formato WAV
 * @param pcmBuffer - Buffer com dados PCM
 * @param sampleRate - Taxa de amostragem
 * @param channels - Número de canais
 * @returns Buffer no formato WAV
 */
function pcmToWav(pcmBuffer: Buffer, sampleRate: number = 48000, channels: number = 1): Buffer {
  const bufferLength = pcmBuffer.length;
  const wavHeaderLength = 44;
  const totalLength = wavHeaderLength + bufferLength;
  
  const wavBuffer = Buffer.alloc(totalLength);
  
  // Escrever header WAV
  wavBuffer.write('RIFF', 0); // ChunkID
  wavBuffer.writeUInt32LE(totalLength - 8, 4); // ChunkSize
  wavBuffer.write('WAVE', 8); // Format
  wavBuffer.write('fmt ', 12); // Subchunk1ID
  wavBuffer.writeUInt32LE(16, 16); // Subchunk1Size (PCM)
  wavBuffer.writeUInt16LE(1, 20); // AudioFormat (PCM)
  wavBuffer.writeUInt16LE(channels, 22); // NumChannels
  wavBuffer.writeUInt32LE(sampleRate, 24); // SampleRate
  wavBuffer.writeUInt32LE(sampleRate * channels * 2, 28); // ByteRate
  wavBuffer.writeUInt16LE(channels * 2, 32); // BlockAlign
  wavBuffer.writeUInt16LE(16, 34); // BitsPerSample
  wavBuffer.write('data', 36); // Subchunk2ID
  wavBuffer.writeUInt32LE(bufferLength, 40); // Subchunk2Size
  
  // Copiar dados PCM
  pcmBuffer.copy(wavBuffer, wavHeaderLength);
  
  return wavBuffer;
}

/**
 * Para a gravação e salva o arquivo de áudio
 * @param userId - ID do usuário
 */
async function stopRecording(userId: string) {
  if (!isRecording || audioChunks.length === 0) {
    isRecording = false;
    return;
  }

  isRecording = false;

  try {
    // Combinar todos os chunks de áudio
    const pcmBuffer = Buffer.concat(audioChunks);
    
    // Converter PCM para WAV
    const wavBuffer = pcmToWav(pcmBuffer, 48000, 1);
    
    // Gerar nome de arquivo único
    const timestamp = Date.now();
    const fileName = `recording_${userId}_${timestamp}.wav`;
    const filePath = join(recordingsDir, fileName);

    // Salvar arquivo de áudio WAV usando Promise
    await new Promise<void>((resolve, reject) => {
      const writeStream = createWriteStream(filePath);
      writeStream.write(wavBuffer);
      writeStream.end();
      
      writeStream.on('finish', () => {
        console.log(`Áudio salvo em: ${filePath}`);
        console.log(`Tamanho do arquivo: ${wavBuffer.length} bytes`);
        resolve();
      });
      
      writeStream.on('error', (error) => {
        console.error('Erro ao salvar arquivo:', error);
        reject(error);
      });
    });

    // Aguardar um pouco para garantir que o arquivo foi completamente escrito
    setTimeout(() => {
      // Transcrever o áudio
      transcribeAudio(filePath)
        .then((transcription: string) => {
          console.log(`Usuário ${userId} falou: ${transcription}`);
        })
        .catch((error: Error) => {
          console.error('Erro ao transcrever áudio:', error);
        });
    }, 500); // Aguardar 500ms

  } catch (error) {
    console.error('Erro ao salvar áudio:', error);
  } finally {
    // Limpar variáveis
    audioChunks = [];
    
    if (audioStream) {
      audioStream.destroy();
      audioStream = null;
    }
  }
}
