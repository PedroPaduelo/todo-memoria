# Todo Memória — React + IndexedDB

App de lista de tarefas 100% no frontend. As tarefas ficam no **IndexedDB** do navegador, acessado pela biblioteca `idb`. Não há servidor nem backend.

## Funcionalidades

- Adicionar tarefas com prioridade normal ou alta
- Marcar e desmarcar como concluída
- Editar o texto inline
- Filtrar: todas, pendentes, concluídas e alta prioridade
- Apagar uma tarefa ou limpar todas as concluídas
- Contadores de pendentes, concluídas e total
- Persistência automática entre recargas

## Índices do IndexedDB

Banco `todo-memoria-db` (versão 1), store `tarefas` (chave `id`), com três índices:

| Índice       | Uso                                                        |
|--------------|------------------------------------------------------------|
| `criadoEm`   | lista "Todas", em ordem de criação                         |
| `status`     | filtros "Pendentes" e "Concluídas", contadores, limpeza    |
| `prioridade` | filtro "Alta prioridade"                                   |

O `status` é texto (`pendente` / `concluida`) porque booleanos não são chaves válidas no IndexedDB.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço indicado pelo Vite (por padrão, http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Estrutura

```text
index.html
vite.config.js
package.json
src/
  main.jsx
  App.jsx      # interface e filtros
  db.js        # camada IndexedDB (idb) e índices
  styles.css
```
