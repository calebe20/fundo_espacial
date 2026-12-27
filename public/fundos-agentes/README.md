# Fundos dos agentes

Salve nesta pasta os novos fundos e as versões editadas. Use um HTML completo com CSS e JavaScript incorporados e teste a animação dentro de um iframe.

- **Fundo novo:** use um nome como `nebulosa-violeta.html`.
- **Melhoria de um original:** use `<id-do-original>--<nome-da-versao>.html`. Por exemplo, `space2-html--nebulosas-suaves.html` abre a versão ao lado de **Space 2 (HTML)**. O ID é o nome do arquivo da galeria sem o prefixo `preview-` nem a extensão `.html`.
- Use letras minúsculas sem acentos, números e hífens. Crie um arquivo por versão para manter as anteriores disponíveis.

Recarregue o laboratório para ver o arquivo em **Fundos dos agentes**. As cópias usadas como referência ficam em `../background-previews/`.

## Fundos prontos nesta pasta

Todos são arquivos autônomos (CSS e JS embutidos), sem imagens externas: a cena é desenhada em canvas na primeira carga e depois só é composta, então o custo por quadro é baixo.

- **`campo-estrelas.html`** — campo de estrelas esparsas sobre céu quase preto, bem discreto.
- **`campo-profundo.html`** — campo profundo com centenas de galáxias (espirais, elípticas, de perfil e irregulares), estrelas de campo esparsas e véu de cirros interestelares.
- **`nebulosa-calma.html`** — céu calmo com halo tênue e pontuações de estrelas, sem objeto em destaque.
- **`nebulosa-emissao.html`** — nebulosa de emissão em rosa dessaturado com frente de ionização, poeira escura entrelaçada e aglomerado de estrelas jovens embutido.
- **`via-lactea.html`** — faixa da Via Láctea bem suave, quase imperceptível, só com a granulação das estrelas.
- **`via-lactea-densa.html`** — Via Láctea ocupando o quadro: dezenas de milhares de estrelas, poeira interestelar em filamentos escuros, núcleo morno e brilho difuso.

### Cuidados de qualidade que devem ser mantidos

- Luminância baixa: média entre 9 e 18 de 255, com menos de 3% dos pixels acima de 60. É fundo de site, não peça de galeria — texto por cima precisa continuar legível.
- Paleta fotográfica dessaturada (creme, marrom, rosa queimado, azul-petróleo). Nada de violeta neon, brilho estourado ou objeto gigante centralizado.
- Estrutura vem de ruído fractal (fBm e ridged) e de milhares de pontos de estrela; nunca de manchas radiais soltas.
- Cortes de máscara sempre com decaimento suave (`smooth`), porque corte seco em mapa de baixa resolução vira aresta serrilhada depois da ampliação.
- Movimento discreto: deriva de 1 a 2 px em minutos, cintilação lenta, sem paralaxe chamativa.
- Desempenho: cena pré-renderizada, DPR limitado, pausa quando a aba está oculta, `resize` com debounce e respeito a `prefers-reduced-motion` (um quadro estático).
