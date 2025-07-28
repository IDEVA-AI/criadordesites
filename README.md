# 🧠 Criador de Sites IA

Um sistema avançado de criação de sites alimentado por IA que transforma dados empresariais em soluções web personalizadas através de uma experiência inteligente de criação de projetos em múltiplas etapas.

## 🚀 Características Principais

- **Sistema de 4 Etapas**: Briefing Estratégico → Seções de Conteúdo → Template Visual → Geração de Prompt
- **Template MetaPrompt Universal**: Gera prompts estruturados com 27+ variáveis para criação de sites profissionais
- **5 Agentes IA Sequenciais**: Análise estratégica, geração de conteúdo, variáveis estratégicas
- **Autenticação Segura**: Sistema de login/registro com JWT e bcrypt
- **Base de Dados Completa**: PostgreSQL com Drizzle ORM para gerenciamento de dados
- **Interface Moderna**: React + TypeScript + Tailwind CSS + shadcn/ui

## 🛠️ Tecnologias

### Frontend
- **React 18** com TypeScript
- **Tailwind CSS** + **shadcn/ui** para componentes
- **Wouter** para roteamento
- **React Query** para gerenciamento de estado do servidor
- **React Hook Form** + **Zod** para formulários e validação

### Backend
- **Express.js** com TypeScript
- **PostgreSQL** com **Drizzle ORM**
- **JWT** para autenticação
- **bcrypt** para hash de senhas
- **OpenAI** integração para geração de conteúdo

### Infraestrutura
- **Vite** para build e desenvolvimento
- **tsx** para execução TypeScript no servidor
- **Neon** para PostgreSQL serverless

## 📋 Pré-requisitos

- Node.js 18+
- PostgreSQL (ou conta Neon)
- Conta OpenAI (para geração de conteúdo IA)

## ⚡ Instalação Rápida

1. **Clone o repositório**
```bash
git clone https://github.com/SEU_USUARIO/criador-sites-ia.git
cd criador-sites-ia
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
DATABASE_URL=postgresql://user:password@host:port/database
SESSION_SECRET=sua_chave_secreta_aqui
OPENAI_API_KEY=sua_chave_openai_aqui
```

4. **Execute as migrações do banco**
```bash
npm run db:push
```

5. **Inicie o desenvolvimento**
```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5000`

## 🗂️ Estrutura do Projeto

```
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── pages/         # Páginas da aplicação
│   │   └── lib/           # Utilitários e configurações
├── server/                # Backend Express
│   ├── routes.ts          # Rotas da API
│   ├── storage.ts         # Interface de armazenamento
│   └── index.ts           # Servidor principal
├── shared/                # Código compartilhado
│   └── schema.ts          # Schema do banco de dados
└── docs/                  # Documentação técnica
```

## 🎯 Como Usar

### 1. Criação de Projeto
- Escolha o tipo de site (corporativo, serviços, curso online)
- Insira dados da empresa (nome, localização, segmento)
- Gere resumo do negócio com IA

### 2. Briefing Estratégico
- Defina objetivos do site
- Configure público-alvo
- Estabeleça diferenciais competitivos
- Escolha cores e estilo visual

### 3. Geração de Conteúdo
- Gere automaticamente seções do site:
  - Home/Hero
  - Sobre Nós
  - Serviços
  - Diferenciais
  - Depoimentos
  - Contato

### 4. Prompt Final
- Receba prompt MetaPrompt estruturado
- 27+ variáveis preenchidas automaticamente
- Pronto para usar em ferramentas como Replit, Cursor, Lovable

## 🤖 Agentes IA

O sistema utiliza 5 agentes IA especializados:

1. **Agente de Resumo**: Combina input manual + dados empresariais
2. **Agente de Proposta**: Gera proposta estruturada do negócio
3. **Agente de Variáveis Estratégicas**: Extrai 13 variáveis estratégicas
4. **Agente de Conteúdo**: Gera conteúdo para seções do site
5. **Agente de Análise**: Produz insights e contexto de mercado

## 📊 Schema do Banco

- **alunos**: Autenticação de usuários
- **projects**: Projetos de sites
- **briefings**: Dados estratégicos + variáveis IA
- **content_sections**: Conteúdo gerado por seção
- **prompts**: Prompts finais gerados

## 🔒 Segurança

- Autenticação JWT com tokens HTTP-only
- Senhas com hash bcrypt
- Sessões seguras com PostgreSQL
- Validação de dados com Zod
- Proteção de rotas no frontend e backend

## 🚀 Deploy

### Replit (Recomendado)
1. Importe o repositório no Replit
2. Configure as variáveis de ambiente
3. Execute `npm run dev`

### Manual
```bash
npm run build
npm start
```

## 📚 Documentação Técnica

- [`MAPA_SISTEMA.md`](./MAPA_SISTEMA.md) - Arquitetura completa
- [`ESPECIFICACOES_TECNICAS.md`](./ESPECIFICACOES_TECNICAS.md) - Specs técnicas
- [`BASE_CONHECIMENTO_IA.md`](./BASE_CONHECIMENTO_IA.md) - Documentação dos agentes IA
- [`EXEMPLOS_CASOS_USO.md`](./EXEMPLOS_CASOS_USO.md) - Casos de uso práticos

## 🤝 Contribuindo

1. Faça fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 🆘 Suporte

Para dúvidas ou problemas:
1. Consulte a documentação técnica
2. Abra uma issue no GitHub
3. Contate o desenvolvedor

---

**Desenvolvido com ❤️ para democratizar a criação de sites profissionais através da IA**