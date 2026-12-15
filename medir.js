// Contador de visitas e de cliques para a loja (11/12/2026).
// Manda para o servidor da própria Strategile (rota /api/acquisition/beacon do Cluster):
// o caminho da página, de que site a pessoa veio, os utm_* e, no clique, para qual loja foi.
// Sem cookie e sem nada guardado no aparelho além de um id de aba que some ao fechar a aba.
// O servidor não grava o IP: conta visitantes do dia por um código embaralhado.
// Quem liga "não rastrear" no navegador não é contado.
(() => {
  const DESTINO = 'https://blackfindr.com.br/api/acquisition/beacon';
  if (location.protocol !== 'https:' || navigator.doNotTrack === '1' || !navigator.sendBeacon) return;

  const novoId = () =>
    (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  let sessao;
  try {
    sessao = sessionStorage.getItem('medir-aba') || novoId();
    sessionStorage.setItem('medir-aba', sessao);
  } catch {
    sessao = novoId();
  }

  const chegada = new URLSearchParams(location.search);
  const enviar = (dados) => {
    const corpo = {
      id: novoId(),
      s: sessao,
      p: location.pathname,
      r: document.referrer || undefined,
      us: chegada.get('utm_source') || undefined,
      um: chegada.get('utm_medium') || undefined,
      uc: chegada.get('utm_campaign') || undefined,
      ...dados,
    };
    try {
      navigator.sendBeacon(DESTINO, new Blob([JSON.stringify(corpo)], { type: 'text/plain' }));
    } catch {
      /* medir nunca atrapalha a página */
    }
  };

  enviar({ e: 'page_view' });

  // /go/<slug> decide a loja no servidor pelo aparelho; aqui a gente só adivinha pelo mesmo critério.
  const lojaDoAparelho = () =>
    /iphone|ipad|ipod|macintosh/i.test(navigator.userAgent) ? 'https://apps.apple.com/' : 'https://play.google.com/';

  document.addEventListener(
    'click',
    (ev) => {
      const a = ev.target instanceof Element ? ev.target.closest('a[href]') : null;
      if (!a) return;
      const url = new URL(a.getAttribute('href'), location.href);
      if (url.origin === location.origin && url.pathname.startsWith('/go/')) {
        enviar({ e: 'outbound_click', t: lojaDoAparelho(), l: url.pathname.slice(4).replace(/\/$/, '') });
      } else if (/(^|\.)apps\.apple\.com$|(^|\.)play\.google\.com$/.test(url.hostname)) {
        enviar({ e: 'outbound_click', t: url.origin + '/', l: a.dataset.posicao || url.searchParams.get('utm_content') || undefined });
      }
    },
    { capture: true },
  );
})();
