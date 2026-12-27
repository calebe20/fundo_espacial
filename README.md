# Laboratório de Fundos

Ambiente local para visualizar os 21 fundos HTML do ESTUDOPRO e testar alterações feitas por outras IAs.

## Abrir

No PowerShell, nesta pasta, execute `npm.cmd start` ou `node server.mjs` e acesse [127.0.0.1:4173](http://127.0.0.1:4173). O projeto usa Node.js e dispensa instalação de pacotes.

## Testar uma melhoria

1. Escolha um fundo na galeria.
2. Clique em **Escrever prompt**, descreva a mudança e escolha entre enviar o original ou o HTML do editor.
3. Clique em **Copiar prompt + HTML** e cole o conteúdo na IA de sua preferência.
4. Cole a resposta no **Editor HTML** ou use **Importar arquivo** para abrir um `.html`.
5. Clique em **Ver nova versão** (ou pressione Ctrl+Enter no editor). A comparação abre lado a lado em telas largas e empilhada em telas estreitas. Use **Celular** ou **Tela cheia** para verificar outros tamanhos.
6. Use **Baixar HTML** para guardar a versão como arquivo. O laboratório guarda um rascunho por fundo e o texto do prompt no navegador.

**Testar outro HTML** abre o editor para testar um arquivo avulso. **Carregar original** coloca uma cópia editável do fundo selecionado no editor.

Os arquivos da galeria ficam em `public/background-previews/`. Quando um deles usa o CSS ou JavaScript compartilhado dessa pasta, o laboratório incorpora a dependência ao copiar o prompt, carregar o original no editor ou baixar o HTML.

## Salvar fundos feitos por agentes

Coloque os HTMLs em [public/fundos-agentes/](public/fundos-agentes/README.md) e recarregue a página. Eles aparecem na seção **Fundos dos agentes**. Use `nebulosa-violeta.html` para um fundo novo ou um nome como `space2-html--nebulosas-suaves.html` para abrir a comparação com um original. O botão **Baixar HTML** já sugere um nome compatível com a pasta.

## Referência do ESTUDOPRO

O item **Space 2 (HTML)** é a versão independente de teste. Os fundos React da seção **Plano de fundo** ficam no ESTUDOPRO, em `src/components/ui/backgrounds/`. Space 1, Space 2, Space 3 e Espaço Pro correspondem a `SpaceBackground1.tsx` até `SpaceBackground4.tsx`. Padrão, Galáxia, Pôr do Sol, Oceano e Minimalista usam `ModernBackground.tsx`.
