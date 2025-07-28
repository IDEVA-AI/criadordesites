# 📋 Como Subir o Projeto para o GitHub

## 🎯 Passo a Passo Completo

### 1. Criar Repositório no GitHub
1. Acesse [github.com](https://github.com)
2. Clique em "New repository" (botão verde)
3. Configure o repositório:
   - **Repository name**: `criador-sites-ia` (ou nome de sua escolha)
   - **Description**: `Sistema IA para criação de sites com prompts estruturados`
   - ✅ **Public** (recomendado) ou Private
   - ❌ **NÃO** marque "Add a README file" (já temos um)
   - ❌ **NÃO** adicione .gitignore (já temos um)
   - ❌ **NÃO** escolha license ainda
4. Clique em **"Create repository"**

### 2. Comandos para Executar no Terminal

Depois de criar o repositório no GitHub, execute estes comandos:

```bash
# 1. Adicionar origin remote (substitua SEU_USUARIO pelo seu username do GitHub)
git remote add origin https://github.com/SEU_USUARIO/criador-sites-ia.git

# 2. Verificar se tudo está staged
git add .

# 3. Fazer commit das mudanças atuais
git commit -m "feat: Sistema completo de criação de sites IA com MetaPrompt

- ✅ Template MetaPrompt Universal implementado
- ✅ 27+ variáveis estratégicas mapeadas
- ✅ 5 agentes IA sequenciais
- ✅ Sistema de autenticação completo
- ✅ Geração de conteúdo automatizada
- ✅ Interface moderna React + TypeScript
- ✅ Regras de acessibilidade implementadas"

# 4. Fazer push para o GitHub
git push -u origin main
```

### 3. Verificar se Funcionou
Após executar os comandos:
1. Recarregue a página do seu repositório no GitHub
2. Você deve ver todos os arquivos do projeto
3. O README.md será exibido automaticamente

## 🔒 Configurações de Segurança

### Variáveis de Ambiente
⚠️ **IMPORTANTE**: Nunca commite arquivos `.env` com dados sensíveis!

O arquivo `.env.example` foi criado para mostrar quais variáveis são necessárias.

### Secrets do GitHub (para CI/CD futuro)
Se quiser configurar deploy automático, adicione estas secrets no GitHub:
1. Vá em `Settings` → `Secrets and variables` → `Actions`
2. Adicione:
   - `DATABASE_URL`
   - `SESSION_SECRET`
   - `OPENAI_API_KEY`

## 📁 Arquivos Preparados

✅ **README.md**: Documentação completa do projeto
✅ **.gitignore**: Arquivo atualizado com todas as exclusões necessárias
✅ **.env.example**: Template das variáveis de ambiente
✅ **GITHUB_SETUP.md**: Este guia passo a passo

## 🚀 Próximos Passos

1. **Clone para outros desenvolvedores**:
   ```bash
   git clone https://github.com/SEU_USUARIO/criador-sites-ia.git
   cd criador-sites-ia
   npm install
   cp .env.example .env
   # Editar .env com suas configurações
   npm run db:push
   npm run dev
   ```

2. **Configurar GitHub Pages** (opcional):
   - Para documentação estática
   - Configurar em `Settings` → `Pages`

3. **Configurar Actions** (opcional):
   - Para CI/CD automático
   - Testes automatizados
   - Deploy automático

## ❓ Problemas Comuns

### Erro de Autenticação
Se der erro de autenticação:
```bash
# Use token pessoal em vez de senha
# Vá em GitHub → Settings → Developer settings → Personal access tokens
# Gere um token e use no lugar da senha
```

### Repositório Já Existe
Se o repositório já existe:
```bash
git remote set-url origin https://github.com/SEU_USUARIO/novo-nome-repo.git
```

### Arquivo Muito Grande
Se algum arquivo for muito grande:
```bash
# Adicione ao .gitignore e remova do git
echo "arquivo-grande.zip" >> .gitignore
git rm --cached arquivo-grande.zip
git commit -m "Remove arquivo grande"
```

## 🎉 Parabéns!

Depois de seguir estes passos, seu projeto estará no GitHub e pronto para:
- ✅ Colaboração com outros desenvolvedores
- ✅ Backup seguro na nuvem
- ✅ Controle de versão profissional
- ✅ Deploy em plataformas como Vercel, Netlify, etc.
- ✅ Issues e Pull Requests
- ✅ Documentation wiki