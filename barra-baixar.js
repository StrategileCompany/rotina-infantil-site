// Barra de baixar o app, só no celular (até 760 px), na home, no quadro para imprimir e na volta às aulas.
// Aparece quando os convites da própria página saem da tela e some quando um deles volta,
// para nunca haver dois ao mesmo tempo. No iPhone e no iPad leva à App Store; nos outros, ao Google Play.
(() => {
  const convites = document.querySelectorAll('.selos, .app-topo');
  if (!convites.length || !('IntersectionObserver' in window)) return;

  const origem = location.pathname.startsWith('/quadro-de-rotina-para-imprimir')
    ? 'utm_source=site&utm_medium=imprimir&utm_content=barra'
    : location.pathname.startsWith('/rotina-de-volta-as-aulas')
    ? 'utm_source=site&utm_medium=volta_aulas&utm_content=barra'
    : 'utm_source=site&utm_medium=landing_barra&utm_campaign=site_rotinainfantil';
  const loja = /iphone|ipad|ipod/i.test(navigator.userAgent)
    ? 'https://apps.apple.com/br/app/rotina-infantil/id6807030141'
    : 'https://play.google.com/store/apps/details?id=com.strategile.rotina_infantil&hl=pt_BR&referrer=' +
      encodeURIComponent(origem);

  const estilo = document.createElement('style');
  estilo.textContent = `
    .barra-baixar { display: none; }
    @media screen and (max-width: 760px) {
      .barra-baixar {
        position: fixed; left: 0; right: 0; bottom: 0; z-index: 20;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 10px 16px calc(12px + env(safe-area-inset-bottom, 0px));
        background: #FFFFFF; border-top: 2px solid #EDE2B4; color: #2A2440;
        transform: translateY(110%); visibility: hidden;
        transition: transform 0.2s ease, visibility 0.2s;
      }
      .barra-baixar.visivel { transform: none; visibility: visible; }
      .barra-baixar p { margin: 0; font-size: 15px; line-height: 1.3; }
      .barra-baixar b { display: block; }
      .barra-baixar a {
        flex-shrink: 0; display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px;
        border-radius: 999px; background: #2F6FC4; color: #FFFFFF; font-weight: 700; text-decoration: none;
      }
      .barra-baixar a:focus-visible { outline: 3px solid #2A2440; outline-offset: 2px; }
      body { padding-bottom: 84px; }
    }
    @media (prefers-reduced-motion: reduce) { .barra-baixar { transition: none; } }`;
  document.head.appendChild(estilo);

  const barra = document.createElement('div');
  barra.className = 'barra-baixar';
  barra.innerHTML = '<p><b>7 dias livres</b>sem cadastro e sem cartão</p><a data-posicao="barra">Baixar o app</a>';
  barra.querySelector('a').href = loja;
  document.body.appendChild(barra);

  const naTela = new Set();
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => (e.isIntersecting ? naTela.add(e.target) : naTela.delete(e.target)));
    barra.classList.toggle('visivel', naTela.size === 0);
  });
  convites.forEach((c) => observador.observe(c));
})();
