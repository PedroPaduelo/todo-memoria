type Estado = { email: string; enviadoEm: number | null };

const estado: Estado = { email: "", enviadoEm: null };

function validarEmail(valor: string): boolean {
  const arroba = valor.indexOf("@");
  return arroba > 0 && valor.indexOf(".", arroba) > arroba + 1;
}

function mostrarMensagem(texto: string, erro: boolean): void {
  const alvo = document.getElementById("mensagem");
  if (!alvo) return;
  alvo.textContent = texto;
  alvo.style.color = erro ? "#8c271b" : "#2c7563";
}

function configurarFormulario(): void {
  const form = document.getElementById("contato") as HTMLFormElement | null;
  const campo = document.getElementById("email") as HTMLInputElement | null;
  if (!form || !campo) return;
  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    estado.email = campo.value.trim();
    if (!validarEmail(estado.email)) {
      mostrarMensagem("Informe um e-mail válido.", true);
      return;
    }
    estado.enviadoEm = performance.now();
    mostrarMensagem("Recebido. Obrigado!", false);
  });
}

function rolagemSuave(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (evento) => {
      const destino = document.querySelector(link.getAttribute("href") ?? "");
      if (!destino) return;
      evento.preventDefault();
      destino.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

configurarFormulario();
rolagemSuave();
// fim LANDING-G03-A233 main.ts
