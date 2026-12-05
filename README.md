# Jujutsu Clash — Cursed Arena (fan game)

Jogo de luta 2D em HTML5 Canvas. Abra `index.html` no navegador (ou use Live Server no VS Code).

## Conteúdo
- 12 personagens: Yuji, Megumi, Nobara, Gojo, Sukuna, Todo, Toji, Yuta, Geto, Maki, Choso e Mahito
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

## Classes (v2.1)
- **Feiticeiro** (Gojo, Megumi, Nobara, Sukuna, Yuta, Geto, Choso): usa energia amaldiçoada; especial 30, suprema 100.
- **Restrição Celestial** (Toji, Maki): sem energia amaldiçoada. Barra de Fúria (enche ao bater/apanhar), especial por recarga (~3,3 s), +vida e +velocidade, resiste 20% a projéteis, ignora o Azul e o Infinito. Suprema é uma sequência física.
- **Combatente** (Yuji, Todo): golpes fortes têm chance de Black Flash (crítico x2.6).
- **Gojo**: Infinito — defender anula o dano enquanto tiver energia.

## Movimentação e combate
Buffer de comandos (9 frames), aceleração/frenagem suaves, dash cancelável em ataque, combo J-J-J (3º hit lança), cancelar J/K em L ou K ao acertar.

## Trocar sprites e mapas
- Mapas: coloque `assets/stages/stage-1.png` ... `stage-5.png` (horizontal, ~1920x1080). Se o arquivo existir, substitui o mapa desenhado no código.
- Sprites: pasta `assets/sprites/<id>/`. Cada arquivo é uma tira horizontal com quadros do mesmo tamanho do personagem (`fw`/`fh` em `CH`). Nomes reconhecidos: idle, walk, jump, dash, attack, light, heavy, sp, ul, block, hurt, ko. Adicione o nome na lista `f` do personagem em `js/game.js` e rode as medidas (campo `BB`) se o desenho mudar de tamanho.


## Retratos de seleção
- Retratos dedicados em `assets/portraits/<id>.png`, separados das sprites de gameplay.
- Personagem adicional: Mahito, com visual próprio em Canvas enquanto recebe uma spritesheet dedicada.
