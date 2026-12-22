const WA_NUMBER = '5511925243636';

function abrirWhatsApp(msg) {
  // Rastrear evento no GA4
  if (typeof trackEvent === 'function') {
    trackEvent('WhatsApp', 'click', msg.substring(0, 50));
  }
  // Conversão para o Google Ads / GTM
  if (window.dataLayer) {
    window.dataLayer.push({ event: 'lead_whatsapp', servico: 'Contato direto', valor_lead: 1 });
  }
  window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
}

function handleSubmit(e) {
  e.preventDefault();
  const nomeInput = document.getElementById('ag-nome');
  const telInput = document.getElementById('ag-tel');
  const servicoSelect = document.getElementById('ag-servico');
  const submitBtn = e.target.querySelector('.ag-submit');

  const nome = nomeInput.value.trim();
  const tel = telInput.value.trim();
  const servico = servicoSelect.value;

  // Validação
  let hasError = false;

  if (!nome || nome.length < 3) {
    nomeInput.style.borderColor = '#d32f2f';
    hasError = true;
  } else {
    nomeInput.style.borderColor = '';
  }

  // Validar telefone (mínimo 10 dígitos)
  const telDigits = tel.replace(/\D/g, '');
  if (!tel || telDigits.length < 10) {
    telInput.style.borderColor = '#d32f2f';
    hasError = true;
  } else {
    telInput.style.borderColor = '';
  }

  if (!servico) {
    servicoSelect.style.borderColor = '#d32f2f';
    hasError = true;
  } else {
    servicoSelect.style.borderColor = '';
  }

  if (hasError) return;

  // Feedback visual
  submitBtn.classList.add('loading');
  submitBtn.disabled = true;

  // Rastrear submissão do formulário
  if (typeof trackEvent === 'function') {
    trackEvent('Formulário', 'submit', servico || 'A definir');
  }

  // Conversão para o Google Ads / GTM (fica pronto pra quando o GTM for instalado)
  if (window.dataLayer) {
    window.dataLayer.push({ event: 'lead_whatsapp', servico: servico || 'A definir', valor_lead: 1 });
  }

  const msg =
    'Olá! Vim pelo site da Dra. Ilana Dornelas.\n\n' +
    '*Nome:* ' + nome + '\n' +
    '*WhatsApp:* ' + tel + '\n' +
    '*Interesse:* ' + (servico || 'A definir') + '\n\n' +
    'Gostaria de agendar uma consulta.';

  // Navegação direta, sem setTimeout: mantém o gesto do usuário e não é
  // bloqueada pelo bloqueador de pop-up do Safari/iOS.
  window.location.href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
}

// Remover border vermelho ao digitar
document.addEventListener('DOMContentLoaded', () => {
  const inputs = document.querySelectorAll('#ag-nome, #ag-tel, #ag-servico');
  inputs.forEach(input => {
    input.addEventListener('input', function() {
      this.style.borderColor = '';
    });
  });
});

function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  const burger = document.querySelector('.nav-burger');
  const isOpen = menu.classList.toggle('open');

  // Atualizar ARIA
  burger.setAttribute('aria-expanded', isOpen);
  burger.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
}

function toggleFaq(btn) {
  const item = btn.parentElement;
  const isOpen = item.classList.contains('open');

  // Fechar todos
  document.querySelectorAll('.faq-item.open').forEach(i => {
    i.classList.remove('open');
    const otherBtn = i.querySelector('.faq-question');
    if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
  });

  // Abrir se estava fechado
  if (!isOpen) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
}

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
});

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      // Rastrear navegação interna
      if (typeof trackEvent === 'function') {
        trackEvent('Navegação', 'scroll_to', this.getAttribute('href'));
      }
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Rastrear cliques no Instagram
const instaLink = document.querySelector('a[href*="instagram.com"]');
if (instaLink) {
  instaLink.addEventListener('click', function() {
    if (typeof trackEvent === 'function') {
      trackEvent('Social', 'click', 'Instagram');
    }
  });
}

// Intersection Observer para animações suaves
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('fade-in-up');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observar elementos para animação
document.addEventListener('DOMContentLoaded', () => {
  const animatedElements = document.querySelectorAll('.sobre-content, .esp-card-img, .encontrar-card, .faq-item, .loc-content');
  animatedElements.forEach(el => observer.observe(el));
});


// ── Rastreamento de cliques e origem de campanha ──
// Eventos para GTM/GA4/Google Ads. Não envia dado clínico: só página,
// canal de contato e parâmetros de campanha já presentes na URL.
(function () {
  var params = new URLSearchParams(window.location.search);
  var campaign = {};
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'].forEach(function (k) {
    if (params.get(k)) campaign[k] = params.get(k);
  });
  try {
    if (Object.keys(campaign).length) sessionStorage.setItem('id_campaign', JSON.stringify(campaign));
    else campaign = JSON.parse(sessionStorage.getItem('id_campaign') || '{}');
  } catch (e) { /* sessionStorage indisponível */ }

  function originCode() {
    var parts = [];
    if (campaign.utm_source) parts.push(campaign.utm_source);
    if (campaign.utm_campaign) parts.push(campaign.utm_campaign);
    if (campaign.utm_content) parts.push(campaign.utm_content);
    if (campaign.gclid) parts.push('gclid:' + campaign.gclid.slice(0, 12));
    if (campaign.fbclid) parts.push('fbclid:' + campaign.fbclid.slice(0, 12));
    return parts.join(' · ').slice(0, 120);
  }

  function pushEvent(name, channel) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: name,
      contact_channel: channel,
      page_path: window.location.pathname,
      page_title: document.title,
      utm_source: campaign.utm_source || '',
      utm_medium: campaign.utm_medium || '',
      utm_campaign: campaign.utm_campaign || '',
      utm_content: campaign.utm_content || '',
      has_gclid: Boolean(campaign.gclid),
      has_fbclid: Boolean(campaign.fbclid)
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me/') !== -1 || href.indexOf('api.whatsapp.com') !== -1) {
      pushEvent('lead_whatsapp', 'whatsapp');
      var code = originCode();
      if (code && href.indexOf('Origem') === -1) {
        try {
          var url = new URL(a.href);
          var text = url.searchParams.get('text') || 'Olá! Vim pelo site da Dra. Ilana Dornelas.';
          url.searchParams.set('text', text + '\n\nOrigem: ' + code);
          a.href = url.toString();
        } catch (err) { /* mantém link original */ }
      }
    } else if (href.indexOf('doctoralia.com.br') !== -1) {
      pushEvent('lead_doctoralia', 'doctoralia');
    } else if (href.indexOf('instagram.com') !== -1) {
      pushEvent('click_instagram', 'instagram');
    } else if (href.indexOf('tel:') === 0) {
      pushEvent('click_telefone', 'telefone');
    }
  }, true);
})();

// ── Interface V2: reveal leve ao rolar ──
document.addEventListener('DOMContentLoaded', function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var els = document.querySelectorAll('.esp-card-img,.tec-card,.como-step,.encontrar-card,.loc-unit,.lp-card,.trust-strip div,.sobre-content,.preo-left,.preo-right');
  if (reduce || !('IntersectionObserver' in window)) return;
  els.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 3) * 70 + 'ms';
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function (el) { io.observe(el); });
});
