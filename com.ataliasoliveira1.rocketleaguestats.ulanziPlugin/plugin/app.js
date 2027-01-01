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
    // Posse de bola / histórico de gols / trave / demolição
    tPosse: 'POSSE DE BOLA', possePartida: 'PARTIDA INTEIRA', posseMinuto: 'ÚLTIMO MINUTO', posseSemDados: 'sem dados ainda',
    tHistGols: 'HIST. DE GOLS', semGols1: 'Nenhum gol', semGols2: 'registrado ainda',
    toastAssist: (n) => 'assistência de ' + n, evGolAssist: (n, a) => 'GOL: ' + n + ' (assist. ' + a + ')',
    toastTrave: 'NA TRAVE!', evTrave: (n) => 'Trave: ' + n, traves: (a, b) => 'traves ' + a + '×' + b,
    toastDemoliu: 'DEMOLIU!', toastDemolido: 'DEMOLIDO!', evDemolicao: (n, v) => 'Demolição: ' + n + (v ? ' → ' + v : ''),
    demolidoPor: (n) => 'por ' + n,
    // Feed traduzido (StatfeedEvent)
    statAssist: 'Assistência', statChute: 'Chute', statGol: 'Gol', statHatTrick: 'Hat-trick',
    statGolAereo: 'Gol aéreo', statGolBicicleta: 'Gol de bicicleta', statGolLongo: 'Gol de longe',
    statGolTartaruga: 'Gol tartaruga', statGolProrrogacao: 'Gol na prorrogação', statMvp: 'MVP',
    statExterminio: 'Extermínio', statPrimeiroToque: 'Primeiro toque', statCentralizacao: 'Centralização',
    statAfastamento: 'Afastamento', statFlipReset: 'Flip reset', statSalvador: 'Salvador', statArmador: 'Armador',
    // Velocidade do carro
    tCarro: 'MEU CARRO', carroMax: (n) => 'MÁX ' + n + ' km/h', semDadosCarro: 'SEM DADOS DE VELOCIDADE',
    carroParede: 'NA PAREDE', carroDrift: 'DRIFT', carroNoAr: 'NO AR', carroNoChao: 'NO CHÃO',
    carroDemolido: 'DEMOLIDO', carroVoltando: (s) => 'voltando em ' + s + 's',
    // Ranking / sessão
    tRanking: 'RANKING', rankingVazio: 'sem jogadores ainda',
    tSessao: 'SESSÃO', sessaoPartidas: (n) => n + (n === 1 ? ' partida' : ' partidas'),
    sessaoVitorias: 'VITÓRIAS', sessaoDerrotas: 'DERROTAS', sessaoMedias: 'MÉDIAS POR PARTIDA',
    sessaoResumo: 'RESUMO DA SESSÃO', sessaoNenhuma: 'nenhuma partida ainda', sessaoZerada: 'SESSÃO ZERADA',
    porPartida: '/partida',
    // Contagem do kickoff
    contagemVai: 'VAI!', contagemKickoff: 'SAÍDA DE BOLA', contagemPrepara: 'PREPARA...',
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
    tPosse: 'BALL POSSESSION', possePartida: 'FULL MATCH', posseMinuto: 'LAST MINUTE', posseSemDados: 'no data yet',
    tHistGols: 'GOAL HISTORY', semGols1: 'No goals', semGols2: 'recorded yet',
    toastAssist: (n) => 'assist by ' + n, evGolAssist: (n, a) => 'GOAL: ' + n + ' (assist ' + a + ')',
    toastTrave: 'OFF THE POST!', evTrave: (n) => 'Post: ' + n, traves: (a, b) => 'posts ' + a + '×' + b,
    toastDemoliu: 'DEMOLISHED!', toastDemolido: 'DEMOLISHED!', evDemolicao: (n, v) => 'Demolition: ' + n + (v ? ' → ' + v : ''),
    demolidoPor: (n) => 'by ' + n,
    statAssist: 'Assist', statChute: 'Shot', statGol: 'Goal', statHatTrick: 'Hat Trick',
    statGolAereo: 'Aerial Goal', statGolBicicleta: 'Bicycle Goal', statGolLongo: 'Long Goal',
    statGolTartaruga: 'Turtle Goal', statGolProrrogacao: 'Overtime Goal', statMvp: 'MVP',
    statExterminio: 'Extermination', statPrimeiroToque: 'First Touch', statCentralizacao: 'Centering',
    statAfastamento: 'Clear', statFlipReset: 'Flip Reset', statSalvador: 'Savior', statArmador: 'Playmaker',
    tCarro: 'MY CAR', carroMax: (n) => 'MAX ' + n + ' km/h', semDadosCarro: 'NO SPEED DATA',
    carroParede: 'ON THE WALL', carroDrift: 'POWERSLIDING', carroNoAr: 'IN THE AIR', carroNoChao: 'ON THE GROUND',
    carroDemolido: 'DEMOLISHED', carroVoltando: (s) => 'back in ' + s + 's',
    tRanking: 'RANKING', rankingVazio: 'no players yet',
    tSessao: 'SESSION', sessaoPartidas: (n) => n + (n === 1 ? ' match' : ' matches'),
    sessaoVitorias: 'WINS', sessaoDerrotas: 'LOSSES', sessaoMedias: 'PER-MATCH AVERAGES',
    sessaoResumo: 'SESSION SUMMARY', sessaoNenhuma: 'no matches yet', sessaoZerada: 'SESSION RESET',
    porPartida: '/match',
    contagemVai: 'GO!', contagemKickoff: 'KICKOFF', contagemPrepara: 'GET READY...',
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

  // --- Defesas ---
  savesPorJogador: {}, // contador "Saves" de cada jogador (para perceber quando alguém defende)
  ultimaDefesa: null,  // { nome, time, epica, quando } da defesa mais recente

  nomeConfigurado: '', // seu nome, vindo da configuração do botão no Ulanzi Studio

  // --- Idioma dos botões (escolhido na configuração, no Ulanzi Studio) ---
  idioma: 'pt',        // 'pt' ou 'en'
  idiomaEm: 0,         // quando o idioma foi escolhido (o mais recente vale)

  // --- Defesas: histórico (mais nova primeiro) ---
  historicoDefesas: [],

  // --- Bola em tempo real ---
  bolaMax: 0,          // maior velocidade da bola na partida (km/h)
  bolaTime: null,      // time que tocou por último na bola (0 azul, 1 laranja)

  // --- Avisos grandes (gol, defesa, trave, demolição, fim) ---
  aviso: null,         // aviso atual: { tipo, nome, time, vel, assist, vitima, epica, quando, ate }
  avisosTodos: false,  // true = aviso em TODOS os botões; padrão: só no botão do assunto
  avisosTodosEm: 0,    // quando essa opção foi escolhida (a mais recente vale)

  // --- Posse de bola (tempo com o último toque de cada equipe) ---
  posseTempo: [0, 0],  // segundos acumulados de cada equipe na partida
  posseAmostras: [],   // amostras recentes { em, time, dt } para o "último minuto"
  posseUltimoEm: 0,    // horário da última amostra
  posseUltimoTime: null,

  // --- Gols e traves ---
  historicoGols: [],   // { nome, time, assist, vel, relogio, quando } (mais novo primeiro)
  traves: [0, 0],      // bolas na trave de cada equipe
  ultimaTraveEm: 0,    // para não contar a mesma trave duas vezes

  // --- Meu carro ---
  carroMax: 0,         // maior velocidade do meu carro na partida (km/h)
  euDemolidoDesde: 0,  // quando meu carro foi demolido (0 = não está demolido)
  euDemolidoPor: '',   // quem me demoliu

  // --- Efeitos ---
  contagem: null,      // contagem do kickoff { inicio, ate }
  vaiAte: 0,           // "VAI!" logo depois da contagem
  placarAnterior: [0, 0],
  placarPop: null,     // { time, em } para o número do placar "pular" no gol

  // --- Sessão (desde que o plugin abriu; zera ao reiniciar o Ulanzi Studio) ---
  partidaId: '',       // identifica a partida atual (MatchGuid ou horário de início)
  sessao: { partidas: 0, vitorias: 0, derrotas: 0, pontos: 0, gols: 0, assist: 0, defesas: 0, chutes: 0, toques: 0, demos: 0, ultimaContada: '' },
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
    // Jogo fechado ou conexão caiu: os botões mostram DESCONECTADO até reconectar.
    dados.conectado = false;
    dados.partidaAtiva = false;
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
  dados.partidaAtiva = false;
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
      if (d.MatchGuid) dados.partidaId = String(d.MatchGuid);
      // Placar mudou? Marca para o número "pular" no botão (efeito visual)
      for (const n of [0, 1]) {
        const placar = placarDoTime(n);
        if (placar > dados.placarAnterior[n]) {
          dados.placarPop = { time: n, em: Date.now() };
          agendarAnimacao();
        }
        dados.placarAnterior[n] = placar;
      }
      atualizarPosse();
      atualizarMeuCarro();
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
      dados.bolaTime = null;
      dados.times = []; // cores/nomes da partida anterior não valem para a nova
      dados.partidaId = d.MatchGuid ? String(d.MatchGuid) : 'inicio-' + Date.now();
      dados.historicoGols = [];
      dados.traves = [0, 0];
      dados.posseTempo = [0, 0];
      dados.posseAmostras = [];
      dados.posseUltimoEm = 0;
      dados.posseUltimoTime = null;
      dados.carroMax = 0;
      dados.euDemolidoDesde = 0;
      dados.euDemolidoPor = '';
      dados.placarAnterior = [0, 0];
      dados.placarPop = null;
      for (const contexto in ACTIONS) ACTIONS[contexto].pagina = 0;
      resetarDefesas();
      break;

    case 'CountdownBegin': // contagem do kickoff: efeito 3-2-1 nos botões
      dados.contagem = { inicio: Date.now(), ate: Date.now() + 3000 };
      dados.posseUltimoEm = 0; // posse não conta durante a contagem
      agendarAnimacao();
      break;

    case 'RoundStarted': // a bola rolou: mostra "VAI!" rapidinho
      dados.contagem = null;
      dados.vaiAte = Date.now() + 700;
      agendarAnimacao();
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
        adicionarEvento('Toque: ' + quem.Name, corDoTime(quem.TeamNum), 'toque', { nome: quem.Name, time: quem.TeamNum });
      }
      break;
    }

    case 'GoalScored': {
      const autor = d.Scorer || {};
      if (!autor.Name) break; // gol "fantasma" que o jogo manda no fim do replay
      const nome = autor.Name;
      const assist = d.Assister && d.Assister.Name ? d.Assister.Name : '';
      const uu = d.GoalSpeed || d.BallSpeed || (d.Ball && d.Ball.Speed);
      const velKmh = uu ? Math.round(uu * UU_PARA_KMH) : null;
      // Mesmo gol avisado duas vezes seguidas (replay) conta uma vez só
      const ultimo = dados.historicoGols[0];
      if (ultimo && ultimo.nome === nome && Date.now() - ultimo.quando < 3000) break;
      dados.historicoGols.unshift({
        nome, time: autor.TeamNum, assist, vel: velKmh,
        relogio: formatarTempo(dados.segundos), quando: Date.now(),
      });
      dados.historicoGols = dados.historicoGols.slice(0, 50);
      adicionarEvento('GOL: ' + nome, corDoTime(autor.TeamNum), 'gol', { nome, time: autor.TeamNum, assist });
      if (!dados.replay) {
        mostrarAviso({ tipo: 'gol', nome, time: autor.TeamNum, vel: velKmh, assist });
      }
      break;
    }

    case 'CrossbarHit': { // bola na trave
      const toque = d.BallLastTouch || {};
      const quem = toque.Player || {};
      if (Date.now() - dados.ultimaTraveEm < 1000) break; // mesma trave, um aviso só
      dados.ultimaTraveEm = Date.now();
      const velKmh = d.BallSpeed ? Math.round(d.BallSpeed * UU_PARA_KMH) : null;
      if (quem.TeamNum === 0 || quem.TeamNum === 1) dados.traves[quem.TeamNum]++;
      adicionarEvento('Trave: ' + (quem.Name || ''), corDoTime(quem.TeamNum), 'trave', { nome: quem.Name || '', time: quem.TeamNum });
      if (!dados.replay) {
        mostrarAviso({ tipo: 'trave', nome: quem.Name || '', time: quem.TeamNum, vel: velKmh });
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
      if (/demol/i.test(rotulo)) {
        // Demolição: o jogo manda quem demoliu e quem foi demolido
        const vitima = d.SecondaryTarget || {};
        adicionarEvento('Demolição: ' + (alvo.Name || ''), corDoTime(alvo.TeamNum), 'demolicao',
          { nome: alvo.Name || '', vitima: vitima.Name || '', time: alvo.TeamNum });
        if (!dados.replay) {
          const eu = meuJogador();
          const souVitima = eu && vitima.Name && vitima.Name.toLowerCase() === eu.Name.toLowerCase();
          if (souVitima) {
            mostrarAviso({ tipo: 'demolido', nome: alvo.Name || '', time: alvo.TeamNum });
          } else {
            mostrarAviso({ tipo: 'demolicao', nome: alvo.Name || '', vitima: vitima.Name || '', time: alvo.TeamNum });
          }
        }
        break;
      }
      // Outros eventos (assistência, hat-trick, gol aéreo...): feed traduzido
      const chave = chaveDoStatfeed(d.EventName, d.Type);
      adicionarEvento((d.Type || d.EventName || 'Evento') + ': ' + (alvo.Name || ''), corDoTime(alvo.TeamNum), 'stat',
        { nome: alvo.Name || '', time: alvo.TeamNum, chave, rotuloOriginal: d.Type || d.EventName || '' });
      break;
    }

    case 'MatchEnded': {
      const venceu = d.WinnerTeamNum !== undefined ? d.WinnerTeamNum : d.Winner;
      const quem = venceu === 0 ? 'Time Azul' : venceu === 1 ? 'Time Laranja' : 'Fim de jogo';
      dados.temVencedor = true;
      adicionarEvento('Fim: ' + quem, corDoTime(venceu), 'fim', { time: venceu });
      registrarSessao(venceu);
      mostrarAviso({ tipo: 'fim', nome: '', time: venceu });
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
      dados.bolaTime = null;
      dados.aviso = null;
      dados.contagem = null;
      dados.posseUltimoEm = 0;
      dados.posseUltimoTime = null;
      dados.euDemolidoDesde = 0;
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
  if (venceu === 0 || venceu === 1) return nomeOriginalDaEquipe(venceu);
  return tr('fimDeJogo');
}

function textoDoEvento(e) {
  const x = e.extra;
  if (!x) return e.texto;
  switch (e.tipo) {
    case 'toque': return tr('evToque', x.nome);
    case 'gol': return x.assist ? tr('evGolAssist', x.nome, x.assist) : tr('evGol', x.nome);
    case 'defesa': return tr(x.epica ? 'evDefesaEpica' : 'evDefesa', x.nome);
    case 'trave': return tr('evTrave', x.nome);
    case 'demolicao': return tr('evDemolicao', x.nome, x.vitima);
    case 'stat': return (x.chave ? tr(x.chave) : x.rotuloOriginal) + ': ' + x.nome;
    case 'fim': return tr('evFim', nomeDoVencedor(x.time));
    default: return e.texto;
  }
}

// Traduz o nome do evento do Statfeed para a chave de texto do plugin.
// Se não reconhecer, devolve '' e o feed mostra o texto original do jogo.
function chaveDoStatfeed(eventName, type) {
  const rotulo = (String(eventName || '') + ' ' + String(type || '')).toLowerCase();
  const mapa = [
    [/hat.?trick/, 'statHatTrick'],
    [/aerial/, 'statGolAereo'],
    [/bicycle/, 'statGolBicicleta'],
    [/long.?goal/, 'statGolLongo'],
    [/turtle/, 'statGolTartaruga'],
    [/overtime.?goal/, 'statGolProrrogacao'],
    [/extermination/, 'statExterminio'],
    [/flip.?reset/, 'statFlipReset'],
    [/first.?touch/, 'statPrimeiroToque'],
    [/centering|centrali/, 'statCentralizacao'],
    [/clear/, 'statAfastamento'],
    [/savior/, 'statSalvador'],
    [/playmaker/, 'statArmador'],
    [/\bmvp\b/, 'statMvp'],
    [/assist/, 'statAssist'],
    [/shot|chute/, 'statChute'],
    [/goal|gol/, 'statGol'],
  ];
  for (const [padrao, chave] of mapa) {
    if (padrao.test(rotulo)) return chave;
  }
  return '';
}

// Aviso grande que aparece por 4,5 segundos (gol, defesa, trave, demolição, fim).
// Se a opção "avisos em todos os botões" estiver ligada, ele aparece em todos
// os botões ao mesmo tempo; desligada, só nos botões daquele assunto.
// O texto é montado na hora de desenhar (montarToast), no idioma escolhido.
function mostrarAviso(aviso) {
  aviso.quando = Date.now();
  aviso.ate = aviso.quando + 4500;
  dados.aviso = aviso;
  agendarAnimacao(); // anima o título e redesenha quando o aviso expirar
  pedirRedesenho();
}

function montarToast(t) {
  switch (t.tipo) {
    case 'gol':
      return {
        titulo: tr('toastGol'), sub: t.nome, time: t.time, quando: t.quando,
        sub2: nomeDoTime(t.time) + (t.vel ? tr('toastVel', t.vel) : ''),
        sub3: t.assist ? tr('toastAssist', t.assist) : '',
      };
    case 'defesa':
      return { titulo: tr(t.epica ? 'toastDefesaEpica' : 'toastDefesa'), sub: t.nome, sub2: nomeDoTime(t.time), time: t.time, quando: t.quando };
    case 'trave':
      return {
        titulo: tr('toastTrave'), sub: t.nome, time: t.time, quando: t.quando,
        sub2: nomeDoTime(t.time) + (t.vel ? tr('toastVel', t.vel) : ''),
      };
    case 'demolicao':
      return { titulo: tr('toastDemoliu'), sub: t.nome, sub2: t.vitima ? '→ ' + t.vitima : nomeDoTime(t.time), time: t.time, quando: t.quando };
    case 'demolido':
      return { titulo: tr('toastDemolido'), sub: tr('demolidoPor', t.nome), sub2: nomeDoTime(t.time), time: t.time, quando: t.quando };
    case 'fim': {
      const temVencedor = t.time === 0 || t.time === 1;
      return { titulo: tr('toastFim'), sub: temVencedor ? tr('toastVitoria', nomeDoVencedor(t.time)) : nomeDoVencedor(t.time), sub2: '', time: t.time, quando: t.quando };
    }
    default:
      return t;
  }
}

function avisoAtivo() {
  return dados.aviso && Date.now() < dados.aviso.ate ? dados.aviso : null;
}

// Compatibilidade: avisos de gol/fim para os botões de placar
function toastAtivo() {
  const aviso = avisoAtivo();
  return aviso && (aviso.tipo === 'gol' || aviso.tipo === 'fim') ? aviso : null;
}

// Animação dos efeitos (título do aviso, contagem, placar pulando):
// redesenha ~8x por segundo só enquanto algum efeito estiver ativo.
let timerAnimacao = null;
function agendarAnimacao() {
  if (timerAnimacao) return;
  timerAnimacao = setInterval(() => {
    const agora = Date.now();
    const ativo = avisoAtivo()
      || (dados.contagem && agora < dados.contagem.ate)
      || agora < dados.vaiAte
      || (dados.placarPop && agora - dados.placarPop.em < 700);
    redesenharTudo();
    if (!ativo) {
      clearInterval(timerAnimacao);
      timerAnimacao = null;
      redesenharTudo(); // desenho final, já sem o efeito
    }
  }, 120);
}

// ---------------------------------------------------------------------
// CORES REAIS DAS EQUIPES
// O jogo envia ColorPrimary e ColorSecondary de cada equipe no
// UpdateState (ex.: uma equipe vermelha = B20000 / FF9F00). Usamos essas cores em
// todos os botões; azul/laranja ficam só como reserva, para quando o
// jogo ainda não mandou os dados da partida.
// ---------------------------------------------------------------------
function hexParaRgb(hex) {
  const limpo = String(hex || '').trim().replace(/^#/, '');
  if (!/^[0-9a-f]{6}$/i.test(limpo)) return null;
  return {
    r: parseInt(limpo.slice(0, 2), 16),
    g: parseInt(limpo.slice(2, 4), 16),
    b: parseInt(limpo.slice(4, 6), 16),
  };
}

function rgbParaHex(rgb) {
  const parte = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return '#' + parte(rgb.r) + parte(rgb.g) + parte(rgb.b);
}

// Mistura duas cores: peso 0 = só a primeira, peso 1 = só a segunda
function misturarCores(hexA, hexB, peso) {
  const a = hexParaRgb(hexA);
  const b = hexParaRgb(hexB);
  if (!a) return hexB;
  if (!b) return hexA;
  return rgbParaHex({
    r: a.r + (b.r - a.r) * peso,
    g: a.g + (b.g - a.g) * peso,
    b: a.b + (b.b - a.b) * peso,
  });
}

function rgbaDe(hex, alfa) {
  const rgb = hexParaRgb(hex);
  if (!rgb) return 'rgba(148, 163, 184, ' + alfa + ')';
  return 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + alfa + ')';
}

// Clareia a cor até ela aparecer bem no fundo escuro do botão, sem lavar
// a cor: sobe a luminosidade (HSL) mantendo o tom e a saturação.
// Um vermelho escuro tipo B20000 vira um vermelho vivo; cor que já é
// clara o bastante fica como o jogo mandou.
function clarearParaFundoEscuro(hex) {
  const rgb = hexParaRgb(hex);
  if (!rgb) return hex;
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let luminosidade = (max + min) / 2;
  if (luminosidade >= 0.55) return hex;

  const delta = max - min;
  let tom = 0;
  if (delta !== 0) {
    if (max === r) tom = ((g - b) / delta) % 6;
    else if (max === g) tom = (b - r) / delta + 2;
    else tom = (r - g) / delta + 4;
    tom *= 60;
    if (tom < 0) tom += 360;
  }
  const saturacao = delta === 0 ? 0 : delta / (1 - Math.abs(2 * luminosidade - 1));
  luminosidade = 0.55;

  const c = (1 - Math.abs(2 * luminosidade - 1)) * saturacao;
  const x = c * (1 - Math.abs(((tom / 60) % 2) - 1));
  const m = luminosidade - c / 2;
  let partes;
  if (tom < 60) partes = [c, x, 0];
  else if (tom < 120) partes = [x, c, 0];
  else if (tom < 180) partes = [0, c, x];
  else if (tom < 240) partes = [0, x, c];
  else if (tom < 300) partes = [x, 0, c];
  else partes = [c, 0, x];
  return rgbParaHex({
    r: (partes[0] + m) * 255,
    g: (partes[1] + m) * 255,
    b: (partes[2] + m) * 255,
  });
}

function equipeDaPartida(numeroDoTime) {
  return dados.times.find((t) => t.TeamNum === numeroDoTime) || dados.times[numeroDoTime] || null;
}

// Todas as variações da cor de uma equipe, prontas para desenhar
function coresDaEquipe(numeroDoTime) {
  const reserva = numeroDoTime === 1
    ? { primaria: COR.laranjaForte, secundaria: COR.laranja }
    : { primaria: COR.azulForte, secundaria: COR.azul };
  const equipe = equipeDaPartida(numeroDoTime);
  const primariaBruta = equipe && hexParaRgb(equipe.ColorPrimary) ? '#' + String(equipe.ColorPrimary).replace(/^#/, '') : reserva.primaria;
  const secundariaBruta = equipe && hexParaRgb(equipe.ColorSecondary) ? '#' + String(equipe.ColorSecondary).replace(/^#/, '') : reserva.secundaria;
  const principal = clarearParaFundoEscuro(primariaBruta);
  return {
    primaria: primariaBruta,                                  // cor original enviada pelo jogo
    secundaria: clarearParaFundoEscuro(secundariaBruta),      // cor de apoio (detalhes)
    principal,                                                // cor principal já clareada p/ texto/números
    brilho: rgbaDe(principal, 0.70),                          // sombra/brilho dos números
    borda: rgbaDe(principal, 0.50),                           // borda dos painéis
    brilhoPainel: rgbaDe(primariaBruta, 0.35),                // brilho atrás dos painéis
    fundoBrilho: rgbaDe(primariaBruta, 0.30),                 // brilho do fundo do botão
    fundoAviso: misturarCores(primariaBruta, '#000000', 0.78), // fundo escuro do aviso de gol/defesa
  };
}

function corDoTime(numeroDoTime) {
  if (numeroDoTime === 0 || numeroDoTime === 1) return coresDaEquipe(numeroDoTime).principal;
  return COR.cinzaClaro;
}

function nomeDoTime(numeroDoTime) {
  if (numeroDoTime === 0 || numeroDoTime === 1) return nomeOriginalDaEquipe(numeroDoTime);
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
      if (dados.aviso && dados.aviso.entrada === entrada) dados.aviso.epica = true;
    }
    return;
  }

  // Defesa nova. Guardamos o relógio da partida naquele momento para o histórico.
  const entrada = { nome, time: numeroDoTime, epica: !!epica, relogio: formatarTempo(dados.segundos), quando: agora, origens: { [origem]: true } };
  dados.ultimaDefesa = entrada;
  dados.historicoDefesas.unshift(entrada);
  dados.historicoDefesas = dados.historicoDefesas.slice(0, 50);
  adicionarEvento((epica ? 'Defesa épica: ' : 'Defesa: ') + nome, corDoTime(numeroDoTime), 'defesa', { nome, epica: !!epica, time: numeroDoTime });
  if (!dados.replay) {
    mostrarAviso({ tipo: 'defesa', nome, time: numeroDoTime, epica: !!epica, entrada });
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
  dados.historicoDefesas = [];
  for (const contexto in ACTIONS) ACTIONS[contexto].pagina = 0; // botões Defesas voltam ao resumo
}

const DEFESAS_POR_PAGINA = 5;
const TEMPO_HISTORICO_MS = 10000; // o histórico volta ao resumo depois de 10s sem toque
function totalPaginasDefesas() {
  return Math.max(1, Math.ceil(dados.historicoDefesas.length / DEFESAS_POR_PAGINA));
}

function defesaToastAtivo() {
  const aviso = avisoAtivo();
  return aviso && aviso.tipo === 'defesa' ? aviso : null;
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
  const t = equipeDaPartida(numeroDoTime);
  const bruto = String((t && t.Name) || '');
  const padrao = numeroDoTime === 0 ? /^(azul|blue)$/i : /^(laranja|orange)$/i;
  if (!bruto || padrao.test(bruto)) return tr(numeroDoTime === 0 ? 'azul' : 'laranja');
  return bruto.toUpperCase();
}

// Nome da equipe do jeito que o jogo mandou (para frases, ex.: "Vitória do <equipe>");
// equipe padrão vira "Time Azul" / "Time Laranja" no idioma escolhido
function nomeOriginalDaEquipe(numeroDoTime) {
  const t = equipeDaPartida(numeroDoTime);
  const bruto = String((t && t.Name) || '').trim();
  const padrao = numeroDoTime === 0 ? /^(azul|blue)$/i : /^(laranja|orange)$/i;
  if (!bruto || padrao.test(bruto)) return tr(numeroDoTime === 0 ? 'timeAzul' : 'timeLaranja');
  return bruto;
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
// POSSE DE BOLA, MEU CARRO E SESSÃO
// ---------------------------------------------------------------------

// Posse = tempo em que o último toque na bola foi de cada equipe.
// Não conta durante replay, contagem do kickoff nem depois do fim.
function atualizarPosse() {
  const agora = Date.now();
  const time = dados.bolaTime;
  const contando = !dados.replay && !dados.temVencedor && !dados.contagem
    && (time === 0 || time === 1);
  if (contando && dados.posseUltimoEm > 0 && (dados.posseUltimoTime === 0 || dados.posseUltimoTime === 1)) {
    // dt limitado a 1s: pausa/menu não vira posse de ninguém
    const dt = Math.min((agora - dados.posseUltimoEm) / 1000, 1);
    if (dt > 0) {
      dados.posseTempo[dados.posseUltimoTime] += dt;
      dados.posseAmostras.push({ em: agora, time: dados.posseUltimoTime, dt });
    }
  }
  // Guarda só os últimos 70 segundos de amostras (para o modo "último minuto")
  while (dados.posseAmostras.length && agora - dados.posseAmostras[0].em > 70000) dados.posseAmostras.shift();
  dados.posseUltimoEm = contando ? agora : 0;
  dados.posseUltimoTime = contando ? time : null;
}

// Porcentagens de posse [equipe0, equipe1]; modo 'minuto' = só o último minuto
function possePercentuais(modo) {
  let tempos = dados.posseTempo;
  if (modo === 'minuto') {
    tempos = [0, 0];
    const limite = Date.now() - 60000;
    for (const a of dados.posseAmostras) {
      if (a.em >= limite) tempos[a.time] += a.dt;
    }
  }
  const total = tempos[0] + tempos[1];
  if (total < 1) return null; // ainda sem dados suficientes
  const p0 = Math.round((tempos[0] / total) * 100);
  return [p0, 100 - p0];
}

// Velocidade máxima do meu carro e estado de demolido (para o botão Meu Carro)
function atualizarMeuCarro() {
  const eu = meuJogador();
  if (!eu) return;
  if (typeof eu.Speed === 'number' && eu.Speed > dados.carroMax) dados.carroMax = eu.Speed;
  if (eu.bDemolished) {
    if (!dados.euDemolidoDesde) {
      dados.euDemolidoDesde = Date.now();
      dados.euDemolidoPor = eu.Attacker && eu.Attacker.Name ? eu.Attacker.Name : '';
    }
  } else {
    dados.euDemolidoDesde = 0;
    dados.euDemolidoPor = '';
  }
}

// Soma a partida que acabou no resumo da sessão (uma vez por partida)
function registrarSessao(venceu) {
  const eu = meuJogador();
  if (!eu) return; // espectador: não entra no resumo pessoal
  const id = dados.partidaId || 'sem-id';
  if (dados.sessao.ultimaContada === id) return;
  dados.sessao.ultimaContada = id;
  const s = dados.sessao;
  s.partidas++;
  if (venceu === eu.TeamNum) s.vitorias++;
  else if (venceu === 0 || venceu === 1) s.derrotas++;
  s.pontos += Number(eu.Score) || 0;
  s.gols += Number(eu.Goals) || 0;
  s.assist += Number(eu.Assists) || 0;
  s.defesas += Number(eu.Saves) || 0;
  s.chutes += Number(eu.Shots) || 0;
  s.toques += Number(eu.Touches) || 0;
  s.demos += Number(eu.Demos) || 0;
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

// Escreve texto; diminui a fonte sozinho se não couber na largura.
// Com op.reticencias, se mesmo na fonte mínima não couber (nome de equipe
// muito grande), corta o final e termina com "..." dentro do limite.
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
  if (op.reticencias && ctx.measureText(str).width > largura) {
    let cortado = str;
    while (cortado.length > 1 && ctx.measureText(cortado + '...').width > largura) {
      cortado = cortado.slice(0, -1);
    }
    str = cortado.trimEnd() + '...';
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

// Fundo escuro com os dois brilhos: cor da equipe 0 à esquerda, da equipe 1 à direita
function fundoBase(ctx) {
  ctx.fillStyle = COR.fundo;
  ctx.fillRect(0, 0, TAMANHO, TAMANHO);

  const esquerda = coresDaEquipe(0);
  let g = ctx.createRadialGradient(16, 22, 0, 16, 22, 96);
  g.addColorStop(0, esquerda.fundoBrilho);
  g.addColorStop(1, rgbaDe(esquerda.primaria, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TAMANHO, TAMANHO);

  const direita = coresDaEquipe(1);
  g = ctx.createRadialGradient(TAMANHO - 16, 22, 0, TAMANHO - 16, 22, 96);
  g.addColorStop(0, direita.fundoBrilho);
  g.addColorStop(1, rgbaDe(direita.primaria, 0));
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
    alinhar: 'left', espaco: 1.5, largura: op.ponto ? 92 : 108, reticencias: true,
  });
  indicadorConexao(ctx);
}

// ----- Tela de espera (jogo fechado ou aguardando partida) -----
// Jogo fechado: DESCONECTADO em vermelho, bem destacado.
// Jogo aberto sem partida: CONECTADO em verde e AGUARDANDO PARTIDA em amarelo.
function desenharEspera(ctx, titulo) {
  fundoBase(ctx);
  cabecalho(ctx, titulo);

  if (!dados.conectado) {
    painel(ctx, 10, 28, 124, 58, {
      fundo: 'rgba(2, 6, 23, 0.92)', raio: 14,
      borda: rgbaDe(COR.rosaForte, 0.75), larguraBorda: 2.5,
      brilho: rgbaDe(COR.rosaForte, 0.45),
    });
    texto(ctx, tr('desconectado'), 72, 58, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 19, espaco: 1,
      cor: COR.rosaForte, brilho: rgbaDe(COR.rosaForte, 0.8), blur: 14, largura: 116,
    });
    texto(ctx, tr('abraJogo'), 72, 106, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, cor: COR.cinzaClaro, espaco: 1, largura: 128,
    });
    texto(ctx, dados.urlAtual, 72, 126, { tamanho: 9, cor: COR.cinza, peso: 500, largura: 128 });
    if (dados.erro) {
      texto(ctx, tr('erroPrefixo', dados.erro), 72, 139, { tamanho: 8, cor: COR.rosa, peso: 500, largura: 132 });
    }
  } else {
    painel(ctx, 10, 28, 124, 58, {
      fundo: 'rgba(2, 6, 23, 0.92)', raio: 14,
      borda: rgbaDe(COR.verde, 0.65), larguraBorda: 2.5,
      brilho: rgbaDe(COR.verde, 0.4),
    });
    texto(ctx, tr('conectado'), 72, 58, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 22, espaco: 1,
      cor: COR.verde, brilho: rgbaDe(COR.verde, 0.8), blur: 14, largura: 116,
    });
    texto(ctx, tr('aguardando'), 72, 106, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 12, espaco: 1,
      cor: COR.ambar, brilho: rgbaDe(COR.ambar, 0.6), blur: 10, largura: 128,
    });
    texto(ctx, tr('quadrosPacotes', dados.quadros, dados.pacotes), 72, 128,
      { tamanho: 9, cor: COR.cinza, peso: 500, largura: 128 });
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

// ----- Aviso grande (GOL / DEFESA / TRAVE / DEMOLIÇÃO / FIM) -----
// Com o título "pulando" ao aparecer.
function desenharToast(ctx, t) {
  t = montarToast(t); // escreve os textos no idioma escolhido
  const cores = (t.time === 0 || t.time === 1) ? coresDaEquipe(t.time) : null;
  const cor = cores ? cores.principal : COR.ambar;
  ctx.fillStyle = cores ? cores.fundoAviso : '#2a1a05';
  ctx.fillRect(0, 0, TAMANHO, TAMANHO);
  painel(ctx, 5, 5, TAMANHO - 10, TAMANHO - 10, {
    raio: 16, fundo: 'rgba(15, 23, 42, 0.55)', borda: cor, larguraBorda: 3, brilho: cor,
  });
  // Título maior no instante em que o aviso aparece, assentando em seguida
  const decorrido = t.quando ? Date.now() - t.quando : 9999;
  const escala = 1 + 0.22 * Math.exp(-decorrido / 160);
  texto(ctx, t.titulo, 72, 50, { fonte: FONTE_DISPLAY, peso: 700, tamanho: Math.round(36 * escala), cor: COR.branco, espaco: 1, brilho: cor, blur: 16, largura: 122 });
  texto(ctx, cortar(t.sub, 16), 72, t.sub3 ? 82 : 88, { tamanho: 16, peso: 600, cor: COR.branco, largura: 120 });
  if (t.sub2) texto(ctx, t.sub2, 72, t.sub3 ? 102 : 112, { tamanho: 11, cor: COR.cinzaClaro, peso: 500, largura: 120, reticencias: true });
  if (t.sub3) texto(ctx, t.sub3, 72, 120, { tamanho: 10, cor: COR.cinzaClaro, peso: 500, largura: 120, reticencias: true });
}

// ----- Contagem do kickoff (3-2-1) e o "VAI!" — só no botão Tempo -----
// Mesmo padrão visual do botão Tempo: fundo com o brilho das equipes, cabeçalho,
// painel de vidro escuro com o número grande e o status embaixo.
function desenharContagem(ctx) {
  const agora = Date.now();
  const vai = agora < dados.vaiAte;
  const restante = dados.contagem ? Math.max(1, Math.min(3, Math.ceil((dados.contagem.ate - agora) / 1000))) : 0;
  const corDestaque = vai ? COR.verde : COR.ambar;
  const pulso = 0.5 + 0.5 * Math.sin(agora / 180);

  fundoBase(ctx);
  cabecalho(ctx, tr('tTempo'), { cor: corDestaque });

  painel(ctx, 10, 28, 124, 58, {
    fundo: 'rgba(2, 6, 23, 0.92)', raio: 14,
    borda: rgbaDe(corDestaque, 0.45 + 0.45 * pulso), larguraBorda: 2.5,
    brilho: rgbaDe(corDestaque, 0.55 * pulso),
  });

  if (vai) {
    texto(ctx, tr('contagemVai'), 72, 58, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 44, espaco: 1,
      cor: COR.verde, brilho: rgbaDe(COR.verde, 0.8), blur: 14, largura: 112,
    });
  } else {
    // Número pulsa a cada segundo da contagem
    const dentroDoSegundo = ((dados.contagem.ate - agora) % 1000) / 1000;
    const escala = 1 + 0.16 * dentroDoSegundo;
    texto(ctx, restante, 72, 58, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: Math.round(46 * escala), espaco: 1,
      cor: COR.branco, brilho: rgbaDe(COR.ambar, 0.75), blur: 14, largura: 112,
    });
  }

  texto(ctx, vai ? tr('contagemKickoff') : tr('contagemPrepara'), 72, 102, {
    fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, cor: corDestaque, espaco: 1.5, largura: 128,
  });

  // Bolinhas 3-2-1: acendem conforme a contagem anda (todas verdes no VAI!)
  for (let i = 0; i < 3; i++) {
    const acesa = vai || i < (4 - restante);
    ctx.save();
    if (acesa) { ctx.shadowColor = corDestaque; ctx.shadowBlur = 8; }
    ctx.fillStyle = acesa ? corDestaque : 'rgba(100, 116, 139, 0.45)';
    ctx.beginPath();
    ctx.arc(52 + i * 20, 122, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ----- Placar de UM time só (um botão para cada número) -----
function desenharPlacarTime(ctx, n, botao) {
  // Quando ESTE time faz gol (ou vence a partida), o botão pisca com o aviso grande
  const toast = toastAtivo();
  if (toast && toast.time === n) return desenharToast(ctx, toast);
  const pagina = botao && botao.pagina > 0 ? Math.min(botao.pagina, totalPaginasGols()) : 0;
  if (pagina > 0) return desenharHistoricoGols(ctx, pagina);

  const cores = coresDaEquipe(n);
  const cor = cores.principal;

  fundoBase(ctx);
  cabecalho(ctx, tr('tPlacar') + ' · ' + nomeDoTimeNaPartida(n), { cor });
  painel(ctx, 8, 28, 128, 92, {
    raio: 16,
    brilho: cores.brilhoPainel,
    borda: cores.borda,
  });
  texto(ctx, tr('gols'), 72, 42, { fonte: FONTE_DISPLAY, tamanho: 9, cor: cores.secundaria, espaco: 2, peso: 700 });
  texto(ctx, placarDoTime(n), 72, 78, { fonte: FONTE_DISPLAY, peso: 700, tamanho: tamanhoComPop(n, 64), cor, brilho: cores.brilho, largura: 112 });
  texto(ctx, nomeDoTimeNaPartida(n), 72, 108, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 13, largura: 112, reticencias: true });
  texto(ctx, nomeDaPlaylist(), 72, 132, { tamanho: 10, cor: COR.cinza, peso: 500, largura: 128 });
}

// ----- Boost de UM time (média + uma barra por jogador) -----
// IMPORTANTE: o jogo só envia o campo "Boost" do SEU carro (e de todos os carros
// quando você está como espectador). Por isso a tela explica quando faltam dados.
function desenharBoostTime(ctx, n) {
  const cores = coresDaEquipe(n);
  const cor = cores.principal;

  fundoBase(ctx);
  cabecalho(ctx, tr('tBoost') + ' · ' + nomeDoTimeNaPartida(n), { cor });
  // Faixinha com a cor da equipe (a média/barras seguem âmbar/vermelho pelo nível)
  painel(ctx, 8, 24, 128, 3, { raio: 1.5, fundo: cor, borda: null, brilho: cores.brilho });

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

  const cores0 = coresDaEquipe(0);
  const cores1 = coresDaEquipe(1);

  painel(ctx, 7, 28, 62, 66, { brilho: cores0.brilhoPainel, borda: cores0.borda });
  texto(ctx, nomeDoTimeNaPartida(0), 38, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: cores0.principal, espaco: 1.5, peso: 700, largura: 54, reticencias: true });
  texto(ctx, defesasDoTime(0), 38, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 36, cor: cores0.principal, brilho: cores0.brilho, largura: 54 });

  painel(ctx, 75, 28, 62, 66, { brilho: cores1.brilhoPainel, borda: cores1.borda });
  texto(ctx, nomeDoTimeNaPartida(1), 106, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: cores1.principal, espaco: 1.5, peso: 700, largura: 54, reticencias: true });
  texto(ctx, defesasDoTime(1), 106, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 36, cor: cores1.principal, brilho: cores1.brilho, largura: 54 });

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

// Tamanho da fonte do placar com o efeito "pulo" logo depois do gol
function tamanhoComPop(numeroDoTime, tamanho) {
  const pop = dados.placarPop;
  if (!pop || pop.time !== numeroDoTime) return tamanho;
  const decorrido = Date.now() - pop.em;
  if (decorrido < 0 || decorrido > 700) return tamanho;
  return Math.round(tamanho * (1 + 0.28 * Math.exp(-decorrido / 180)));
}

// ----- Histórico de gols (aparece ao apertar um botão de placar) -----
const GOLS_POR_PAGINA = 4;
function totalPaginasGols() {
  return Math.max(1, Math.ceil(dados.historicoGols.length / GOLS_POR_PAGINA));
}

function desenharHistoricoGols(ctx, pagina) {
  fundoBase(ctx);
  cabecalho(ctx, tr('tHistGols'), { cor: COR.ambar });

  const lista = dados.historicoGols.slice((pagina - 1) * GOLS_POR_PAGINA, pagina * GOLS_POR_PAGINA);
  if (lista.length === 0) {
    texto(ctx, tr('semGols1'), 72, 62, { tamanho: 13, cor: COR.cinzaClaro, peso: 600 });
    texto(ctx, tr('semGols2'), 72, 82, { tamanho: 13, cor: COR.cinzaClaro, peso: 600 });
  }

  lista.forEach((g, i) => {
    const y = 38 + i * 24;
    painel(ctx, 6, y - 11, 132, 22, { raio: 6, fundo: 'rgba(2, 6, 23, 0.55)', borda: null });
    ctx.fillStyle = corDoTime(g.time);
    caminhoArredondado(ctx, 8, y - 8, 3, 16, 1.5);
    ctx.fill();
    texto(ctx, cortar(g.nome, 15), 16, y - 2, { tamanho: 11, cor: COR.branco, alinhar: 'left', largura: 82, peso: 600 });
    const detalhe = [g.assist ? tr('toastAssist', g.assist) : '', g.vel ? g.vel + ' km/h' : ''].filter(Boolean).join(' · ');
    if (detalhe) texto(ctx, detalhe, 16, y + 8, { tamanho: 8, cor: COR.cinza, alinhar: 'left', largura: 96, peso: 500, reticencias: true });
    texto(ctx, g.relogio, 135, y - 2, { tamanho: 9, cor: COR.cinzaEscuro, alinhar: 'right', peso: 500, largura: 32 });
  });

  texto(ctx, pagina + '/' + totalPaginasGols(), 72, 134, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 9, cor: COR.cinza, espaco: 1 });
}

// ----- Posse de bola (apertar alterna partida inteira / último minuto) -----
function desenharPosse(ctx, botao) {
  fundoBase(ctx);
  cabecalho(ctx, tr('tPosse'));
  const modo = botao && botao.modoPosse === 'minuto' ? 'minuto' : 'partida';
  const pct = possePercentuais(modo);
  const cores0 = coresDaEquipe(0);
  const cores1 = coresDaEquipe(1);

  texto(ctx, nomeDoTimeNaPartida(0), 38, 38, { fonte: FONTE_DISPLAY, tamanho: 9, cor: cores0.principal, espaco: 1, peso: 700, largura: 58, reticencias: true });
  texto(ctx, nomeDoTimeNaPartida(1), 106, 38, { fonte: FONTE_DISPLAY, tamanho: 9, cor: cores1.principal, espaco: 1, peso: 700, largura: 58, reticencias: true });

  if (!pct) {
    texto(ctx, '--%', 38, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 30, cor: COR.cinzaEscuro, largura: 60 });
    texto(ctx, '--%', 106, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 30, cor: COR.cinzaEscuro, largura: 60 });
    texto(ctx, tr('posseSemDados'), 72, 96, { tamanho: 10, cor: COR.cinza, peso: 500 });
  } else {
    texto(ctx, pct[0] + '%', 38, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 32, cor: cores0.principal, brilho: cores0.brilho, largura: 62 });
    texto(ctx, pct[1] + '%', 106, 66, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 32, cor: cores1.principal, brilho: cores1.brilho, largura: 62 });
    // Barra dividida nas cores das equipes
    painel(ctx, 10, 86, 124, 14, { raio: 7, fundo: '#1e293b', borda: null });
    const largura0 = 124 * pct[0] / 100;
    if (largura0 > 0) {
      ctx.save();
      ctx.shadowColor = cores0.principal;
      ctx.shadowBlur = 7;
      caminhoArredondado(ctx, 10, 86, Math.max(largura0, 6), 14, 7);
      ctx.fillStyle = cores0.principal;
      ctx.fill();
      ctx.restore();
    }
    if (pct[1] > 0) {
      ctx.save();
      ctx.shadowColor = cores1.principal;
      ctx.shadowBlur = 7;
      caminhoArredondado(ctx, 10 + largura0, 86, Math.max(124 - largura0, 6), 14, 7);
      ctx.fillStyle = cores1.principal;
      ctx.fill();
      ctx.restore();
    }
  }

  texto(ctx, tr(modo === 'minuto' ? 'posseMinuto' : 'possePartida'), 72, 120, {
    fonte: FONTE_DISPLAY, peso: 700, tamanho: 10, cor: COR.ambarClaro, espaco: 1.5, largura: 128,
  });
}

// ----- Velocidade do meu carro (apertar zera a velocidade máxima) -----
const ESCALA_CARRO_KMH = 90;
function desenharCarro(ctx) {
  const avisoDemolido = avisoAtivo();
  if (avisoDemolido && avisoDemolido.tipo === 'demolido') return desenharToast(ctx, avisoDemolido);
  const eu = meuJogador();
  if (!eu) return desenharSemJogador(ctx, tr('tCarro'));

  const cores = coresDaEquipe(eu.TeamNum === 1 ? 1 : 0);
  fundoBase(ctx);
  cabecalho(ctx, tr('tCarro'), { cor: cores.principal });

  if (typeof eu.Speed !== 'number') {
    texto(ctx, '--', 72, 72, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 44, cor: COR.cinzaEscuro });
    texto(ctx, tr('semDadosCarro'), 72, 108, { fonte: FONTE_DISPLAY, tamanho: 9, cor: COR.cinza, espaco: 1, largura: 128 });
    return;
  }

  const v = Math.max(0, Math.round(eu.Speed));
  const cor = eu.bSupersonic ? COR.ambarClaro : cores.principal;

  // Arco do velocímetro (de 180° até 0°)
  const proporcao = Math.min(1, v / ESCALA_CARRO_KMH);
  ctx.save();
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(72, 82, 46, Math.PI, 0);
  ctx.stroke();
  if (proporcao > 0) {
    ctx.strokeStyle = cor;
    ctx.shadowColor = cor;
    ctx.shadowBlur = eu.bSupersonic ? 16 : 8;
    ctx.beginPath();
    ctx.arc(72, 82, 46, Math.PI, Math.PI + Math.PI * proporcao);
    ctx.stroke();
  }
  ctx.restore();

  texto(ctx, v, 72, 74, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 40, cor, brilho: rgbaDe(cor, 0.6), largura: 90 });
  texto(ctx, tr('kmh'), 72, 94, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 9, cor: COR.cinza, espaco: 2 });

  if (eu.bDemolished) {
    const restante = dados.euDemolidoDesde ? Math.max(0, 3 - (Date.now() - dados.euDemolidoDesde) / 1000) : 0;
    texto(ctx, tr('carroDemolido'), 72, 114, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 12, cor: COR.rosaForte, espaco: 1.5 });
    texto(ctx, restante > 0 ? tr('carroVoltando', restante.toFixed(1)) : (dados.euDemolidoPor ? tr('demolidoPor', dados.euDemolidoPor) : ''), 72, 130, { tamanho: 10, cor: COR.cinzaClaro, peso: 500, largura: 128 });
    return;
  }

  let status = tr('carroNoChao');
  let corStatus = COR.cinza;
  if (eu.bSupersonic) { status = tr('supersonico'); corStatus = COR.ambarClaro; }
  else if (eu.bOnWall) { status = tr('carroParede'); corStatus = cores.secundaria; }
  else if (eu.bPowersliding) { status = tr('carroDrift'); corStatus = cores.secundaria; }
  else if (eu.bOnGround === false) { status = tr('carroNoAr'); corStatus = cores.secundaria; }
  texto(ctx, status, 72, 114, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, cor: corStatus, espaco: 1.5, largura: 128 });
  texto(ctx, tr('carroMax', Math.round(dados.carroMax)), 72, 130, { tamanho: 10, cor: COR.ambarClaro, peso: 600 });
}

// ----- Ranking da partida (apertar pagina; você fica destacado) -----
const RANKING_POR_PAGINA = 5;
function desenharRanking(ctx, botao) {
  fundoBase(ctx);
  cabecalho(ctx, tr('tRanking'), { cor: COR.ambar });

  const ordenados = dados.jogadores.slice().sort((a, b) =>
    (Number(b.Score) || 0) - (Number(a.Score) || 0)
    || (Number(b.Goals) || 0) - (Number(a.Goals) || 0)
    || (Number(b.Assists) || 0) - (Number(a.Assists) || 0)
    || (Number(b.Saves) || 0) - (Number(a.Saves) || 0));
  if (ordenados.length === 0) {
    texto(ctx, tr('rankingVazio'), 72, 72, { tamanho: 12, cor: COR.cinzaClaro });
    return;
  }

  const totalPaginas = Math.max(1, Math.ceil(ordenados.length / RANKING_POR_PAGINA));
  const pagina = botao ? Math.min(Math.max(botao.pagina || 0, 0), totalPaginas - 1) : 0;
  const eu = meuJogador();
  const lista = ordenados.slice(pagina * RANKING_POR_PAGINA, (pagina + 1) * RANKING_POR_PAGINA);

  lista.forEach((p, i) => {
    const posicao = pagina * RANKING_POR_PAGINA + i;
    const y = 38 + i * 19;
    const souEu = eu && p.Name === eu.Name;
    painel(ctx, 6, y - 9, 132, 17, {
      raio: 6, fundo: souEu ? 'rgba(245,158,11,0.16)' : 'rgba(2, 6, 23, 0.55)',
      borda: souEu ? 'rgba(245,158,11,0.55)' : null, larguraBorda: 1,
    });
    ctx.fillStyle = corDoTime(p.TeamNum);
    caminhoArredondado(ctx, 8, y - 6, 3, 12, 1.5);
    ctx.fill();
    texto(ctx, (posicao === 0 ? '★' : String(posicao + 1)), 20, y, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 10, cor: posicao === 0 ? COR.ambarClaro : COR.cinza });
    texto(ctx, cortar(p.Name, 13), 30, y, { tamanho: 11, cor: COR.branco, alinhar: 'left', largura: 66, peso: souEu ? 700 : 500 });
    texto(ctx, (Number(p.Goals) || 0) + '/' + (Number(p.Assists) || 0) + '/' + (Number(p.Saves) || 0), 104, y, { tamanho: 9, cor: COR.cinza, alinhar: 'right', largura: 34, peso: 500 });
    texto(ctx, Number(p.Score) || 0, 135, y, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 11, cor: COR.branco, alinhar: 'right', largura: 28 });
  });

  texto(ctx, (pagina + 1) + '/' + totalPaginas, 72, 134, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 9, cor: COR.cinza, espaco: 1 });
}

// ----- Resumo da sessão (apertar alterna resumo/médias; toque duplo zera) -----
function desenharSessao(ctx, botao) {
  fundoBase(ctx);
  cabecalho(ctx, tr('tSessao'), { cor: COR.verde });
  const s = dados.sessao;

  if (botao && botao.feedbackAte && Date.now() < botao.feedbackAte) {
    texto(ctx, tr('sessaoZerada'), 72, 76, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 16, cor: COR.verde, espaco: 1, largura: 128 });
    return;
  }
  if (s.partidas === 0) {
    texto(ctx, '0 - 0', 72, 64, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 40, cor: COR.cinzaEscuro, largura: 120 });
    texto(ctx, tr('sessaoNenhuma'), 72, 96, { tamanho: 11, cor: COR.cinza, peso: 500, largura: 128 });
    return;
  }

  const medias = botao && botao.pagina > 0;
  texto(ctx, s.vitorias + ' - ' + s.derrotas, 72, 52, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 38, cor: COR.branco, largura: 124 });
  texto(ctx, tr('sessaoVitorias') + ' · ' + tr('sessaoDerrotas'), 72, 72, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 8, cor: COR.cinza, espaco: 1, largura: 128 });
  texto(ctx, tr('sessaoPartidas', s.partidas), 72, 86, { tamanho: 10, cor: COR.cinzaClaro, peso: 500 });

  const valor = (n) => medias ? (n / s.partidas).toFixed(1) : n;
  const itens = [
    [tr('lblGol'), valor(s.gols)], [tr('lblAss'), valor(s.assist)], [tr('lblDef'), valor(s.defesas)],
  ];
  itens.forEach((item, i) => {
    const x = 10 + i * 43;
    const y = 96;
    painel(ctx, x, y, 38, 29, { raio: 7, fundo: 'rgba(2, 6, 23, 0.70)', borda: 'rgba(255,255,255,0.07)', larguraBorda: 1 });
    texto(ctx, item[1], x + 19, y + 11, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 14, largura: 34 });
    texto(ctx, item[0], x + 19, y + 23, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 7.5, cor: COR.cinza, espaco: 1 });
  });
  texto(ctx, medias ? tr('sessaoMedias') : tr('sessaoResumo'), 72, 136, { fonte: FONTE_DISPLAY, peso: 600, tamanho: 8, cor: COR.cinza, espaco: 1, largura: 128 });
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
  if (def.campo === 'Demos') {
    const avisoDemo = avisoAtivo();
    if (avisoDemo && (avisoDemo.tipo === 'demolicao' || avisoDemo.tipo === 'demolido')) return desenharToast(ctx, avisoDemo);
  }
  const eu = meuJogador();
  if (!eu) return desenharSemJogador(ctx, tr(def.titulo));

  const cores = coresDaEquipe(eu.TeamNum === 1 ? 1 : 0);
  const cor = cores.principal;
  const valorDe = (p) => Number(p[def.campo]) || 0;
  const valor = valorDe(eu);
  const totalEquipe = dados.jogadores.filter((p) => p.TeamNum === eu.TeamNum).reduce((soma, p) => soma + valorDe(p), 0);
  const aFrente = dados.jogadores.filter((p) => valorDe(p) > valor).length; // quantos têm mais que você
  const lider = valor > 0 && aFrente === 0;

  fundoBase(ctx);
  cabecalho(ctx, tr(def.titulo), { cor });
  painel(ctx, 8, 28, 128, 92, {
    raio: 16,
    brilho: cores.brilhoPainel,
    borda: cores.borda,
  });
  texto(ctx, tr(def.rotulo), 72, 42, { fonte: FONTE_DISPLAY, tamanho: 9, cor: cores.secundaria, espaco: 2, peso: 700, largura: 116 });
  texto(ctx, valor, 72, 78, {
    fonte: FONTE_DISPLAY, peso: 700, tamanho: 64, cor, largura: 112,
    brilho: cores.brilho,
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
  // ===== PLACAR ===== (apertar mostra o histórico de gols)
  score(ctx, botao) {
    const toast = toastAtivo();
    if (toast) return desenharToast(ctx, toast);
    const pagina = botao && botao.pagina > 0 ? Math.min(botao.pagina, totalPaginasGols()) : 0;
    if (pagina > 0) return desenharHistoricoGols(ctx, pagina);

    fundoBase(ctx);
    cabecalho(ctx, tr('tPlacar'));

    const equipe0 = equipeDaPartida(0) || { Score: 0 };
    const equipe1 = equipeDaPartida(1) || { Score: 0 };
    const cores0 = coresDaEquipe(0);
    const cores1 = coresDaEquipe(1);

    // Equipe 0 (esquerda), na cor dela
    painel(ctx, 7, 28, 62, 80, { brilho: cores0.brilhoPainel, borda: cores0.borda });
    texto(ctx, nomeDoTimeNaPartida(0), 38, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: cores0.principal, espaco: 1.5, peso: 700, largura: 54, reticencias: true });
    texto(ctx, Number(equipe0.Score) || 0, 38, 68, { fonte: FONTE_DISPLAY, peso: 700, tamanho: tamanhoComPop(0, 46), cor: cores0.principal, brilho: cores0.brilho, largura: 54 });
    texto(ctx, tr('gols'), 38, 96, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 9, cor: cores0.secundaria, espaco: 2, largura: 54 });

    // Equipe 1 (direita), na cor dela
    painel(ctx, 75, 28, 62, 80, { brilho: cores1.brilhoPainel, borda: cores1.borda });
    texto(ctx, nomeDoTimeNaPartida(1), 106, 40, { fonte: FONTE_DISPLAY, tamanho: 8, cor: cores1.principal, espaco: 1.5, peso: 700, largura: 54, reticencias: true });
    texto(ctx, Number(equipe1.Score) || 0, 106, 68, { fonte: FONTE_DISPLAY, peso: 700, tamanho: tamanhoComPop(1, 46), cor: cores1.principal, brilho: cores1.brilho, largura: 54 });
    texto(ctx, tr('gols'), 106, 96, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 9, cor: cores1.secundaria, espaco: 2, largura: 54 });

    const rodapePlacar = (dados.traves[0] + dados.traves[1] > 0)
      ? nomeDaPlaylist() + ' · ' + tr('traves', dados.traves[0], dados.traves[1])
      : nomeDaPlaylist();
    texto(ctx, rodapePlacar, 72, 126, { tamanho: 10, cor: COR.cinza, peso: 500, largura: 128 });
  },

  // ===== TEMPO =====
  time(ctx) {
    fundoBase(ctx);
    cabecalho(ctx, tr(dados.overtime ? 'tProrrogacao' : 'tTempo'), { cor: dados.overtime ? COR.ambar : COR.cinza });

    // Últimos 10 segundos: relógio vermelho pulsando. Prorrogação: borda dourada pulsante.
    const ultimosSegundos = !dados.overtime && !dados.temVencedor && dados.segundos !== null && dados.segundos <= 10;
    const pulso = 0.5 + 0.5 * Math.sin(Date.now() / 180);
    painel(ctx, 10, 28, 124, 58, {
      fundo: 'rgba(2, 6, 23, 0.92)', raio: 14,
      borda: ultimosSegundos ? rgbaDe(COR.rosaForte, 0.35 + 0.6 * pulso)
        : dados.overtime ? rgbaDe(COR.ambar, 0.35 + 0.6 * pulso) : '#1e293b',
      larguraBorda: (ultimosSegundos || dados.overtime) ? 2.5 : 1.5,
      brilho: ultimosSegundos ? rgbaDe(COR.rosaForte, 0.55 * pulso)
        : dados.overtime ? rgbaDe(COR.ambar, 0.55 * pulso) : null,
    });
    texto(ctx, formatarTempo(dados.segundos), 72, 58, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 44, espaco: 1,
      cor: ultimosSegundos ? COR.rosaForte : dados.overtime ? COR.ambarClaro : COR.branco, largura: 112,
      brilho: ultimosSegundos ? rgbaDe(COR.rosaForte, 0.8 * pulso) : null, blur: 14,
    });

    let status = tr('emAndamento');
    const euTempo = meuJogador();
    let corStatus = euTempo ? corDoTime(euTempo.TeamNum) : COR.cinzaClaro;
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

    const cores = coresDaEquipe(eu.TeamNum === 1 ? 1 : 0);
    const cor = cores.principal;
    const brilho = rgbaDe(cor, 0.6);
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
    texto(ctx, cortar(eu.Name, 20), 72, 34, { tamanho: 12, cor: corDoTime(eu.TeamNum), largura: 124 });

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
    const pulsoBoost = 0.5 + 0.5 * Math.sin(Date.now() / 160);
    if (v <= 20) { // boost baixo: moldura vermelha pulsando para chamar atenção
      painel(ctx, 4, 4, TAMANHO - 8, TAMANHO - 8, {
        raio: 16, fundo: 'rgba(0,0,0,0)', borda: rgbaDe(COR.rosaForte, 0.3 + 0.65 * pulsoBoost),
        larguraBorda: 3, brilho: rgbaDe(COR.rosaForte, 0.6 * pulsoBoost),
      });
    }
    texto(ctx, v + '%', 72, 72, {
      fonte: FONTE_DISPLAY, peso: 700, tamanho: 46, cor, largura: 124,
      brilho: v >= 100 ? 'rgba(251,191,36,0.95)' : v > 30 ? 'rgba(251,191,36,0.55)' : rgbaDe(COR.rosaForte, 0.35 + 0.6 * pulsoBoost),
      blur: v >= 100 ? 22 : 12,
    });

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
    if (eu.bSupersonic) { rodape = tr('supersonico'); corRodape = corDoTime(eu.TeamNum); }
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
      // Cor calculada na hora de desenhar: segue a cor real da equipe do evento
      ctx.fillStyle = e.extra && (e.extra.time === 0 || e.extra.time === 1) ? corDoTime(e.extra.time) : e.cor;
      caminhoArredondado(ctx, 8, y - 7, 3, 13, 1.5);
      ctx.fill();
      texto(ctx, textoDoEvento(e), 16, y, { tamanho: 11, cor: COR.branco, alinhar: 'left', largura: 84 });
      texto(ctx, e.hora, 135, y, { tamanho: 8, cor: COR.cinzaEscuro, alinhar: 'right', peso: 500 });
    });
  },

  // ===== NOVOS BOTÕES =====
  scoreblue(ctx, botao) { desenharPlacarTime(ctx, 0, botao); },
  scoreorange(ctx, botao) { desenharPlacarTime(ctx, 1, botao); },
  boostblue(ctx) { desenharBoostTime(ctx, 0); },
  boostorange(ctx) { desenharBoostTime(ctx, 1); },
  saves(ctx, botao) { desenharDefesas(ctx, botao); },

  // ===== VELOCIDADE DA BOLA (tempo real) =====
  ballspeed(ctx) {
    const avisoTrave = avisoAtivo();
    if (avisoTrave && avisoTrave.tipo === 'trave') return desenharToast(ctx, avisoTrave);
    fundoBase(ctx);
    cabecalho(ctx, tr('tBola'));

    const v = dados.bolaKmh === null ? 0 : Math.round(dados.bolaKmh);
    const maximo = Math.round(dados.bolaMax);
    // A cor segue a equipe que tocou por último na bola (sem toque ainda = branco)
    const coresBola = (dados.bolaTime === 0 || dados.bolaTime === 1) ? coresDaEquipe(dados.bolaTime) : null;
    const cor = coresBola ? coresBola.principal : COR.branco;
    const brilho = coresBola ? rgbaDe(cor, 0.6) : 'rgba(248,250,252,0.35)';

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
      texto(ctx, nomeDoTimeNaPartida(dados.bolaTime), 134, 128, { fonte: FONTE_DISPLAY, peso: 700, tamanho: 10, cor, alinhar: 'right', espaco: 1, largura: 60, reticencias: true });
    }
  },

  // ===== POSSE, CARRO, RANKING E SESSÃO =====
  possession(ctx, botao) { desenharPosse(ctx, botao); },
  carspeed(ctx) { desenharCarro(ctx); },
  ranking(ctx, botao) { desenharRanking(ctx, botao); },
  session(ctx, botao) { desenharSessao(ctx, botao); },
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
  possession: 'tPosse', carspeed: 'tCarro', ranking: 'tRanking', session: 'tSessao',
};
function tituloDoBotao(tipo) {
  // Botões de uma equipe mostram o nome da equipe da partida atual (ex.: PLACAR · <EQUIPE>)
  if (tipo === 'scoreblue') return tr('tPlacar') + ' · ' + nomeDoTimeNaPartida(0);
  if (tipo === 'scoreorange') return tr('tPlacar') + ' · ' + nomeDoTimeNaPartida(1);
  if (tipo === 'boostblue') return tr('tBoost') + ' · ' + nomeDoTimeNaPartida(0);
  if (tipo === 'boostorange') return tr('tBoost') + ' · ' + nomeDoTimeNaPartida(1);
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
    this.pagina = 0;        // página atual (históricos, ranking, sessão)
    this.paginaAte = 0;     // até quando a página do histórico fica aberta
    this.modoPosse = 'partida'; // botão Posse: 'partida' ou 'minuto'
    this.feedbackAte = 0;
    this.ultimoToque = 0;       // para o toque duplo do botão Sessão
  }

  // Chamado quando você aperta o botão. Cada tipo reage de um jeito:
  //   Defesas/Placar: histórico paginado · Posse: alterna o modo
  //   Meu Carro: zera a velocidade máxima · Ranking: próxima página
  //   Sessão: alterna resumo/médias (toque duplo zera)
  aoApertar() {
    const tipo = this.actionType;
    if (tipo === 'saves' || tipo === 'score' || tipo === 'scoreblue' || tipo === 'scoreorange') {
      const total = tipo === 'saves' ? totalPaginasDefesas() : totalPaginasGols();
      if (this.pagina === 0) this.pagina = 1;
      else if (this.pagina < total) this.pagina++;
      else this.pagina = 0;
      this.paginaAte = Date.now() + TEMPO_HISTORICO_MS;
      if (this.pagina > 0) setTimeout(() => this.voltarAoResumo(), TEMPO_HISTORICO_MS + 100);
    } else if (tipo === 'possession') {
      this.modoPosse = this.modoPosse === 'minuto' ? 'partida' : 'minuto';
    } else if (tipo === 'carspeed') {
      dados.carroMax = 0;
    } else if (tipo === 'ranking') {
      const total = Math.max(1, Math.ceil(dados.jogadores.length / RANKING_POR_PAGINA));
      this.pagina = (this.pagina + 1) % total;
    } else if (tipo === 'session') {
      const agora = Date.now();
      if (agora - this.ultimoToque < 800) { // toque duplo: zera a sessão
        dados.sessao = { partidas: 0, vitorias: 0, derrotas: 0, pontos: 0, gols: 0, assist: 0, defesas: 0, chutes: 0, toques: 0, demos: 0, ultimaContada: dados.sessao.ultimaContada };
        this.pagina = 0;
        this.feedbackAte = agora + 2000;
        setTimeout(() => this.draw(), 2100);
      } else {
        this.pagina = this.pagina > 0 ? 0 : 1;
      }
      this.ultimoToque = agora;
    } else {
      return;
    }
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
      const aviso = avisoAtivo();
      const contando = (dados.contagem && Date.now() < dados.contagem.ate) || Date.now() < dados.vaiAte;
      // Botões que funcionam mesmo fora de partida
      const semPartida = this.actionType === 'session';
      if (!dados.conectado) {
        // Jogo fechado: DESCONECTADO em todos os botões
        desenharEspera(ctx, titulo);
      } else if (dados.partidaAtiva && dados.avisosTodos && aviso) {
        // Opção ligada: o aviso aparece em TODOS os botões ao mesmo tempo
        desenharToast(ctx, aviso);
      } else if (dados.partidaAtiva && contando && this.actionType === 'time') {
        // Contagem do kickoff e o "VAI!": só no botão Tempo
        desenharContagem(ctx);
      } else if (!desenhar || (!dados.partidaAtiva && !semPartida)) {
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
  // Opção "avisos em todos os botões" (vale a escolha mais recente, igual ao idioma)
  let avisosTodos = param.alertsAll === 'sim' ? true : param.alertsAll === 'nao' ? false : null;
  let avisosTodosEm = avisosTodos !== null ? Number(param.alertsAllAt) || 0 : 0;
  if (anterior && anterior.avisosTodosEm > avisosTodosEm) {
    avisosTodos = anterior.avisosTodos;
    avisosTodosEm = anterior.avisosTodosEm;
  }
  configsPorBotao[context] = {
    nome: String(param.playerName || '').trim(),
    idioma,
    idiomaEm,
    avisosTodos,
    avisosTodosEm,
    quando: Date.now(),
  };
  const idiomaEmAntes = dados.idiomaEm;
  const avisosEmAntes = dados.avisosTodosEm;
  recalcularConfiguracao();
  // Escolha nova agora: grava também nos outros botões, para não se perder
  // se você remover o botão onde escolheu.
  if (emTempoReal && (dados.idiomaEm > idiomaEmAntes || dados.avisosTodosEm > avisosEmAntes)) {
    repassarConfiguracao(context);
  }
}

function recalcularConfiguracao() {
  let melhor = null;
  let melhorIdioma = null;
  let melhorAvisos = null;
  for (const ctx in configsPorBotao) {
    const c = configsPorBotao[ctx];
    // vale o último nome digitado em qualquer botão
    if (c.nome && (!melhor || c.quando > melhor.quando)) melhor = c;
    // vale o idioma escolhido por último (pela data gravada junto com ele)
    if (c.idioma && c.idiomaEm > 0 && (!melhorIdioma || c.idiomaEm > melhorIdioma.idiomaEm)) melhorIdioma = c;
    // idem para a opção de avisos em todos os botões
    if (c.avisosTodos !== null && c.avisosTodos !== undefined && c.avisosTodosEm > 0
      && (!melhorAvisos || c.avisosTodosEm > melhorAvisos.avisosTodosEm)) melhorAvisos = c;
  }
  dados.nomeConfigurado = melhor ? melhor.nome : '';
  dados.idioma = melhorIdioma ? melhorIdioma.idioma : 'pt'; // nunca escolheu = português
  dados.idiomaEm = melhorIdioma ? melhorIdioma.idiomaEm : 0;
  dados.avisosTodos = melhorAvisos ? melhorAvisos.avisosTodos : false; // padrão: só no botão do assunto
  dados.avisosTodosEm = melhorAvisos ? melhorAvisos.avisosTodosEm : 0;

  pedirRedesenho();
}

// Grava idioma e opção de avisos em todos os outros botões do deck
function repassarConfiguracao(origem) {
  for (const ctx in ACTIONS) {
    if (ctx === origem) continue;
    const atual = paramsPorBotao[ctx] || {};
    const avisos = dados.avisosTodos ? 'sim' : 'nao';
    if (atual.language === dados.idioma && Number(atual.languageAt) === dados.idiomaEm
      && atual.alertsAll === avisos && Number(atual.alertsAllAt) === dados.avisosTodosEm) continue;
    const novo = Object.assign({}, atual, {
      language: dados.idioma, languageAt: dados.idiomaEm,
      alertsAll: avisos, alertsAllAt: dados.avisosTodosEm,
    });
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
    versao: 'diag-14',
    avisosTodos: dados.avisosTodos,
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
