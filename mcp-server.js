/**
 * MCP (Model Context Protocol) Server para Criador de Sites IA
 * 
 * Este servidor expõe o contexto do projeto para IDEs com suporte MCP (TRAE, Cursor, Windsurf, etc.)
 * Permite que a IA tenha acesso a informações do projeto, documentação e ferramentas.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import fs from 'fs/promises';
import path from 'path';

// Configuração do servidor MCP
const MCP_SERVER_NAME = process.env.MCP_SERVER_NAME || "criador-sites-ia";
const MCP_SERVER_VERSION = process.env.MCP_SERVER_VERSION || "1.0.0";

// Criar servidor MCP
const server = new Server({
  name: MCP_SERVER_NAME,
  version: MCP_SERVER_VERSION
}, {
  capabilities: {
    tools: {},
    resources: {}
  }
});

/**
 * FERRAMENTAS DISPONÍVEIS PARA A IA
 */

// Lista de ferramentas disponíveis
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "read_project_docs",
      description: "Lê documentação técnica do projeto (README, PRD, análises, mapeamentos)",
      inputSchema: {
        type: "object",
        properties: {
          document: {
            type: "string",
            enum: [
              "replit.md",
              "docs/README.md",
              "docs/PRD_CRIADOR_SITES_IA.md",
              "docs/ANALISE_PROFISSIONAL_APP.md",
              "MAPEAMENTO_COMPLETO_VARIAVEIS.md",
              "ANALISE_IA_BRIEFING_ESTRATEGICO.md",
              "VALIDACAO_VARIAVEIS_BRIEFING.md"
            ],
            description: "Documento a ser lido"
          }
        },
        required: ["document"]
      }
    },
    {
      name: "get_database_schema",
      description: "Retorna o schema completo do banco de dados (tabelas, colunas, relacionamentos)",
      inputSchema: {
        type: "object",
        properties: {}
      }
    },
    {
      name: "get_project_structure",
      description: "Retorna a estrutura de pastas e arquivos do projeto",
      inputSchema: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "Caminho relativo (ex: 'client/src', 'server', '.')",
            default: "."
          }
        }
      }
    },
    {
      name: "get_env_variables",
      description: "Lista variáveis de ambiente necessárias (sem expor valores sensíveis)",
      inputSchema: {
        type: "object",
        properties: {}
      }
    },
    {
      name: "search_code",
      description: "Busca por texto específico nos arquivos do projeto",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Texto a buscar"
          },
          filePattern: {
            type: "string",
            description: "Padrão de arquivo (ex: '*.ts', '*.tsx', '*.md')",
            default: "*"
          }
        },
        required: ["query"]
      }
    }
  ]
}));

/**
 * IMPLEMENTAÇÃO DAS FERRAMENTAS
 */

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "read_project_docs": {
        const docPath = args.document;
        const content = await fs.readFile(docPath, 'utf-8');
        return {
          content: [{
            type: "text",
            text: `# ${docPath}\n\n${content}`
          }]
        };
      }

      case "get_database_schema": {
        const schemaPath = 'shared/schema.ts';
        const schemaContent = await fs.readFile(schemaPath, 'utf-8');
        return {
          content: [{
            type: "text",
            text: `# Database Schema (Drizzle ORM)\n\n\`\`\`typescript\n${schemaContent}\n\`\`\``
          }]
        };
      }

      case "get_project_structure": {
        const basePath = args.path || '.';
        const structure = await getDirectoryStructure(basePath);
        return {
          content: [{
            type: "text",
            text: `# Estrutura do Projeto\n\n\`\`\`\n${structure}\n\`\`\``
          }]
        };
      }

      case "get_env_variables": {
        const envExample = await fs.readFile('.env.example', 'utf-8');
        return {
          content: [{
            type: "text",
            text: `# Variáveis de Ambiente Necessárias\n\n\`\`\`bash\n${envExample}\n\`\`\``
          }]
        };
      }

      case "search_code": {
        const { query, filePattern = "*" } = args;
        // Implementação simplificada - em produção use ferramentas como ripgrep
        return {
          content: [{
            type: "text",
            text: `Busca por "${query}" em arquivos ${filePattern}.\n\nNota: Use ferramentas de busca do IDE para resultados mais precisos.`
          }]
        };
      }

      default:
        throw new Error(`Ferramenta desconhecida: ${name}`);
    }
  } catch (error) {
    return {
      content: [{
        type: "text",
        text: `Erro ao executar ferramenta ${name}: ${error.message}`
      }],
      isError: true
    };
  }
});

/**
 * FUNÇÕES AUXILIARES
 */

async function getDirectoryStructure(dir, prefix = '', maxDepth = 3, currentDepth = 0) {
  if (currentDepth >= maxDepth) return '';
  
  let result = '';
  const items = await fs.readdir(dir, { withFileTypes: true });
  
  const ignoreDirs = ['node_modules', '.git', 'dist', '.cache', '.local'];
  const filteredItems = items.filter(item => !ignoreDirs.includes(item.name));
  
  for (let i = 0; i < filteredItems.length; i++) {
    const item = filteredItems[i];
    const isLast = i === filteredItems.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const newPrefix = prefix + (isLast ? '    ' : '│   ');
    
    result += `${prefix}${connector}${item.name}\n`;
    
    if (item.isDirectory()) {
      const subPath = path.join(dir, item.name);
      result += await getDirectoryStructure(subPath, newPrefix, maxDepth, currentDepth + 1);
    }
  }
  
  return result;
}

/**
 * INICIALIZAÇÃO DO SERVIDOR
 */

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error(`MCP Server "${MCP_SERVER_NAME}" v${MCP_SERVER_VERSION} iniciado!`);
  console.error("Aguardando requisições...");
}

main().catch((error) => {
  console.error("Erro fatal no MCP Server:", error);
  process.exit(1);
});
