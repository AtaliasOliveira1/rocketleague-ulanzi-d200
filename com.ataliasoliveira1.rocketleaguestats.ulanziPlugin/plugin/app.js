// =====================================================================
//  Rocket League Stats - plugin para Ulanzi Studio
//
//  Este arquivo faz 4 coisas:
//    1) Conecta no jogo (Stats API do Rocket League) via WebSocket
//    2) Guarda os dados que chegam (placar, tempo, jogadores, eventos)
//    3) Desenha esses dados nos botões, com o mesmo visual do dashboard
//    4) Lê as configurações do botão (seu nome) que você
//       preenche DENTRO do Ulanzi Studio (pasta "pi")
// =====================================================================

// ---------------------------------------------------------------------
// CONFIGURAÇÕES TÉCNICAS (normalmente não precisa mexer)
// ---------------------------------------------------------------------

// Onde o jogo "escuta". 49124 = WebSocket (o mesmo do seu dashboard HTML).
const URL_PADRAO = 'ws://127.0.0.1:49124';

const TEMPO_RECONEXAO_MS = 2000;   // se cair a conexão, tenta de novo a cada 2s
const INTERVALO_DESENHO_MS = 200;  // no máximo ~5 redesenhos por segundo
const TAMANHO = 144;               // tamanho do ícone do botão (144x144 pixels)
const UU_PARA_KMH = 1;             // o jogo JÁ envia a velocidade em km/h (os valores reais do seu jogo provam isso)

// ---------------------------------------------------------------------
// CORES E FONTES (as mesmas do dashboard HTML)
// ---------------------------------------------------------------------
const COR = {
  fundo: '#070b14',
  azul: '#38bdf8',       // sky-400
  azulForte: '#0ea5e9',  // sky-500
  laranja: '#fb923c',    // orange-400
  laranjaForte: '#f97316',
  ambar: '#fbbf24',
  ambarClaro: '#fcd34d',
  verde: '#34d399',
  rosa: '#fb7185',
  rosaForte: '#f43f5e',
  cinza: '#94a3b8',      // slate-400
  cinzaEscuro: '#64748b',// slate-500
  cinzaClaro: '#cbd5e1', // slate-300
  branco: '#f8fafc',
};
const FONTE_DISPLAY = '"Chakra Petch", "Segoe UI", Arial, sans-serif';
const FONTE_TEXTO = 'Inter, "Segoe UI", Arial, sans-serif';

const ARENAS = {
  cs_day_p: 'Champions Field (Dia)', cs_night_p: 'Champions Field (Noite)',
  stadium_p: 'DFH Stadium', stadium_foggy_p: 'DFH Stadium (Nublado)',
  stadium_race_day_p: 'DFH Stadium (Circuito)', park_p: 'Beckwith Park',
  park_night_p: 'Beckwith Park (Meia-Noite)', park_rainy_p: 'Beckwith Park (Chuva)',
  utopiastadium_p: 'Utopia Coliseum', utopiastadium_dusk_p: 'Utopia Coliseum (Entardecer)',
  utopiastadium_snow_p: 'Utopia Coliseum (Neve)', wasteland_p: 'Wasteland',
  wasteland_night_p: 'Wasteland (Noite)', neotokyo_standard_p: 'Neo Tokyo',
  aqua_p: 'Aquadome', farm_p: 'Farmstead', saltyshores_p: 'Salty Shores',
  chinatown_p: 'Forbidden Temple', mannfield_p: 'Mannfield',
  mannfield_night_p: 'Mannfield (Noite)', eurostadium_p: 'Mannfield',
};

const PLAYLISTS = {
  1: 'Duelo 1v1 (Casual)', 2: 'Duplas 2v2 (Casual)', 3: 'Padrão 3v3 (Casual)',
  4: 'Caos 4v4', 6: 'Partida Privada / Exibição', 10: 'Duelo 1v1 (Competitivo)',
  11: 'Duplas 2v2 (Competitivo)', 13: 'Padrão 3v3 (Competitivo)',
  27: 'Hoops (Basquete)', 28: 'Rumble', 29: 'Dropshot', 30: 'Snow Day (Hóquei)',
  34: 'Torneio Oficial',
};

// ---------------------------------------------------------------------
// DADOS DO JOGO (a "memória" do plugin)
// Toda vez que o jogo manda uma mensagem, atualizamos este objeto.
// ---------------------------------------------------------------------
const dados = {
  conectado: false,    // estamos ligados no jogo?
  partidaAtiva: false, // já recebemos dados de uma partida?
  pacotes: 0,          // quantas mensagens já chegaram (ajuda a diagnosticar)
  ultimoEvento: '',    // nome da última mensagem recebida
  urlAtual: URL_PADRAO,
  erro: '',            // último erro de programa (aparece escrito no botão)

  // --- Diagnóstico (aparece escrito na tela de espera dos botões) ---
  quadros: 0,          // mensagens brutas recebidas do jogo (antes de qualquer interpretação)
  aberturas: 0,        // quantas vezes a conexão abriu
  fechamentos: 0,      // quantas vezes a conexão fechou
  reinicios: 0,        // quantas vezes o plugin reiniciou a conexão por ficar muda
  ultimoCodigo: '',    // código da última vez que a conexão fechou
  tipoDado: '',        // formato das mensagens (texto, Blob, ArrayBuffer)
  ultimoBruto: '',     // começo da última mensagem recebida
  ultimoTam: 0,        // tamanho (em letras) da última mensagem
  quadroCompleto: '',  // última mensagem recebida, inteira (até 6000 letras) - para o diagnóstico
  quadroFalhou: '',    // última mensagem que NÃO foi possível ler (até 6000 letras)
  erroParse: '',       // motivo pelo qual a última mensagem não pôde ser lida como JSON
  abertoEm: 0,         // horário em que a conexão atual abriu
  ultimoQuadroEm: 0,   // horário da última mensagem recebida

  jogadores: [],
  times: [],
  segundos: null,
  overtime: false,
  replay: false,
  temVencedor: false,
  playlistId: null,
  arena: '',
  bolaKmh: null,
  alvo: null,          // jogador que a câmera está focando (Game.Target)

  eventos: [],         // feed ao vivo (mais novo primeiro)
  toast: null,         // aviso grande (gol / fim de partida) por 4,5 segundos

  // --- Defesas ---
  savesPorJogador: {}, // contador "Saves" de cada jogador (para perceber quando alguém defende)
  ultimaDefesa: null,  // { nome, time, epica, quando } da defesa mais recente
  defesaToast: null,   // aviso grande de defesa por 4,5 segundos

  nomeConfigurado: '', // seu nome, vindo da configuração do botão no Ulanzi Studio
};

function logar(texto) {
  console.log('[RL] ' + texto);
  try { $UD.logMessage('[RL] ' + texto, 'info'); } catch (e) { /* ignora */ }
}

// ---------------------------------------------------------------------
// PARTE 1: CONEXÃO COM O JOGO
// ---------------------------------------------------------------------
let socket = null;
let timerReconexao = null;

function conectar() {
  // Já existe uma conexão aberta ou em andamento? Então não faz nada.
  if (socket && (socket.readyState === 0 || socket.readyState === 1)) return;

  const url = dados.urlAtual;

  let s;
  try {
    s = new WebSocket(url);
  } catch (erro) {
    registrarErro(erro);
    agendarReconexao();
    return;
  }
  socket = s;

  s.onopen = () => {
    if (s !== socket) return;
    logar('Conectado ao Rocket League em ' + url);
    dados.conectado = true;
    dados.aberturas++;
    dados.abertoEm = Date.now();
    pedirRedesenho();
  };

  s.onmessage = (mensagem) => {
    if (s !== socket) return;
    const conteudo = mensagem.data;

    // Diagnóstico: conta TODA mensagem que chega, antes de interpretar
    dados.quadros++;
    dados.ultimoQuadroEm = Date.now();
    dados.tipoDado = typeof conteudo === 'string' ? 'texto' : Object.prototype.toString.call(conteudo).slice(8, -1);
    if (typeof conteudo === 'string') {
      dados.ultimoBruto = conteudo.slice(0, 78);
      dados.ultimoTam = conteudo.length;
      dados.quadroCompleto = conteudo.slice(0, 6000);
    }

    if (typeof conteudo === 'string') {
      receberMensagem(conteudo);
    } else if (conteudo && typeof conteudo.text === 'function') {
      // Se o jogo mandar em formato binário (Blob), converte para texto
      conteudo.text().then((t) => receberMensagem(t));
    } else if (conteudo instanceof ArrayBuffer) {
      receberMensagem(new TextDecoder().decode(conteudo));
    }
    if (dados.quadros % 30 === 1) pedirRedesenho(); // atualiza os números do diagnóstico
  };

  s.onclose = (evento) => {
    if (s !== socket) return;
    dados.fechamentos++;
    dados.ultimoCodigo = evento && evento.code !== undefined ? evento.code : '';
    // Mantemos os últimos dados na tela (como o seu dashboard faz);
    // só a bolinha do canto fica vermelha até reconectar.
    dados.conectado = false;
    pedirRedesenho();
    agendarReconexao();
  };

  s.onerror = () => {
    // Não precisa fazer nada: o onclose roda logo em seguida.
  };
}

function agendarReconexao() {
  clearTimeout(timerReconexao);
  timerReconexao = setTimeout(conectar, TEMPO_RECONEXAO_MS);
}

// Vigia: se a conexão abriu mas o jogo ficou 10 segundos sem mandar NADA,
// fecha e abre de novo (às vezes uma conexão nova é "adotada" pelo jogo).
setInterval(() => {
  if (!socket || socket.readyState !== 1) return;
  const referencia = Math.max(dados.abertoEm, dados.ultimoQuadroEm);
  if (Date.now() - referencia > 10000) {
    dados.reinicios++;
    logar('Conexão muda há 10s, reiniciando (' + dados.reinicios + ')');
    reconectarAgora();
  }
}, 3000);

// Troca o endereço e reconecta na hora (usado quando você muda o campo no Studio)
function reconectarAgora() {
  clearTimeout(timerReconexao);
  const antigo = socket;
  socket = null; // os eventos do socket antigo passam a ser ignorados
  dados.conectado = false;
  if (antigo) {
    try { antigo.close(); } catch (e) { /* ignora */ }
  }
  conectar();
}

// Qualquer erro de programa vira texto: aparece no botão e no log do plugin
function registrarErro(erro) {
  dados.erro = String((erro && erro.message) || erro).slice(0, 80);
  logar('ERRO: ' + ((erro && erro.stack) || erro));
}

window.addEventListener('error', (e) => registrarErro(e.error || e.message));

// ---------------------------------------------------------------------
// PARTE 2: INTERPRETAR AS MENSAGENS DO JOGO
// Toda mensagem tem o formato: { "Event": "NomeDoEvento", "Data": { ... } }
// ---------------------------------------------------------------------
function receberMensagem(texto) {
  // Normalmente chega 1 JSON por mensagem, mas aceitamos vários colados também
  for (const pedaco of extrairJsons(texto)) {
    const msg = lerJson(pedaco);
    if (!msg || typeof msg !== 'object') continue; // não deu para ler, ignora

    try {
      processarMensagem(msg);
    } catch (erro) {
      registrarErro(erro); // se algo der errado, o erro aparece escrito no botão
    }
  }
  pedirRedesenho();
}

// Lê um JSON. Se falhar, tenta de novo trocando valores inválidos que o jogo
// às vezes escreve (nan, -nan(ind), inf) por null.
function lerJson(texto) {
  try {
    return JSON.parse(texto);
  } catch (erro1) {
    try {
      return JSON.parse(texto.replace(/-?\b(?:nan|inf|infinity)\b(?:\(ind\))?/gi, 'null'));
    } catch (erro2) {
      dados.erroParse = String(erro1.message).replace(' in JSON', '').slice(0, 68);
      dados.quadroFalhou = String(texto).slice(0, 6000);
      return undefined;
    }
  }
}

// Separa vários objetos JSON que cheguem colados numa mesma mensagem
function extrairJsons(texto) {
  texto = String(texto).trim();
  if (texto[0] === '{' && texto[texto.length - 1] === '}') {
    try { JSON.parse(texto); return [texto]; } catch (e) { /* tenta separar abaixo */ }
  }
  const lista = [];
  let nivel = 0;
  let inicio = -1;
  let emTexto = false;
  let escapado = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (emTexto) {
      if (escapado) escapado = false;
      else if (c === '\\') escapado = true;
      else if (c === '"') emTexto = false;
      continue;
    }
    if (c === '"') emTexto = true;
    else if (c === '{') { if (nivel === 0) inicio = i; nivel++; }
    else if (c === '}') {
      nivel--;
      if (nivel === 0 && inicio >= 0) { lista.push(texto.slice(inicio, i + 1)); inicio = -1; }
    }
  }
  return lista;
}

function processarMensagem(msg) {
  if (dados.pacotes === 0) logar('Primeiro pacote recebido do jogo: ' + (msg.Event || msg.event));
  dados.pacotes++;

  const evento = msg.Event || msg.event || 'Desconhecido';
  dados.ultimoEvento = evento;

  // Às vezes o "Data" vem como texto (string) em vez de objeto
  let d = msg.Data !== undefined ? msg.Data : msg.data;
  if (typeof d === 'string') {
    try { d = JSON.parse(d); } catch (erro) { /* mantém como está */ }
  }
  if (!d || typeof d !== 'object') d = {};

  if (evento !== 'MatchDestroyed') dados.partidaAtiva = true;

  switch (evento) {
    // Chega várias vezes por segundo com o "retrato" completo da partida
    case 'UpdateState': {
      dados.jogadores = Array.isArray(d.Players) ? d.Players : [];
      const jogo = d.Game || {};
      dados.times = Array.isArray(jogo.Teams) ? jogo.Teams : [];
      if (jogo.TimeSeconds !== undefined) dados.segundos = jogo.TimeSeconds;
      dados.overtime = !!jogo.bOvertime;
      dados.replay = !!jogo.bReplay;
      dados.temVencedor = !!jogo.bHasWinner;
      dados.playlistId = jogo.PlaylistId;
      dados.arena = jogo.Arena || '';
      if (jogo.Ball && jogo.Ball.Speed !== undefined) dados.bolaKmh = jogo.Ball.Speed * UU_PARA_KMH;
      dados.alvo = jogo.Target && jogo.Target.Name ? jogo.Target : null;
      detectarDefesas();
      break;
    }

    case 'ClockUpdatedSeconds':
      if (d.TimeSeconds !== undefined) dados.segundos = d.TimeSeconds;
      if (d.bOvertime !== undefined) dados.overtime = !!d.bOvertime;
      break;

    case 'MatchCreated':
    case 'MatchInitialized':
      dados.eventos = [];
      dados.temVencedor = false;
      dados.savesPorJogador = {};
      dados.ultimaDefesa = null;
      dados.defesaToast = null;
      break;

    case 'BallHit': {
      const quem = d.Players && d.Players[0] ? d.Players[0] : null;
      const vel = d.Ball && d.Ball.PostHitSpeed ? d.Ball.PostHitSpeed * UU_PARA_KMH : null;
      if (vel !== null) dados.bolaKmh = vel;
      if (quem) {
        // Toques são muito frequentes: o novo substitui o toque anterior no topo do feed
        adicionarEvento('Toque: ' + quem.Name, corDoTime(quem.TeamNum), 'toque');
      }
      break;
    }

    case 'GoalScored': {
      const autor = d.Scorer || {};
      const nome = autor.Name || 'Jogador';
      const time = nomeDoTime(autor.TeamNum);
      const uu = d.GoalSpeed || d.BallSpeed || (d.Ball && d.Ball.Speed);
      const velTxt = uu ? ' a ' + Math.round(uu * UU_PARA_KMH) + ' km/h' : '';
      adicionarEvento('GOL: ' + nome, corDoTime(autor.TeamNum), 'gol');
      if (!dados.replay) {
        mostrarToast('GOL!', nome, time + velTxt, autor.TeamNum);
      }
      break;
    }

    case 'StatfeedEvent': {
      // Defesa, demolição, assistência, etc.
      const alvo = d.MainTarget || {};
      const rotulo = String(d.EventName || '') + ' ' + String(d.Type || '');
      if (/save|defesa/i.test(rotulo)) {
        // Defesa (ou defesa épica): vai para o botão "Defesas" e para o feed
        registrarDefesa(alvo.Name || 'Jogador', alvo.TeamNum, /epic|épic/i.test(rotulo));
        break;
      }
      adicionarEvento((d.Type || d.EventName || 'Evento') + ': ' + (alvo.Name || ''), corDoTime(alvo.TeamNum), 'stat');
      break;
    }

    case 'MatchEnded': {
      const venceu = d.WinnerTeamNum !== undefined ? d.WinnerTeamNum : d.Winner;
      const quem = venceu === 0 ? 'Time Azul' : venceu === 1 ? 'Time Laranja' : 'Fim de jogo';
      dados.temVencedor = true;
      adicionarEvento('Fim: ' + quem, corDoTime(venceu), 'fim');
      mostrarToast('FIM DE PARTIDA', venceu === 0 || venceu === 1 ? 'Vitória do ' + quem : quem, '', venceu);
      break;
    }

    case 'MatchDestroyed': // saiu da partida
      dados.partidaAtiva = false;
      dados.jogadores = [];
      dados.times = [];
      dados.segundos = null;
      dados.alvo = null;
      dados.temVencedor = false;
      dados.savesPorJogador = {};
      dados.ultimaDefesa = null;
      dados.defesaToast = null;
      break;
  }
}

function adicionarEvento(texto, cor, tipo) {
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const novo = { texto, cor, tipo, hora };
  if (tipo === 'toque' && dados.eventos[0] && dados.eventos[0].tipo === 'toque') {
    dados.eventos[0] = novo; // substitui o toque anterior
  } else {
    dados.eventos.unshift(novo);
  }
  dados.eventos = dados.eventos.slice(0, 5); // guarda só os 5 mais novos
}

// Aviso grande que aparece por 4,5 segundos (como o banner do dashboard)
function mostrarToast(titulo, sub, sub2, numeroDoTime) {
  dados.toast = { titulo, sub, sub2, time: numeroDoTime, ate: Date.now() + 4500 };
  setTimeout(pedirRedesenho, 4700); // redesenha quando o aviso expirar
}

function toastAtivo() {
  return dados.toast && Date.now() < dados.toast.ate ? dados.toast : null;
}

function corDoTime(numeroDoTime) {
  if (numeroDoTime === 0) return COR.azul;
  if (numeroDoTime === 1) return COR.laranja;
  return COR.cinzaClaro;
}

function nomeDoTime(numeroDoTime) {
  if (numeroDoTime === 0) return 'Time Azul';
  if (numeroDoTime === 1) return 'Time Laranja';
  return 'um time';
}

// ---------------------------------------------------------------------
// DEFESAS
// Duas fontes avisam de uma defesa, e usamos as duas para não perder nenhuma:
//   a) o evento "StatfeedEvent" do jogo (diz também se foi defesa épica)
//   b) o contador "Saves" de cada jogador, que sobe quando ele defende
// Se as duas chegarem para a mesma defesa, contamos uma vez só.
// ---------------------------------------------------------------------
function registrarDefesa(nome, numeroDoTime, epica) {
  const agora = Date.now();
  const anterior = dados.ultimaDefesa;

  // Mesma defesa avisada pelas duas fontes: só atualiza (por ex. marca como épica)
  if (anterior && anterior.nome === nome && agora - anterior.quando < 2500) {
    if (epica && !anterior.epica) {
      anterior.epica = true;
      if (dados.defesaToast) dados.defesaToast.epica = true;
    }
    return;
  }

  dados.ultimaDefesa = { nome, time: numeroDoTime, epica: !!epica, quando: agora };
  adicionarEvento((epica ? 'Defesa épica: ' : 'Defesa: ') + nome, corDoTime(numeroDoTime), 'defesa');
  if (!dados.replay) {
    dados.defesaToast = { nome, time: numeroDoTime, epica: !!epica, ate: agora + 4500 };
    setTimeout(pedirRedesenho, 4700); // redesenha quando o aviso expirar
  }
}

// Compara o "Saves" de cada jogador com o da atualização anterior
function detectarDefesas() {
  const anterior = dados.savesPorJogador;
  const jaTinhaBase = Object.keys(anterior).length > 0; // na 1ª atualização só guardamos os números
  const atual = {};
  for (const p of dados.jogadores) {
    const saves = Number(p.Saves) || 0;
    atual[p.Name] = saves;
    if (jaTinhaBase && anterior[p.Name] !== undefined && saves > anterior[p.Name]) {
      registrarDefesa(p.Name, p.TeamNum, false);
    }
  }
  dados.savesPorJogador = atual;
}

function defesaToastAtivo() {
  return dados.defesaToast && Date.now() < dados.defesaToast.ate ? dados.defesaToast : null;
}

// Total de defesas de um time (soma do "Saves" dos jogadores dele)
function defesasDoTime(numeroDoTime) {
  return dados.jogadores
    .filter((p) => p.TeamNum === numeroDoTime)
    .reduce((soma, p) => soma + (Number(p.Saves) || 0), 0);
}

// Placar de um time (0 = azul, 1 = laranja)
function placarDoTime(numeroDoTime) {
  const t = dados.times.find((x) => x.TeamNum === numeroDoTime) || dados.times[numeroDoTime];
  return t ? Number(t.Score) || 0 : 0;
}

function nomeDoTimeNaPartida(numeroDoTime) {
  const t = dados.times.find((x) => x.TeamNum === numeroDoTime) || dados.times[numeroDoTime];
  return String((t && t.Name) || (numeroDoTime === 0 ? 'AZUL' : 'LARANJA')).toUpperCase();
}

// Descobre quem é "você" na lista de jogadores:
//   1) pelo nome que você digitou na configuração do botão
//   2) senão, pelo jogador que a câmera está focando (Game.Target)
//   3) senão, se só existir UM humano na partida, é você
function meuJogador() {
  const lista = dados.jogadores;
  if (dados.nomeConfigurado) {
    const alvo = dados.nomeConfigurado.toLowerCase();
    const achado = lista.find((p) => String(p.Name).toLowerCase() === alvo);
    if (achado) return achado;
  }
  if (dados.alvo) {
    const achado = lista.find((p) => p.Name === dados.alvo.Name);
    if (achado) return achado;
  }
  const humanos = lista.filter((p) => !(p.PrimaryId && String(p.PrimaryId).startsWith('Unknown|')));
  if (humanos.length === 1) return humanos[0];
  return null;
}

// ---------------------------------------------------------------------
// PARTE 3: DESENHAR NOS BOTÕES
// ---------------------------------------------------------------------

// Retângulo com cantos arredondados (usado nos "painéis de vidro")
function caminhoArredondado(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Painel estilo "glass-panel" do dashboard
function painel(ctx, x, y, w, h, op = {}) {
  const raio = op.raio !== undefined ? op.raio : 12;
  ctx.save();
  if (op.brilho) {
    ctx.shadowColor = op.brilho;
    ctx.shadowBlur = 14;
  }
  caminhoArredondado(ctx, x, y, w, h, raio);
  ctx.fillStyle = op.fundo || 'rgba(15, 23, 42, 0.72)';
  ctx.fill();
  ctx.restore();
  if (op.borda !== null) {
    caminhoArredondado(ctx, x, y, w, h, raio);
    ctx.lineWidth = op.larguraBorda || 1.5;
    ctx.strokeStyle = op.borda || 'rgba(255, 255, 255, 0.10)';
    ctx.stroke();
  }
}

// Escreve texto; diminui a fonte sozinho se não couber na largura
function texto(ctx, str, x, y, op = {}) {
  str = String(str);
  const fonte = op.fonte || FONTE_TEXTO;
  const peso = op.peso || 600;
  const largura = op.largura || TAMANHO - 16;
  const espaco = op.espaco || 0;
  let t = op.tamanho || 14;

  ctx.save();
  if ('letterSpacing' in ctx) ctx.letterSpacing = espaco + 'px';
  ctx.font = peso + ' ' + t + 'px ' + fonte;
  while (t > 7 && ctx.measureText(str).width > largura) {
    t--;
    ctx.font = peso + ' ' + t + 'px ' + fonte;
  }
  ctx.fillStyle = op.cor || COR.branco;
  ctx.textAlign = op.alinhar || 'center';
  ctx.textBaseline = 'middle';
  if (op.brilho) {
    ctx.shadowColor = op.brilho;
    ctx.shadowBlur = op.blur || 12;
  }
  ctx.fillText(str, x, y);
  ctx.restore();
}

function cortar(s, n) {
  s = String(s);
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

function formatarTempo(segundos) {
  const s = Math.max(0, Math.floor(Number(segundos) || 0));
  const min = Math.floor(s / 60);
  const sec = s % 60;
  return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
}

function nomeDaPlaylist() {
  return PLAYLISTS[dados.playlistId] || (dados.playlistId ? 'Playlist #' + dados.playlistId : 'Partida ao Vivo');
}

function nomeDaArena() {
  const bruto = String(dados.arena || '').toLowerCase();
  if (ARENAS[bruto]) return ARENAS[bruto];
  return dados.arena ? String(dados.arena).replace(/_p$/i, '').replace(/_/g, ' ') : 'Arena';
}

// Fundo escuro com os dois brilhos (azul à esquerda, laranja à direita)
function fundoBase(ctx) {
  ctx.fillStyle = COR.fundo;
  ctx.fillRect(0, 0, TAMANHO, TAMANHO);

  let g = ctx.createRadialGradient(16, 22, 0, 16, 22, 96);
  g.addColorStop(0, 'rgba(14, 165, 233, 0.30)');
  g.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TAMANHO, TAMANHO);

  g = ctx.createRadialGradient(TAMANHO - 16, 22, 0, TAMANHO - 16, 22, 96);
  g.addColorStop(0, 'rgba(249, 115, 22, 0.30)');
  g.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TAMANHO, TAMANHO);
}

// Bolinha no canto: verde = recebendo dados, amarela = conectado sem partida, vermelha = desconectado
function indicadorConexao(ctx) {
  let cor = COR.rosaForte;
  if (dados.conectado) cor = dados.partidaAtiva ? COR.verde : COR.ambar;

  ctx.save();
  ctx.shadowColor = cor;
  ctx.shadowBlur = 8;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(TAMANHO - 13, 14, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function cabecalho(ctx, titulo, op = {}) {
  let x = 10;
  if (op.ponto) {
    ctx.save();
    ctx.shadowColor = COR.verde;
    ctx.shadowBlur = 8;
    ctx.fillStyle = COR.verde;
    ctx.beginPath();
    ctx.arc(14, 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    x = 23;
  }
  texto(ctx, titulo, x, 14, {
    fonte: FONTE_DISPLAY, peso: 600, tamanho: 11, cor: op.cor || COR.cinza,
    alinhar: 'left', espaco: 1.5, largura: op.ponto ? 92 : 108,
  });
  indicadorConexao(ctx);
}

// ----- Tela de espera (sem conexão ou sem partida) -----
function desenharEspera(ctx, titulo) {
  fundoBase(ctx);
  cabecalho(ctx, titulo);

  const mini = { tamanho: 9, cor: COR.cinzaClaro, peso: 500, largura: 132 };

  if (!dados.conectado) {
    texto(ctx, 'DESCONECTADO', 72, 44, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 17, cor: COR.rosa, espaco: 1, brilho: 'rgba(244,63,94,0.5)' });
    texto(ctx, 'Abra o Rocket League', 72, 68, { tamanho: 12, cor: COR.cinzaClaro });
    texto(ctx, dados.urlAtual, 72, 88, { tamanho: 10, cor: COR.cinzaEscuro, peso: 500 });
    texto(ctx, 'aberturas ' + dados.aberturas + ' | fechou ' + dados.fechamentos + (dados.ultimoCodigo !== '' ? ' (cód. ' + dados.ultimoCodigo + ')' : ''), 72, 108, mini);
    texto(ctx, 'quadros recebidos: ' + dados.quadros, 72, 121, mini);
    if (dados.erro) texto(ctx, 'erro: ' + dados.erro, 72, 134, { tamanho: 8, cor: COR.rosa, peso: 500, largura: 132 });
  } else {
    texto(ctx, 'CONECTADO', 72, 31, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 14, cor: COR.verde, espaco: 1, brilho: 'rgba(52,211,153,0.5)' });
    texto(ctx, 'AGUARDANDO PARTIDA', 72, 47, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 13, cor: COR.ambar, espaco: 0.5, largura: 132 });
    texto(ctx, 'quadros ' + dados.quadros + ' | pacotes ' + dados.pacotes, 72, 63, mini);
    texto(ctx, 'abriu ' + dados.aberturas + 'x | fechou ' + dados.fechamentos + 'x | reinic. ' + dados.reinicios, 72, 75, mini);
    texto(ctx, 'tipo: ' + (dados.tipoDado || '(nada)') + ' | tam: ' + dados.ultimoTam, 72, 87, mini);
    // Começo da última mensagem, em 3 linhas
    const bruto = dados.ultimoBruto || 'sem mensagens ainda';
    for (let i = 0; i < 3; i++) {
      const linha = bruto.slice(i * 26, (i + 1) * 26);
      if (linha) texto(ctx, linha, 6, 100 + i * 10, { tamanho: 8, cor: COR.cinza, peso: 500, alinhar: 'left', largura: 134 });
    }
    const problema = dados.erroParse ? 'parse: ' + dados.erroParse : dados.erro ? 'erro: ' + dados.erro : '';
    for (let i = 0; i < 2; i++) {
      const linha = problema.slice(i * 34, (i + 1) * 34);
      if (linha) texto(ctx, linha, 6, 130 + i * 9, { tamanho: 8, cor: COR.rosa, peso: 500, alinhar: 'left', largura: 134 });
    }
  }
}

// ----- Tela de erro (mostra o texto do erro no botão) -----
function desenharErro(ctx, titulo) {
  fundoBase(ctx);
  cabecalho(ctx, titulo);
  texto(ctx, 'ERRO', 72, 44, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 20, cor: COR.rosa, espaco: 1 });
  const msg = String(dados.erro || 'desconhecido');
  for (let i = 0; i < 4; i++) {
    const linha = msg.slice(i * 22, (i + 1) * 22);
    if (linha) texto(ctx, linha, 72, 72 + i * 14, { tamanho: 10, cor: COR.cinzaClaro, peso: 500, largura: 128 });
  }
}

// ----- Tela quando não achamos o seu jogador -----
function desenharSemJogador(ctx, titulo) {
  fundoBase(ctx);
  cabecalho(ctx, titulo);
  texto(ctx, 'SEM JOGADOR', 72, 52, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 17, cor: COR.ambar, espaco: 1 });
  texto(ctx, 'Digite seu nome na', 72, 82, { tamanho: 11, cor: COR.cinzaClaro });
  texto(ctx, 'config do botão no', 72, 98, { tamanho: 11, cor: COR.cinzaClaro });
  texto(ctx, 'Ulanzi Studio', 72, 114, { tamanho: 11, cor: COR.cinzaClaro });
}

// ----- Aviso grande de GOL / FIM DE PARTIDA -----
function desenharToast(ctx, t) {
  const azul = t.time === 0;
  const cor = azul ? COR.azul : COR.laranja;
  ctx.fillStyle = azul ? '#082f49' : '#431407';
  ctx.fillRect(0, 0, TAMANHO, TAMANHO);
  painel(ctx, 5, 5, TAMANHO - 10, TAMANHO - 10, {
    raio: 16, fundo: 'rgba(15, 23, 42, 0.55)', borda: cor, larguraBorda: 3, brilho: cor,
  });
  texto(ctx, t.titulo, 72, 52, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 38, cor: COR.branco, espaco: 1, brilho: cor, blur: 16, largura: 120 });
  texto(ctx, cortar(t.sub, 16), 72, 88, { tamanho: 16, peso: 600, cor: COR.branco, largura: 120 });
  if (t.sub2) texto(ctx, t.sub2, 72, 112, { tamanho: 11, cor: COR.cinzaClaro, peso: 500, largura: 120 });
}

// ----- Placar de UM time só (um botão para cada número) -----
function desenharPlacarTime(ctx, n) {
  // Quando ESTE time faz gol (ou vence a partida), o botão pisca com o aviso grande
  const toast = toastAtivo();
  if (toast && toast.time === n) return desenharToast(ctx, toast);

  const azul = n === 0;
  const cor = azul ? COR.azul : COR.laranja;
  const brilho = azul ? 'rgba(56,189,248,0.7)' : 'rgba(251,146,60,0.7)';

  fundoBase(ctx);
  cabecalho(ctx, azul ? 'PLACAR AZUL' : 'PLACAR LARANJA', { cor });
  painel(ctx, 8, 28, 128, 92, {
    raio: 16,
    brilho: azul ? 'rgba(14,165,233,0.35)' : 'rgba(249,115,22,0.35)',
    borda: azul ? 'rgba(56,189,248,0.50)' : 'rgba(251,146,60,0.50)',
  });
  texto(ctx, 'GOLS', 72, 42, { fonte: FONTE_DISPLAY, tamanho: 9, cor, espaco: 2, peso: 700 });
  texto(ctx, placarDoTime(n), 72, 78, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 64, cor, brilho, largura: 112 });
  texto(ctx, nomeDoTimeNaPartida(n), 72, 108, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 13, largura: 112 });
  texto(ctx, nomeDaPlaylist(), 72, 132, { tamanho: 10, cor: COR.cinza, peso: 500, largura: 128 });
}

// ----- Boost de UM time (média + uma barra por jogador) -----
// IMPORTANTE: o jogo só envia o campo "Boost" do SEU carro (e de todos os carros
// quando você está como espectador). Por isso a tela explica quando faltam dados.
function desenharBoostTime(ctx, n) {
  const azul = n === 0;
  const cor = azul ? COR.azul : COR.laranja;

  fundoBase(ctx);
  cabecalho(ctx, azul ? 'BOOST AZUL' : 'BOOST LARANJA', { cor });

  const equipe = dados.jogadores.filter((p) => p.TeamNum === n).slice(0, 4);
  const comBoost = equipe.filter((p) => typeof p.Boost === 'number');

  if (comBoost.length === 0) {
    texto(ctx, equipe.length === 0 ? 'SEM JOGADORES' : 'INDISPONÍVEL', 72, 52, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 16, cor: COR.ambar, espaco: 1 });
    texto(ctx, 'O jogo só envia o boost', 72, 82, { tamanho: 10, cor: COR.cinzaClaro, peso: 500 });
    texto(ctx, 'de jogadores', 72, 96, { tamanho: 10, cor: COR.cinzaClaro, peso: 500 });
    texto(ctx, 'na mesma equipe', 72, 110, { tamanho: 10, cor: COR.cinzaClaro, peso: 500 });
    return;
  }

  const media = Math.round(comBoost.reduce((soma, p) => soma + p.Boost, 0) / comBoost.length);
  const completo = comBoost.length === equipe.length;
  const corMedia = media > 30 ? COR.ambar : COR.rosaForte;

  texto(ctx, media + '%', 72, 46, {
    fonte: FONTE_DISPLAY, peso: 700, tamanho: 34, cor: corMedia, largura: 100,
    brilho: media > 30 ? 'rgba(251,191,36,0.55)' : 'rgba(244,63,94,0.55)',
  });
  texto(ctx, completo ? 'MÉDIA DA EQUIPE' : 'MÉDIA · ' + comBoost.length + ' DE ' + equipe.length, 72, 66, {
    fonte: FONTE_DISPLAY, peso: 600, tamanho: 9, cor: completo ? COR.cinza : COR.ambar, espaco: 1,
  });

  equipe.forEach((p, i) => {
    const y = 84 + i * 15;
    const tem = typeof p.Boost === 'number';
    const v = tem ? Math.min(100, Math.max(0, Math.round(p.Boost))) : 0;
    const corBarra = v > 30 ? COR.ambar : COR.rosaForte;

    texto(ctx, cortar(p.Name, 10), 8, y, { tamanho: 9, cor: COR.cinzaClaro, alinhar: 'left', largura: 52, peso: 500 });
    painel(ctx, 62, y - 4, 58, 8, { raio: 4, fundo: '#1e293b', borda: null });
    if (v > 0) {
      ctx.save();
      ctx.shadowColor = corBarra;
      ctx.shadowBlur = 5;
      caminhoArredondado(ctx, 62, y - 4, Math.max((58 * v) / 100, 5), 8, 4);
      ctx.fillStyle = corBarra;
      ctx.fill();
      ctx.restore();
    }
    texto(ctx, tem ? v : '--', 136, y, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 10, cor: tem ? COR.branco : COR.cinzaEscuro, alinhar: 'right', largura: 14 });
  });
}

// ----- Defesas: contagem de cada time + aviso grande quando alguém defende -----
function desenharDefesas(ctx) {
  const aviso = defesaToastAtivo();
  if (aviso) {
    return desenharToast(ctx, {
      titulo: aviso.epica ? 'DEFESA ÉPICA!' : 'DEFESA!',
      sub: aviso.nome,
      sub2: nomeDoTime(aviso.time),
      time: aviso.time,
    });
  }

  fundoBase(ctx);
  cabecalho(ctx, 'DEFESAS');

  painel(ctx, 7, 28, 62, 66, { brilho: 'rgba(14,165,233,0.35)', borda: 'rgba(56,189,248,0.50)' });
  texto(ctx, 'AZUL', 38, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.azul, espaco: 1.5, peso: 700 });
  texto(ctx, defesasDoTime(0), 38, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 36, cor: COR.azul, brilho: 'rgba(56,189,248,0.7)', largura: 54 });

  painel(ctx, 75, 28, 62, 66, { brilho: 'rgba(249,115,22,0.35)', borda: 'rgba(251,146,60,0.50)' });
  texto(ctx, 'LARANJA', 106, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.laranja, espaco: 1.5, peso: 700 });
  texto(ctx, defesasDoTime(1), 106, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 36, cor: COR.laranja, brilho: 'rgba(251,146,60,0.7)', largura: 54 });

  texto(ctx, 'ÚLTIMA DEFESA', 72, 109, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.cinza, espaco: 1.5, peso: 600 });
  const ultima = dados.ultimaDefesa;
  if (ultima) {
    texto(ctx, (ultima.epica ? '★ ' : '') + cortar(ultima.nome, 16), 72, 126, { tamanho: 13, cor: corDoTime(ultima.time), peso: 600, largura: 128 });
  } else {
    texto(ctx, 'nenhuma ainda', 72, 126, { tamanho: 11, cor: COR.cinzaEscuro, peso: 500 });
  }
}

// ----- Cada tipo de botão tem sua função de desenho -----
const DESENHOS = {
  // ===== PLACAR =====
  score(ctx) {
    const toast = toastAtivo();
    if (toast) return desenharToast(ctx, toast);

    fundoBase(ctx);
    cabecalho(ctx, 'PLACAR');

    const azul = dados.times.find((t) => t.TeamNum === 0) || dados.times[0] || { Name: 'BLUE', Score: 0 };
    const laranja = dados.times.find((t) => t.TeamNum === 1) || dados.times[1] || { Name: 'ORANGE', Score: 0 };

    // Time azul (esquerda)
    painel(ctx, 7, 28, 62, 80, { brilho: 'rgba(14,165,233,0.35)', borda: 'rgba(56,189,248,0.50)' });
    texto(ctx, 'TIME 0', 38, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.azul, espaco: 1.5, peso: 700 });
    texto(ctx, Number(azul.Score) || 0, 38, 68, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 46, cor: COR.azul, brilho: 'rgba(56,189,248,0.7)', largura: 54 });
    texto(ctx, String(azul.Name || 'BLUE').toUpperCase(), 38, 96, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, largura: 54 });

    // Time laranja (direita)
    painel(ctx, 75, 28, 62, 80, { brilho: 'rgba(249,115,22,0.35)', borda: 'rgba(251,146,60,0.50)' });
    texto(ctx, 'TIME 1', 106, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.laranja, espaco: 1.5, peso: 700 });
    texto(ctx, Number(laranja.Score) || 0, 106, 68, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 46, cor: COR.laranja, brilho: 'rgba(251,146,60,0.7)', largura: 54 });
    texto(ctx, String(laranja.Name || 'ORANGE').toUpperCase(), 106, 96, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, largura: 54 });

    texto(ctx, nomeDaPlaylist(), 72, 126, { tamanho: 10, cor: COR.cinza, peso: 500, largura: 128 });
  },

  // ===== TEMPO =====
  time(ctx) {
    fundoBase(ctx);
    cabecalho(ctx, dados.overtime ? 'PRORROGAÇÃO' : 'TEMPO', { cor: dados.overtime ? COR.ambar : COR.cinza });

    painel(ctx, 10, 28, 124, 58, { fundo: 'rgba(2, 6, 23, 0.92)', borda: '#1e293b', raio: 14 });
    texto(ctx, formatarTempo(dados.segundos), 72, 58, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 44, espaco: 1,
      cor: dados.overtime ? COR.ambarClaro : COR.branco, largura: 112,
    });

    let status = 'EM ANDAMENTO';
    let corStatus = COR.azul;
    if (dados.temVencedor) { status = 'PARTIDA ENCERRADA'; corStatus = COR.verde; }
    else if (dados.replay) { status = 'REPLAY DE GOL'; corStatus = COR.ambar; }
    texto(ctx, status, 72, 102, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, cor: corStatus, espaco: 1.5, largura: 128 });

    texto(ctx, nomeDaArena(), 72, 119, { tamanho: 10, cor: COR.cinzaClaro, peso: 500, largura: 128 });
    if (dados.bolaKmh !== null) {
      texto(ctx, 'BOLA ' + Math.round(dados.bolaKmh) + ' km/h', 72, 133, { tamanho: 9, cor: COR.ambarClaro, peso: 600, espaco: 0.5 });
    }
  },

  // ===== MEUS STATS =====
  playerstats(ctx) {
    const eu = meuJogador();
    if (!eu) return desenharSemJogador(ctx, 'MEUS STATS');

    fundoBase(ctx);
    cabecalho(ctx, 'MEUS STATS');

    const cor = eu.TeamNum === 1 ? COR.laranja : COR.azul;
    const brilho = eu.TeamNum === 1 ? 'rgba(251,146,60,0.6)' : 'rgba(56,189,248,0.6)';
    const topo = dados.jogadores.reduce((max, p) => Math.max(max, p.Score || 0), 0);
    const mvp = topo > 0 && (eu.Score || 0) === topo;

    texto(ctx, cortar(eu.Name, 20), 10, 33, { tamanho: 13, peso: 600, alinhar: 'left', largura: mvp ? 84 : 124 });
    if (mvp) {
      painel(ctx, 100, 24, 34, 17, { raio: 5, fundo: 'rgba(245,158,11,0.20)', borda: 'rgba(245,158,11,0.45)', larguraBorda: 1 });
      texto(ctx, 'MVP', 117, 33, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 9, cor: COR.ambarClaro, espaco: 0.5 });
    }

    texto(ctx, eu.Score || 0, 10, 62, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 36, cor, alinhar: 'left', brilho, largura: 70 });
    texto(ctx, 'PONTOS', 134, 62, { fonte: FONTE_DISPLAY, tamanho: 10, cor: COR.cinza, alinhar: 'right', espaco: 1.5, peso: 600 });

    const demos = eu.Demos !== undefined ? eu.Demos : 0;
    const itens = [
      ['GOL', eu.Goals || 0], ['ASS', eu.Assists || 0], ['DEF', eu.Saves || 0],
      ['CHU', eu.Shots || 0], ['TOQ', eu.Touches || 0], ['DEM', demos],
    ];
    itens.forEach((item, i) => {
      const x = 10 + (i % 3) * 43;
      const y = i < 3 ? 80 : 112;
      painel(ctx, x, y, 38, 29, { raio: 7, fundo: 'rgba(2, 6, 23, 0.70)', borda: 'rgba(255,255,255,0.07)', larguraBorda: 1 });
      texto(ctx, item[1], x + 19, y + 11, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 15, largura: 32 });
      texto(ctx, item[0], x + 19, y + 23, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 7.5, cor: COR.cinza, espaco: 1 });
    });
  },

  // ===== BOOST =====
  boost(ctx) {
    const eu = meuJogador();
    if (!eu) return desenharSemJogador(ctx, 'BOOST');

    fundoBase(ctx);
    cabecalho(ctx, 'BOOST');
    texto(ctx, cortar(eu.Name, 20), 72, 34, { tamanho: 12, cor: COR.cinzaClaro, largura: 124 });

    // O boost só vem quando o jogo envia o campo "Boost" para esse jogador
    if (typeof eu.Boost !== 'number') {
      texto(ctx, '--', 72, 72, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 44, cor: COR.cinzaEscuro });
      texto(ctx, 'SEM DADOS DE BOOST', 72, 108, { fonte: FONTE_DISPLAY, tamanho: 10, cor: COR.cinza, espaco: 1 });
      texto(ctx, 'o jogo só envia em', 72, 124, { tamanho: 9, cor: COR.cinzaEscuro, peso: 500 });
      texto(ctx, 'modo espectador', 72, 135, { tamanho: 9, cor: COR.cinzaEscuro, peso: 500 });
      return;
    }

    const v = Math.min(100, Math.max(0, Math.round(eu.Boost)));
    const cor = v > 30 ? COR.ambar : COR.rosaForte;
    texto(ctx, v + '%', 72, 72, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 46, cor, brilho: v > 30 ? 'rgba(251,191,36,0.55)' : 'rgba(244,63,94,0.55)', largura: 124 });

    // Barra de boost
    painel(ctx, 12, 98, 120, 14, { raio: 7, fundo: '#1e293b', borda: null });
    const largura = 120 * v / 100;
    if (largura > 0) {
      ctx.save();
      ctx.shadowColor = cor;
      ctx.shadowBlur = 8;
      caminhoArredondado(ctx, 12, 98, Math.max(largura, 6), 14, 7);
      ctx.fillStyle = cor;
      ctx.fill();
      ctx.restore();
    }

    let rodape = 'PARADO';
    let corRodape = COR.cinzaEscuro;
    if (eu.bSupersonic) { rodape = 'SUPERSÔNICO'; corRodape = COR.azul; }
    else if (eu.bBoosting) { rodape = 'USANDO BOOST'; corRodape = COR.ambarClaro; }
    texto(ctx, rodape, 72, 128, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 10, cor: corRodape, espaco: 1.5 });
  },

  // ===== EVENTOS (feed ao vivo) =====
  events(ctx) {
    fundoBase(ctx);
    cabecalho(ctx, 'FEED AO VIVO', { ponto: true });

    if (dados.eventos.length === 0) {
      texto(ctx, 'Aguardando eventos', 72, 62, { tamanho: 12, cor: COR.cinzaClaro });
      texto(ctx, 'da partida', 72, 80, { tamanho: 12, cor: COR.cinzaClaro });
      texto(ctx, '(gols, toques, fim de jogo)', 72, 104, { tamanho: 9, cor: COR.cinzaEscuro, peso: 500 });
      return;
    }

    dados.eventos.forEach((e, i) => {
      const y = 38 + i * 21;
      painel(ctx, 6, y - 10, 132, 19, { raio: 6, fundo: 'rgba(2, 6, 23, 0.55)', borda: null });
      ctx.fillStyle = e.cor;
      caminhoArredondado(ctx, 8, y - 7, 3, 13, 1.5);
      ctx.fill();
      texto(ctx, e.texto, 16, y, { tamanho: 11, cor: COR.branco, alinhar: 'left', largura: 84 });
      texto(ctx, e.hora, 135, y, { tamanho: 8, cor: COR.cinzaEscuro, alinhar: 'right', peso: 500 });
    });
  },

  // ===== NOVOS BOTÕES =====
  scoreblue(ctx) { desenharPlacarTime(ctx, 0); },
  scoreorange(ctx) { desenharPlacarTime(ctx, 1); },
  boostblue(ctx) { desenharBoostTime(ctx, 0); },
  boostorange(ctx) { desenharBoostTime(ctx, 1); },
  saves(ctx) { desenharDefesas(ctx); },
};

// ---------------------------------------------------------------------
// CLASSE DO BOTÃO: cada botão colocado no Ulanzi vira um desses objetos
// ---------------------------------------------------------------------
const ACTIONS = {};

// Título mostrado no topo de cada botão (na tela de espera)
const TITULOS = {
  score: 'PLACAR', time: 'TEMPO', playerstats: 'MEUS STATS', boost: 'BOOST', events: 'FEED AO VIVO',
  scoreblue: 'PLACAR AZUL', scoreorange: 'PLACAR LARANJA',
  boostblue: 'BOOST AZUL', boostorange: 'BOOST LARANJA', saves: 'DEFESAS',
};

class RocketLeagueButton {
  constructor(context, actionType) {
    this.context = context;
    this.actionType = actionType;
    this.ultimaImagem = ''; // para não reenviar a mesma imagem à toa
  }

  draw() {
    const canvas = document.createElement('canvas');
    canvas.width = TAMANHO;
    canvas.height = TAMANHO;
    const ctx = canvas.getContext('2d');

    const desenhar = DESENHOS[this.actionType];
    const titulo = TITULOS[this.actionType] || 'ROCKET LEAGUE';
    let canvasFinal = canvas;

    try {
      if (!desenhar || !dados.partidaAtiva) {
        desenharEspera(ctx, titulo);
      } else {
        desenhar(ctx);
      }
    } catch (erro) {
      // Se o desenho falhar, mostra o erro escrito no próprio botão
      registrarErro(erro);
      canvasFinal = document.createElement('canvas');
      canvasFinal.width = TAMANHO;
      canvasFinal.height = TAMANHO;
      desenharErro(canvasFinal.getContext('2d'), titulo);
    }

    const base64 = canvasFinal.toDataURL('image/png').split(',')[1];
    if (base64 === this.ultimaImagem) return; // nada mudou, não precisa enviar
    this.ultimaImagem = base64;
    $UD.setBaseDataIcon(this.context, base64);
  }
}

function redesenharTudo() {
  for (const contexto in ACTIONS) {
    try {
      ACTIONS[contexto].draw();
    } catch (erro) {
      registrarErro(erro); // um botão com problema não trava os outros
    }
  }
}

// O jogo manda dezenas de mensagens por segundo. Para não sobrecarregar,
// agrupamos os pedidos e redesenhamos no máximo a cada INTERVALO_DESENHO_MS.
let desenhoAgendado = false;
function pedirRedesenho() {
  if (desenhoAgendado) return;
  desenhoAgendado = true;
  setTimeout(() => {
    desenhoAgendado = false;
    redesenharTudo();
  }, INTERVALO_DESENHO_MS);
}

// As fontes do dashboard (Chakra Petch e Inter) ficam embutidas em fonts.js
async function carregarFontes() {
  if (typeof FONTES_B64 === 'undefined' || typeof FontFace === 'undefined') return;
  const lista = [
    ['Chakra Petch', 'chakra600', '600'], ['Chakra Petch', 'chakra700', '700'],
    ['Inter', 'inter500', '500'], ['Inter', 'inter600', '600'],
  ];
  for (const [familia, chave, peso] of lista) {
    try {
      const fonte = new FontFace(familia, 'url(data:font/woff2;base64,' + FONTES_B64[chave] + ')', { weight: peso });
      await fonte.load();
      document.fonts.add(fonte);
    } catch (erro) {
      console.warn('[RL] Não consegui carregar a fonte', familia, peso, erro);
    }
  }
  pedirRedesenho();
}

// ---------------------------------------------------------------------
// PARTE 4: CONFIGURAÇÕES DO BOTÃO (preenchidas no Ulanzi Studio)
// A tela de configuração fica em pi/index.html. Quando você digita seu
// nome lá, o Ulanzi Studio avisa este arquivo com os valores.
// ---------------------------------------------------------------------
const configsPorBotao = {};

function aplicarParametros(context, param) {
  if (!param || typeof param !== 'object') return;
  configsPorBotao[context] = {
    nome: String(param.playerName || '').trim(),
    quando: Date.now(),
  };
  recalcularConfiguracao();
}

function recalcularConfiguracao() {
  let melhor = null;
  for (const ctx in configsPorBotao) {
    const c = configsPorBotao[ctx];
    // vale o último nome digitado em qualquer botão
    if (c.nome && (!melhor || c.quando > melhor.quando)) melhor = c;
  }
  dados.nomeConfigurado = melhor ? melhor.nome : '';

  pedirRedesenho();
}

// ---------------------------------------------------------------------
// PARTE 5: LIGAÇÃO COM O ULANZI STUDIO
// ---------------------------------------------------------------------
carregarFontes();
conectar(); // começa a procurar o Rocket League assim que o plugin abre

$UD.connect('com.ataliasoliveira1.rocketleaguestats');

$UD.onConnected(() => {
  console.log('[RL] Connected to Ulanzi Studio');
});

// Chamado quando você arrasta um botão para o deck (e quando o Studio abre)
$UD.onAdd((evt) => {
  const context = evt.context;
  const action = evt.actionid || evt.action;
  const prefixo = 'com.ataliasoliveira1.rocketleaguestats.';

  // Usar context em vez de action, pois o Ulanzi envia apenas o UUID em action
  const actionType = context && context.startsWith(prefixo) ? context.slice(prefixo.length).split('___')[0] : null;

  if (!ACTIONS[context]) {
    ACTIONS[context] = new RocketLeagueButton(context, actionType);
  }
  aplicarParametros(context, evt.param); // configurações já salvas nesse botão
  ACTIONS[context].draw();
});

// Chamado quando você muda algo na tela de configuração do botão
$UD.onParamFromApp((evt) => aplicarParametros(evt.context, evt.param));
$UD.onParamFromPlugin((evt) => aplicarParametros(evt.context, evt.param));

// A tela de configuração do botão pede o diagnóstico (caixa "Diagnóstico" com botão Copiar)
$UD.onSendToPlugin((evt) => {
  if (evt.payload && evt.payload.pedir === 'diag') {
    $UD.sendToPropertyInspector({ diag: montarDiagnostico() }, evt.context);
  }
});

function montarDiagnostico() {
  // Coletar actionTypes de todos os botões
  const actionTypes = {};
  for (const ctx in ACTIONS) {
    actionTypes[ctx] = ACTIONS[ctx].actionType;
  }

  return {
    versao: 'diag-11',
    endereco: dados.urlAtual,
    conectado: dados.conectado,
    partidaAtiva: dados.partidaAtiva,
    quadros: dados.quadros,
    pacotes: dados.pacotes,
    aberturas: dados.aberturas,
    fechamentos: dados.fechamentos,
    reinicios: dados.reinicios,
    ultimoEvento: dados.ultimoEvento,
    tipoDado: dados.tipoDado,
    tamanhoUltimoQuadro: dados.ultimoTam,
    erroParse: dados.erroParse,
    erroPrograma: dados.erro,
    configsPorBotao: JSON.parse(JSON.stringify(configsPorBotao)),
    quadroFalhou: dados.quadroFalhou,
    ultimoQuadro: dados.quadroCompleto,
    actionTypes: actionTypes,
  };
}

// Chamado quando você remove um botão do deck
$UD.onClear((evt) => {
  if (evt.param) {
    for (let i = 0; i < evt.param.length; i++) {
      const contexto = evt.param[i].context;
      delete ACTIONS[contexto];
      delete configsPorBotao[contexto];
    }
    recalcularConfiguracao();
  }
});
