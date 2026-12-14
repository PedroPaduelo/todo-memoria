import { useEffect, useRef, useState } from 'react';
import {
  PRIORIDADE,
  STATUS,
  adicionarTarefa,
  alternarTarefa,
  editarTarefa,
  limparConcluidas,
  listarTarefas,
  obterResumo,
  removerTarefa,
} from './db.js';

const FILTROS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'pendentes', rotulo: 'Pendentes' },
  { id: 'concluidas', rotulo: 'Concluídas' },
  { id: 'alta', rotulo: 'Alta prioridade' },
];

const RESUMO_VAZIO = { total: 0, pendentes: 0, concluidas: 0 };

export default function App() {
  const [tarefas, setTarefas] = useState([]);
  const [resumo, setResumo] = useState(RESUMO_VAZIO);
  const [filtro, setFiltro] = useState('todas');
  const [texto, setTexto] = useState('');
  const [prioridade, setPrioridade] = useState(PRIORIDADE.NORMAL);
  const [editandoId, setEditandoId] = useState(null);
  const [editandoTexto, setEditandoTexto] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const buscaRef = useRef(0);

  // Lista vem do índice do filtro ativo; contadores vêm dos índices de status.
  async function carregar(f) {
    const busca = ++buscaRef.current;
    const [dados, contagem] = await Promise.all([listarTarefas(f), obterResumo()]);
    if (busca !== buscaRef.current) return; // resposta de um filtro anterior: descarta
    setTarefas(dados);
    setResumo(contagem);
  }

  useEffect(() => {
    setCarregando(true);
    carregar(filtro)
      .then(() => setErro(''))
      .catch(() => setErro('Não foi possível ler o IndexedDB.'))
      .finally(() => setCarregando(false));
  }, [filtro]);

  async function executar(acao, mensagemErro) {
    setErro('');
    try {
      await acao();
      await carregar(filtro);
    } catch {
      setErro(mensagemErro);
    }
  }

  function handleAdicionar(evento) {
    evento.preventDefault();
    if (!texto.trim()) return;
    executar(async () => {
      await adicionarTarefa(texto, prioridade);
      setTexto('');
      setPrioridade(PRIORIDADE.NORMAL);
    }, 'Não foi possível salvar a tarefa.');
  }

  const handleAlternar = (id) =>
    executar(() => alternarTarefa(id), 'Não foi possível atualizar a tarefa.');

  const handleRemover = (id) =>
    executar(() => removerTarefa(id), 'Não foi possível remover a tarefa.');

  const handleLimparConcluidas = () =>
    executar(() => limparConcluidas(), 'Não foi possível limpar as concluídas.');

  function iniciarEdicao(tarefa) {
    setEditandoId(tarefa.id);
    setEditandoTexto(tarefa.texto);
  }

  function salvarEdicao(id) {
    if (!editandoTexto.trim()) return;
    executar(async () => {
      await editarTarefa(id, editandoTexto);
      setEditandoId(null);
      setEditandoTexto('');
    }, 'Não foi possível salvar a edição.');
  }

  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">REACT + INDEXEDDB</p>
        <h1>Todo Memória</h1>
        <p className="intro">
          Lista completa no navegador: adicione, conclua, edite, filtre e apague. Tudo fica salvo
          no IndexedDB e os filtros são consultas pelos índices da store <code>tarefas</code>.
        </p>
      </header>

      <section className="painel" aria-label="Gerenciar tarefas">
        <form className="formulario" onSubmit={handleAdicionar}>
          <label className="sr-only" htmlFor="nova-tarefa">Nova tarefa</label>
          <input
            id="nova-tarefa"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder="O que precisa fazer?"
            maxLength={140}
            autoComplete="off"
          />
          <select
            aria-label="Prioridade da tarefa"
            value={prioridade}
            onChange={(evento) => setPrioridade(evento.target.value)}
          >
            <option value={PRIORIDADE.NORMAL}>Normal</option>
            <option value={PRIORIDADE.ALTA}>Alta</option>
          </select>
          <button type="submit">Adicionar</button>
        </form>

        {erro ? <p className="erro" role="alert">{erro}</p> : null}

        <div className="filtros" role="tablist" aria-label="Filtrar tarefas">
          {FILTROS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={filtro === item.id}
              className={filtro === item.id ? 'filtro ativo' : 'filtro'}
              onClick={() => setFiltro(item.id)}
            >
              {item.rotulo}
            </button>
          ))}
        </div>

        <div className="resumo">
          <span>
            {resumo.pendentes} {resumo.pendentes === 1 ? 'pendente' : 'pendentes'}
          </span>
          <span>
            {resumo.concluidas} concluídas · {resumo.total} no total
          </span>
        </div>

        {carregando ? (
          <p className="vazio">Carregando tarefas do IndexedDB…</p>
        ) : tarefas.length === 0 ? (
          <p className="vazio">Nada por aqui. Adicione a primeira tarefa acima.</p>
        ) : (
          <ul className="lista">
            {tarefas.map((tarefa) => {
              const concluida = tarefa.status === STATUS.CONCLUIDA;
              return (
                <li key={tarefa.id} className={concluida ? 'item concluida' : 'item'}>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={concluida}
                      onChange={() => handleAlternar(tarefa.id)}
                      aria-label={`Marcar “${tarefa.texto}” como concluída`}
                    />
                    <span className="caixa" aria-hidden="true" />
                  </label>

                  {editandoId === tarefa.id ? (
                    <form
                      className="edicao"
                      onSubmit={(evento) => {
                        evento.preventDefault();
                        salvarEdicao(tarefa.id);
                      }}
                    >
                      <input
                        value={editandoTexto}
                        onChange={(evento) => setEditandoTexto(evento.target.value)}
                        autoFocus
                        aria-label="Editar texto da tarefa"
                      />
                      <button type="submit">Salvar</button>
                      <button type="button" onClick={() => setEditandoId(null)}>
                        Cancelar
                      </button>
                    </form>
                  ) : (
                    <>
                      <span className="texto">{tarefa.texto}</span>
                      {tarefa.prioridade === PRIORIDADE.ALTA ? (
                        <span className="badge">prioridade alta</span>
                      ) : null}
                      <button type="button" className="acao" onClick={() => iniciarEdicao(tarefa)}>
                        Editar
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    className="acao perigo"
                    onClick={() => handleRemover(tarefa.id)}
                  >
                    Apagar
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {resumo.concluidas > 0 ? (
          <button type="button" className="limpar" onClick={handleLimparConcluidas}>
            Limpar concluídas ({resumo.concluidas})
          </button>
        ) : null}
      </section>

      <footer>
        <p>
          Persistência 100% local com IndexedDB via <code>idb</code>. Feche e reabra a página —
          as tarefas continuam lá.
        </p>
      </footer>
    </main>
  );
}
