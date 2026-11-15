# Thiz Creative Studio — análise para iniciar o projeto

Inspeção: 15/11/2026, America/Sao_Paulo. Escopo autorizado nesta etapa: análise e documentação. O projeto não foi implementado e o Canva/site de origem não foram alterados.

Fontes: [design Canva, seis páginas](https://www.canva.com/design/DAHF0NuKh7s/VXu7ucnJusSFwyPLg0AlSg/edit) e [site publicado](https://thizcreativestudio.my.canva.site/). Evidências locais: texto integral extraído do Canva, seis prévias, HTML/estado público do site e capturas de navegador disponíveis nesta pasta. A estrutura do Canva e o estado público foram comparados; metadados e alguns rótulos diferem entre as duas representações.

## 1. O negócio e a função atual do site

A Thiz apresenta bolsas e acessórios artesanais, com forte presença de crochê, tramas, fios e personalização por cor. A identidade se aproxima de um catálogo de moda autoral. A coleção Work/Office estende o posicionamento para a rotina de trabalho e estudo.

Hoje, o site funciona como catálogo com atendimento no WhatsApp. O caminho observado é: início → categoria → consulta de fotos/preços → voltar ao início → contato → WhatsApp ou Instagram. Não identifiquei carrinho, checkout, seleção interativa de variações ou cadastro de clientes no material inspecionado. Isso descreve a interface visível, não uma auditoria de sistemas internos da empresa.

Os avisos atuais informam personalização de cores, alteração de valor conforme tamanho e consulta de disponibilidade para projetos fora do catálogo. Não há informação suficiente para assumir estoque, produção sob encomenda para todos os itens, prazo de produção, envio nacional, meios de pagamento ou política de troca.

## 2. Mapa das seis páginas

| Página | Conteúdo observado | Papel na jornada |
|---|---|---|
| Início | Marca manuscrita, menu, estrelas e três avisos sobre personalização | Entrada e escolha de categoria |
| Bolsas | Sete modelos, incluindo Basic com três tamanhos | Consulta de produto e preço |
| Acessórios | Sete itens: chapéu, lenços, porta-óculos, colar e suportes | Ampliar a escolha e complementar a compra |
| Charms | Cinco grupos de chaveiros | Compra de menor valor e personalização |
| Work | Sete itens; bolsa e case com variações Kindle/tablet/notebook | Coleção para trabalho e estudo |
| Faça seu pedido | WhatsApp e Instagram | Conversão em conversa |

No estado público, os slugs configurados são início na raiz, `bolsas`, `acessorios`, `charms`, `work` e `contato`. Os links internos do documento usam referências `#page-0` a `#page-5`; o Canva pode tratá-las via JavaScript. Não assumir que são simples âncoras de uma página única em uma futura implementação.

## 3. Inventário comercial

Há 26 entradas de modelos/grupos de produtos no catálogo; não são 26 SKUs validados. São 32 combinações de modelo/tamanho com preço explícito, contando P/M/G da Basic e Kindle/tablet/notebook de Bolsa Office e Case. Cores, materiais e desenhos podem multiplicar as variações; não foram contados como SKUs por falta de regras completas.

| Categoria | Modelos e preços exibidos em reais |
|---|---|
| Bolsas | Basic: P 70, M 80, G 90; Carteira 90; Necessária 80; Gota do mar 100; Love 100; Sunset 90; Coqueiral 110 |
| Acessórios | Bucket Hat 70; lenço sem franja 60; lenço com franja 70; porta-óculos 45; Colar Gravatinha 25; porta-taça 25; porta-garrafa 55 |
| Charms | Laço 16; Nó chinês 12; Franja 10; Nó celta 12; Chaveiros fofos 10 |
| Work | Bolsa Office: Kindle 80, tablet 100, notebook 120; Case: Kindle 60, tablet 70, notebook 80; Bagzinha 80; Triângulo bag 100; Fone case 25; Mini carteira 30; Porta-copo 10 |

Os valores são transcrição da referência, não confirmação comercial da marca. Os nomes foram normalizados para leitura, preservando o sentido. “Necessária” deve ser confirmado: pode ser nome autoral ou referência a nécessaire. A associação de corino, miçanga e crochê ao Colar Gravatinha é sugerida pela composição; validar como opções comerciais. O inventário estruturado acompanha esta análise em `catalogo-referencia.json`.

## 4. Identidade visual a preservar

O ponto mais forte é a combinação de marca manuscrita, títulos serifados, vermelho profundo, creme/rosé, fotografias reais e ornamentos de estrelas. O resultado tem personalidade artesanal e editorial. A coleção Work usa uma variação terrosa, com colagens ligadas a trabalho e estudo.

### Cores confirmadas no código e nas prévias

| Cor | Uso observado |
|---|---|
| `#7B0202` | Fundo principal vinho/vermelho profundo, títulos e detalhes |
| `#F1E4E7` | Fundo rosé claro das páginas de catálogo |
| `#F2EBE2` | Texto creme em áreas escuras |
| `#DFDAC3` | Preenchimento claro da marca na abertura |
| `#F5DADF` | Textos e elementos do contato |
| `#674B38` | Fundo marrom do cabeçalho Work |
| `#DDC5AE` | Fundo bege da coleção Work |

As cores foram extraídas do HTML/estado do site e conferidas por contagem determinística de pixels nas prévias. `cores-medidas.json` registra frequências RGB exatas, incluindo as fotografias. Não é um relatório de clustering/Delta E do script original da skill, nem uma medição de contraste de todos os elementos.

O estado público lista as famílias **Arsenica**, **Moonshine**, **Mistrully** e **Arimo**. Os IDs aplicados ao texto indicam Arsenica no catálogo, Moonshine no menu e Mistrully na marca. Arimo também consta no pacote; isso não comprova seu uso em toda a interface. Confirmar licença para uso web fora do Canva antes de reutilizar fontes. O logotipo deve ser obtido como asset autorizado, preservando sua forma, em vez de ser redigitado.

O catálogo alterna imagens e legendas em composições assimétricas. As fotos mostram textura e acabamento, um atributo relevante da peça. Bordas finas, sublinhados e linhas ligam os rótulos às fotos. A aplicação futura deve preservar o caráter editorial, com uma leitura mais consistente de produto, preço e ação.

## 5. Problemas e oportunidades, por prioridade

### Alta — caminho de compra e informação

**Prioridade imediata: largura estreita.** As capturas `inicio-mobile.png` e `contato-mobile.png`, de navegador em 390 × 844 px, mostram conteúdo cortado à direita: menu, avisos, título e contatos. Isso foi observado em viewport estreito de navegador desktop, sem emulação touch ou aparelho físico; não generaliza o resultado para todos os celulares. A tentativa de captura da categoria Bolsas não gerou imagem. A nova implementação deve ser validada nesse tamanho, com texto e chamadas de compra integralmente acessíveis.

1. **Produto sem ação individual de pedido.** As categorias inspecionadas têm links de retorno; a compra depende da página de contato. Proposta: botão por produto para conversar no WhatsApp com modelo e variação preenchidos.
2. **Escolha de tamanho/cor sem regras suficientes.** P/M/G e Kindle/tablet/notebook não informam medidas. Proposta: medidas reais, compatibilidade, opções válidas e política de preço por variação.
3. **Informações de compra incompletas.** Produção, disponibilidade, pagamento e entrega não aparecem no conteúdo extraído. Proposta: validar essas regras com a marca e explicá-las perto do pedido.
4. **Abertura dominada pela marca e avisos.** No desktop observado, a marca ocupa grande parte da primeira tela, sem produto em destaque. Proposta: apresentar imediatamente o que se vende, uma foto forte e a entrada para o catálogo; manter os avisos próximos às escolhas relevantes.

### Média — navegação, consistência e acessibilidade

5. **Menu duplicado no desktop.** Há a navegação do site publicado no topo e o menu desenhado dentro da abertura. Proposta: uma navegação única, com contato sempre alcançável.
6. **Retorno como caminho predominante.** Sair da categoria para escolher outra ou fazer pedido adiciona etapas. Proposta: categorias acessíveis em todas as telas e chamada de pedido por item.
7. **Composição e leitura variam bastante.** Fotografias, proporções e posição das legendas mudam. Proposta: grade responsiva consistente, preservando colagens em pontos editoriais específicos.
8. **Revisão de texto.** Exemplos observados: “ASSESSORIOS”, “Tamanhos diferente”, “Tamnho” e “Triangulo”. Padronizar “Acessórios”, “Tamanhos diferentes”, “Tamanho”, “Triângulo”, “WhatsApp” e moeda `R$ 70,00`. Confirmar nomes autorais antes de corrigi-los.
9. **Nomes e preços pequenos em prévias de catálogo.** O problema é aparente nas miniaturas; o tamanho final no celular precisa ser medido em navegador. Proposta: textos HTML legíveis, fotos ampliáveis, foco visível e áreas de toque adequadas.

### Média — descoberta e operação

10. **Título da raiz é “Contato”.** Confirmado no `<title>` e em `og:title`, embora a primeira página seja Início. Proposta: título e descrição próprios da marca; conferir também previews sociais das categorias.
11. **Dados sem estrutura de produto detectada no HTML inicial.** Não encontrei `application/ld+json` no HTML baixado. Isso não prova ausência de toda estratégia de SEO. Proposta: metadados, semântica, URLs, imagens e, quando aplicável, dados estruturados consistentes com o conteúdo real.
12. **Atualização comercial depende da composição.** Os preços estão em caixas de texto do design. Proposta: uma fonte de catálogo estruturada para reduzir inconsistências ao alterar preço, tamanho ou disponibilidade.

## 6. Base sugerida para o projeto

**Recomendação inicial:** catálogo responsivo com pedidos pelo WhatsApp, mantendo as quatro categorias e a identidade da Thiz. É a evolução mais diretamente sustentada pela jornada já utilizada pela marca. Checkout, cobrança, conta de cliente e painel administrativo dependem de decisão de escopo; não foram aprovados nesta etapa.

Estrutura proposta:

1. Início: proposta da marca, foto de destaque, categorias e seleção de peças.
2. Catálogo: filtros simples por categoria, fotos, nome, preço ou faixa de preço e ação de pedido.
3. Detalhe de produto: galeria, medidas, materiais, variações confirmadas, prazo e botão de WhatsApp contextualizado.
4. Personalização: como escolher cores, tamanhos e solicitar uma peça fora do catálogo.
5. Como comprar: pagamento, produção, entrega e dúvidas com respostas aprovadas pela marca.
6. Contato: WhatsApp e Instagram, com a mesma identidade de atendimento.

As telas 2 e 3 podem ser seções/estados do catálogo ou rotas próprias; a decisão deve acompanhar a necessidade de compartilhar links de produtos, indexação e facilidade de manutenção.

Exemplo de mensagem sugerida, sem envio: “Olá! Quero saber sobre a Bolsa Basic, tamanho M, na cor [cor]. Vocês conseguem confirmar disponibilidade, prazo e entrega para [CEP]?” O contato publicado é `https://wa.me/5581989292772`. Telefone e perfil devem ser confirmados antes do lançamento; nenhuma mensagem foi enviada.

## 7. Modelo mínimo de conteúdo

Produto: identificador estável, slug, nome original e revisado, categoria, descrição aprovada, imagens com autorização, texto alternativo, variantes, medidas, materiais, regra de disponibilidade, prazo informado, preço por variante e texto de pedido.

Variante: tamanho/compatibilidade, cor ou paleta válida, material quando selecionável, preço e disponibilidade. Guardar preços em centavos; exibir em reais. Cores e medidas não devem ser inventadas a partir das fotografias.

## 8. O que falta decidir com a marca

- Catálogo com WhatsApp ou compra e pagamento dentro do site?
- Preservação fiel do visual atual ou evolução mantendo a identidade?
- Peças prontas, encomendas ou ambos? Quais prazos e áreas de entrega?
- Medidas, materiais, cores, disponibilidade e preços atuais dos 26 modelos/grupos.
- Quem atualizará o catálogo e com que frequência?
- Fotos e logotipo originais autorizados; fontes web licenciadas ou alternativas aprovadas.
- Domínio e hospedagem, sem contratar ou publicar nada nesta fase.

## 9. Limites desta análise

O conteúdo das seis páginas foi inspecionado no Canva e no estado público do site. Há evidência visual de todas as páginas pelas prévias do design; o site publicado foi capturado no início em 1440 × 1000 px e no início/contato em 390 × 844 px. A captura de Bolsas em largura estreita não foi concluída. Isso não equivale a um teste completo de todos os gestos, larguras e dispositivos. Os destinos de WhatsApp/Instagram foram lidos, sem enviar mensagem, testar atendimento ou autenticar nas redes.

Não foram medidos Core Web Vitals, tráfego, conversão, indexação real ou desempenho de rede em condições móveis. Não foram feitos pedidos, pagamentos, testes de atendimento nem auditoria de infraestrutura. Assets de mídia no pacote podem conter variantes e recursos sem uso visível; sua presença não comprova efeito, player ou animação no site.

O arquivo `design-dna.json` acompanha o perfil visual. Campos sem evidência são marcados como não aferidos, e propostas não são apresentadas como valores medidos.
