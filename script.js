/* =====================================================================
   JBS | JORNADA DO FRANGO A PASSARINHO
   Arquivo: script.js

   Este arquivo controla os comportamentos da apresentação:
   - credenciais do login demonstrativo;
   - leitura e gravação das personalizações no navegador;
   - troca de imagens e dos valores exibidos;
   - abertura e fechamento do painel do apresentador;
   - mensagens rápidas, animações e navegação por etapas.

   IMPORTANTE: o login é cenográfico. As credenciais ficam no navegador e
   NÃO devem ser usadas para proteger informações confidenciais.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. CONFIGURAÇÃO PADRÃO
   Edite este objeto para definir os valores iniciais do site.
   O painel do apresentador permite alterar os mesmos itens sem mexer aqui.
   --------------------------------------------------------------------- */
const DEFAULT_CONFIG = {
  login: {
    username: 'Amelhorequipe',
    password: 'jbs'
  },
  labels: {
    weight: '1 kg',
    seasoning: '8 g'
  },
  images: {
    hero: 'https://www.prumyslovaautomatizace.com/content_data/article/3255/medium/2-DSC05668.jpg',
    process: 'https://media.gazetadopovo.com.br/2012/08/e65bf9158cc154801071e38c12a6e7f7-gpMedium.jpg',
    cut: 'https://www.musclefood.com/cdn/shop/products/mf-Diced-Chicken-Breast-200g-MF_C157_1398x1400.jpg?v=1709049236',
    season: 'https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/chicken_seasoning.jpg',
    truck: 'https://llbfoods.com/images/wholesale-ice-cream/reefer-truck-cold-chain.webp',
    meal: 'https://www.196flavors.com/wp-content/uploads/2016/02/Frango-a-Passarinho-Brazilian-Fried-Chicken-1.jpg'
  }
};

// Nome usado pelo navegador para guardar as configurações desta apresentação.
const STORAGE_KEY = 'jbs-frango-passarinho-presentation-v1';

/* ---------------------------------------------------------------------
   2. FUNÇÕES UTILITÁRIAS E ESTADO
   --------------------------------------------------------------------- */

// Atalho para encontrar o primeiro elemento que corresponde a um seletor CSS.
const $ = (selector, root = document) => root.querySelector(selector);

// Atalho para encontrar todos os elementos de um seletor e obter uma lista.
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Carrega as configurações salvas. Quando não há dados salvos, usa os padrões.
// Também combina dados antigos com os padrões para evitar campos ausentes.
function readConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');

    if (!saved) {
      return structuredClone(DEFAULT_CONFIG);
    }

    return {
      login: { ...DEFAULT_CONFIG.login, ...(saved.login || {}) },
      labels: { ...DEFAULT_CONFIG.labels, ...(saved.labels || {}) },
      images: { ...DEFAULT_CONFIG.images, ...(saved.images || {}) }
    };
  } catch (error) {
    console.warn('Não foi possível ler as configurações salvas. Os padrões serão usados.', error);
    return structuredClone(DEFAULT_CONFIG);
  }
}

// Configuração atualmente ativa. É lida uma vez quando o site é iniciado.
let config = readConfig();

/* ---------------------------------------------------------------------
   3. IMAGENS E VALORES EXIBIDOS
   --------------------------------------------------------------------- */

// Aplica as URLs configuradas às imagens marcadas com data-image no HTML.
// Também atualiza o fundo da tela de login e os valores de peso e tempero.
function applyImages() {
  $$('[data-image]').forEach((img) => {
    const imageKey = img.dataset.image;
    const imageUrl = config.images[imageKey] || '';

    // Se a imagem falhar, esconde-a e ativa o estilo visual de imagem indisponível.
    img.onerror = () => {
      img.style.opacity = '0';
      img.parentElement.classList.add('image-fallback');
      img.alt = `${img.alt} (imagem não carregada; atualize o link no painel do apresentador)`;
    };

    // Quando a imagem carrega, deixa-a visível e remove o estado de erro.
    img.onload = () => {
      img.style.opacity = '1';
      img.parentElement.classList.remove('image-fallback');
    };

    if (imageUrl) {
      img.src = imageUrl;
    }
  });

  // Usa a mesma foto de capa como fundo da tela de login.
  const loginScreen = $('#loginScreen');
  const safeHeroUrl = config.images.hero
    ? `url("${config.images.hero.replaceAll('"', '%22')}")`
    : 'none';
  loginScreen.style.setProperty('--login-bg', safeHeroUrl);

  // Atualiza os números destacados na seção de especificações.
  $('#weightValue').textContent = config.labels.weight || '—';
  $('#seasonValue').textContent = config.labels.seasoning || '—';
}

/* ---------------------------------------------------------------------
   4. LOGIN DEMONSTRATIVO
   --------------------------------------------------------------------- */

// Esconde a tela de login e libera o conteúdo principal da apresentação.
function unlock() {
  $('#loginScreen').classList.add('hide');
  document.body.classList.remove('locked');
  document.body.classList.add('unlocked');

  // Remove a tela de login do layout depois que a transição terminar.
  setTimeout(() => {
    $('#loginScreen').style.display = 'none';
  }, 720);

  window.scrollTo({ top: 0, behavior: 'instant' });
}

// Confere o usuário e a senha digitados no formulário de login.
function handleLoginSubmit(event) {
  event.preventDefault();

  const username = $('#loginUser').value.trim();
  const password = $('#loginPass').value;

  if (username === config.login.username && password === config.login.password) {
    $('#loginError').classList.remove('show');
    unlock();
    showToast('Acesso autorizado. Jornada liberada.');
    return;
  }

  // Mostra o aviso e seleciona a senha para facilitar uma nova tentativa.
  $('#loginError').classList.add('show');
  $('#loginPass').select();
}

/* ---------------------------------------------------------------------
   5. PAINEL DO APRESENTADOR
   --------------------------------------------------------------------- */

// Abre o painel de personalização e preenche os campos com os dados atuais.
function openSettings() {
  const panel = $('#settingsPanel');
  panel.classList.add('open');
  $('#settingsBackdrop').classList.add('open');
  panel.setAttribute('aria-hidden', 'false');

  // Credenciais atuais.
  $('#settingUsername').value = config.login.username;
  $('#settingPassword').value = config.login.password;

  // URLs de imagem atuais.
  $('#settingHero').value = config.images.hero;
  $('#settingProcess').value = config.images.process;
  $('#settingCut').value = config.images.cut;
  $('#settingSeason').value = config.images.season;
  $('#settingTruck').value = config.images.truck;
  $('#settingMeal').value = config.images.meal;

  // Valores de referência atuais.
  $('#settingWeight').value = config.labels.weight;
  $('#settingSeasoning').value = config.labels.seasoning;

  // Coloca o cursor no primeiro campo do painel.
  setTimeout(() => $('#settingUsername').focus(), 200);
}

// Fecha o painel de personalização e devolve o foco à apresentação.
function closeSettings() {
  $('#settingsPanel').classList.remove('open');
  $('#settingsBackdrop').classList.remove('open');
  $('#settingsPanel').setAttribute('aria-hidden', 'true');
}

// Lê os campos do painel, atualiza a configuração e tenta salvá-la no navegador.
function handleSettingsSubmit(event) {
  event.preventDefault();

  const nextConfig = {
    login: {
      username: $('#settingUsername').value.trim() || DEFAULT_CONFIG.login.username,
      password: $('#settingPassword').value || DEFAULT_CONFIG.login.password
    },
    labels: {
      weight: $('#settingWeight').value.trim() || '—',
      seasoning: $('#settingSeasoning').value.trim() || '—'
    },
    images: {
      hero: $('#settingHero').value.trim(),
      process: $('#settingProcess').value.trim(),
      cut: $('#settingCut').value.trim(),
      season: $('#settingSeason').value.trim(),
      truck: $('#settingTruck').value.trim(),
      meal: $('#settingMeal').value.trim()
    }
  };

  config = nextConfig;

  // localStorage mantém os dados neste navegador, mesmo após fechar a página.
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (error) {
    console.warn('Não foi possível salvar no navegador:', error);
  }

  applyImages();
  closeSettings();
  showToast('Alterações salvas neste navegador.');
}

// Apaga as personalizações armazenadas e volta aos valores definidos no código.
function resetSettings() {
  config = structuredClone(DEFAULT_CONFIG);

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Não foi possível remover as configurações salvas:', error);
  }

  applyImages();
  openSettings();
  showToast('Padrões restaurados.');
}

/* ---------------------------------------------------------------------
   6. MENSAGENS TEMPORÁRIAS
   --------------------------------------------------------------------- */

// Exibe uma pequena mensagem no rodapé da tela e a remove após alguns segundos.
let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');

  // Reinicia o temporizador para a mensagem não desaparecer antes da hora.
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ---------------------------------------------------------------------
   7. ANIMAÇÕES AO ROLAR A PÁGINA
   --------------------------------------------------------------------- */

// Observa elementos com a classe .reveal e revela cada um quando entra na tela.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target); // Não precisa observar o mesmo elemento novamente.
    }
  });
}, { threshold: 0.12 });

// Registra os elementos que devem aparecer com animação durante a rolagem.
$$('.reveal').forEach((element) => revealObserver.observe(element));

/* ---------------------------------------------------------------------
   8. PROGRESSO E NAVEGAÇÃO POR ETAPAS
   --------------------------------------------------------------------- */

// Botões laterais que levam diretamente a uma seção da apresentação.
const progressButtons = $$('.progress-rail button');

// Obtém as seções correspondentes aos botões, ignorando IDs inexistentes.
const observedSections = progressButtons
  .map((button) => document.getElementById(button.dataset.target))
  .filter(Boolean);

// Identifica qual seção está em destaque e marca o botão correspondente.
const sectionObserver = new IntersectionObserver((entries) => {
  const visibleSection = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

  if (!visibleSection) return;

  progressButtons.forEach((button) => {
    const isActive = button.dataset.target === visibleSection.target.id;
    button.classList.toggle('active', isActive);
  });
}, {
  rootMargin: '-35% 0px -50% 0px',
  threshold: [0, 0.15, 0.35, 0.6]
});

// Começa a acompanhar cada seção para atualizar o indicador de progresso.
observedSections.forEach((section) => sectionObserver.observe(section));

// Ao clicar em um marcador lateral, rola suavemente até a etapa escolhida.
progressButtons.forEach((button) => {
  button.addEventListener('click', () => {
    document.getElementById(button.dataset.target)?.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ---------------------------------------------------------------------
   9. BOTÃO VOLTAR AO TOPO E MENU DO CELULAR
   --------------------------------------------------------------------- */

// Mostra ou esconde o botão de voltar ao topo conforme a posição da rolagem.
const backTop = $('#backTop');
window.addEventListener('scroll', () => {
  backTop.classList.toggle('show', window.scrollY > 500);
}, { passive: true });

// Leva o visitante ao começo da página com rolagem suave.
backTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Abre ou fecha o menu de navegação compacto em telas menores.
$('#menuToggle').addEventListener('click', () => {
  $('#navLinks').classList.toggle('open');
});

// Fecha o menu compacto depois que uma das opções de navegação é escolhida.
$$('#navLinks a').forEach((link) => {
  link.addEventListener('click', () => $('#navLinks').classList.remove('open'));
});

/* ---------------------------------------------------------------------
   10. EVENTOS DO PAINEL E INICIALIZAÇÃO
   Todos os eventos são conectados aqui para manter o HTML mais limpo.
   --------------------------------------------------------------------- */

// Liga o formulário de acesso à função que valida o usuário e a senha.
$('#loginForm').addEventListener('submit', handleLoginSubmit);

// Abre o painel tanto na tela de login quanto no menu principal.
$('#openSettingsLogin').addEventListener('click', openSettings);
$('#openSettingsNav').addEventListener('click', openSettings);

// Fecha o painel pelo botão, pelo fundo escurecido ou pela tecla Escape.
$('#closeSettings').addEventListener('click', closeSettings);
$('#settingsBackdrop').addEventListener('click', closeSettings);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeSettings();
});

// Liga os formulários de salvar e restaurar às funções correspondentes.
$('#settingsForm').addEventListener('submit', handleSettingsSubmit);
$('#resetSettings').addEventListener('click', resetSettings);

// Aplica as imagens e os valores assim que o JavaScript é carregado.
applyImages();
