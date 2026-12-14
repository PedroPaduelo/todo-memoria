// MARCADOR: PAG-20 | teste de estresse mem-mcp
export default function Pagina20() {
  return (
    <section className="pagina" data-pagina="PAG-20">
      <h2>Modo offline</h2>
      <p>Continua funcionando sem internet, com o cache do navegador.</p>
      <ul>
        <li>Service worker com cache dos arquivos</li>
        <li>Indicador de conexão na barra superior</li>
        <li>Aviso quando a rede volta</li>
      </ul>
    </section>
  );
}
