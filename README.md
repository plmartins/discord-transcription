# Discord Voice Bot

Bot de Discord para processamento de voz com transcrição usando OpenAI.

## 🚀 Funcionalidades

- **Comando `!join`**: Bot entra no canal de voz do usuário
- **Captura de áudio**: Detecta quando usuários falam e grava o áudio
- **Salvamento**: Salva áudio em formato WAV no diretório `./recordings`
- **Transcrição**: Usa OpenAI gpt-4o-mini-transcribe para transcrever o áudio
- **Comando `!leave`**: Bot sai do canal de voz

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- Token do Discord Bot
- Chave da API da OpenAI

## ⚙️ Configuração

1. **Clone o repositório e instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Crie um arquivo `.env` na raiz do projeto com:
   ```env
   DISCORD_TOKEN=seu_token_do_discord_aqui
   OPENAI_API_KEY=sua_chave_da_openai_aqui
   ```

3. **Configure o Bot no Discord:**
   - Acesse o [Discord Developer Portal](https://discord.com/developers/applications)
   - Crie uma nova aplicação
   - Vá em "Bot" e copie o token
   - Ative as seguintes intents:
     - `GUILDS`
     - `GUILD_MESSAGES`
     - `GUILD_VOICE_STATES`
     - `MESSAGE_CONTENT`

## 🎯 Como usar

1. **Inicie o bot:**
   ```bash
   npm start
   ```

2. **No Discord:**
   - Entre em um canal de voz
   - Digite `!join` para o bot entrar no canal
   - Fale normalmente - o bot irá capturar e transcrever seu áudio
   - Digite `!leave` para o bot sair do canal

## 📁 Estrutura do projeto

```
src/
├── server.ts     # Servidor Express + Bot principal com comandos !join e !leave
├── voice.ts      # Captura e salvamento de áudio
└── stt.ts        # Transcrição usando OpenAI
```

## 🔧 Tecnologias utilizadas

- **discord.js**: Biblioteca para interação com Discord
- **@discordjs/voice**: Captura de áudio de canais de voz
- **prism-media**: Processamento de áudio
- **openai**: API para transcrição de áudio
- **TypeScript**: Linguagem de programação

## 📝 Logs

O bot exibe no console:
- Quando usuários começam/param de falar
- Caminho dos arquivos de áudio salvos
- Transcrições: `Usuário <id> falou: <texto>`

## ⚠️ Observações

- Os arquivos de áudio são automaticamente removidos após a transcrição
- O bot captura áudio de qualquer usuário que falar no canal
- Funciona apenas em servidores do Discord (não em DMs)