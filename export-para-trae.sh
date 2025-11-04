#!/bin/bash

# ================================================
# Script de Exportação do Replit para TRAE IDE
# ================================================
# 
# Este script prepara o projeto para migração do Replit
# para o TRAE IDE (MarsCode) com suporte a MCP.
#
# Uso: bash export-para-trae.sh
#

echo "================================================"
echo "📦 Exportação do Projeto para TRAE IDE"
echo "================================================"
echo ""

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Nome do arquivo de saída
OUTPUT_FILE="criador-sites-ia-export-$(date +%Y%m%d-%H%M%S).zip"
TEMP_DIR="export-temp"

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Erro: package.json não encontrado!${NC}"
    echo "Execute este script na raiz do projeto."
    exit 1
fi

echo -e "${BLUE}📋 Preparando exportação...${NC}"
echo ""

# Criar diretório temporário
mkdir -p "$TEMP_DIR"

# Copiar arquivos essenciais
echo -e "${BLUE}📁 Copiando arquivos do projeto...${NC}"

# Copiar tudo exceto node_modules, .git, etc
rsync -av --progress \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude 'dist' \
    --exclude '.cache' \
    --exclude '.local' \
    --exclude '*.log' \
    --exclude '.env' \
    --exclude "$TEMP_DIR" \
    --exclude "*.zip" \
    . "$TEMP_DIR/"

# Verificar se MCP server foi criado
if [ ! -f "$TEMP_DIR/mcp-server.js" ]; then
    echo -e "${YELLOW}⚠️  Aviso: mcp-server.js não encontrado!${NC}"
    echo "   Certifique-se de ter criado o arquivo antes da exportação."
fi

# Criar arquivo de instruções
cat > "$TEMP_DIR/LEIA-ME-PRIMEIRO.txt" << EOF
================================================
🚀 CRIADOR DE SITES IA - Exportação para TRAE IDE
================================================

Este é o projeto completo exportado do Replit.

📋 PRÓXIMOS PASSOS:

1. Instale o TRAE IDE:
   https://www.marscode.com/

2. Abra este projeto no TRAE:
   File → Open Folder → Selecione esta pasta

3. Configure variáveis de ambiente:
   - Copie .env.example para .env
   - Configure DATABASE_URL (Neon)
   - Configure OPENAI_API_KEY
   - Configure SESSION_SECRET

4. Instale dependências:
   npm install

5. Configure MCP Server (opcional):
   - Veja instruções em MIGRACAO_PARA_TRAE.md

6. Rode o projeto:
   npm run dev

📚 DOCUMENTAÇÃO COMPLETA:
   Leia: MIGRACAO_PARA_TRAE.md

================================================
Exportado em: $(date)
================================================
EOF

# Criar checklist de migração
cat > "$TEMP_DIR/CHECKLIST-MIGRACAO.md" << EOF
# ✅ Checklist de Migração para TRAE IDE

## 📦 Preparação
- [ ] TRAE IDE instalado
- [ ] Node.js 18+ instalado
- [ ] Conta Neon Database ativa
- [ ] OpenAI API Key obtida

## ⚙️ Configuração
- [ ] Projeto aberto no TRAE
- [ ] \`npm install\` executado
- [ ] \`.env\` criado e configurado
- [ ] DATABASE_URL configurada
- [ ] OPENAI_API_KEY configurada
- [ ] SESSION_SECRET gerada
- [ ] MCP Server configurado (opcional)

## 🧪 Validação
- [ ] \`npm run dev\` inicia sem erros
- [ ] Aplicação abre em http://localhost:5000
- [ ] Login/registro funciona
- [ ] Criação de projeto funciona
- [ ] Geração de briefing IA funciona
- [ ] Dados salvam no banco Neon
- [ ] PDF download funciona

## 🚀 Finalização
- [ ] Git configurado (opcional)
- [ ] Backup do banco feito
- [ ] Testes completos realizados
- [ ] Documentação revisada

---

**Próximo passo:** Leia \`MIGRACAO_PARA_TRAE.md\`
EOF

# Copiar backup do banco
if [ -f "database_backup_complete.sql" ]; then
    echo -e "${GREEN}✅ Incluindo backup do banco de dados${NC}"
    cp database_backup_complete.sql "$TEMP_DIR/"
fi

# Criar arquivo ZIP
echo ""
echo -e "${BLUE}📦 Criando arquivo ZIP...${NC}"
zip -r "$OUTPUT_FILE" "$TEMP_DIR" > /dev/null 2>&1

# Limpar diretório temporário
rm -rf "$TEMP_DIR"

# Verificar se ZIP foi criado
if [ -f "$OUTPUT_FILE" ]; then
    FILE_SIZE=$(ls -lh "$OUTPUT_FILE" | awk '{print $5}')
    echo ""
    echo -e "${GREEN}================================================${NC}"
    echo -e "${GREEN}✅ Exportação concluída com sucesso!${NC}"
    echo -e "${GREEN}================================================${NC}"
    echo ""
    echo -e "${BLUE}📦 Arquivo criado:${NC} $OUTPUT_FILE"
    echo -e "${BLUE}📏 Tamanho:${NC} $FILE_SIZE"
    echo ""
    echo -e "${YELLOW}📋 PRÓXIMOS PASSOS:${NC}"
    echo ""
    echo "1. Baixe o arquivo: $OUTPUT_FILE"
    echo "2. Extraia em seu computador local"
    echo "3. Abra no TRAE IDE"
    echo "4. Siga: MIGRACAO_PARA_TRAE.md"
    echo ""
    echo -e "${GREEN}Boa migração! 🚀${NC}"
    echo ""
else
    echo ""
    echo -e "${RED}❌ Erro ao criar arquivo ZIP!${NC}"
    exit 1
fi
