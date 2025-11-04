# 🚀 **Migração para TRAE IDE - Guia Rápido**

## 📦 **Arquivos Preparados para Você:**

✅ **`mcp-server.js`** - Servidor MCP para integração com TRAE
✅ **`MIGRACAO_PARA_TRAE.md`** - Guia completo passo a passo
✅ **`export-para-trae.sh`** - Script de exportação automatizado
✅ **`.env.example`** - Template atualizado com MCP

---

## ⚡ **Início Rápido (3 minutos)**

### **1. Exportar Projeto**

```bash
# Execute o script de exportação
bash export-para-trae.sh
```

Isso criará um arquivo `.zip` com todo o projeto pronto para TRAE!

### **2. Baixar e Abrir no TRAE**

1. Baixe o arquivo `.zip` gerado
2. Extraia em seu computador
3. Instale TRAE IDE: https://www.marscode.com/
4. Abra a pasta no TRAE: **File → Open Folder**

### **3. Configurar (2 minutos)**

```bash
# No terminal do TRAE:
npm install
cp .env.example .env
# Edite .env com suas credenciais (DATABASE_URL, OPENAI_API_KEY)
npm run dev
```

**Pronto!** Aplicação rodando em http://localhost:5000

---

## 🔧 **Configurar MCP (Opcional - 1 minuto)**

No TRAE, adicione em **Settings → MCP Servers**:

```json
{
  "mcpServers": {
    "criador-sites-ia": {
      "command": "node",
      "args": ["mcp-server.js"],
      "env": {
        "MCP_SERVER_NAME": "criador-sites-ia"
      }
    }
  }
}
```

**Benefícios do MCP:**
- ✅ IA do TRAE entende contexto completo do projeto
- ✅ Acessa documentação automaticamente
- ✅ Conhece schema do banco de dados
- ✅ Busca código e estrutura do projeto

---

## 📋 **Credenciais Necessárias:**

### **1. Neon Database (DATABASE_URL)**
```bash
# Obter no Replit:
echo $DATABASE_URL

# Ou em: https://console.neon.tech
```

### **2. OpenAI API Key (OPENAI_API_KEY)**
```bash
# Obter no Replit:
echo $OPENAI_API_KEY

# Ou em: https://platform.openai.com/api-keys
```

### **3. Session Secret (SESSION_SECRET)**
```bash
# Gerar nova:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## ✅ **Validação Rápida**

Após `npm run dev`, teste:

1. ✅ Abre em http://localhost:5000
2. ✅ Login funciona
3. ✅ Cria projeto novo
4. ✅ Gera briefing com IA
5. ✅ Download PDF funciona

---

## 📚 **Documentação Completa**

Para guia detalhado: **`MIGRACAO_PARA_TRAE.md`**

---

## 🛠️ **Solução de Problemas**

### **Erro de Conexão com Banco**
```bash
# Verifique DATABASE_URL
echo $DATABASE_URL
# Deve começar com: postgresql://
```

### **Erro OpenAI API**
```bash
# Verifique chave
echo $OPENAI_API_KEY
# Deve começar com: sk-proj-
```

### **Porta 5000 ocupada**
```bash
# Use outra porta
PORT=3000 npm run dev
```

---

## 🎯 **Próximos Passos Após Migração**

1. **Deploy em Produção**
   - Vercel: `vercel`
   - Render: Conecte GitHub
   - Railway: `railway up`

2. **Configurar CI/CD**
   - GitHub Actions
   - Auto-deploy em push

3. **Monitoramento**
   - Sentry (errors)
   - Plausible (analytics)
   - Better Stack (uptime)

---

## 📞 **Suporte**

- 📖 Docs completas: `MIGRACAO_PARA_TRAE.md`
- 🔍 Docs do projeto: `docs/README.md`
- 🗺️ Visão geral: `replit.md`

---

**Boa migração!** 🚀
