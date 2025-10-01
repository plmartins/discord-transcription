import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import { Client, GatewayIntentBits } from 'discord.js';
import { joinVoiceChannel, getVoiceConnection } from '@discordjs/voice';
import { captureUserAudio } from './voice';

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

// Inicializar cliente do Discord
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent
  ]
});

// Evento quando o bot está pronto
client.once('ready', () => {
  console.log(`✅ Bot conectado como ${client.user?.tag}`);
});

// Evento para monitorar mudanças de estado de voz
client.on('voiceStateUpdate', (oldState, newState) => {
  const user = newState.member?.user;
  if (!user) return;

  // Usuário entrou em um canal de voz
  if (!oldState.channel && newState.channel) {
    console.log(`🔊 ${user.tag} entrou no canal de voz: ${newState.channel?.name}`);
  }

  // Usuário saiu de um canal de voz
  if (oldState.channel && !newState.channel) {
    console.log(`🔇 ${user.tag} saiu do canal de voz: ${oldState.channel?.name}`);
  }

  // Usuário mutou ou desmutou o microfone
  if (oldState.selfMute !== newState.selfMute) {
    const action = newState.selfMute ? "mutou" : "desmutou";
    console.log(`🎤 ${user.tag} ${action} o microfone`);
  }
});

// Evento para processar mensagens
client.on('messageCreate', async (message) => {
  // Log de debug para todas as mensagens
  console.log(`Mensagem recebida: "${message.content}" de ${message.author.tag}`);
  
  // Ignorar mensagens do bot
  if (message.author.bot) return;

  // Comando !join - entra no canal de voz do autor
  if (message.content === '!join') {
    console.log('Comando !join detectado');
    // Verificar se o autor está em um canal de voz
    if (!message.member?.voice.channel) {
      console.log('Usuário não está em um canal de voz');
      message.reply('Você precisa estar em um canal de voz para usar este comando!');
      return;
    }

    const voiceChannel = message.member.voice.channel;
    console.log(`Usuário está no canal: ${voiceChannel.name} (ID: ${voiceChannel.id})`);
    
    try {
      // Entrar no canal de voz
      const connection = joinVoiceChannel({
        channelId: voiceChannel.id,
        guildId: voiceChannel.guild.id,
        adapterCreator: voiceChannel.guild.voiceAdapterCreator,
      });

      console.log('Conexão de voz estabelecida com sucesso');
      message.reply(`Entrei no canal de voz: ${voiceChannel.name}`);

      // Iniciar captura de áudio
      captureUserAudio(connection, message.author.id);
    } catch (error) {
      console.error('Erro ao entrar no canal de voz:', error);
      message.reply('Erro ao entrar no canal de voz. Verifique as permissões do bot.');
    }
  }

  // Comando !leave - sai do canal de voz
  if (message.content === '!leave') {
    console.log('Comando !leave detectado');
    const connection = getVoiceConnection(message.guild!.id);
    if (connection) {
      console.log('Saindo do canal de voz');
      connection.destroy();
      message.reply('Saí do canal de voz.');
    } else {
      console.log('Bot não está em nenhum canal de voz');
      message.reply('Não estou em nenhum canal de voz.');
    }
  }
});

// Login do bot
console.log('Tentando conectar o bot...');
if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN não encontrado no arquivo .env');
  process.exit(1);
}

client.login(process.env.DISCORD_TOKEN).catch((error) => {
  console.error('❌ Erro ao conectar o bot:', error);
  process.exit(1);
});

app.listen(process.env.PORT, () => {
    console.log(`✅ Server ONLINE - Porta ${process.env.PORT}`)
    console.log(`------------------------------------------------------------------`)
})