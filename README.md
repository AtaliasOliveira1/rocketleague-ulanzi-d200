# 🚀 Rocket League Stats - Plugin Ulanzi

![Version](https://img.shields.io/badge/version-1.1.0-blue)
![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-lightgrey)
![License](https://img.shields.io/badge/license-MIT-green)

Acompanhe o status da partida em tempo real no Rocket League diretamente no seu Ulanzi Deck! 🎮⚽

---

## 📸 Prévia dos Botões

![Prévia dos Botões](https://i.postimg.cc/g2yRTgfx/previa-botoes.png)

---

## ✨ Funcionalidades

| Botão | Descrição |
|-------|-----------|
| 🏆 **Placar** | Placar atual (Azul vs Laranja) |
| 🔵 **Placar Azul** | Só os gols do time azul, em um número grande. Pisca quando o azul faz gol |
| 🟠 **Placar Laranja** | Só os gols do time laranja, em um número grande. Pisca quando o laranja faz gol |
| ⏱️ **Tempo** | Tempo de jogo atual, arena e velocidade da bola (km/h) |
| ⚽ **Velocidade da Bola** | Velocidade da bola em **tempo real** (km/h), com a cor do último time que tocou nela, uma barra de velocidade e o **máximo da partida** |
| 📊 **Meus Stats** | Estatísticas do seu jogador (pontos, gols, assistências) |
| 🔢 **Meus Pontos / Meus Gols / Minhas Assistências / Meus Chutes ao Gol / Minhas Defesas / Meus Toques na Bola / Minhas Demolições** | **Um botão para cada estatística** do seu jogador: o número em destaque, o total da sua equipe e a sua posição entre todos os jogadores (**★ LÍDER** quando ninguém tem mais que você) |
| 🔋 **Boost** | Nível de boost atual do seu jogador |
| 🔵 **Boost Azul** | Média de boost do time azul + uma barra por jogador (veja a observação abaixo) |
| 🟠 **Boost Laranja** | Média de boost do time laranja + uma barra por jogador (veja a observação abaixo) |
| 🧤 **Defesas** | Total de defesas de cada time, última defesa e um aviso grande quando alguém defende. **Aperte o botão** para ver o histórico com os nomes |
| 📢 **Eventos** | Feed de eventos (gols, defesas, traves, demolições, toques na bola, fim de jogo) |
| 🎯 **Posse de Bola** | Posse de bola de cada equipe em %, com barra nas cores das equipes. **Aperte** para alternar entre partida inteira e último minuto |
| 🏎️ **Meu Carro** | Velocidade do seu carro em tempo real (velocímetro), status (supersônico, parede, drift, no ar) e máxima da partida. **Aperte** para zerar a máxima |
| 🏅 **Ranking** | Ranking de pontos da partida, com você destacado. **Aperte** para paginar |
| 📈 **Sessão** | Vitórias/derrotas e seus gols/assistências/defesas acumulados desde que o plugin abriu. **Aperte** para ver as médias por partida; **toque duplo** zera |

> ⚠️ **Sobre o Boost Azul / Boost Laranja:** o Rocket League só envia o boost do **seu** carro.
> O boost de colegas e adversários só é enviado quando você está em **modo espectador**.
> Jogando normalmente, o botão do seu time mostra só o seu boost (“MÉDIA · 1 DE 3”) e o do
> time adversário mostra “INDISPONÍVEL”. Como espectador, os dois mostram a média completa.

### 🧤 Histórico de defesas

Aperte o botão **Defesas** durante a partida:

- **1º toque:** abre o histórico, com a cor do time, o **nome de quem defendeu** e o relógio da partida naquele momento (★ marca defesa épica). Mostra 5 por página, da mais nova para a mais antiga.
- **Próximos toques:** passam para a página seguinte. Depois da última página, o botão volta ao resumo.
- **Sem tocar por 10 segundos**, ele volta sozinho ao resumo.
- Quando alguém defende, o aviso grande aparece na hora, mesmo com o histórico aberto.
- O histórico guarda as últimas 50 defesas e é zerado quando uma nova partida começa.

### 🎨 Cores reais das equipes

Quando uma equipe tem nome e cores personalizados (por exemplo em torneios ou no
modo de equipes do jogo), os botões usam as **cores reais da equipe** enviadas pelo
jogo (`ColorPrimary` / `ColorSecondary`): placar, boost por time, defesas, feed de
eventos, avisos de gol/defesa, seus stats e a velocidade da bola mudam junto.
Cores escuras demais são clareadas automaticamente para não sumirem no fundo do
botão. Sem cor personalizada, vale o azul/laranja de sempre.

### 📣 Avisos grandes em todos os botões

Quando sai um gol, uma defesa, uma bola na trave ou uma demolição, o aviso grande
aparece **só no botão daquele assunto** (placar no gol, defesas na defesa, bola na
trave...). Se preferir o aviso **em todos os botões do plugin ao mesmo tempo**, para
ficar bem visível, ative na configuração de qualquer botão, no campo **Avisos
grandes**. A escolha fica salva.

Apertar um botão de **placar** mostra o **histórico de gols** (quem fez, quem deu a
assistência, velocidade e relógio). O botão **Tempo** pulsa vermelho nos últimos
10 segundos e dourado na prorrogação, e a contagem do kickoff (3-2-1) aparece nos botões.

### 🌐 Idioma dos botões (português / inglês)

Na configuração de **qualquer botão** do plugin (no Ulanzi Studio) existe o campo **Idioma dos botões**:

- Escolha **Português** ou **English**. A mudança vale para **todos** os botões do plugin, na hora, e fica **salva**: ao reabrir o Ulanzi Studio o idioma escolhido continua.
- Se você nunca escolher, o padrão é **português**.
- A própria tela de configuração também muda de idioma.
- O nome do time (Azul/Laranja ou Blue/Orange) acompanha o idioma. Nomes personalizados de times (por exemplo em torneios) são mantidos como o jogo enviar.

---

## 🛠️ Requisitos

- **Ulanzi Studio** (versão 3.0.11 ou superior)
- **Rocket League** instalado
- **Ulanzi Deck** ou dispositivo compatível

---

## ⚙️ Configuração do Rocket League

Para o plugin funcionar, você precisa configurar o arquivo `TAStatsAPI.ini` do Rocket League.

### Passo 1: Localizar o arquivo

Abra o arquivo no caminho:
```
Documents\My Games\Rocket League\TAGame\Config\TAStatsAPI.ini
```

### Passo 2: Editar o arquivo

Apague todo o conteúdo e cole o seguinte texto:

```ini
[TAGame.MatchStatsExporter_TA]
Port=49123
WebPort=49124
PacketSendRate=10

[IniVersion]
0=1786226255.000000
```

### Passo 3: Salvar

Salve o arquivo. O WebSocket fica fixo em `ws://127.0.0.1:49124`.

---

## 📦 Instalação

### Manual

1. Baixe a versão mais recente do plugin
2. Copie a pasta `com.ataliasoliveira1.rocketleaguestats.ulanziPlugin` para:
  - **Windows**: `%APPDATA%\Ulanzi\Plugins\`
  - **macOS**: `~/Library/Application Support/Ulanzi/Plugins/`
3. Reinicie o Ulanzi Studio

---

## 🎮 Como Usar

1. **Configure o Rocket League** seguindo os passos acima
2. **Instale o plugin** no Ulanzi Studio
3. **Arraste os botões** para o seu deck:
  - Placar (ou **Placar Azul** e **Placar Laranja**, um número em cada botão)
  - Tempo
  - **Velocidade da Bola**
  - Meus Stats (ou um botão para cada estatística: **Meus Gols**, **Minhas Assistências**, **Meus Chutes ao Gol**, **Minhas Defesas**, **Meus Toques na Bola**, **Minhas Demolições**, **Meus Pontos**)
  - Boost (ou **Boost Azul** e **Boost Laranja**, para o boost por time)
  - Defesas (aperte para ver o histórico)
  - Eventos
4. **Configure seu nome** (opcional):
  - Preencha o campo "Nome do Jogador" com seu nome no jogo
5. **Escolha o idioma** dos botões (opcional): português ou inglês, no campo "Idioma dos botões"
6. **Abra o Rocket League** e aproveite!

---

## 🔧 Configuração do Jogador

Para que o botão "Meus Stats" mostre seus dados corretamente, você pode configurar seu nome:

1. No Ulanzi Studio, clique com botão direito no botão desejado
2. Acesse as configurações (ícone de engrenagem)
3. Preencha o campo **Nome do Jogador** com seu nome exato no Rocket League

Se não configurar, o plugin tentará identificar você automaticamente pelo foco da câmera ou pelo único jogador humano na partida.

---

## 📊 Indicadores de Conexão

Cada botão possui um indicador no canto superior direito:

| Cor | Status |
|-----|--------|
| 🟢 **Verde** | Conectado e recebendo dados da partida |
| 🟡 **Amarelo** | Conectado, mas sem partida ativa |
| 🔴 **Vermelho** | Desconectado do jogo |

---

## 🐛 Solução de Problemas

### O plugin não mostra dados

1. Verifique se o Rocket League está aberto
2. Confirme se o arquivo `TAStatsAPI.ini` foi configurado corretamente
3. Verifique se o WebSocket está na porta `49124`
4. Reinicie o Rocket League após configurar o arquivo

### Conexão caindo frequentemente

- Verifique se não há outro programa usando a porta `49124`
- Tente reiniciar o Ulanzi Studio
- Verifique se o Rocket League está atualizado

### Nome do jogador não aparece

- Certifique-se de que o nome está exatamente igual ao do jogo
- O nome é sensível a maiúsculas/minúsculas
- Se não configurar, o plugin usa detecção automática

---

## 🏗️ Desenvolvimento

Este plugin é desenvolvido em JavaScript e utiliza:
- WebSocket para comunicação com o Rocket League Stats API
- Canvas API para renderização nos botões
- Ulanzi API para integração com o deck

---

## 📝 Informações

- **Autor**: Atalias Lô-Amí
- **Versão**: 1.0.4
- **Categoria**: Jogos
- **Repositório**: [GitHub](https://github.com/AtaliasOliveira1/ulanzideck-rocket-league-stats)

---

## 📄 Licença

Este projeto está licenciado sob a Licença MIT.

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

---

<div align="center">

**Feito com ❤️ para a comunidade de Rocket League**

[⬆ Voltar ao topo](#-rocket-league-stats---plugin-ulanzi)

</div>