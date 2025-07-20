# AUDITORIA COMPLETA DO SISTEMA
**Data**: 20 de julho de 2025  
**Sistema**: Criador de Sites IA

## 🔍 PROBLEMAS CRÍTICOS IDENTIFICADOS

### 1. **AUTENTICAÇÃO DUPLICADA** ⚠️
**Problema**: Sistema possui duas implementações de autenticação conflitantes:
- **Sistema A**: `server/auth.ts` + `server/routes.ts` (JWT + cookies + tabela `alunos`) ✅ ATIVO
- **Sistema B**: `server/replitAuth.ts` (OAuth + sessions + tabela `users`) ❌ INATIVO

**Arquivos problemáticos**:
- `server/replitAuth.ts` (154 linhas) - **CÓDIGO MORTO**
- `shared/schema.ts` linhas 31-43 (tabela `users`) - **TABELA INATIVA**
- `shared/schema.ts` linhas 25-29 (tabela `sessions`) - **USADA APENAS PELO SISTEMA INATIVO**
- `client/src/hooks/useAuth.ts` - **INCONSISTENTE** (aponta para `/api/auth/user` que não existe)

**Impacto**: Confusão arquitetural e código desnecessário

### 2. **SCHEMAS INCONSISTENTES** ⚠️
**Problema**: Duplicidade e inconsistência entre validações:
- `shared/schema.ts` linha 124-127: `loginSchema`
- `client/src/pages/Login.tsx` linha 15-18: `loginSchema` **DUPLICADO**
- `shared/schema.ts` linha 129-133: `registerSchema`
- `client/src/pages/Register.tsx` linha 15-23: `registerSchema` **DUPLICADO**

**Problema**: Os schemas estão duplicados e podem ficar dessincronizados

### 3. **ROTAS DE API INCONSISTENTES** ⚠️
**Problema**: Rotas esperadas vs implementadas:
- `client/src/hooks/useAuth.ts` espera: `/api/auth/user` ❌ **NÃO EXISTE**
- `server/routes.ts` implementa: `/api/aluno` ✅ **EXISTE**
- Inconsistência causa 401 Unauthorized contínuo

### 4. **TIPOS E INTERFACES PROBLEMÁTICAS** ⚠️
**Problema**: Tipos não utilizados e inconsistentes:
- `shared/schema.ts` linha 172: `UpsertUser` - **TIPO MORTO**
- `shared/schema.ts` linha 173: `User` - **TIPO MORTO**
- `client/src/types/project.ts` pode ter duplicações com `shared/schema.ts`

### 5. **STORAGE INTERFACE INCOMPLETA** ⚠️
**Problema**: Interface `IStorage` não implementa todas as operações necessárias:
- Falta `upsertUser` que é referenciada em `replitAuth.ts`
- Operações de user vs aluno misturadas

### 6. **IMPORTS DESNECESSÁRIOS** ⚠️
**Encontrados nos arquivos**:
- `server/storage.ts` importa tipos não utilizados de `users`
- `shared/schema.ts` mantém schemas para sistema inativo

### 7. **PROBLEMA DE SALVAMENTO IDENTIFICADO** 🐛
**Problema crítico**: Erro de SyntaxError ao salvar conteúdo na etapa 3:
- `client/src/pages/project/Content.tsx` linha 263-285
- Problema na função `handleContinue` ao processar múltiplas seções
- Response pode não ser JSON válido

## ✅ CORREÇÕES RECOMENDADAS

### **PRIORIDADE ALTA**:
1. **Remover sistema de autenticação inativo**:
   - Deletar `server/replitAuth.ts`
   - Remover tabelas `users` e `sessions` do schema
   - Remover imports e tipos relacionados

2. **Corrigir hook de autenticação**:
   - Alterar `useAuth.ts` para usar `/api/aluno` instead of `/api/auth/user`

3. **Consolidar schemas**:
   - Remover `loginSchema` e `registerSchema` duplicados dos components
   - Usar apenas os do `shared/schema.ts`

4. **Corrigir salvamento de conteúdo**:
   - Melhorar tratamento de erros em `Content.tsx`
   - Adicionar debug de responses malformadas

### **PRIORIDADE MÉDIA**:
1. **Limpeza de código morto**:
   - Remover tipos `User`, `UpsertUser`
   - Limpar imports não utilizados
   - Remover funções não referenciadas

2. **Padronização de interfaces**:
   - Consolidar `IStorage` interface
   - Remover métodos não utilizados

### **PRIORIDADE BAIXA**:
1. **Otimização de types**:
   - Verificar duplicações em `client/src/types/`
   - Consolidar definições

## 📊 ESTATÍSTICAS DA AUDITORIA

- **Arquivos analisados**: 15
- **Linhas de código morto**: ~200
- **Duplicações encontradas**: 6
- **Inconsistências críticas**: 4
- **Problemas de tipo**: 3

## 🎯 ARQUIVOS A SEREM REMOVIDOS/MODIFICADOS

### **Para remoção completa**:
- `server/replitAuth.ts` (154 linhas)

### **Para modificação**:
- `shared/schema.ts` (remover linhas 25-29, 31-43, 172-173)
- `client/src/hooks/useAuth.ts` (corrigir endpoint)
- `client/src/pages/Login.tsx` (remover schema duplicado)
- `client/src/pages/Register.tsx` (remover schema duplicado)
- `client/src/pages/project/Content.tsx` (corrigir handleContinue)
- `server/storage.ts` (limpar imports)

### **Para verificação**:
- `client/src/types/project.ts` (verificar duplicações)
- `server/routes.ts` (adicionar endpoint `/api/auth/user` ou corrigir cliente)

## 🔧 ESTADO ATUAL DO SISTEMA

**✅ Funcionando**:
- Autenticação JWT com alunos
- Criação e gestão de projetos
- Briefing e salvamento
- Geração de IA personalizada
- Deleção cascata corrigida

**⚠️ Com problemas**:
- Hook useAuth (endpoint incorreto)
- Salvamento de conteúdo (SyntaxError)
- Schemas duplicados

**❌ Não funcionando**:
- Sistema Replit Auth (inativo)
- Rotas OAuth