# Jujutsu Clash — Cursed Arena (fan game)

Jogo de luta 2D em HTML5 Canvas. Abra `index.html` no navegador (ou use Live Server no VS Code).

## Conteúdo
- 11 personagens: Yuji, Megumi, Nobara, Gojo, Sukuna, Todo, Toji, Yuta, Geto, Maki, Choso
- 5 mapas animados com parallax: Shibuya, Escola Jujutsu, Colônia, Santuário, Vazio Infinito
- Modos: VS CPU, 2 Jogadores, Tutorial guiado, Modo Treino (boneco: parado/defende/pula/CPU)
- Menu, seleção de personagem, seleção de mapa, configurações (dificuldade, tempo, rounds, tremor, música, volume), controles
- Técnica especial e suprema únicas por personagem, combos, defesa, dash, hitstop, câmera tremendo, sons sintetizados

## Controles
P1: A/D mover, W pular, S defender, J rápido, K forte, L especial (30), U suprema (100), Shift dash
P2: setas, N rápido, M forte, vírgula especial, ponto suprema, / dash
Esc pausa. No treino: T muda o boneco, R reposiciona.

## Como modificar
- `js/game.js`: lista `CH` (personagens, vida/velocidade/poder, nomes de golpes), `ST` (mapas), `M` (dano/tempo dos golpes)
- Sprites em `assets/sprites/<id>/` (idle, walk, dash, attack...). Os valores `BB` guardam a área útil de cada sprite.
- Para trocar um mapa por imagem: substitua a função `d` do mapa por `c.drawImage(...)`.
