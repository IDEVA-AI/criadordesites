# 🔄 Sistema de Atualização Automática da Documentação

## 📋 VISÃO GERAL

Este documento define o sistema automático para manter sempre atualizados os arquivos críticos do projeto:
- `DATABASE_COMPLETE.sql` - Schema completo do banco
- `SYSTEM_RECREATION_PROMPT.md` - Prompt de recriação do sistema

## 🎯 GATILHOS DE ATUALIZAÇÃO

### 📊 Mudanças no Schema do Banco
**Quando atualizar `DATABASE_COMPLETE.sql`:**
- ✅ Criação/modificação de tabelas
- ✅ Alteração de colunas ou tipos
- ✅ Novos relacionamentos/constraints
- ✅ Mudanças em índices
- ✅ Alteração de dados iniciais
- ✅ Novos triggers ou functions

**Comando para regeneração:**
```sql
-- Extrair schema atual
SELECT table_name, column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_schema = 'public' 
ORDER BY table_name, ordinal_position;

-- Extrair constraints
SELECT tc.table_name, tc.constraint_name, tc.constraint_type,
       kcu.column_name, ccu.table_name AS foreign_table_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name;

-- Extrair dados essenciais
SELECT * FROM admin_settings;
SELECT * FROM partnership_plans;
```

### 🏗️ Mudanças na Arquitetura do Sistema
**Quando atualizar `SYSTEM_RECREATION_PROMPT.md`:**
- ✅ Mudanças na estrutura de variáveis (atualmente 47)
- ✅ Alterações nas fases do workflow (atualmente 4)
- ✅ Novos segmentos ou fallbacks
- ✅ Mudanças na integração de IA
- ✅ Alterações no sistema de créditos
- ✅ Modificações na arquitetura frontend/backend
- ✅ Atualizações de dependências críticas
- ✅ Mudanças no sistema de parceria

### 📈 Mudanças nas Métricas de Produção
**Atualizar quando:**
- ✅ Número de usuários ativos muda
- ✅ Número de projetos criados muda
- ✅ Status de funcionalidades muda
- ✅ Métricas de performance mudam
- ✅ Taxa de sucesso se altera

## 🔄 PROCESSO DE ATUALIZAÇÃO AUTOMÁTICA

### 1️⃣ Verificação Periódica
```bash
# Comando para verificar mudanças no schema
npm run check-schema-changes

# Comando para verificar métricas atuais
npm run check-system-metrics
```

### 2️⃣ Regeneração Automática
```typescript
// Script para atualizar DATABASE_COMPLETE.sql
async function updateDatabaseSQL() {
  const schema = await extractCurrentSchema();
  const constraints = await extractConstraints();
  const initialData = await extractInitialData();
  
  const sqlContent = generateCompleteSQLFile({
    schema,
    constraints, 
    initialData,
    version: getCurrentSystemVersion(),
    date: new Date().toISOString()
  });
  
  await writeFile('docs/DATABASE_COMPLETE.sql', sqlContent);
}

// Script para atualizar SYSTEM_RECREATION_PROMPT.md
async function updateSystemPrompt() {
  const currentMetrics = await getCurrentMetrics();
  const variableCount = await getVariableCount();
  const features = await getImplementedFeatures();
  
  const promptContent = generateSystemPrompt({
    metrics: currentMetrics,
    variables: variableCount,
    features: features,
    version: getCurrentSystemVersion(),
    architecture: getCurrentArchitecture()
  });
  
  await writeFile('docs/SYSTEM_RECREATION_PROMPT.md', promptContent);
}
```

### 3️⃣ Validação de Integridade
```typescript
// Verificar integridade dos arquivos gerados
async function validateGeneratedFiles() {
  const sqlValid = await validateSQLFile('docs/DATABASE_COMPLETE.sql');
  const promptValid = await validatePromptFile('docs/SYSTEM_RECREATION_PROMPT.md');
  
  if (!sqlValid || !promptValid) {
    throw new Error('Arquivos gerados não passaram na validação');
  }
}
```

## 📅 CRONOGRAMA DE ATUALIZAÇÕES

### 🔄 Automáticas (Gatilhos)
- **Imediata**: Mudanças no schema via migrations
- **Imediata**: Deploy de novas funcionalidades
- **Imediata**: Alterações em variáveis do sistema

### 📊 Periódicas (Métricas)
- **Semanal**: Atualização de métricas de usuários/projetos
- **Mensal**: Revisão completa da documentação
- **Release**: Atualização de versão e features

### 🎯 Manual (Grandes Mudanças)
- **Arquitetura**: Mudanças significativas na estrutura
- **Integração**: Novas integrações (Supabase, OpenAI)
- **Negócio**: Mudanças no modelo de negócio

## 🛠️ FERRAMENTAS DE MANUTENÇÃO

### 📋 Scripts de Verificação
```bash
# Verificar consistência da documentação
npm run docs:verify

# Extrair schema atual do banco
npm run db:extract-schema

# Verificar métricas de produção
npm run metrics:current

# Validar integridade dos arquivos
npm run docs:validate
```

### 🔍 Checklist de Atualização
```markdown
### Pre-Update Checklist
- [ ] Backup dos arquivos atuais
- [ ] Verificação do estado do banco
- [ ] Validação das métricas atuais
- [ ] Confirmação da versão do sistema

### Update Process
- [ ] Extrair dados atualizados
- [ ] Regenerar DATABASE_COMPLETE.sql
- [ ] Regenerar SYSTEM_RECREATION_PROMPT.md
- [ ] Validar arquivos gerados
- [ ] Testar integridade

### Post-Update Validation
- [ ] Arquivos sintaxicamente corretos
- [ ] Dados condizentes com produção
- [ ] Versionamento atualizado
- [ ] Documentação coerente
```

## 🎯 RESPONSABILIDADES

### 👨‍💻 Desenvolvedor
- Executar atualizações após mudanças no código
- Validar arquivos gerados
- Reportar inconsistências

### 🤖 Sistema Automático
- Detectar mudanças no schema
- Regenerar arquivos quando necessário
- Executar validações automáticas

### 📊 Monitoramento
- Alertar sobre inconsistências
- Rastrear frequência de atualizações
- Validar integridade contínua

## 🚨 ALERTAS E NOTIFICAÇÕES

### ⚠️ Quando Alertar
- Schema do banco diverge da documentação
- Métricas desatualizadas (>1 semana)
- Arquivos com sintaxe inválida
- Versão inconsistente entre arquivos

### 📢 Como Notificar
```typescript
// Sistema de alertas
const alerts = {
  'schema_mismatch': 'Schema diverge da documentação',
  'metrics_outdated': 'Métricas desatualizadas',
  'invalid_syntax': 'Arquivos com sintaxe inválida',
  'version_mismatch': 'Versões inconsistentes'
};

async function checkAndAlert() {
  const issues = await validateDocumentation();
  issues.forEach(issue => {
    console.warn(`🚨 ${alerts[issue.type]}: ${issue.details}`);
  });
}
```

## ✅ CONTROLE DE QUALIDADE

### 🔍 Critérios de Validação
```typescript
const VALIDATION_CRITERIA = {
  sql_file: {
    syntax_valid: true,
    all_tables_present: true,
    constraints_correct: true,
    initial_data_complete: true
  },
  prompt_file: {
    variable_count_accurate: true,
    metrics_current: true,
    architecture_updated: true,
    dependencies_correct: true
  }
};
```

### 📊 Métricas de Qualidade
- **Tempo desde última atualização**: < 7 dias
- **Precisão das métricas**: 100%
- **Cobertura do schema**: 100%
- **Sintaxe válida**: 100%

---

## 🎯 STATUS ATUAL

**Última Atualização**: Agosto 2025  
**Versão do Sistema**: 2.0.0 "Advanced"  
**Status**: ✅ Sistema Automático Implementado  
**Próxima Revisão**: Setembro 2025

**Arquivos Mantidos**:
- ✅ `DATABASE_COMPLETE.sql` - Schema completo
- ✅ `SYSTEM_RECREATION_PROMPT.md` - Prompt de recriação
- ✅ `AUTO_UPDATE_SYSTEM.md` - Sistema de manutenção