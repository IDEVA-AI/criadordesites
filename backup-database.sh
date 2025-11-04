#!/bin/bash

# Script de backup do banco de dados Neon
# Gera um arquivo SQL completo com schema + dados

echo "🔄 Iniciando backup do banco de dados..."

BACKUP_FILE="database_backup_$(date +%Y%m%d_%H%M%S).sql"
TEMP_FILE="/tmp/backup_temp.sql"

# Cabeçalho do arquivo
cat > "$BACKUP_FILE" << 'EOF'
-- ================================================
-- BACKUP COMPLETO DO BANCO DE DADOS
-- Criador de Sites IA - Sistema de Geração de Websites
-- ================================================
-- Data: $(date '+%Y-%m-%d %H:%M:%S')
-- Banco: Neon PostgreSQL (Serverless)
-- 
-- INSTRUÇÕES DE RESTAURAÇÃO:
-- 1. Crie um banco vazio no Neon
-- 2. Execute: psql $DATABASE_URL < database_backup_YYYYMMDD_HHMMSS.sql
-- 3. Ou importe via interface do Neon Console
-- ================================================

-- Configurações
SET statement_timeout = 0;
SET lock_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SET check_function_bodies = false;
SET client_min_messages = warning;

-- Dropar tabelas existentes (cuidado ao restaurar!)
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS content_sections CASCADE;
DROP TABLE IF EXISTS prompts CASCADE;
DROP TABLE IF EXISTS briefings CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS credit_usage_log CASCADE;
DROP TABLE IF EXISTS user_credits CASCADE;
DROP TABLE IF EXISTS partnership_validations CASCADE;
DROP TABLE IF EXISTS alunos CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;
DROP TABLE IF EXISTS admin_settings CASCADE;
DROP TABLE IF EXISTS partnership_plans CASCADE;
DROP TABLE IF EXISTS credit_packages CASCADE;
DROP TABLE IF EXISTS monthly_limits CASCADE;
DROP TABLE IF EXISTS template_structures CASCADE;

EOF

# Usar pg_dump para gerar schema e dados
echo "📋 Exportando schema e dados..."

# Exportar usando pg_dump (mais confiável)
if command -v pg_dump &> /dev/null; then
    pg_dump "$DATABASE_URL" \
        --no-owner \
        --no-acl \
        --clean \
        --if-exists \
        --schema=public \
        >> "$BACKUP_FILE" 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo "✅ Backup gerado com pg_dump!"
    else
        echo "⚠️  pg_dump falhou, usando método alternativo..."
        # Usar método alternativo via psql
        psql "$DATABASE_URL" -t -c "\dt" | awk '{print $3}' | grep -v '^$' > /tmp/tables.txt
        
        while IFS= read -r table; do
            echo "  Exportando tabela: $table"
            echo "\n-- Tabela: $table" >> "$BACKUP_FILE"
            psql "$DATABASE_URL" -c "\COPY $table TO STDOUT WITH CSV HEADER" >> "$BACKUP_FILE" 2>/dev/null
        done < /tmp/tables.txt
    fi
else
    echo "⚠️  pg_dump não disponível, usando export via SQL..."
    # Método SQL direto
    npm run db:export >> "$BACKUP_FILE" 2>/dev/null || echo "Método db:export não disponível"
fi

# Adicionar timestamp no final
echo "" >> "$BACKUP_FILE"
echo "-- Backup concluído em: $(date '+%Y-%m-%d %H:%M:%S')" >> "$BACKUP_FILE"

# Estatísticas
FILE_SIZE=$(ls -lh "$BACKUP_FILE" | awk '{print $5}')
LINE_COUNT=$(wc -l < "$BACKUP_FILE")

echo ""
echo "✅ Backup concluído!"
echo "📦 Arquivo: $BACKUP_FILE"
echo "📏 Tamanho: $FILE_SIZE"
echo "📄 Linhas: $LINE_COUNT"

