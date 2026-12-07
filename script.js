/**
 * Ajudante de Tomada de Decisões
 * Vanilla JS — sem dependências externas
 *
 * Estrutura:
 *   1. Constantes e estado global
 *   2. Dados das abas (oráculo / dilema)
 *   3. Renderização da roleta (canvas)
 *   4. Animação de giro
 *   5. Lógica das abas
 *   6. Lógica do modo Dilema (adicionar/remover opções)
 *   7. Card de resultado
 *   8. Inicialização
 */

/* ══════════════════════════════════════════════════════
   1. CONSTANTES E ESTADO GLOBAL
   ══════════════════════════════════════════════════════ */

const COLORS = [
  '#8B5CF6', // roxo
  '#3B82F6', // azul elétrico
  '#EC4899', // rosa choque
  '#F97316', // laranja
  '#10B981', // verde esmeralda
  '#06B6D4', // ciano
  '#EAB308', // amarelo ouro
  '#EF4444', // vermelho coral
  '#6366F1', // índigo
  '#84CC16', // lima
];

const MAX_OPTIONS = 10;
const MIN_OPTIONS = 2;

/** Fatias do modo Oráculo (fixas, 8 fatias) */
const ORACLE_SLICES = [
  'Sim',
  'Não',
  'Sem dúvida',
  'Nem ferrando',
  'Sim',
  'Não',
  'Sem dúvida',
  'Nem ferrando',
];

/** Estado global da aplicação */
const state = {
  mode: 'oracle',          // 'oracle' | 'dilemma'
  slices: [...ORACLE_SLICES], // fatias atualmente na roleta
  dilemmaOptions: [],      // opções adicionadas no modo dilema
  isSpinning: false,       // roleta está girando?
  currentAngle: 0,         // ângulo atual da roleta (radianos)
};

/* ══════════════════════════════════════════════════════
   2. REFERÊNCIAS DO DOM
   ══════════════════════════════════════════════════════ */

const canvas        = document.getElementById('wheelCanvas');
const ctx           = canvas.getContext('2d');
const spinBtn       = document.getElementById('spinBtn');

// Abas
const tabBtns       = document.querySelectorAll('.tab-btn');
const tabPanels     = document.querySelectorAll('.tab-panel');

// Oráculo
const oracleQuestion = document.getElementById('oracleQuestion');

// Dilema
const dilemmaQuestion = document.getElementById('dilemmaQuestion');
const optionInput     = document.getElementById('optionInput');
const addOptionBtn    = document.getElementById('addOptionBtn');
const optionCounter   = document.getElementById('optionCounter');
const limitWarning    = document.getElementById('limitWarning');
const optionTags      = document.getElementById('optionTags');
const minWarning      = document.getElementById('minWarning');
const clearAllBtn     = document.getElementById('clearAllBtn');

// Resultado
const resultCard      = document.getElementById('resultCard');
const resultQuestion  = document.getElementById('resultQuestion');
const resultAnswer    = document.getElementById('resultAnswer');
const resultClose     = document.getElementById('resultClose');
const spinAgainBtn    = document.getElementById('spinAgainBtn');

/* ══════════════════════════════════════════════════════
   3. RENDERIZAÇÃO DA ROLETA (CANVAS)
   ══════════════════════════════════════════════════════ */

/**
 * Desenha a roleta completa a partir do ângulo atual (state.currentAngle).
 * O ponteiro fixo está no topo (12h), que corresponde a -Math.PI/2 no canvas.
 */
function drawWheel() {
  const { slices, currentAngle } = state;
  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2;
  const radius = Math.min(cx, cy) - 4; // margem de 4px

  ctx.clearRect(0, 0, W, H);

  if (slices.length === 0) {
    drawEmptyWheel(cx, cy, radius);
    return;
  }

  const sliceAngle = (2 * Math.PI) / slices.length;

  slices.forEach((label, i) => {
    const startAngle = currentAngle + i * sliceAngle;
    const endAngle   = startAngle + sliceAngle;
    const color      = COLORS[i % COLORS.length];

    // ── Fatia (setor) ──
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    // ── Borda entre fatias ──
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // ── Texto da fatia ──
    drawSliceLabel(ctx, label, cx, cy, radius, startAngle, sliceAngle, slices.length);
  });

  // ── Centro (círculo hub) ──
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, 2 * Math.PI);
  ctx.fillStyle = '#09090B';
  ctx.fill();
  ctx.strokeStyle = '#3F3F46';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/**
 * Desenha o label de uma fatia de forma radial, ajustando o tamanho da fonte
 * dinamicamente conforme a quantidade de fatias e o comprimento do texto.
 */
function drawSliceLabel(ctx, label, cx, cy, radius, startAngle, sliceAngle, totalSlices) {
  // Posição radial: 65% do raio a partir do centro
  const textRadius = radius * 0.65;
  const midAngle   = startAngle + sliceAngle / 2;

  const x = cx + textRadius * Math.cos(midAngle);
  const y = cy + textRadius * Math.sin(midAngle);

  // Tamanho da fonte: reduz progressivamente com mais fatias e texto mais longo
  let fontSize = 15;
  if (totalSlices > 6)  fontSize = 13;
  if (totalSlices > 8)  fontSize = 11;
  if (label.length > 8) fontSize = Math.max(fontSize - 2, 9);

  ctx.save();
  ctx.translate(x, y);

  // Rotaciona para que o texto fique alinhado radialmente
  // O texto aponta de dentro para fora (na direção do ângulo médio)
  ctx.rotate(midAngle + Math.PI / 2);

  ctx.font        = `700 ${fontSize}px 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign   = 'center';
  ctx.textBaseline = 'middle';

  // ── Contorno escuro para legibilidade ──
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.lineWidth   = 3.5;
  ctx.lineJoin    = 'round';
  ctx.strokeText(label, 0, 0);

  // ── Texto branco ──
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(label, 0, 0);

  ctx.restore();
}

/**
 * Exibe placeholder quando não há fatias (modo dilema vazio).
 */
function drawEmptyWheel(cx, cy, radius) {
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
  ctx.fillStyle = '#27272A';
  ctx.fill();

  ctx.font = '500 15px Segoe UI, system-ui, sans-serif';
  ctx.fillStyle = '#71717A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Adicione opções para começar', cx, cy);
}

/* ══════════════════════════════════════════════════════
   4. ANIMAÇÃO DE GIRO
   ══════════════════════════════════════════════════════ */

/**
 * Inicia a animação de giro da roleta.
 * Aleatoriamente escolhe entre 5 e 8 voltas completas + ângulo aleatório final.
 */
function spinWheel() {
  if (state.isSpinning) return;

  // Fecha o card de resultado caso esteja aberto
  hideResult();

  state.isSpinning = true;
  updateSpinButton();

  // Voltas: entre 5 e 8 (em radianos)
  const extraRotations = (5 + Math.random() * 3) * 2 * Math.PI;
  // Ângulo aleatório adicional para randomizar onde para
  const randomStop = Math.random() * 2 * Math.PI;
  const totalRotation = extraRotations + randomStop;

  const startAngle  = state.currentAngle;
  const targetAngle = startAngle + totalRotation;

  // Duração: 4–5 segundos
  const duration = 4000 + Math.random() * 1000;
  let startTime = null;

  /**
   * Curva ease-out cúbica para desaceleração realista.
   * t=0 → início, t=1 → fim
   */
  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animate(timestamp) {
    if (!startTime) startTime = timestamp;
    const elapsed  = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = easeOut(progress);

    state.currentAngle = startAngle + totalRotation * eased;
    drawWheel();

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Giro concluído
      state.currentAngle = targetAngle;
      state.isSpinning = false;
      updateSpinButton();
      showResult();
    }
  }

  requestAnimationFrame(animate);
}

/**
 * Calcula qual fatia está sob o ponteiro (topo, 12h = -Math.PI/2).
 *
 * O canvas tem ângulo 0 = direita (3h).
 * O ponteiro está em -Math.PI/2 (topo, 12h).
 * Para saber qual fatia está ali, calculamos qual ângulo de fatia contém
 * o valor de (-Math.PI/2) no sistema de referência da roleta.
 *
 * Fórmula: pointerAngleInWheel = (-Math.PI/2 - currentAngle) mod (2*PI)
 * Depois dividimos pelo ângulo de cada fatia para obter o índice.
 */
function getWinnerIndex() {
  const { slices, currentAngle } = state;
  const sliceAngle = (2 * Math.PI) / slices.length;
  const pointerAngle = -Math.PI / 2; // 12h no canvas

  // Normaliza o ângulo do ponteiro no referencial da roleta para [0, 2π)
  let normalized = (pointerAngle - currentAngle) % (2 * Math.PI);
  if (normalized < 0) normalized += 2 * Math.PI;

  // Índice = parte inteira do ângulo normalizado dividido pelo sliceAngle
  const index = Math.floor(normalized / sliceAngle) % slices.length;
  return index;
}

/* ══════════════════════════════════════════════════════
   5. LÓGICA DAS ABAS
   ══════════════════════════════════════════════════════ */

/**
 * Troca a aba ativa e atualiza as fatias da roleta.
 */
function switchTab(tabName) {
  state.mode = tabName;

  // Atualiza classes dos botões e painéis
  tabBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
    btn.setAttribute('aria-selected', btn.dataset.tab === tabName);
  });

  tabPanels.forEach(panel => {
    const isActive = panel.id === `panel-${tabName}`;
    panel.classList.toggle('active', isActive);
  });

  // Atualiza as fatias da roleta conforme o modo
  if (tabName === 'oracle') {
    state.slices = [...ORACLE_SLICES];
  } else {
    state.slices = [...state.dilemmaOptions];
  }

  updateSpinButton();
  drawWheel();
  hideResult();
}

/* ══════════════════════════════════════════════════════
   6. LÓGICA DO MODO DILEMA
   ══════════════════════════════════════════════════════ */

/**
 * Adiciona uma nova opção à lista do modo Dilema.
 */
function addOption() {
  const value = optionInput.value.trim();

  if (!value) return;
  if (state.dilemmaOptions.length >= MAX_OPTIONS) return;

  // Evita duplicatas (case-insensitive)
  if (state.dilemmaOptions.some(o => o.toLowerCase() === value.toLowerCase())) {
    shakeFeedback(optionInput);
    return;
  }

  state.dilemmaOptions.push(value);
  optionInput.value = '';
  optionInput.focus();

  syncDilemmaState();
}

/**
 * Remove uma opção pelo índice.
 */
function removeOption(index) {
  state.dilemmaOptions.splice(index, 1);
  syncDilemmaState();
}

/**
 * Remove todas as opções.
 */
function clearAllOptions() {
  state.dilemmaOptions = [];
  syncDilemmaState();
}

/**
 * Sincroniza o DOM e o estado da roleta com a lista atual de opções do dilema.
 */
function syncDilemmaState() {
  const count = state.dilemmaOptions.length;
  const atMax = count >= MAX_OPTIONS;
  const atMin = count >= MIN_OPTIONS;

  // Atualiza contador
  optionCounter.textContent = `${count}/${MAX_OPTIONS} opções`;

  // Aviso de limite
  limitWarning.classList.toggle('hidden', !atMax);

  // Desabilita input e botão ao atingir o máximo
  optionInput.disabled   = atMax;
  addOptionBtn.disabled  = atMax;

  // Aviso de mínimo
  minWarning.classList.toggle('hidden', atMin || count === 0);

  // Botão Limpar tudo
  clearAllBtn.classList.toggle('hidden', count === 0);

  // Renderiza as tags
  renderOptionTags();

  // Atualiza as fatias da roleta (apenas no modo dilema)
  if (state.mode === 'dilemma') {
    state.slices = [...state.dilemmaOptions];
    updateSpinButton();
    drawWheel();
    hideResult();
  }
}

/**
 * Renderiza os badges/tags das opções adicionadas.
 */
function renderOptionTags() {
  optionTags.innerHTML = '';

  state.dilemmaOptions.forEach((option, i) => {
    const color = COLORS[i % COLORS.length];

    const tag = document.createElement('span');
    tag.className = 'option-tag';
    tag.style.background = color;

    const label = document.createElement('span');
    label.textContent = option;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'tag-remove';
    removeBtn.setAttribute('aria-label', `Remover "${option}"`);
    removeBtn.textContent = '✕';
    removeBtn.addEventListener('click', () => removeOption(i));

    tag.appendChild(label);
    tag.appendChild(removeBtn);
    optionTags.appendChild(tag);
  });
}

/**
 * Animação de shake no input para indicar entrada inválida/duplicada.
 */
function shakeFeedback(el) {
  el.style.transition = 'none';
  el.style.transform  = 'translateX(-6px)';
  setTimeout(() => {
    el.style.transition = 'transform 0.3s ease';
    el.style.transform  = 'translateX(0)';
  }, 80);
}

/* ══════════════════════════════════════════════════════
   7. CARD DE RESULTADO
   ══════════════════════════════════════════════════════ */

/**
 * Exibe o card de resultado com a pergunta e a fatia vencedora.
 */
function showResult() {
  const winner = state.slices[getWinnerIndex()];

  // Pergunta: depende do modo ativo
  let question = '';
  if (state.mode === 'oracle') {
    question = oracleQuestion.value.trim();
  } else {
    question = dilemmaQuestion.value.trim();
  }

  resultQuestion.textContent = question ? `"${question}"` : '';
  resultAnswer.textContent   = winner;

  resultCard.classList.remove('hidden');
}

/**
 * Esconde o card de resultado.
 */
function hideResult() {
  resultCard.classList.add('hidden');
}

/* ══════════════════════════════════════════════════════
   8. ATUALIZAÇÃO DO BOTÃO DE GIRAR
   ══════════════════════════════════════════════════════ */

/**
 * Habilita ou desabilita o botão Girar Roleta conforme o estado atual.
 * Desabilitado se: está girando, ou no modo dilema com menos de 2 opções.
 */
function updateSpinButton() {
  const { isSpinning, mode, slices } = state;
  const needsMore = mode === 'dilemma' && slices.length < MIN_OPTIONS;
  spinBtn.disabled = isSpinning || needsMore;
}

/* ══════════════════════════════════════════════════════
   8. INICIALIZAÇÃO E EVENT LISTENERS
   ══════════════════════════════════════════════════════ */

function init() {
  // ── Desenha a roleta inicial (modo oráculo) ──
  drawWheel();
  updateSpinButton();

  // ── Abas ──
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // ── Botão girar ──
  spinBtn.addEventListener('click', spinWheel);

  // ── Adicionar opção (botão) ──
  addOptionBtn.addEventListener('click', addOption);

  // ── Adicionar opção (Enter no input) ──
  optionInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addOption();
    }
  });

  // ── Limpar tudo ──
  clearAllBtn.addEventListener('click', clearAllOptions);

  // ── Fechar resultado ──
  resultClose.addEventListener('click', hideResult);

  // ── Girar novamente (do card de resultado) ──
  spinAgainBtn.addEventListener('click', () => {
    hideResult();
    spinWheel();
  });

  // ── Girar também ao clicar na própria roleta ──
  canvas.addEventListener('click', () => {
    if (!spinBtn.disabled) spinWheel();
  });
  canvas.style.cursor = 'pointer';

  // ── Responsividade: redesenha ao redimensionar ──
  window.addEventListener('resize', () => {
    // O canvas tem tamanho fixo internamente (420×420);
    // o CSS escala via width/height automáticos.
    // Re-renderiza para garantir qualidade em HiDPI (devicePixelRatio > 1).
    drawWheel();
  });
}

// Aguarda o DOM estar pronto (o script já está no final do body,
// mas garantimos com DOMContentLoaded para segurança).
document.addEventListener('DOMContentLoaded', init);
