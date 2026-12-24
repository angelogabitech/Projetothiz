# Thiz — landing page

Landing page estática em português, com fotos e fontes da referência Thiz, GSAP 3.13.0 e ScrollTrigger locais. Fonte de conteúdo: Canva/site da marca, analisados em 15/11/2026. Preços são os da referência e estão sujeitos a confirmação comercial.

## Abrir localmente

Execute `npm start` nesta pasta e abra `http://127.0.0.1:4189`. Não há instalação ou build. Os arquivos distribuídos ficam em `dist/`. Peças, coleções, categorias, textos, fotos das seções e contato ficam em `dist/conteudo.js`; `dist/app.js` só monta a página. O texto repetido em `index.html` serve para quem está sem JavaScript, e o QA confere se os dois são iguais. O site mostra o conteúdo publicado no banco e usa a cópia de `dist/conteudo.js` se o banco falhar. O painel fica em `/dashboard` (`dist/dashboard/`), com login por senha e autenticador no Supabase; o banco está em `banco/painel.sql` e `banco/painel-02-agendamento.sql`, nessa ordem; `banco/testar-permissoes.sql` confere as regras de acesso e `npm run qa:painel` testa o login e o editor com um Supabase simulado; cores e layout em `dist/style.css`.

## Experiência

Página única com abertura editorial, hero SunThiz animado pela rolagem (`dist/sunthiz.js`, frames em `dist/assets/sunthiz/`), cinco coleções, personalização, catálogo de 32 modelos/grupos (seis da SunThiz), destaque Work, instruções de pedido, dúvidas e contato. Filtros exibem subconjuntos da seleção. O diálogo nativo permite escolher tamanho e informar uma cor preferida; o link de WhatsApp inclui a escolha, mas só envia mensagem após ação no próprio WhatsApp. Não há checkout ou confirmação fictícia de pedido.

GSAP: timeline da abertura, revelações pontuais de seções, rotação curta da estrela ligada ao scroll e hover de imagens. O hero fica preso na tela com `position: sticky`; a rolagem continua nativa. `prefers-reduced-motion` desativa movimento não essencial; o conteúdo continua visível se GSAP não carregar. Fonte Arsenica regular/itálico, marca Mistrully e texto de apoio Arimo, todas presentes na referência.

## Skills examinadas e aplicação

Todas as nove novas skills em `Design/ui-skills-main/skills` foram lidas. Elas têm propósitos diferentes; não se deve afirmar que todas foram executadas como fluxos completos.

| Skill | Aplicação nesta entrega |
|---|---|
| baseline-ui | Hierarquia, espaçamento, foco, elementos nativos, estados e movimento restrito a transform/opacity. GSAP e os tokens da Thiz prevalecem sobre sugestões de stack/tema por pedido explícito do usuário. |
| fixing-accessibility | Dialog nativo, foco inicial e restauração, Escape, labels, alt, menu e FAQ nativos, filtros com estado e movimento reduzido. Não é certificação WCAG. |
| fixing-motion-performance | GSAP com transform/opacity, animações finitas, sem loops permanentes, sem layout/blur contínuos, limpeza por matchMedia. Sem benchmark de FPS em hardware fraco. |
| fixing-metadata | Título, descrição, canonical, OG/Twitter, favicon e idioma; domínio www.thizstudio.com.br, liberado para buscadores. Preview social externo não validado. |
| ui-skills-root | Catálogo local consultado para seleção. Nenhuma instalação da CLI necessária. |
| improve-ui | Princípio de preservar identidade considerado; auditoria read-only não acionada porque esta tarefa autoriza implementação. |
| create-design-md | Lida; fluxo de extração/lint/export de DESIGN.md não acionado. Os registros de identidade já estão na análise e o usuário pediu a página. |
| create-canvas | Lida; canvas de exploração não necessário para o fluxo da landing page. |
| component-canvas | Lida; comparador de componentes não incluído na experiência dos visitantes. |

Também foram aplicados os princípios de Apple Design, Motion Design/Design DNA já consultados e as skills GSAP core, timeline, ScrollTrigger e performance. Skills de produção de vídeo não foram acionadas: o resultado solicitado é uma landing page.

## Verificação

As animações usam GSAP Timeline, ScrollTrigger e quickTo, com as bibliotecas locais já existentes. A abertura desenha o contorno da marca na fonte Mistrully, preenche o lettering e exibe uma barra de preparação antes da entrada da página. Aguarda fontes e imagem principal, permite pular e libera o conteúdo em até 6,5 segundos se o módulo de animação falhar. Links diretos com âncora e preferência por movimento reduzido dispensam a abertura. A barra combina a sequência visual com a preparação desses recursos; não representa bytes de todas as imagens do catálogo.

Scroll reveals em sequência, parallax discreto na fotografia da história, estrela acompanhando a rolagem e respostas dos cards ao hover complementam a entrada. A foto principal inclina e os botões principais acompanham sutilmente o mouse apenas em dispositivos com ponteiro preciso. Os cards mantêm o efeito após filtrar produtos. Não há rolagem controlada por script nem animações em loop.

O QA também verifica conclusão e salto da abertura, foco após pular, mudança para movimento reduzido durante a abertura, recuperação por tempo limite, conteúdo sem JavaScript, catálogo sem GSAP e resposta/retorno do ponteiro na foto e em cards criados pelos filtros. Capturas da abertura ficam em `qa/abertura.png` e `qa/abertura-marca.png`.

`npm run check` confere sintaxe. `npm run qa` usa o Edge local em segundo plano via CDP, servidor temporário e perfil isolado, sem dependências adicionais. Confere larguras 320/390/768/1440, ausência de overflow lateral, imagens, GSAP, fontes, filtro Work, tamanho Notebook, codificação da cor na mensagem, diálogo/Escape e reduced motion. Capturas e resultados ficam em `qa/`, ignorados pelo Git. Não dispara WhatsApp nem realiza pedidos.

Domínio definitivo, valores atuais, direitos/licenças dos assets/fontes para lançamento comercial e regras de atendimento devem ser confirmados pela marca. Esta prévia preserva o acesso privado do Sites; nenhum conteúdo do site Canva foi alterado.
