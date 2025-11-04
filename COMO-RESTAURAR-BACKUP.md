# 🔄 **Como Restaurar o Backup do Banco de Dados**

## 📦 **Arquivo de Backup Gerado:**

```
database_backup_20251104_122056.sql
Tamanho: 1.1 MB
Linhas: 3.116
Tabelas: 16
```

---

## 📊 **Conteúdo do Backup:**

### **✅ 16 Tabelas Incluídas:**

1. `admin_settings` - Configurações do sistema
2. `admin_users` - Usuários admin
3. `alunos` - Usuários/alunos (63 registros)
4. `briefings` - Briefings estratégicos (66 registros)
5. `content_sections` - Seções de conteúdo (356 registros)
6. `credit_packages` - Pacotes de créditos
7. `credit_usage_log` - Log de uso de créditos
8. `monthly_limits` - Limites mensais
9. `partnership_plans` - Planos de parceria
10. `partnership_validations` - Validações de parcerias
11. `projects` - Projetos de sites (68 registros)
12. `prompts` - Prompts salvos (14 registros)
13. `sessions` - Sessões de usuários
14. `template_structures` - Estruturas de templates
15. `user_credits` - Créditos dos usuários
16. `users` - Tabela de usuários

### **✅ Outros Elementos:**

- 14 Sequences (auto-increment)
- 1 Index
- Schema completo
- Dados completos de todas as tabelas

---

## 🔧 **MÉTODO 1: Restauração via psql (Recomendado)**

### **No seu computador local ou servidor:**

```bash
# Definir URL do banco Neon
export DATABASE_URL="postgresql://usuario:senha@ep-xxx.aws.neon.tech/neondb?sslmode=require"

# Restaurar backup
psql $DATABASE_URL < database_backup_20251104_122056.sql
```

### **Verificar após restauração:**

```bash
# Contar registros
psql $DATABASE_URL -c "SELECT COUNT(*) FROM alunos;"
psql $DATABASE_URL -c "SELECT COUNT(*) FROM projects;"
psql $DATABASE_URL -c "SELECT COUNT(*) FROM briefings;"
```

---

## 🌐 **MÉTODO 2: Restauração via Neon Console**

1. **Acesse:** https://console.neon.tech
2. **Selecione seu projeto** no Neon
3. **Vá em:** SQL Editor
4. **Abra o arquivo** `database_backup_20251104_122056.sql`
5. **Copie todo o conteúdo**
6. **Cole no SQL Editor**
7. **Clique em:** Run

⚠️ **Nota:** Pode levar alguns minutos devido ao tamanho (1.1 MB)

---

## 💻 **MÉTODO 3: Restauração via Node.js**

### **Script de Restauração:**

```javascript
// restore-backup.js
import fs from 'fs';
import { neon } from '@neondatabase/serverless';

async function restoreBackup() {
  const sql = neon(process.env.DATABASE_URL);
  
  // Ler arquivo de backup
  const backupSQL = fs.readFileSync('database_backup_20251104_122056.sql', 'utf8');
  
  // Dividir por comandos SQL
  const statements = backupSQL
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));
  
  console.log(`📦 Restaurando ${statements.length} comandos SQL...`);
  
  // Executar cada statement
  for (let i = 0; i < statements.length; i++) {
    try {
      await sql(statements[i]);
      if (i % 100 === 0) {
        console.log(`✅ ${i}/${statements.length} comandos executados`);
      }
    } catch (error) {
      console.error(`❌ Erro no comando ${i}:`, error.message);
    }
  }
  
  console.log('✅ Restauração concluída!');
}

restoreBackup().catch(console.error);
```

### **Executar:**

```bash
node restore-backup.js
```

---

## 🔄 **MÉTODO 4: Restauração via Pool (WebSocket)**

### **Para aplicações que usam Pool:**

```javascript
// restore-with-pool.js
import fs from 'fs';
import { Pool } from '@neondatabase/serverless';

async function restoreWithPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  try {
    const backupSQL = fs.readFileSync('database_backup_20251104_122056.sql', 'utf8');
    
    console.log('📦 Iniciando restauração...');
    
    // Executar backup completo em uma transação
    await pool.query(backupSQL);
    
    console.log('✅ Backup restaurado com sucesso!');
    
    // Verificar dados
    const { rows: alunos } = await pool.query('SELECT COUNT(*) FROM alunos');
    const { rows: projects } = await pool.query('SELECT COUNT(*) FROM projects');
    
    console.log(`📊 ${alunos[0].count} alunos restaurados`);
    console.log(`📊 ${projects[0].count} projetos restaurados`);
    
  } finally {
    await pool.end();
  }
}

restoreWithPool().catch(console.error);
```

---

## ⚠️ **IMPORTANTE: ANTES DE RESTAURAR**

### **1. BACKUP DO BANCO ATUAL (se tiver dados importantes):**

```bash
# Fazer backup do banco atual antes de restaurar
pg_dump $DATABASE_URL > backup_antes_restauracao_$(date +%Y%m%d).sql
```

### **2. VERIFICAR BANCO VAZIO:**

O backup contém `DROP TABLE IF EXISTS` statements. **Todos os dados atuais serão PERDIDOS!**

```bash
# Listar tabelas atuais
psql $DATABASE_URL -c "\dt"

# Se tiver dados importantes, FAÇA BACKUP PRIMEIRO!
```

### **3. TESTAR EM AMBIENTE DE DESENVOLVIMENTO:**

Sempre teste a restauração em um banco de desenvolvimento primeiro:

```bash
# 1. Criar branch de desenvolvimento no Neon
# 2. Restaurar backup na branch
# 3. Testar aplicação
# 4. Se OK, restaurar em produção
```

---

## 🧪 **VALIDAÇÃO PÓS-RESTAURAÇÃO**

### **Script de Validação:**

```bash
#!/bin/bash

echo "🔍 Validando restauração do backup..."

# Contar registros
ALUNOS=$(psql $DATABASE_URL -t -c "SELECT COUNT(*) FROM alunos;")
PROJECTS=$(psql $DATABASE_URL -t -c "SELECT COUNT(*) FROM projects;")
BRIEFINGS=$(psql $DATABASE_URL -t -c "SELECT COUNT(*) FROM briefings;")
SECTIONS=$(psql $DATABASE_URL -t -c "SELECT COUNT(*) FROM content_sections;")

echo ""
echo "📊 Registros restaurados:"
echo "  ✅ $ALUNOS alunos"
echo "  ✅ $PROJECTS projetos"
echo "  ✅ $BRIEFINGS briefings"
echo "  ✅ $SECTIONS content_sections"

# Verificar se números batem
if [ "$ALUNOS" -eq 63 ] && [ "$PROJECTS" -eq 68 ]; then
    echo ""
    echo "✅ Validação OK! Backup restaurado corretamente."
else
    echo ""
    echo "⚠️  Aviso: Números divergem do esperado!"
fi
```

---

## 🆘 **SOLUÇÃO DE PROBLEMAS**

### **Erro: "permission denied"**

```bash
# Adicionar permissões de superuser no Neon Console
# Ou usar --no-owner no pg_dump
```

### **Erro: "relation already exists"**

```bash
# O backup tem DROP TABLE, mas se falhar:
psql $DATABASE_URL -c "DROP SCHEMA public CASCADE;"
psql $DATABASE_URL -c "CREATE SCHEMA public;"

# Depois restaurar normalmente
psql $DATABASE_URL < database_backup_20251104_122056.sql
```

### **Erro: "syntax error"**

```bash
# Verificar encoding
file database_backup_20251104_122056.sql

# Converter se necessário
iconv -f ISO-8859-1 -t UTF-8 backup.sql > backup_utf8.sql
```

### **Restauração lenta**

```bash
# Desabilitar triggers temporariamente
psql $DATABASE_URL -c "SET session_replication_role = replica;"

# Restaurar
psql $DATABASE_URL < database_backup_20251104_122056.sql

# Reabilitar triggers
psql $DATABASE_URL -c "SET session_replication_role = DEFAULT;"
```

---

## 📋 **CHECKLIST DE RESTAURAÇÃO**

```
Antes de Restaurar:
[ ] Backup do banco atual feito (se necessário)
[ ] DATABASE_URL configurada corretamente
[ ] Verificado que é ambiente correto (dev/staging)
[ ] Confirmado que pode perder dados atuais
[ ] Testado em ambiente de desenvolvimento

Durante Restauração:
[ ] Comando de restauração executado
[ ] Sem erros críticos reportados
[ ] Processo concluído com sucesso

Após Restauração:
[ ] Contagem de registros validada
[ ] Aplicação testada e funcionando
[ ] Login/autenticação OK
[ ] Queries principais funcionando
[ ] Relationships entre tabelas OK
```

---

## 🎯 **DICAS IMPORTANTES**

### **1. Use Branches no Neon:**

```bash
# Criar branch para teste
neonctl branches create --name restore-test

# Obter connection string da branch
neonctl connection-string restore-test

# Restaurar na branch de teste primeiro
psql <branch-url> < backup.sql

# Se OK, aplicar em produção
```

### **2. Automatizar Backups:**

```bash
# Criar cron job para backups diários
0 2 * * * pg_dump $DATABASE_URL | gzip > ~/backups/db_$(date +\%Y\%m\%d).sql.gz
```

### **3. Versionamento de Backups:**

```bash
# Manter últimos 7 dias
find ~/backups -name "*.sql*" -mtime +7 -delete
```

---

## 📞 **SUPORTE**

Se encontrar problemas:

1. **Logs do Neon:** https://console.neon.tech → Monitoring
2. **Docs Neon:** https://neon.tech/docs/import/import-from-postgres
3. **Suporte Neon:** suporte via Discord ou GitHub Issues

---

**Backup gerado em:** 2025-11-04 12:20:56 UTC
**Arquivo:** `database_backup_20251104_122056.sql`
**Tamanho:** 1.1 MB
