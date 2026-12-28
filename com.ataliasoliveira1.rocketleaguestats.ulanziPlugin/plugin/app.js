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


const ARENAS_EN = {
  cs_day_p: 'Champions Field (Day)', cs_night_p: 'Champions Field (Night)',
  stadium_p: 'DFH Stadium', stadium_foggy_p: 'DFH Stadium (Foggy)',
  stadium_race_day_p: 'DFH Stadium (Race)', park_p: 'Beckwith Park',
  park_night_p: 'Beckwith Park (Midnight)', park_rainy_p: 'Beckwith Park (Rainy)',
  utopiastadium_p: 'Utopia Coliseum', utopiastadium_dusk_p: 'Utopia Coliseum (Dusk)',
  utopiastadium_snow_p: 'Utopia Coliseum (Snowy)', wasteland_p: 'Wasteland',
  wasteland_night_p: 'Wasteland (Night)', neotokyo_standard_p: 'Neo Tokyo',
  aqua_p: 'Aquadome', farm_p: 'Farmstead', saltyshores_p: 'Salty Shores',
  chinatown_p: 'Forbidden Temple', mannfield_p: 'Mannfield',
  mannfield_night_p: 'Mannfield (Night)', eurostadium_p: 'Mannfield',
};

const PLAYLISTS_EN = {
  1: 'Duel 1v1 (Casual)', 2: 'Doubles 2v2 (Casual)', 3: 'Standard 3v3 (Casual)',
  4: 'Chaos 4v4', 6: 'Private Match / Exhibition', 10: 'Duel 1v1 (Competitive)',
  11: 'Doubles 2v2 (Competitive)', 13: 'Standard 3v3 (Competitive)',
  27: 'Hoops (Basketball)', 28: 'Rumble', 29: 'Dropshot', 30: 'Snow Day (Hockey)',
  34: 'Official Tournament',
};

// ---------------------------------------------------------------------
// TEXTOS DOS BOTÕES (português e inglês)
// O idioma é escolhido na configuração de qualquer botão, no Ulanzi Studio.
// Para trocar uma frase, mude aqui: cada chave tem a versão pt e a versão en.
// ---------------------------------------------------------------------
const IDIOMAS = ['pt', 'en'];

const TEXTOS = {
  pt: {
    // Times
    azul: 'AZUL', laranja: 'LARANJA', timeAzul: 'Time Azul', timeLaranja: 'Time Laranja', umTime: 'um time',
    time0: 'TIME 0', time1: 'TIME 1', gols: 'GOLS',
    // Títulos dos botões
    tPlacar: 'PLACAR', tTempo: 'TEMPO', tMeusStats: 'MEUS STATS', tBoost: 'BOOST', tFeed: 'FEED AO VIVO',
    tPlacarAzul: 'PLACAR AZUL', tPlacarLaranja: 'PLACAR LARANJA', tBoostAzul: 'BOOST AZUL', tBoostLaranja: 'BOOST LARANJA',
    tDefesas: 'DEFESAS', tHistorico: 'HIST. DEFESAS', tBola: 'BOLA', tRocketLeague: 'ROCKET LEAGUE', tProrrogacao: 'PRORROGAÇÃO',
    // Tempo
    emAndamento: 'EM ANDAMENTO', encerrada: 'PARTIDA ENCERRADA', replayGol: 'REPLAY DE GOL', arena: 'Arena',
    bolaKmh: (n) => 'BOLA ' + n + ' km/h', partidaAoVivo: 'Partida ao Vivo', playlistN: (n) => 'Playlist #' + n,
    // Meus stats
    pontos: 'PONTOS', lblGol: 'GOL', lblAss: 'ASS', lblDef: 'DEF', lblChu: 'CHU', lblToq: 'TOQ', lblDem: 'DEM',
    // Boost
    semDadosBoost: 'SEM DADOS DE BOOST', boostSo1: 'o jogo só envia em', boostSo2: 'modo espectador',
    supersonico: 'SUPERSÔNICO', usandoBoost: 'USANDO BOOST', parado: 'PARADO',
    semJogadores: 'SEM JOGADORES', indisponivel: 'INDISPONÍVEL',
    equipeSo1: 'O jogo só envia o boost', equipeSo2: 'de jogadores', equipeSo3: 'na mesma equipe',
    mediaEquipe: 'MÉDIA DA EQUIPE', mediaParcial: (x, y) => 'MÉDIA · ' + x + ' DE ' + y,
    // Feed
    feedVazio1: 'Aguardando eventos', feedVazio2: 'da partida', feedVazio3: '(gols, toques, fim de jogo)',
    evToque: (n) => 'Toque: ' + n, evGol: (n) => 'GOL: ' + n, evDefesa: (n) => 'Defesa: ' + n,
    evDefesaEpica: (n) => 'Defesa épica: ' + n, evFim: (q) => 'Fim: ' + q, fimDeJogo: 'Fim de jogo',
    // Avisos grandes
    toastGol: 'GOL!', toastFim: 'FIM DE PARTIDA', toastVel: (v) => ' a ' + v + ' km/h', toastVitoria: (t) => 'Vitória do ' + t,
    toastDefesa: 'DEFESA!', toastDefesaEpica: 'DEFESA ÉPICA!',
    // Defesas
    ultimaDefesa: 'ÚLTIMA DEFESA', nenhumaAinda: 'nenhuma ainda', semDefesas1: 'Nenhuma defesa', semDefesas2: 'registrada ainda',
    // Bola
    kmh: 'KM/H', maxBola: (n) => 'MÁX ' + n,
    // Botões de uma estatística sua (título no topo, nome da estatística no painel)
    tStatPontos: 'MEUS PONTOS', tStatGols: 'MEUS GOLS', tStatAssist: 'MINHAS ASSIST.', tStatChutes: 'MEUS CHUTES',
    tStatDefesas: 'MINHAS DEFESAS', tStatToques: 'MEUS TOQUES', tStatDemos: 'MINHAS DEMOS',
    rotPontos: 'PONTOS', rotGols: 'GOLS', rotAssist: 'ASSISTÊNCIAS', rotChutes: 'CHUTES AO GOL',
    rotDefesas: 'DEFESAS', rotToques: 'TOQUES NA BOLA', rotDemos: 'DEMOLIÇÕES',
    statEquipe: (n) => 'EQUIPE ' + n, statLider: 'LÍDER',
    // Telas de espera / erro
    desconectado: 'DESCONECTADO', abraJogo: 'Abra o Rocket League', conectado: 'CONECTADO', aguardando: 'AGUARDANDO PARTIDA',
    statsDesconexao: (a, f, c) => 'aberturas ' + a + ' | fechou ' + f + (c !== '' ? ' (cód. ' + c + ')' : ''),
    quadrosRecebidos: (n) => 'quadros recebidos: ' + n,
    quadrosPacotes: (q, p) => 'quadros ' + q + ' | pacotes ' + p,
    abriuFechou: (a, f, r) => 'abriu ' + a + 'x | fechou ' + f + 'x | reinic. ' + r,
    tipoTam: (tp, tam) => 'tipo: ' + (tp || '(nada)') + ' | tam: ' + tam,
    semMensagens: 'sem mensagens ainda', parseErro: (e) => 'parse: ' + e, erroPrefixo: (e) => 'erro: ' + e,
    erroTitulo: 'ERRO', desconhecido: 'desconhecido',
    semJogador: 'SEM JOGADOR', semJog1: 'Digite seu nome na', semJog2: 'config do botão no', semJog3: 'Ulanzi Studio',
    jogador: 'Jogador',
  },
  en: {
    azul: 'BLUE', laranja: 'ORANGE', timeAzul: 'Blue Team', timeLaranja: 'Orange Team', umTime: 'a team',
    time0: 'TEAM 0', time1: 'TEAM 1', gols: 'GOALS',
    tPlacar: 'SCORE', tTempo: 'TIME', tMeusStats: 'MY STATS', tBoost: 'BOOST', tFeed: 'LIVE FEED',
    tPlacarAzul: 'BLUE SCORE', tPlacarLaranja: 'ORANGE SCORE', tBoostAzul: 'BLUE BOOST', tBoostLaranja: 'ORANGE BOOST',
    tDefesas: 'SAVES', tHistorico: 'SAVE HISTORY', tBola: 'BALL', tRocketLeague: 'ROCKET LEAGUE', tProrrogacao: 'OVERTIME',
    emAndamento: 'IN PROGRESS', encerrada: 'MATCH ENDED', replayGol: 'GOAL REPLAY', arena: 'Arena',
    bolaKmh: (n) => 'BALL ' + n + ' km/h', partidaAoVivo: 'Live Match', playlistN: (n) => 'Playlist #' + n,
    pontos: 'POINTS', lblGol: 'GOAL', lblAss: 'AST', lblDef: 'SAV', lblChu: 'SHT', lblToq: 'TCH', lblDem: 'DEM',
    semDadosBoost: 'NO BOOST DATA', boostSo1: 'the game only sends it in', boostSo2: 'spectator mode',
    supersonico: 'SUPERSONIC', usandoBoost: 'BOOSTING', parado: 'IDLE',
    semJogadores: 'NO PLAYERS', indisponivel: 'UNAVAILABLE',
    equipeSo1: 'The game only sends boost', equipeSo2: 'of players', equipeSo3: 'on the same team',
    mediaEquipe: 'TEAM AVERAGE', mediaParcial: (x, y) => 'AVG · ' + x + ' OF ' + y,
    feedVazio1: 'Waiting for events', feedVazio2: 'from the match', feedVazio3: '(goals, touches, match end)',
    evToque: (n) => 'Touch: ' + n, evGol: (n) => 'GOAL: ' + n, evDefesa: (n) => 'Save: ' + n,
    evDefesaEpica: (n) => 'Epic save: ' + n, evFim: (q) => 'End: ' + q, fimDeJogo: 'Game over',
    toastGol: 'GOAL!', toastFim: 'MATCH OVER', toastVel: (v) => ' at ' + v + ' km/h', toastVitoria: (t) => t + ' wins',
    toastDefesa: 'SAVE!', toastDefesaEpica: 'EPIC SAVE!',
    ultimaDefesa: 'LAST SAVE', nenhumaAinda: 'none yet', semDefesas1: 'No saves', semDefesas2: 'recorded yet',
    kmh: 'KM/H', maxBola: (n) => 'MAX ' + n,
    tStatPontos: 'MY POINTS', tStatGols: 'MY GOALS', tStatAssist: 'MY ASSISTS', tStatChutes: 'MY SHOTS',
    tStatDefesas: 'MY SAVES', tStatToques: 'MY TOUCHES', tStatDemos: 'MY DEMOS',
    rotPontos: 'POINTS', rotGols: 'GOALS', rotAssist: 'ASSISTS', rotChutes: 'SHOTS ON GOAL',
    rotDefesas: 'SAVES', rotToques: 'BALL TOUCHES', rotDemos: 'DEMOLITIONS',
    statEquipe: (n) => 'TEAM ' + n, statLider: 'TOP',
    desconectado: 'DISCONNECTED', abraJogo: 'Open Rocket League', conectado: 'CONNECTED', aguardando: 'WAITING FOR MATCH',
    statsDesconexao: (a, f, c) => 'opened ' + a + ' | closed ' + f + (c !== '' ? ' (code ' + c + ')' : ''),
    quadrosRecebidos: (n) => 'frames received: ' + n,
    quadrosPacotes: (q, p) => 'frames ' + q + ' | packets ' + p,
    abriuFechou: (a, f, r) => 'opened ' + a + 'x | closed ' + f + 'x | restarts ' + r,
    tipoTam: (tp, tam) => 'type: ' + (tp === 'texto' ? 'text' : tp || '(none)') + ' | size: ' + tam,
    semMensagens: 'no messages yet', parseErro: (e) => 'parse: ' + e, erroPrefixo: (e) => 'error: ' + e,
    erroTitulo: 'ERROR', desconhecido: 'unknown',
    semJogador: 'NO PLAYER', semJog1: 'Type your name in', semJog2: 'the button settings in', semJog3: 'Ulanzi Studio',
    jogador: 'Player',
  },
};

// tr('chave', ...) devolve o texto no idioma escolhido (se faltar, usa o português)
function tr(chave, a, b, c) {
  const dic = TEXTOS[dados.idioma] || TEXTOS.pt;
  const valor = chave in dic ? dic[chave] : TEXTOS.pt[chave];
  return typeof valor === 'function' ? valor(a, b, c) : valor;
}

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

  // --- Idioma dos botões (escolhido na configuração, no Ulanzi Studio) ---
  idioma: 'pt',        // 'pt' ou 'en'
  idiomaEm: 0,         // quando o idioma foi escolhido (o mais recente vale)

  // --- Defesas: histórico (mais nova primeiro) ---
  historicoDefesas: [],

  // --- Bola em tempo real ---
  bolaMax: 0,          // maior velocidade da bola na partida (km/h)
  bolaTime: null,      // time que tocou por último na bola (0 azul, 1 laranja)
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
      if (jogo.Ball && jogo.Ball.Speed !== undefined) {
        dados.bolaKmh = jogo.Ball.Speed * UU_PARA_KMH;
        if (dados.bolaKmh > dados.bolaMax) dados.bolaMax = dados.bolaKmh;
      }
      if (jogo.Ball && (jogo.Ball.TeamNum === 0 || jogo.Ball.TeamNum === 1)) dados.bolaTime = jogo.Ball.TeamNum;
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
      dados.bolaMax = 0;
      resetarDefesas();
      break;

    case 'BallHit': {
      const quem = d.Players && d.Players[0] ? d.Players[0] : null;
      const vel = d.Ball && d.Ball.PostHitSpeed ? d.Ball.PostHitSpeed * UU_PARA_KMH : null;
      if (vel !== null) {
        dados.bolaKmh = vel;
        if (vel > dados.bolaMax) dados.bolaMax = vel;
      }
      if (quem) {
        // Toques são muito frequentes: o novo substitui o toque anterior no topo do feed
        adicionarEvento('Toque: ' + quem.Name, corDoTime(quem.TeamNum), 'toque', { nome: quem.Name });
      }
      break;
    }

    case 'GoalScored': {
      const autor = d.Scorer || {};
      const nome = autor.Name || tr('jogador');
      const uu = d.GoalSpeed || d.BallSpeed || (d.Ball && d.Ball.Speed);
      const velKmh = uu ? Math.round(uu * UU_PARA_KMH) : null;
      adicionarEvento('GOL: ' + nome, corDoTime(autor.TeamNum), 'gol', { nome });
      if (!dados.replay) {
        mostrarToast('gol', nome, autor.TeamNum, velKmh);
      }
      break;
    }

    case 'StatfeedEvent': {
      // Defesa, demolição, assistência, etc.
      const alvo = d.MainTarget || {};
      const rotulo = String(d.EventName || '') + ' ' + String(d.Type || '');
      if (/save|defesa/i.test(rotulo)) {
        // Defesa (ou defesa épica): vai para o botão "Defesas" e para o feed
        registrarDefesa(alvo.Name || tr('jogador'), alvo.TeamNum, /epic|épic/i.test(rotulo), 'evento');
        break;
      }
      adicionarEvento((d.Type || d.EventName || 'Evento') + ': ' + (alvo.Name || ''), corDoTime(alvo.TeamNum), 'stat');
      break;
    }

    case 'MatchEnded': {
      const venceu = d.WinnerTeamNum !== undefined ? d.WinnerTeamNum : d.Winner;
      const quem = venceu === 0 ? 'Time Azul' : venceu === 1 ? 'Time Laranja' : 'Fim de jogo';
      dados.temVencedor = true;
      adicionarEvento('Fim: ' + quem, corDoTime(venceu), 'fim', { time: venceu });
      mostrarToast('fim', '', venceu, null);
      break;
    }

    case 'MatchDestroyed': // saiu da partida
      dados.partidaAtiva = false;
      dados.jogadores = [];
      dados.times = [];
      dados.segundos = null;
      dados.alvo = null;
      dados.temVencedor = false;
      dados.bolaKmh = null;
      dados.bolaMax = 0;
      resetarDefesas();
      break;
  }
}

// O feed guarda os dados do evento (não só o texto) para poder escrever
// na língua escolhida, mesmo se você trocar o idioma no meio da partida.
function adicionarEvento(texto, cor, tipo, extra) {
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const novo = { texto, cor, tipo, hora, extra };
  if (tipo === 'toque' && dados.eventos[0] && dados.eventos[0].tipo === 'toque') {
    dados.eventos[0] = novo; // substitui o toque anterior
  } else {
    dados.eventos.unshift(novo);
  }
  dados.eventos = dados.eventos.slice(0, 5); // guarda só os 5 mais novos
}

function nomeDoVencedor(venceu) {
  if (venceu === 0) return tr('timeAzul');
  if (venceu === 1) return tr('timeLaranja');
  return tr('fimDeJogo');
}

function textoDoEvento(e) {
  const x = e.extra;
  if (!x) return e.texto; // eventos do próprio jogo (Statfeed) já vêm escritos
  switch (e.tipo) {
    case 'toque': return tr('evToque', x.nome);
    case 'gol': return tr('evGol', x.nome);
    case 'defesa': return tr(x.epica ? 'evDefesaEpica' : 'evDefesa', x.nome);
    case 'fim': return tr('evFim', nomeDoVencedor(x.time));
    default: return e.texto;
  }
}

// Aviso grande que aparece por 4,5 segundos (como o banner do dashboard)
// tipo: 'gol' ou 'fim'. O texto é montado na hora de desenhar (montarToast).
function mostrarToast(tipo, nome, numeroDoTime, velKmh) {
  dados.toast = { tipo, nome, time: numeroDoTime, vel: velKmh, ate: Date.now() + 4500 };
  setTimeout(pedirRedesenho, 4700); // redesenha quando o aviso expirar
}

function montarToast(t) {
  if (t.tipo === 'gol') {
    return { titulo: tr('toastGol'), sub: t.nome, sub2: nomeDoTime(t.time) + (t.vel ? tr('toastVel', t.vel) : ''), time: t.time };
  }
  if (t.tipo === 'fim') {
    const temVencedor = t.time === 0 || t.time === 1;
    return { titulo: tr('toastFim'), sub: temVencedor ? tr('toastVitoria', nomeDoVencedor(t.time)) : nomeDoVencedor(t.time), sub2: '', time: t.time };
  }
  return t; // já está pronto (usado pelo aviso de defesa)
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
  if (numeroDoTime === 0) return tr('timeAzul');
  if (numeroDoTime === 1) return tr('timeLaranja');
  return tr('umTime');
}

// ---------------------------------------------------------------------
// DEFESAS
// Duas fontes avisam de uma defesa, e usamos as duas para não perder nenhuma:
//   a) o evento "StatfeedEvent" do jogo (diz também se foi defesa épica)
//   b) o contador "Saves" de cada jogador, que sobe quando ele defende
// Se as duas chegarem para a mesma defesa, contamos uma vez só.
// ---------------------------------------------------------------------
// origem: 'contador' (o "Saves" do jogador subiu) ou 'evento' (StatfeedEvent do jogo).
// Cada defesa real é avisada pelas duas fontes; juntamos o par (para não contar duas vezes),
// mas duas defesas seguidas do mesmo jogador continuam sendo duas.
function registrarDefesa(nome, numeroDoTime, epica, origem) {
  const agora = Date.now();

  // Já existe uma defesa recente desse jogador, avisada só pela OUTRA fonte? Então é a mesma defesa.
  const pendentes = dados.historicoDefesas.filter((e) => e.nome === nome && agora - e.quando < 2500 && !e.origens[origem]);
  if (pendentes.length > 0) {
    const entrada = pendentes[pendentes.length - 1]; // a mais antiga ainda sem par
    entrada.origens[origem] = true;
    if (epica && !entrada.epica) {
      entrada.epica = true; // o evento sabe se foi defesa épica
      if (dados.defesaToast && dados.defesaToast.entrada === entrada) dados.defesaToast.epica = true;
    }
    return;
  }

  // Defesa nova. Guardamos o relógio da partida naquele momento para o histórico.
  const entrada = { nome, time: numeroDoTime, epica: !!epica, relogio: formatarTempo(dados.segundos), quando: agora, origens: { [origem]: true } };
  dados.ultimaDefesa = entrada;
  dados.historicoDefesas.unshift(entrada);
  dados.historicoDefesas = dados.historicoDefesas.slice(0, 50);
  adicionarEvento((epica ? 'Defesa épica: ' : 'Defesa: ') + nome, corDoTime(numeroDoTime), 'defesa', { nome, epica: !!epica });
  if (!dados.replay) {
    dados.defesaToast = { nome, time: numeroDoTime, epica: !!epica, ate: agora + 4500, entrada };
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
      registrarDefesa(p.Name, p.TeamNum, false, 'contador');
    }
  }
  dados.savesPorJogador = atual;
}

// Zera tudo das defesas (nova partida ou saída da partida)
function resetarDefesas() {
  dados.savesPorJogador = {};
  dados.ultimaDefesa = null;
  dados.defesaToast = null;
  dados.historicoDefesas = [];
  for (const contexto in ACTIONS) ACTIONS[contexto].pagina = 0; // botões Defesas voltam ao resumo
}

const DEFESAS_POR_PAGINA = 5;
const TEMPO_HISTORICO_MS = 10000; // o histórico volta ao resumo depois de 10s sem toque
function totalPaginasDefesas() {
  return Math.max(1, Math.ceil(dados.historicoDefesas.length / DEFESAS_POR_PAGINA));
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

// Nome do time. Os nomes padrão do jogo (Azul/Blue, Laranja/Orange) saem no idioma escolhido;
// um nome personalizado (por exemplo de torneio) é mantido como o jogo mandou.
function nomeDoTimeNaPartida(numeroDoTime) {
  const t = dados.times.find((x) => x.TeamNum === numeroDoTime) || dados.times[numeroDoTime];
  const bruto = String((t && t.Name) || '');
  const padrao = numeroDoTime === 0 ? /^(azul|blue)$/i : /^(laranja|orange)$/i;
  if (!bruto || padrao.test(bruto)) return tr(numeroDoTime === 0 ? 'azul' : 'laranja');
  return bruto.toUpperCase();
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
  const lista = dados.idioma === 'en' ? PLAYLISTS_EN : PLAYLISTS;
  return lista[dados.playlistId] || (dados.playlistId ? tr('playlistN', dados.playlistId) : tr('partidaAoVivo'));
}

function nomeDaArena() {
  const bruto = String(dados.arena || '').toLowerCase();
  const lista = dados.idioma === 'en' ? ARENAS_EN : ARENAS;
  if (lista[bruto]) return lista[bruto];
  return dados.arena ? String(dados.arena).replace(/_p$/i, '').replace(/_/g, ' ') : tr('arena');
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
    texto(ctx, tr('desconectado'), 72, 44, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 17, cor: COR.rosa, espaco: 1, brilho: 'rgba(244,63,94,0.5)' });
    texto(ctx, tr('abraJogo'), 72, 68, { tamanho: 12, cor: COR.cinzaClaro });
    texto(ctx, dados.urlAtual, 72, 88, { tamanho: 10, cor: COR.cinzaEscuro, peso: 500 });
    texto(ctx, tr('statsDesconexao', dados.aberturas, dados.fechamentos, dados.ultimoCodigo), 72, 108, mini);
    texto(ctx, tr('quadrosRecebidos', dados.quadros), 72, 121, mini);
    if (dados.erro) texto(ctx, tr('erroPrefixo', dados.erro), 72, 134, { tamanho: 8, cor: COR.rosa, peso: 500, largura: 132 });
  } else {
    texto(ctx, tr('conectado'), 72, 31, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 14, cor: COR.verde, espaco: 1, brilho: 'rgba(52,211,153,0.5)' });
    texto(ctx, tr('aguardando'), 72, 47, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 13, cor: COR.ambar, espaco: 0.5, largura: 132 });
    texto(ctx, tr('quadrosPacotes', dados.quadros, dados.pacotes), 72, 63, mini);
    texto(ctx, tr('abriuFechou', dados.aberturas, dados.fechamentos, dados.reinicios), 72, 75, mini);
    texto(ctx, tr('tipoTam', dados.tipoDado, dados.ultimoTam), 72, 87, mini);
    // Começo da última mensagem, em 3 linhas
    const bruto = dados.ultimoBruto || tr('semMensagens');
    for (let i = 0; i < 3; i++) {
      const linha = bruto.slice(i * 26, (i + 1) * 26);
      if (linha) texto(ctx, linha, 6, 100 + i * 10, { tamanho: 8, cor: COR.cinza, peso: 500, alinhar: 'left', largura: 134 });
    }
    const problema = dados.erroParse ? tr('parseErro', dados.erroParse) : dados.erro ? tr('erroPrefixo', dados.erro) : '';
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
  texto(ctx, tr('erroTitulo'), 72, 44, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 20, cor: COR.rosa, espaco: 1 });
  const msg = String(dados.erro || tr('desconhecido'));
  for (let i = 0; i < 4; i++) {
    const linha = msg.slice(i * 22, (i + 1) * 22);
    if (linha) texto(ctx, linha, 72, 72 + i * 14, { tamanho: 10, cor: COR.cinzaClaro, peso: 500, largura: 128 });
  }
}

// ----- Tela quando não achamos o seu jogador -----
function desenharSemJogador(ctx, titulo) {
  fundoBase(ctx);
  cabecalho(ctx, titulo);
  texto(ctx, tr('semJogador'), 72, 52, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 17, cor: COR.ambar, espaco: 1 });
  texto(ctx, tr('semJog1'), 72, 82, { tamanho: 11, cor: COR.cinzaClaro });
  texto(ctx, tr('semJog2'), 72, 98, { tamanho: 11, cor: COR.cinzaClaro });
  texto(ctx, tr('semJog3'), 72, 114, { tamanho: 11, cor: COR.cinzaClaro });
}

// ----- Aviso grande de GOL / FIM DE PARTIDA -----
function desenharToast(ctx, t) {
  t = montarToast(t); // escreve os textos no idioma escolhido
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
  cabecalho(ctx, tr(azul ? 'tPlacarAzul' : 'tPlacarLaranja'), { cor });
  painel(ctx, 8, 28, 128, 92, {
    raio: 16,
    brilho: azul ? 'rgba(14,165,233,0.35)' : 'rgba(249,115,22,0.35)',
    borda: azul ? 'rgba(56,189,248,0.50)' : 'rgba(251,146,60,0.50)',
  });
  texto(ctx, tr('gols'), 72, 42, { fonte: FONTE_DISPLAY, tamanho: 9, cor, espaco: 2, peso: 700 });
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
  cabecalho(ctx, tr(azul ? 'tBoostAzul' : 'tBoostLaranja'), { cor });

  const equipe = dados.jogadores.filter((p) => p.TeamNum === n).slice(0, 4);
  const comBoost = equipe.filter((p) => typeof p.Boost === 'number');

  if (comBoost.length === 0) {
    texto(ctx, tr(equipe.length === 0 ? 'semJogadores' : 'indisponivel'), 72, 52, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 16, cor: COR.ambar, espaco: 1 });
    texto(ctx, tr('equipeSo1'), 72, 82, { tamanho: 10, cor: COR.cinzaClaro, peso: 500 });
    texto(ctx, tr('equipeSo2'), 72, 96, { tamanho: 10, cor: COR.cinzaClaro, peso: 500 });
    texto(ctx, tr('equipeSo3'), 72, 110, { tamanho: 10, cor: COR.cinzaClaro, peso: 500 });
    return;
  }

  const media = Math.round(comBoost.reduce((soma, p) => soma + p.Boost, 0) / comBoost.length);
  const completo = comBoost.length === equipe.length;
  const corMedia = media > 30 ? COR.ambar : COR.rosaForte;

  texto(ctx, media + '%', 72, 46, {
    fonte: FONTE_DISPLAY, peso: 700, tamanho: 34, cor: corMedia, largura: 100,
    brilho: media > 30 ? 'rgba(251,191,36,0.55)' : 'rgba(244,63,94,0.55)',
  });
  texto(ctx, completo ? tr('mediaEquipe') : tr('mediaParcial', comBoost.length, equipe.length), 72, 66, {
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
// Ao apertar o botão, ele mostra o histórico (veja desenharHistoricoDefesas).
function desenharDefesas(ctx, botao) {
  const aviso = defesaToastAtivo();
  if (aviso) {
    return desenharToast(ctx, {
      titulo: tr(aviso.epica ? 'toastDefesaEpica' : 'toastDefesa'),
      sub: aviso.nome,
      sub2: nomeDoTime(aviso.time),
      time: aviso.time,
    });
  }

  // Botão apertado: mostra a página do histórico em que ele está (0 = resumo)
  const pagina = botao && botao.pagina > 0 ? Math.min(botao.pagina, totalPaginasDefesas()) : 0;
  if (pagina > 0) return desenharHistoricoDefesas(ctx, pagina);

  fundoBase(ctx);
  cabecalho(ctx, tr('tDefesas'));

  painel(ctx, 7, 28, 62, 66, { brilho: 'rgba(14,165,233,0.35)', borda: 'rgba(56,189,248,0.50)' });
  texto(ctx, tr('azul'), 38, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.azul, espaco: 1.5, peso: 700 });
  texto(ctx, defesasDoTime(0), 38, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 36, cor: COR.azul, brilho: 'rgba(56,189,248,0.7)', largura: 54 });

  painel(ctx, 75, 28, 62, 66, { brilho: 'rgba(249,115,22,0.35)', borda: 'rgba(251,146,60,0.50)' });
  texto(ctx, tr('laranja'), 106, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.laranja, espaco: 1.5, peso: 700 });
  texto(ctx, defesasDoTime(1), 106, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 36, cor: COR.laranja, brilho: 'rgba(251,146,60,0.7)', largura: 54 });

  texto(ctx, tr('ultimaDefesa'), 72, 109, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.cinza, espaco: 1.5, peso: 600 });
  const ultima = dados.ultimaDefesa;
  if (ultima) {
    texto(ctx, (ultima.epica ? '★ ' : '') + cortar(ultima.nome, 16), 72, 126, { tamanho: 13, cor: corDoTime(ultima.time), peso: 600, largura: 128 });
  } else {
    texto(ctx, tr('nenhumaAinda'), 72, 126, { tamanho: 11, cor: COR.cinzaEscuro, peso: 500 });
  }
}

// ----- Histórico de defesas (aparece ao apertar o botão) -----
// Cada linha: cor do time + nome de quem defendeu + relógio da partida naquele momento.
// Apertar de novo vai para a próxima página; depois da última, volta ao resumo.
function desenharHistoricoDefesas(ctx, pagina) {
  fundoBase(ctx);
  cabecalho(ctx, tr('tHistorico'), { cor: COR.ambar });

  const lista = dados.historicoDefesas.slice((pagina - 1) * DEFESAS_POR_PAGINA, pagina * DEFESAS_POR_PAGINA);
  if (lista.length === 0) {
    texto(ctx, tr('semDefesas1'), 72, 62, { tamanho: 13, cor: COR.cinzaClaro, peso: 600 });
    texto(ctx, tr('semDefesas2'), 72, 82, { tamanho: 13, cor: COR.cinzaClaro, peso: 600 });
  }

  lista.forEach((e, i) => {
    const y = 36 + i * 19;
    painel(ctx, 6, y - 9, 132, 17, { raio: 6, fundo: 'rgba(2, 6, 23, 0.55)', borda: null });
    ctx.fillStyle = corDoTime(e.time);
    caminhoArredondado(ctx, 8, y - 6, 3, 12, 1.5);
    ctx.fill();
    texto(ctx, (e.epica ? '★ ' : '') + cortar(e.nome, 14), 16, y, { tamanho: 11, cor: COR.branco, alinhar: 'left', largura: 80 });
    texto(ctx, e.relogio, 135, y, { tamanho: 9, cor: COR.cinzaEscuro, alinhar: 'right', peso: 500, largura: 32 });
  });

  texto(ctx, pagina + '/' + totalPaginasDefesas(), 72, 131, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 9, cor: COR.cinza, espaco: 1 });
}

// ----- Botões de UMA estatística sua: pontos, gols, assistências, chutes, defesas, toques, demolições -----
// Mostra o número do seu jogador em destaque, o total da sua equipe e a sua posição entre
// todos os jogadores da partida (★ LÍDER quando ninguém tem mais que você).
// Para criar outro botão assim, basta acrescentar uma linha em STATS_INDIVIDUAIS (e no manifest).
const STATS_INDIVIDUAIS = {
  points: { campo: 'Score', titulo: 'tStatPontos', rotulo: 'rotPontos' },
  goals: { campo: 'Goals', titulo: 'tStatGols', rotulo: 'rotGols' },
  assists: { campo: 'Assists', titulo: 'tStatAssist', rotulo: 'rotAssist' },
  shots: { campo: 'Shots', titulo: 'tStatChutes', rotulo: 'rotChutes' },
  mysaves: { campo: 'Saves', titulo: 'tStatDefesas', rotulo: 'rotDefesas' },
  touches: { campo: 'Touches', titulo: 'tStatToques', rotulo: 'rotToques' },
  demos: { campo: 'Demos', titulo: 'tStatDemos', rotulo: 'rotDemos' },
};

function desenharStat(ctx, def) {
  const eu = meuJogador();
  if (!eu) return desenharSemJogador(ctx, tr(def.titulo));

  const azul = eu.TeamNum !== 1;
  const cor = azul ? COR.azul : COR.laranja;
  const valorDe = (p) => Number(p[def.campo]) || 0;
  const valor = valorDe(eu);
  const totalEquipe = dados.jogadores.filter((p) => p.TeamNum === eu.TeamNum).reduce((soma, p) => soma + valorDe(p), 0);
  const aFrente = dados.jogadores.filter((p) => valorDe(p) > valor).length; // quantos têm mais que você
  const lider = valor > 0 && aFrente === 0;

  fundoBase(ctx);
  cabecalho(ctx, tr(def.titulo), { cor });
  painel(ctx, 8, 28, 128, 92, {
    raio: 16,
    brilho: azul ? 'rgba(14,165,233,0.35)' : 'rgba(249,115,22,0.35)',
    borda: azul ? 'rgba(56,189,248,0.50)' : 'rgba(251,146,60,0.50)',
  });
  texto(ctx, tr(def.rotulo), 72, 42, { fonte: FONTE_DISPLAY, tamanho: 9, cor, espaco: 2, peso: 700, largura: 116 });
  texto(ctx, valor, 72, 78, {
    fonte: FONTE_DISPLAY, peso: 700, tamanho: 64, cor, largura: 112,
    brilho: azul ? 'rgba(56,189,248,0.7)' : 'rgba(251,146,60,0.7)',
  });
  texto(ctx, cortar(eu.Name, 16), 72, 108, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 12, largura: 112 });

  texto(ctx, tr('statEquipe', totalEquipe), 10, 132, { tamanho: 10, cor: COR.cinza, peso: 600, alinhar: 'left', largura: 72 });
  texto(ctx, lider ? '★ ' + tr('statLider') : valor > 0 ? '#' + (aFrente + 1) : '--', 134, 132, {
    fonte: FONTE_DISPLAY, peso: 700, tamanho: 10, cor: lider ? COR.ambarClaro : COR.cinza, alinhar: 'right', espaco: 1, largura: 60,
  });
}

// A barra da velocidade da bola enche até este valor (km/h)
const ESCALA_BOLA_KMH = 140;

// ----- Cada tipo de botão tem sua função de desenho -----
const DESENHOS = {
  // ===== PLACAR =====
  score(ctx) {
    const toast = toastAtivo();
    if (toast) return desenharToast(ctx, toast);

    fundoBase(ctx);
    cabecalho(ctx, tr('tPlacar'));

    const azul = dados.times.find((t) => t.TeamNum === 0) || dados.times[0] || { Name: 'BLUE', Score: 0 };
    const laranja = dados.times.find((t) => t.TeamNum === 1) || dados.times[1] || { Name: 'ORANGE', Score: 0 };

    // Time azul (esquerda)
    painel(ctx, 7, 28, 62, 80, { brilho: 'rgba(14,165,233,0.35)', borda: 'rgba(56,189,248,0.50)' });
    texto(ctx, tr('time0'), 38, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.azul, espaco: 1.5, peso: 700 });
    texto(ctx, Number(azul.Score) || 0, 38, 68, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 46, cor: COR.azul, brilho: 'rgba(56,189,248,0.7)', largura: 54 });
    texto(ctx, nomeDoTimeNaPartida(0), 38, 96, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, largura: 54 });

    // Time laranja (direita)
    painel(ctx, 75, 28, 62, 80, { brilho: 'rgba(249,115,22,0.35)', borda: 'rgba(251,146,60,0.50)' });
    texto(ctx, tr('time1'), 106, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: COR.laranja, espaco: 1.5, peso: 700 });
    texto(ctx, Number(laranja.Score) || 0, 106, 68, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 46, cor: COR.laranja, brilho: 'rgba(251,146,60,0.7)', largura: 54 });
    texto(ctx, nomeDoTimeNaPartida(1), 106, 96, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, largura: 54 });

    texto(ctx, nomeDaPlaylist(), 72, 126, { tamanho: 10, cor: COR.cinza, peso: 500, largura: 128 });
  },

  // ===== TEMPO =====
  time(ctx) {
    fundoBase(ctx);
    cabecalho(ctx, tr(dados.overtime ? 'tProrrogacao' : 'tTempo'), { cor: dados.overtime ? COR.ambar : COR.cinza });

    painel(ctx, 10, 28, 124, 58, { fundo: 'rgba(2, 6, 23, 0.92)', borda: '#1e293b', raio: 14 });
    texto(ctx, formatarTempo(dados.segundos), 72, 58, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 44, espaco: 1,
      cor: dados.overtime ? COR.ambarClaro : COR.branco, largura: 112,
    });

    let status = tr('emAndamento');
    let corStatus = COR.azul;
    if (dados.temVencedor) { status = tr('encerrada'); corStatus = COR.verde; }
    else if (dados.replay) { status = tr('replayGol'); corStatus = COR.ambar; }
    texto(ctx, status, 72, 102, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, cor: corStatus, espaco: 1.5, largura: 128 });

    texto(ctx, nomeDaArena(), 72, 119, { tamanho: 10, cor: COR.cinzaClaro, peso: 500, largura: 128 });
    if (dados.bolaKmh !== null) {
      texto(ctx, tr('bolaKmh', Math.round(dados.bolaKmh)), 72, 133, { tamanho: 9, cor: COR.ambarClaro, peso: 600, espaco: 0.5 });
    }
  },

  // ===== MEUS STATS =====
  playerstats(ctx) {
    const eu = meuJogador();
    if (!eu) return desenharSemJogador(ctx, tr('tMeusStats'));

    fundoBase(ctx);
    cabecalho(ctx, tr('tMeusStats'));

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
    texto(ctx, tr('pontos'), 134, 62, { fonte: FONTE_DISPLAY, tamanho: 10, cor: COR.cinza, alinhar: 'right', espaco: 1.5, peso: 600 });

    const demos = eu.Demos !== undefined ? eu.Demos : 0;
    const itens = [
      [tr('lblGol'), eu.Goals || 0], [tr('lblAss'), eu.Assists || 0], [tr('lblDef'), eu.Saves || 0],
      [tr('lblChu'), eu.Shots || 0], [tr('lblToq'), eu.Touches || 0], [tr('lblDem'), demos],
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
    if (!eu) return desenharSemJogador(ctx, tr('tBoost'));

    fundoBase(ctx);
    cabecalho(ctx, tr('tBoost'));
    texto(ctx, cortar(eu.Name, 20), 72, 34, { tamanho: 12, cor: COR.cinzaClaro, largura: 124 });

    // O boost só vem quando o jogo envia o campo "Boost" para esse jogador
    if (typeof eu.Boost !== 'number') {
      texto(ctx, '--', 72, 72, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 44, cor: COR.cinzaEscuro });
      texto(ctx, tr('semDadosBoost'), 72, 108, { fonte: FONTE_DISPLAY, tamanho: 10, cor: COR.cinza, espaco: 1 });
      texto(ctx, tr('boostSo1'), 72, 124, { tamanho: 9, cor: COR.cinzaEscuro, peso: 500 });
      texto(ctx, tr('boostSo2'), 72, 135, { tamanho: 9, cor: COR.cinzaEscuro, peso: 500 });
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

    let rodape = tr('parado');
    let corRodape = COR.cinzaEscuro;
    if (eu.bSupersonic) { rodape = tr('supersonico'); corRodape = COR.azul; }
    else if (eu.bBoosting) { rodape = tr('usandoBoost'); corRodape = COR.ambarClaro; }
    texto(ctx, rodape, 72, 128, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 10, cor: corRodape, espaco: 1.5 });
  },

  // ===== EVENTOS (feed ao vivo) =====
  events(ctx) {
    fundoBase(ctx);
    cabecalho(ctx, tr('tFeed'), { ponto: true });

    if (dados.eventos.length === 0) {
      texto(ctx, tr('feedVazio1'), 72, 62, { tamanho: 12, cor: COR.cinzaClaro });
      texto(ctx, tr('feedVazio2'), 72, 80, { tamanho: 12, cor: COR.cinzaClaro });
      texto(ctx, tr('feedVazio3'), 72, 104, { tamanho: 9, cor: COR.cinzaEscuro, peso: 500 });
      return;
    }

    dados.eventos.forEach((e, i) => {
      const y = 38 + i * 21;
      painel(ctx, 6, y - 10, 132, 19, { raio: 6, fundo: 'rgba(2, 6, 23, 0.55)', borda: null });
      ctx.fillStyle = e.cor;
      caminhoArredondado(ctx, 8, y - 7, 3, 13, 1.5);
      ctx.fill();
      texto(ctx, textoDoEvento(e), 16, y, { tamanho: 11, cor: COR.branco, alinhar: 'left', largura: 84 });
      texto(ctx, e.hora, 135, y, { tamanho: 8, cor: COR.cinzaEscuro, alinhar: 'right', peso: 500 });
    });
  },

  // ===== NOVOS BOTÕES =====
  scoreblue(ctx) { desenharPlacarTime(ctx, 0); },
  scoreorange(ctx) { desenharPlacarTime(ctx, 1); },
  boostblue(ctx) { desenharBoostTime(ctx, 0); },
  boostorange(ctx) { desenharBoostTime(ctx, 1); },
  saves(ctx, botao) { desenharDefesas(ctx, botao); },

  // ===== VELOCIDADE DA BOLA (tempo real) =====
  ballspeed(ctx) {
    fundoBase(ctx);
    cabecalho(ctx, tr('tBola'));

    const v = dados.bolaKmh === null ? 0 : Math.round(dados.bolaKmh);
    const maximo = Math.round(dados.bolaMax);
    // A cor segue o último time que tocou na bola (sem toque ainda = branco)
    const cor = dados.bolaTime === 0 ? COR.azul : dados.bolaTime === 1 ? COR.laranja : COR.branco;
    const brilho = dados.bolaTime === 0 ? 'rgba(56,189,248,0.6)' : dados.bolaTime === 1 ? 'rgba(251,146,60,0.6)' : 'rgba(248,250,252,0.35)';

    texto(ctx, v, 72, 58, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 58, cor, brilho, largura: 124 });
    texto(ctx, tr('kmh'), 72, 88, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 11, cor: COR.cinza, espaco: 2 });

    // Barra de velocidade (0 até ESCALA_BOLA_KMH) com um marcador no máximo da partida
    painel(ctx, 12, 101, 120, 10, { raio: 5, fundo: '#1e293b', borda: null });
    const largura = 120 * Math.min(1, v / ESCALA_BOLA_KMH);
    if (largura > 0) {
      ctx.save();
      ctx.shadowColor = cor;
      ctx.shadowBlur = 7;
      caminhoArredondado(ctx, 12, 101, Math.max(largura, 6), 10, 5);
      ctx.fillStyle = cor;
      ctx.fill();
      ctx.restore();
    }
    if (maximo > 0) {
      ctx.fillStyle = COR.ambarClaro;
      ctx.fillRect(12 + 120 * Math.min(1, maximo / ESCALA_BOLA_KMH) - 1, 98, 2, 16);
    }

    texto(ctx, tr('maxBola', maximo), 10, 128, { tamanho: 10, cor: COR.ambarClaro, peso: 600, alinhar: 'left', largura: 66 });
    if (dados.bolaTime === 0 || dados.bolaTime === 1) {
      texto(ctx, tr(dados.bolaTime === 0 ? 'azul' : 'laranja'), 134, 128, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 10, cor, alinhar: 'right', espaco: 1, largura: 60 });
    }
  },
};

// ---------------------------------------------------------------------
// CLASSE DO BOTÃO: cada botão colocado no Ulanzi vira um desses objetos
// ---------------------------------------------------------------------
const ACTIONS = {};

// Título mostrado no topo de cada botão (na tela de espera)
const CHAVES_TITULO = {
  score: 'tPlacar', time: 'tTempo', playerstats: 'tMeusStats', boost: 'tBoost', events: 'tFeed',
  scoreblue: 'tPlacarAzul', scoreorange: 'tPlacarLaranja',
  boostblue: 'tBoostAzul', boostorange: 'tBoostLaranja', saves: 'tDefesas', ballspeed: 'tBola',
};
function tituloDoBotao(tipo) {
  return tr(CHAVES_TITULO[tipo] || 'tRocketLeague');
}

// Registra os botões de estatística pessoal (um desenho e um título para cada)
for (const tipo of Object.keys(STATS_INDIVIDUAIS)) {
  const def = STATS_INDIVIDUAIS[tipo];
  DESENHOS[tipo] = (ctx) => desenharStat(ctx, def);
  CHAVES_TITULO[tipo] = def.titulo;
}

class RocketLeagueButton {
  constructor(context, actionType) {
    this.context = context;
    this.actionType = actionType;
    this.ultimaImagem = ''; // para não reenviar a mesma imagem à toa
    this.pagina = 0;        // botão Defesas: 0 = resumo, 1... = páginas do histórico
    this.paginaAte = 0;     // até quando a página do histórico fica aberta
  }

  // Chamado quando você aperta o botão (só o botão Defesas reage).
  // 1º toque: histórico (página 1) -> próximos toques: próximas páginas -> depois volta ao resumo.
  // Se ninguém tocar por 10 segundos, volta sozinho ao resumo.
  aoApertar() {
    if (this.actionType !== 'saves') return;
    if (this.pagina === 0) this.pagina = 1;
    else if (this.pagina < totalPaginasDefesas()) this.pagina++;
    else this.pagina = 0;

    this.paginaAte = Date.now() + TEMPO_HISTORICO_MS;
    if (this.pagina > 0) setTimeout(() => this.voltarAoResumo(), TEMPO_HISTORICO_MS + 100);
    this.draw(); // responde na hora ao toque
  }

  voltarAoResumo() {
    if (this.pagina > 0 && Date.now() >= this.paginaAte) {
      this.pagina = 0;
      this.draw();
    }
  }

  draw() {
    const canvas = document.createElement('canvas');
    canvas.width = TAMANHO;
    canvas.height = TAMANHO;
    const ctx = canvas.getContext('2d');

    const desenhar = DESENHOS[this.actionType];
    const titulo = tituloDoBotao(this.actionType);
    let canvasFinal = canvas;

    try {
      if (!desenhar || !dados.partidaAtiva) {
        desenharEspera(ctx, titulo);
      } else {
        desenhar(ctx, this);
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

// Parâmetros completos de cada botão, como o Studio os guardou (usados para repassar o idioma)
const paramsPorBotao = {};

// emTempoReal = true quando a mudança veio da tela de configuração agora (não na abertura do Studio)
function aplicarParametros(context, param, emTempoReal) {
  if (!param || typeof param !== 'object') return;
  paramsPorBotao[context] = param;
  let idioma = IDIOMAS.includes(param.language) ? param.language : '';
  let idiomaEm = idioma ? Number(param.languageAt) || 0 : 0; // quando o idioma foi escolhido
  // Uma tela de configuração desatualizada (ou um valor inválido) não apaga um idioma mais recente
  const anterior = configsPorBotao[context];
  if (anterior && anterior.idioma && anterior.idiomaEm > idiomaEm) {
    idioma = anterior.idioma;
    idiomaEm = anterior.idiomaEm;
  }
  configsPorBotao[context] = {
    nome: String(param.playerName || '').trim(),
    idioma,
    idiomaEm,
    quando: Date.now(),
  };
  const idiomaEmAntes = dados.idiomaEm;
  recalcularConfiguracao();
  // Idioma novo escolhido agora: grava também nos outros botões, para não se perder
  // se você remover o botão onde escolheu.
  if (emTempoReal && dados.idiomaEm > idiomaEmAntes) repassarIdioma(context);
}

function recalcularConfiguracao() {
  let melhor = null;
  let melhorIdioma = null;
  for (const ctx in configsPorBotao) {
    const c = configsPorBotao[ctx];
    // vale o último nome digitado em qualquer botão
    if (c.nome && (!melhor || c.quando > melhor.quando)) melhor = c;
    // vale o idioma escolhido por último (pela data gravada junto com ele)
    if (c.idioma && c.idiomaEm > 0 && (!melhorIdioma || c.idiomaEm > melhorIdioma.idiomaEm)) melhorIdioma = c;
  }
  dados.nomeConfigurado = melhor ? melhor.nome : '';
  dados.idioma = melhorIdioma ? melhorIdioma.idioma : 'pt'; // nunca escolheu = português
  dados.idiomaEm = melhorIdioma ? melhorIdioma.idiomaEm : 0;

  pedirRedesenho();
}

// Grava o idioma escolhido em todos os outros botões do deck
function repassarIdioma(origem) {
  for (const ctx in ACTIONS) {
    if (ctx === origem) continue;
    const atual = paramsPorBotao[ctx] || {};
    if (atual.language === dados.idioma && Number(atual.languageAt) === dados.idiomaEm) continue;
    const novo = Object.assign({}, atual, { language: dados.idioma, languageAt: dados.idiomaEm });
    try {
      $UD.sendParamFromPlugin(novo, ctx);
      paramsPorBotao[ctx] = novo;
    } catch (erro) {
      registrarErro(erro);
    }
  }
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
  aplicarParametros(context, evt.param, false); // configurações já salvas nesse botão
  ACTIONS[context].draw();
});

// Chamado quando você muda algo na tela de configuração do botão
$UD.onParamFromApp((evt) => aplicarParametros(evt.context, evt.param, true));
$UD.onParamFromPlugin((evt) => aplicarParametros(evt.context, evt.param, true));

// Chamado quando você aperta um botão no deck
$UD.onRun((evt) => {
  const botao = ACTIONS[evt.context];
  if (botao) botao.aoApertar();
});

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
    versao: 'diag-13',
    idioma: dados.idioma,
    idiomaEm: dados.idiomaEm,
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
      delete paramsPorBotao[contexto];
    }
    recalcularConfiguracao();
  }
});
