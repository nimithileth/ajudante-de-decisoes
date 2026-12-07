# 🎯 Ajudante de Tomada de Decisões

Aplicação web estática de roleta para tomada de decisões, construída com HTML5 Canvas, CSS3 e JavaScript puro (Vanilla JS). Sem dependências externas, sem backend — abre direto no navegador.

**🔗 Acesso online:** [nimithileth.github.io/ajudante-de-decisoes](https://nimithileth.github.io/ajudante-de-decisoes/)

---

## Funcionalidades

### 🔮 Modo Oráculo — perguntas de Sim ou Não

Ideal para decisões binárias. Digite sua pergunta (ex: *"Devo cortar o cabelo hoje?"*) e gire a roleta. As 8 fatias já vêm carregadas com respostas alternadas:

| Fatia | Resposta      |
|-------|---------------|
| 1     | Sim           |
| 2     | Não           |
| 3     | Sem dúvida    |
| 4     | Nem ferrando  |
| 5     | Sim           |
| 6     | Não           |
| 7     | Sem dúvida    |
| 8     | Nem ferrando  |

A distribuição equilibrada garante 50% de chance para respostas positivas e 50% para negativas.

---

### ⚖️ Modo Dilema — opções personalizadas

Para quando há mais de duas alternativas. O usuário constrói a roleta adicionando suas próprias opções (ex: *"Pudim"*, *"Bolo"*, *"Lasanha"*).

**Regras:**
- **Mínimo de 2 opções** para habilitar o botão de girar.
- **Máximo de 10 opções** — ao atingir o limite, o campo de input e o botão `+ Adicionar` são desabilitados automaticamente e um aviso `10/10 opções — limite máximo atingido` é exibido.
- **Duplicatas bloqueadas** — tentar inserir uma opção já existente (sem distinção de maiúsculas) causa um feedback visual de shake no campo.
- As opções aparecem como tags coloridas com botão `✕` para remoção individual e um botão `🗑️ Limpar tudo` para zerar de uma vez.
- A roleta redesenha as fatias em tempo real a cada adição ou remoção, incluindo ajuste automático da fonte para que o texto nunca extravase a fatia.

---

### 🎲 Física e Precisão do Giro

**Animação suave via `requestAnimationFrame`**

A cada giro, a roleta realiza entre 5 e 8 voltas completas antes de parar, com duração entre 4 e 5 segundos. A desaceleração segue uma curva ease-out cúbica:

```
easeOut(t) = 1 − (1 − t)³
```

Isso simula o atrito real de uma roleta física, acelerando suavemente no início e desacelerando progressivamente até parar.

**Cálculo preciso do vencedor**

O ponteiro está fixo no topo da roleta (posição 12 horas), que corresponde ao ângulo `-Math.PI / 2` no sistema de coordenadas do Canvas (onde 0 = direita, 3 horas). A fórmula compensa esse offset para garantir que a fatia anunciada é exatamente a que está sob a seta:

```js
// Normaliza o ângulo do ponteiro no referencial da roleta para [0, 2π)
let normalized = (-Math.PI / 2 - currentAngle) % (2 * Math.PI);
if (normalized < 0) normalized += 2 * Math.PI;

// Índice da fatia vencedora
const index = Math.floor(normalized / sliceAngle) % slices.length;
```

**Legibilidade do texto nas fatias**

O rótulo de cada fatia é desenhado com `fillText` branco sobre `strokeText` com contorno escuro (`rgba(0,0,0,0.85)`, espessura 3.5px), garantindo contraste sobre qualquer cor de fundo. O tamanho da fonte reduz progressivamente conforme o número de fatias e o comprimento do texto aumentam (de 15px até 9px mínimo).

---

## Tecnologias

| Camada      | Tecnologia                                      |
|-------------|-------------------------------------------------|
| Estrutura   | HTML5 semântico (`<canvas>`, roles ARIA)        |
| Estilo      | CSS3 — variáveis CSS, Flexbox, `clamp()`, `@media` |
| Lógica      | JavaScript ES6+ — Vanilla JS, sem frameworks    |
| Gráficos    | HTML5 Canvas 2D API                             |
| Animação    | `requestAnimationFrame` nativo                  |

Sem bibliotecas, sem bundlers, sem instalação.

---

## Como rodar localmente

```bash
# 1. Clone o repositório
git clone https://github.com/nimithileth/ajudante-de-decisoes.git

# 2. Entre na pasta
cd ajudante-de-decisoes

# 3. Abra o arquivo no navegador
# Windows
start index.html

# macOS
open index.html

# Linux
xdg-open index.html
```

Não é necessário servidor local, Node.js ou qualquer outra dependência. Qualquer navegador moderno com suporte a Canvas 2D é suficiente.

---

## Estrutura de arquivos

```
ajudante-de-decisoes/
├── index.html   # Estrutura HTML, abas, canvas e card de resultado
├── style.css    # Design system dark mode, responsividade e animações CSS
└── script.js    # Roleta, animação, gerenciamento de estado e event listeners
```

---

## Layout responsivo

| Breakpoint   | Comportamento                                          |
|--------------|--------------------------------------------------------|
| > 760px      | Layout em duas colunas (roleta à esquerda, controles à direita) |
| ≤ 760px      | Coluna única, roleta acima dos controles (320px)       |
| ≤ 480px      | Espaçamento reduzido, canvas de 280px                  |
