import fs from 'fs';
import readline from 'readline';
import pg from 'pg';
import { from as copyFrom } from 'pg-copy-streams';
import 'dotenv/config';
const { Pool } = pg;

const importDb = async () => {
  console.log('Iniciando a importação do banco de dados...');

  const connectionString = process.env.SUPABASE_DB;

  if (!connectionString) {
    console.error('A variável de ambiente SUPABASE_DB não está definida. Por favor, configure-a no seu arquivo .env.');
    return;
  }

  const pool = new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false,
    },
  });

  const executeSqlFile = async (filePath) => {
    try {
      const sql = fs.readFileSync(filePath, 'utf8');
      const client = await pool.connect();
      try {
        await client.query(sql);
        console.log(`Arquivo ${filePath} executado com sucesso.`);
      } finally {
        client.release();
      }
    } catch (error) {
      console.error(`Erro ao executar o arquivo ${filePath}:`, error);
      throw error; // Lança o erro para interromper o processo
    }
  };

  try {
    await executeSqlFile('./database_schema_only.sql');
    // Importar dados usando COPY FROM STDIN
    await importDataViaCopy('./database_data_only.sql', pool);
    console.log('Importação do banco de dados concluída com sucesso!');
  } catch (error) {
    console.error('A importação do banco de dados falhou.');
  } finally {
    await pool.end();
  }
};

const importDataViaCopy = async (filePath, pool) => {
  console.log('Importando dados via COPY FROM STDIN...');
  const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  let client = await pool.connect();
  let inCopy = false;
  let copyStream = null;
  let copyCommand = '';
  let bufferSql = '';

  const flushBufferSql = async () => {
    const sql = bufferSql.trim();
    if (sql) {
      await client.query(sql);
    }
    bufferSql = '';
  };

  for await (const line of rl) {
    if (!inCopy) {
      if (line.startsWith('COPY ') && line.endsWith(' FROM stdin;')) {
        // Executar qualquer SQL acumulado antes de iniciar o COPY
        await flushBufferSql();
        copyCommand = line.replace(' FROM stdin;', ' FROM STDIN;');
        copyStream = client.query(copyFrom(copyCommand));
        inCopy = true;
      } else {
        // Acumular outras instruções (ex.: SELECT setval(...);)
        bufferSql += line + '\n';
        if (line.trim().endsWith(';')) {
          await flushBufferSql();
        }
      }
    } else {
      if (line === '\\.') {
        // Finaliza o bloco de COPY
        await new Promise((resolve, reject) => {
          copyStream.end((err) => (err ? reject(err) : resolve()));
        });
        inCopy = false;
        copyStream = null;
        copyCommand = '';
      } else {
        // Escreve linha de dados no COPY
        if (!copyStream.write(line + '\n')) {
          await new Promise((resolve) => copyStream.once('drain', resolve));
        }
      }
    }
  }

  // Flusha qualquer SQL restante após terminar a leitura
  await flushBufferSql();

  client.release();
  console.log('Dados importados com sucesso via COPY.');
};

importDb();