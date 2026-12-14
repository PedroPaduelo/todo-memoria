import { openDB } from 'idb';

const DB_NAME = 'todo-memoria-db';
const DB_VERSION = 1;
const STORE = 'tarefas';

export const STATUS = Object.freeze({ PENDENTE: 'pendente', CONCLUIDA: 'concluida' });
export const PRIORIDADE = Object.freeze({ NORMAL: 'normal', ALTA: 'alta' });

let dbPromise;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('criadoEm', 'criadoEm');
          // Booleanos não são chaves válidas do IndexedDB, por isso o status é texto.
          store.createIndex('status', 'status');
          store.createIndex('prioridade', 'prioridade');
        }
      },
    });
  }
  return dbPromise;
}

function novoId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const porCriacao = (a, b) => a.criadoEm - b.criadoEm;

// Cada filtro usa o índice correspondente. Dentro de um mesmo valor de índice a ordem é
// pela chave primária, então o resultado é reordenado por criação.
export async function listarTarefas(filtro = 'todas') {
  const db = await getDb();
  let dados;
  if (filtro === 'pendentes') {
    dados = await db.getAllFromIndex(STORE, 'status', STATUS.PENDENTE);
  } else if (filtro === 'concluidas') {
    dados = await db.getAllFromIndex(STORE, 'status', STATUS.CONCLUIDA);
  } else if (filtro === 'alta') {
    dados = await db.getAllFromIndex(STORE, 'prioridade', PRIORIDADE.ALTA);
  } else {
    dados = await db.getAllFromIndex(STORE, 'criadoEm');
  }
  return dados.sort(porCriacao);
}

export async function obterResumo() {
  const db = await getDb();
  const [total, pendentes, concluidas] = await Promise.all([
    db.count(STORE),
    db.countFromIndex(STORE, 'status', STATUS.PENDENTE),
    db.countFromIndex(STORE, 'status', STATUS.CONCLUIDA),
  ]);
  return { total, pendentes, concluidas };
}

export async function adicionarTarefa(texto, prioridade = PRIORIDADE.NORMAL) {
  const titulo = texto.trim();
  if (!titulo) throw new Error('Texto da tarefa vazio');
  const db = await getDb();
  const agora = Date.now();
  const tarefa = {
    id: novoId(),
    texto: titulo,
    status: STATUS.PENDENTE,
    prioridade: prioridade === PRIORIDADE.ALTA ? PRIORIDADE.ALTA : PRIORIDADE.NORMAL,
    criadoEm: agora,
    atualizadoEm: agora,
  };
  await db.add(STORE, tarefa);
  return tarefa;
}

export async function alternarTarefa(id) {
  const db = await getDb();
  const tx = db.transaction(STORE, 'readwrite');
  const tarefa = await tx.store.get(id);
  if (tarefa) {
    tarefa.status = tarefa.status === STATUS.CONCLUIDA ? STATUS.PENDENTE : STATUS.CONCLUIDA;
    tarefa.atualizadoEm = Date.now();
    await tx.store.put(tarefa);
  }
  await tx.done;
  return tarefa ?? null;
}

export async function editarTarefa(id, texto) {
  const titulo = texto.trim();
  if (!titulo) throw new Error('Texto da tarefa vazio');
  const db = await getDb();
  const tx = db.transaction(STORE, 'readwrite');
  const tarefa = await tx.store.get(id);
  if (tarefa) {
    tarefa.texto = titulo;
    tarefa.atualizadoEm = Date.now();
    await tx.store.put(tarefa);
  }
  await tx.done;
  return tarefa ?? null;
}

export async function removerTarefa(id) {
  const db = await getDb();
  await db.delete(STORE, id);
}

// Apaga as concluídas percorrendo o índice 'status' só na chave "concluida".
export async function limparConcluidas() {
  const db = await getDb();
  const tx = db.transaction(STORE, 'readwrite');
  let cursor = await tx.store.index('status').openCursor(STATUS.CONCLUIDA);
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
}
