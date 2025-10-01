# 🔧 Guia de Solução de Problemas - Discord Voice Bot

## ❌ Problema: Comando !join não funciona

### 🔍 Possíveis Causas e Soluções:

#### 1. **Bot não está online**
- ✅ Verifique se o bot aparece como "online" no Discord
- ✅ Confirme que o token está correto no arquivo `.env`
- ✅ Verifique se não há erros no console ao iniciar

#### 2. **Permissões do Bot**
O bot precisa das seguintes permissões no servidor:
- ✅ **Conectar** - Para entrar em canais de voz
- ✅ **Falar** - Para acessar áudio dos usuários
- ✅ **Enviar Mensagens** - Para responder aos comandos
- ✅ **Usar Comandos de Aplicação** - Para comandos slash (se aplicável)

#### 3. **Intents do Bot**
Verifique se o bot tem os seguintes intents ativados no Discord Developer Portal:
- ✅ **SERVER MEMBERS INTENT** (se necessário)
- ✅ **MESSAGE CONTENT INTENT** (obrigatório para ler mensagens)

#### 4. **Estrutura do Servidor**
- ✅ O bot deve estar no mesmo servidor que você
- ✅ Você deve estar em um canal de voz quando usar `!join`
- ✅ O bot deve ter permissão para acessar o canal de voz

#### 5. **Arquivo .env**
Verifique se o arquivo `.env` contém:
```env
DISCORD_TOKEN=seu_token_aqui
OPENAI_API_KEY=sua_chave_aqui
```

### 🧪 Como Testar:

1. **Teste de Conexão:**
   ```bash
   npm start
   ```
   - Deve mostrar: `Bot conectado como NomeDoBot#1234`

2. **Teste de Comandos:**
   - Entre em um canal de voz
   - Digite `!join` no chat
   - Deve aparecer: `Entrei no canal de voz: NomeDoCanal`

3. **Logs de Debug:**
   O bot agora mostra logs detalhados:
   - `Mensagem recebida: "!join" de Usuario#1234`
   - `Comando !join detectado`
   - `Usuário está no canal: NomeDoCanal (ID: 123456789)`
   - `Conexão de voz estabelecida com sucesso`

### 🚨 Erros Comuns:

#### "Você precisa estar em um canal de voz"
- ✅ Entre em um canal de voz antes de usar `!join`

#### "Erro ao entrar no canal de voz"
- ✅ Verifique permissões do bot no canal
- ✅ Confirme que o bot pode acessar canais de voz

#### "DISCORD_TOKEN não encontrado"
- ✅ Crie o arquivo `.env` na raiz do projeto
- ✅ Adicione seu token do Discord

#### Bot não responde a mensagens
- ✅ Verifique se o bot tem permissão para ler mensagens
- ✅ Confirme que o MESSAGE CONTENT INTENT está ativado

### 📞 Próximos Passos:

Se o problema persistir:
1. Verifique os logs no console
2. Confirme todas as permissões
3. Teste em um servidor privado
4. Verifique se o token está correto
