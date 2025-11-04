# 📦 **Guia Completo: Migração Replit → TRAE IDE + Neon + MCP**

## 🎯 **OBJETIVO DA MIGRAÇÃO**

Migrar o projeto **Criador de Sites IA** do Replit para o **TRAE IDE** (MarsCode), mantendo:
- ✅ Banco de dados **Neon PostgreSQL** (serverless)
- ✅ Todas as funcionalidades existentes
- ✅ Integração com **MCP** (Model Context Protocol) para melhor contexto AI

---

## 📋 **PRÉ-REQUISITOS**

### **1. Instalar TRAE IDE**

**Download:**
- 🪟 **Windows**: https://www.marscode.com/
- 🍎 **macOS**: https://www.marscode.com/
- 🐧 **Linux**: Em breve

**Ou use a versão Web:**
- 🌐 https://www.marscode.com/playground

### **2. Ter Conta Neon Database**

✅ Seu banco já está configurado em: `neon.tech`
✅ Connection string disponível no Replit

### **3. Instalar Node.js**

Se for rodar localmente (fora do TRAE):
```bash
# Verificar versão (mínimo 18.x)
node --version
npm --version
```

---

## 🚀 **PASSO A PASSO DA MIGRAÇÃO**

### **ETAPA 1: EXPORTAR PROJETO DO REPLIT**

#### **Opção A: Download ZIP (Mais Rápido)**

1. No Replit, clique nos **3 pontos** no painel de arquivos
2. Selecione **"Download as ZIP"**
3. Extraia o arquivo em uma pasta local

#### **Opção B: Clone via Git (Recomendado)**

```bash
# 1. No Replit, copie a URL do repositório Git
# Exemplo: https://github.com/seu-usuario/criador-sites-ia.git

# 2. Clone localmente
git clone https://github.com/seu-usuario/criador-sites-ia.git
cd criador-sites-ia
```

---

### **ETAPA 2: CONFIGURAR NO TRAE IDE**

#### **2.1. Abrir Projeto no TRAE**

1. Abra o **TRAE IDE**
2. Vá em **File → Open Folder**
3. Selecione a pasta do projeto extraído
4. Aguarde o TRAE indexar o projeto

#### **2.2. Instalar Dependências**

No terminal do TRAE:

```bash
# Instalar todas as dependências
npm install

# Ou se preferir yarn/bun
# yarn install
# bun install
```

---

### **ETAPA 3: CONFIGURAR VARIÁVEIS DE AMBIENTE**

#### **3.1. Obter Credenciais do Neon**

1. Acesse: https://console.neon.tech
2. Selecione seu projeto
3. Vá em **Connection Details**
4. Copie a **Connection String**:
   ```
   postgresql://usuario:senha@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```

#### **3.2. Obter OPENAI_API_KEY**

No Replit, veja a chave atual:
```bash
# No terminal Replit
echo $OPENAI_API_KEY
```

Ou gere uma nova em: https://platform.openai.com/api-keys

#### **3.3. Criar Arquivo .env**

No TRAE, crie o arquivo `.env` na raiz do projeto:

```bash
# Copiar template
cp .env.example .env
```

Edite o `.env` com suas credenciais:

```env
# 🗄️ BANCO DE DADOS NEON
DATABASE_URL="postgresql://usuario:senha@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"

# 🤖 OPENAI API
OPENAI_API_KEY="sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# 🔐 SESSÃO
SESSION_SECRET="gere-string-aleatoria-segura-32-caracteres-minimo"

# 🌐 AMBIENTE
NODE_ENV="development"
PORT=5000
```

**Gerar SESSION_SECRET:**
```bash
# No terminal
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### **ETAPA 4: CONFIGURAR MCP (Model Context Protocol)**

#### **4.1. Instalar SDK do MCP**

```bash
npm install @modelcontextprotocol/sdk
```

#### **4.2. Configurar MCP no TRAE**

O arquivo `mcp-server.js` já foi criado no projeto!

**Para habilitar no TRAE:**

1. Abra as **Configurações do TRAE**
2. Vá em **MCP Servers**
3. Adicione a configuração:

```json
{
  "mcpServers": {
    "criador-sites-ia": {
      "command": "node",
      "args": ["mcp-server.js"],
      "env": {
        "MCP_SERVER_NAME": "criador-sites-ia",
        "MCP_SERVER_VERSION": "1.0.0"
      }
    }
  }
}
```

4. **Salve** e **reinicie o TRAE**

#### **4.3. Testar MCP**

No terminal:

```bash
# Testar o servidor MCP
npx @modelcontextprotocol/inspector node mcp-server.js

# Abra: http://localhost:6100
```

Você verá as ferramentas disponíveis:
- ✅ `read_project_docs` - Ler documentação
- ✅ `get_database_schema` - Ver schema do banco
- ✅ `get_project_structure` - Estrutura de pastas
- ✅ `get_env_variables` - Variáveis necessárias
- ✅ `search_code` - Buscar no código

---

### **ETAPA 5: CONFIGURAR BANCO DE DADOS**

#### **5.1. Verificar Conexão**

```bash
# Testar conexão com Neon
npm run check
```

#### **5.2. Sincronizar Schema (se necessário)**

```bash
# Push do schema Drizzle para o Neon
npm run db:push
```

**⚠️ IMPORTANTE:** Se o banco já tem dados, use com cuidado!

#### **5.3. Backup Preventivo**

Antes de fazer qualquer alteração:

```bash
# O arquivo database_backup_complete.sql já contém um backup
# Guarde-o em local seguro!
```

---

### **ETAPA 6: RODAR O PROJETO**

#### **6.1. Modo Desenvolvimento**

```bash
# Iniciar servidor de desenvolvimento
npm run dev
```

#### **6.2. Acessar Aplicação**

Abra o navegador em:
```
http://localhost:5000
```

#### **6.3. Verificar Logs**

No terminal do TRAE, você verá:
```
✓ [express] serving on port 5000
✓ [vite] connected
```

---

### **ETAPA 7: VALIDAR FUNCIONAMENTO**

#### **Checklist de Validação:**

- [ ] ✅ Aplicação carrega no navegador
- [ ] ✅ Login/registro funciona
- [ ] ✅ Criação de projeto funciona
- [ ] ✅ Geração de briefing com IA funciona
- [ ] ✅ Geração de conteúdo funciona
- [ ] ✅ PDF download funciona
- [ ] ✅ Dados salvam no Neon
- [ ] ✅ MCP está ativo no TRAE (veja no status)

#### **Teste da IA:**

1. Crie um novo projeto
2. Preencha os dados básicos
3. Clique em "Gerar Briefing com IA"
4. Verifique se as 18 variáveis foram geradas
5. Confirme profundidade das respostas (até 150 palavras)

---

### **ETAPA 8: CONFIGURAR GIT (Opcional)**

Se ainda não tem repositório:

```bash
# Inicializar Git
git init

# Adicionar remote (GitHub, GitLab, etc.)
git remote add origin https://github.com/seu-usuario/criador-sites-ia.git

# Primeiro commit
git add .
git commit -m "Migração do Replit para TRAE IDE"
git push -u origin main
```

**Importante:** O `.env` já está no `.gitignore` (não será commitado)

---

## 🔧 **SCRIPTS DISPONÍVEIS**

```bash
# Desenvolvimento (com hot-reload)
npm run dev

# Build para produção
npm run build

# Rodar produção (após build)
npm start

# Validar TypeScript
npm run check

# Sincronizar schema do banco
npm run db:push
```

---

## 🛠️ **FERRAMENTAS MCP DISPONÍVEIS**

Agora a IA no TRAE tem acesso a:

### **1. read_project_docs**
Lê documentação técnica:
- `replit.md` - Visão geral do projeto
- `docs/README.md` - Navegação da documentação
- `docs/PRD_CRIADOR_SITES_IA.md` - Product Requirements
- `MAPEAMENTO_COMPLETO_VARIAVEIS.md` - Sistema de 47 variáveis
- `ANALISE_IA_BRIEFING_ESTRATEGICO.md` - Análise do sistema IA

### **2. get_database_schema**
Retorna schema completo (Drizzle ORM):
- Tabelas: `alunos`, `projects`, `briefings`, `contentSections`, `prompts`
- Relacionamentos e constraints
- Tipos de dados

### **3. get_project_structure**
Estrutura de arquivos:
```
.
├── client/
│   └── src/
│       ├── pages/
│       ├── components/
│       └── lib/
├── server/
│   ├── routes.ts
│   ├── storage.ts
│   └── adminService.ts
├── shared/
│   └── schema.ts
└── docs/
```

### **4. get_env_variables**
Lista variáveis necessárias (sem expor valores)

### **5. search_code**
Busca texto no código-fonte

---

## 📊 **MONITORAMENTO E DEBUG**

### **Logs do TRAE**

No TRAE IDE:
1. Vá em **View → Output**
2. Selecione **"Node"** ou **"Terminal"**
3. Acompanhe logs em tempo real

### **Logs do Banco Neon**

1. Acesse: https://console.neon.tech
2. Vá em **Monitoring**
3. Veja queries, conexões, uso de recursos

### **Debug de Erros Comuns**

#### **Erro: "connect ECONNREFUSED"**
```bash
# Verifique se DATABASE_URL está correta
echo $DATABASE_URL

# Teste conexão direta
psql $DATABASE_URL
```

#### **Erro: "OpenAI API key invalid"**
```bash
# Verifique chave
echo $OPENAI_API_KEY

# Teste com curl
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

#### **Erro: "Port 5000 already in use"**
```bash
# Matar processo na porta 5000
lsof -ti:5000 | xargs kill -9

# Ou use outra porta
PORT=3000 npm run dev
```

---

## 🚀 **PRÓXIMOS PASSOS**

### **1. Deploy em Produção (Opcional)**

Opções de hospedagem:

#### **Vercel** (Recomendado para Next.js/Vite)
```bash
npm install -g vercel
vercel login
vercel
```

#### **Render** (Recomendado para Express)
1. Conecte repositório GitHub
2. Configure variáveis de ambiente
3. Deploy automático

#### **Railway**
```bash
npm install -g @railway/cli
railway login
railway up
```

### **2. Configurar CI/CD**

Crie `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '20'
      - run: npm install
      - run: npm run build
      - run: npm run deploy
```

### **3. Monitoramento**

Adicione:
- **Sentry** para error tracking
- **Plausible** para analytics
- **Better Stack** para uptime monitoring

---

## 📚 **RECURSOS ADICIONAIS**

### **Documentação**

- **TRAE IDE**: https://www.marscode.com/docs
- **Neon Database**: https://neon.tech/docs
- **MCP Protocol**: https://modelcontextprotocol.io
- **Drizzle ORM**: https://orm.drizzle.team

### **Suporte**

- **Issues do Projeto**: GitHub Issues
- **Comunidade TRAE**: Discord do MarsCode
- **Comunidade Neon**: Discord do Neon
- **Stack Overflow**: Tag `neon-database`, `mcp`

---

## ✅ **CHECKLIST FINAL DE MIGRAÇÃO**

```
Preparação:
[ ] TRAE IDE instalado
[ ] Node.js 18+ instalado
[ ] Projeto exportado do Replit
[ ] Credenciais Neon copiadas
[ ] OpenAI API Key obtida

Configuração:
[ ] Projeto aberto no TRAE
[ ] npm install executado
[ ] .env criado e configurado
[ ] MCP server configurado
[ ] Database schema sincronizado

Validação:
[ ] npm run dev funciona
[ ] Aplicação abre no navegador
[ ] Login/registro OK
[ ] Geração de IA OK
[ ] Dados salvam no Neon
[ ] MCP ativo no TRAE

Finalização:
[ ] Git configurado
[ ] Backup do banco feito
[ ] Documentação atualizada
[ ] Testes realizados
```

---

## 🎉 **CONCLUSÃO**

Após completar todos os passos:

✅ **Projeto funcionando 100% no TRAE IDE**
✅ **Banco Neon conectado e operacional**
✅ **MCP ativo para contexto AI avançado**
✅ **Pronto para desenvolvimento e deploy**

---

**Dúvidas?** Consulte a documentação em `docs/` ou o `replit.md` atualizado!

**Boa migração!** 🚀
