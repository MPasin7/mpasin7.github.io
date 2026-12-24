'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const qs = s => document.querySelector(s)
  const all = s => [...document.querySelectorAll(s)]
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)')
  // A própria faixa permite pausar/retomar, sem adicionar controles visuais.
  const faixa = qs('.faixa-servicos')
  const fita = qs('.faixa-fita')
  if(faixa && fita){
    const configurarFaixa=()=>{
      faixa.classList.toggle('faixa-animada',!reduzido.matches)
      if(reduzido.matches){
        fita.removeAttribute('role')
        fita.removeAttribute('tabindex')
        fita.removeAttribute('aria-label')
      }else{
        fita.setAttribute('role','button')
        fita.tabIndex=0
        fita.setAttribute('aria-label','Social media, captação de conteúdo, tráfego pago e estratégia. '+(faixa.classList.contains('faixa-parada')?'Retomar movimento':'Pausar movimento'))
      }
    }
    const alternarFaixa=()=>{
      if(reduzido.matches)return
      faixa.classList.toggle('faixa-parada')
      configurarFaixa()
    }
    fita.addEventListener('click',alternarFaixa)
    fita.addEventListener('keydown',evento=>{
      if(!reduzido.matches&&(evento.key==='Enter'||evento.key===' ')){
        evento.preventDefault()
        alternarFaixa()
      }
    })
    configurarFaixa()
    reduzido.addEventListener('change',configurarFaixa)
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entrada])=>{
        faixa.classList.toggle('faixa-fora',!entrada.isIntersecting)
      }).observe(faixa)
    }
  }
  const janela = $('janela')
  const corpo = $('miolo')
  const botoes = qs('.acoes-modal')
  const entrada = $('produto')
  entrada.oninput=()=>entrada.setCustomValidity('')
  function tituloModal(titulo) {
    const h=criar('h2',titulo)
    h.id='titulo-janela'
    return h
  }
  function abrir() {
    if(!janela.open) janela.showModal()
    qs(".leitura").scrollTop=0
  }
  function acaoWA(texto) {
    const link=criar('a',texto,'btn destaque')
    link.href=dados.whatsapp
    link.target='_blank'
    link.rel='noopener noreferrer'
    link.prepend(icone('wa'))
    return link
  }
  // Conteúdo editorial local. O visitante escolhe o objetivo e pode copiar as pautas.
  const exemplos=[
    [/\b(aulas?|idiomas?|cursos?|professor\w*|treinamentos?|ingles|mentoria|escola|educa\w*|espanhol|reforco)\b/,
      'Ensine algo em 15 segundos','Comece com um erro comum de quem está aprendendo. Mostre como corrigir e deixe um desafio para quem está assistindo.',
      'Por dentro de uma aula','Mostre a passagem de uma dúvida para um exercício prático. Explique como você percebe quando é hora de avançar.',
      'Qual é o seu nível?','Proponha um teste de três perguntas. No fim, explique por qual aula começar em cada caso e como perguntar pela próxima turma.'],
    [/\b(imoveis|imovel|imobiliaria|corretor\w*|apartamentos?|aluguel|casas?)\b/,
      'Um detalhe além da planta','Mostre a luz natural e o som de um cômodo em dois horários. Deixe quem assiste imaginar a rotina naquele espaço.',
      'O que conferir na visita','Faça um passeio curto, parando em três pontos que merecem atenção, como ventilação, ruído e estado das janelas.',
      'Agende uma visita','Mostre um imóvel disponível, explique para qual rotina ele funciona bem e convide a pessoa a pedir horários de visita.'],
    [/\b(caf[eê]\w*|bolos?|pao|paes|padaria|doce\w*|confeit\w*|gastronom\w*|pizza\w*|lanche\w*|brigadeiro\w*|hamburg\w*|comida\w*|salgado\w*|sushi\w*|sorve\w*|marmit\w*|chocolate\w*|restaurante\w*|cerveja\w*|vinhos?|acai|fruta\w*|biscoito\w*|cookie\w*|chas?|aliment\w*)\b/,
      'Do ingrediente ao pedido pronto','Abra com o som do preparo. Mostre de perto o ingrediente que dá personalidade à receita, o preparo e o pedido pronto para sair.',
      'O ponto certo','Mostre como você percebe que o preparo está no ponto. Aproxime a câmera da textura e explique qual detalhe faz diferença no sabor.',
      'O que pedir pela primeira vez?','Apresente duas opções do cardápio para gostos diferentes. Mostre o tamanho real das porções e explique como fazer o pedido.'],
    [/\b(roupa\w*|tenis|vestido\w*|moda|calcado\w*|bolsas?|relogio\w*|camis\w*|joia\w*|brinco\w*|biju\w*|oculos|ane[l]|aneis|sapato\w*|acessorio\w*)\b/,
      'Uma peça, três compromissos','Escolha um item e monte três combinações. Mude a produção a cada corte e peça para o público escolher uma favorita.',
      'Vale olhar de perto','Aproxime a câmera do acabamento e mostre a peça em uso. Responda à dúvida que mais aparece sobre tamanho ou material.',
      'Uma escolha para cada ocasião','Compare duas peças em situações diferentes. Termine mostrando as opções disponíveis e onde consultar cores e tamanhos.'],
    [/\b(cabel\w*|barb\w*|estetic\w*|unhas?|salao|manicure|beleza|maquia\w*|penteado\w*|cilio\w*|sobrancelha\w*|massagem|lash|esmalteria)\b/,
      'Antes do primeiro horário','Filme a bancada sendo preparada. Mostre os materiais e o detalhe que você gosta de deixar pronto para receber cada pessoa.',
      'Depois do atendimento','Responda a uma pergunta sobre os cuidados em casa. Mostre os materiais que ajudam a manter o resultado.',
      'Qual atendimento escolher?','Explique a diferença entre duas opções do seu atendimento. Diga o que a pessoa pode contar ao chamar para marcar um horário.'],
    [/\b(movel|moveis|decor\w*|arquit\w*|jardim|flor\w*|plantas?|marcen\w*|reforma\w*|interiores)\b/,
      'O mesmo canto, duas ideias','Monte duas versões para um espaço mantendo a câmera parada. Revele a mudança com um corte e peça que o público escolha a preferida.',
      'O que vale medir?','Mostre as medidas que você confere antes de propor uma solução. Explique o que poderia dar errado sem essa etapa.',
      'Como pedir uma proposta','Mostre exemplos de fotos do ambiente e medidas que ajudam no primeiro contato. Convide a pessoa a enviar esses itens para conversar.'],
    [/\b(software\w*|tecnologia|sistemas?|aplicativos?|sites?|informatica|ti|suporte|apps?|plataforma\w*|programacao|automacao)\b/,
      'Uma tarefa, dois caminhos','Grave a tela com dados de exemplo. Mostre como uma tarefa costuma ser feita e repita usando a sua solução.',
      'Por dentro de um teste','Mostre uma situação em que o usuário poderia ter dificuldade. Demonstre o que você verifica antes de entregar a solução.',
      'Uma demonstração com contexto','Mostre um problema recorrente e a função que ajuda a resolvê-lo. Convide o público a contar qual tarefa gostaria de ver em uma demonstração.'],
    [/\b(academia\w*|personal|treino\w*|fitness|pilates|yoga|futevolei|esporte\w*)\b/,
      'O primeiro dia','Mostre o trajeto da entrada até o espaço de treino e conte o que acontece na primeira aula.',
      'Por que esse equipamento?','Apresente um equipamento que desperta curiosidade. Mostre como ele entra na rotina de uma aula e para que serve.',
      'Qual horário combina com você?','Mostre o ambiente em dois períodos do dia. Explique a dinâmica de cada turma e convide a pessoa a consultar horários.'],
    [/\b(fotogra\w*|videomaker|filmagem|social media|marketing|conteudo|design\w*|comunicacao|publicidade|video\w*)\b/,
      'Do bastidor à tela','Mostre primeiro a cena pronta e depois abra o enquadramento para revelar como ela foi feita. Use uma peça de autoria própria ou autorizada.',
      'Por que escolhemos esse caminho?','Mostre duas versões da mesma ideia e explique a escolha de luz, texto ou enquadramento a partir do público.',
      'O começo de um projeto','Explique quais informações orientam a sua proposta. Convide a pessoa a compartilhar o objetivo e uma referência.']
  ]
  function ideias(produto,objetivo) {
    const base=produto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    const exemplo=exemplos.find(([teste])=>teste.test(base))
    const foco={
      descoberta:[
        ['Um detalhe que chama atenção','Comece com uma imagem bem de perto, sem revelar o contexto. Abra o enquadramento aos poucos e conte por que esse detalhe importa.'],
        ['Você sabe o que é?','Faça uma enquete com duas opções sobre '+produto+'. No story seguinte, revele a resposta com uma demonstração curta.'],
        ['Um minuto nos bastidores','Registre três cenas do seu dia de trabalho. Use uma frase por cena para explicar o que só quem está nos bastidores costuma ver.'],
        ['Por onde começar?','Separe três dúvidas de quem acaba de descobrir seu trabalho. Responda a uma por tela e peça ao público que envie a próxima.']
      ],
      confianca:[
        ['O cuidado que ninguém vê','Mostre uma etapa que acontece antes da entrega. Explique o que você confere e como essa escolha afeta quem contrata.'],
        ['Uma dúvida de cada vez','Abra uma caixa de perguntas sobre '+produto+'. Responda à primeira com um exemplo prático e guarde as dúvidas mais comuns nos destaques.'],
        ['O que faz diferença?','Compare duas maneiras de fazer a mesma tarefa. Mostre em que situação cada escolha funciona melhor e qual critério você usa.'],
        ['Como é o atendimento?','Da primeira mensagem à entrega, mostre em cada tela o que a pessoa pode esperar. Use exemplos sem dados de clientes.']
      ],
      pedidos:[
        ['Um pedido em três passos','Mostre o que a pessoa precisa escolher, quais informações deve enviar e por onde falar com você. Termine com um exemplo de mensagem.'],
        ['Antes de pedir um orçamento','Responda a duas dúvidas frequentes sobre '+produto+'. No último story, convide a pessoa a contar o que precisa pelo WhatsApp.'],
        ['Qual opção faz sentido?','Compare duas necessidades que chegam até você. Explique o que recomenda em cada caso e como conversar sobre outras possibilidades.'],
        ['Como tirar a ideia do papel','Mostre quais informações ajudam a iniciar um pedido de '+produto+'. Feche com uma pergunta simples para a pessoa responder na primeira mensagem.']
      ]
    }[objetivo]
    if(exemplo){
      const i=1+2*['descoberta','confianca','pedidos'].indexOf(objetivo)
      foco[0]=exemplo.slice(i,i+2)
    }
    return foco
  }
  function sugerir(produto,objetivo,indice=0) {
    const lista=ideias(produto,objetivo).slice(indice,indice+2)
    const meta=$('pauta').querySelector('input:checked').labels[0].textContent.trim()
    const tag=criar('p',meta,'tag')
    const h=tituloModal('Ideias para '+produto)
    const acoes=criar('div','','actions')
    const copiar=criar('button','Copiar ideias','btn')
    const extras=criar('button',indice?'Voltar às primeiras':'Mais 2 ideias','link')
    const trocar=criar('button','Mudar tema ou objetivo','link')
    const links=criar('div','','links-ideias')
    const aviso=criar('div','','aviso')
    aviso.setAttribute('role','status')
    const formatos=indice ? ['Reel','Carrossel'] : ['Reel','Stories']
    const blocos=lista.map(([titulo,texto],i)=>{
      const pauta=bloco(titulo,texto)
      pauta.prepend(criar('span',formatos[i],'mono'))
      return pauta
    })
    copiar.onclick=async()=>{
      const texto=h.textContent+' • '+meta+'\n\n'+lista.map(([t,p],i)=>formatos[i]+' — '+t+'\n'+p).join('\n\n')
      try{
        await navigator.clipboard.writeText(texto)
        copiar.textContent='Ideias copiadas!'
      }catch{
        const campo=criar('textarea')
        campo.setAttribute('aria-label','Texto das ideias para copiar')
        campo.readOnly=true
        campo.value=texto
        aviso.replaceChildren('Selecione e copie as ideias abaixo.',campo)
        campo.focus()
        campo.select()
      }
    }
    extras.onclick=()=>sugerir(produto,objetivo,indice?0:2)
    trocar.onclick=editarProduto
    links.append(extras,trocar)
    acoes.append(acaoWA('Criar com a D+'),copiar)
    corpo.replaceChildren(tag,h,...blocos,acoes,aviso,links)
    corpo.className='roteiros'
    $('pauta').hidden=true
    botoes.hidden=true
    abrir()
    h.tabIndex=-1
    h.focus({preventScroll:true})
  }
  function editarProduto() {
    corpo.className='pautas'
    corpo.replaceChildren(criar('p','Ideias da D+','tag'),tituloModal('O que postar hoje?'))
    botoes.hidden=true
    $('pauta').hidden=false
    abrir()
    entrada.focus({preventScroll:true})
    entrada.select()
  }
  $('novas-ideias').onclick=editarProduto
  $('pauta').onsubmit=e=>{
    e.preventDefault()
    if (!entrada.value.trim()) {
      entrada.setCustomValidity('Informe seu produto ou serviço.')
      entrada.reportValidity()
      return
    }
    sugerir(entrada.value.trim(),$('pauta').elements.objetivo.value)
  }
  let atual=0, itens=servicos
  function visual(item) {
    const arte=criar('span','','visual '+(item.icone || 'retrato'))
    const arquivo=item.foto || item.retrato
    if(arquivo) arte.append(foto(arquivo))
    arte.setAttribute('aria-hidden','true')
    return arte
  }
  function explorar(i,lista=itens) {
    itens=lista
    atual=(i+itens.length)%itens.length
    const item=itens[atual]
    if (!item) return
    const info=criar('div','','info-modal')
    info.append(criar('p',item.funcao||'Solução da D+','tag'),tituloModal(item.titulo||item.nome))
    if(item.chamada) info.append(criar('h3',item.chamada))
    info.append(criar('p',item.apresentacao||item.texto))
    if(item.icone==='estrategia') {
      for(const [pergunta,dica] of dados.direcionamento){
        const detalhe=criar('details')
        detalhe.setAttribute('name','estrategia')
        detalhe.append(criar('summary',pergunta),criar('p',dica))
        info.append(detalhe)
      }
    }
    info.append(acaoWA(item.botao||'Conversar com a D+'))
    corpo.className='slide'
    corpo.replaceChildren(visual(item),info)
    $('pauta').hidden=true
    botoes.hidden=itens.length<2
    $('posicao').textContent=(atual+1)+' / '+itens.length
    abrir()
  }
  const parede=$('parede')
  for(const [i,item] of servicos.entries()){
    const botao=criar('button','','cartaz')
    botao.type='button'
    botao.setAttribute('aria-haspopup','dialog')
    botao.append(visual(item),criar('span',item.titulo,'etiqueta'))
    botao.onclick=()=>explorar(i,servicos)
    parede.append(botao)
  }
  $('anterior').onclick=()=>explorar(atual-1)
  $('proximo').onclick=()=>explorar(atual+1)
  janela.onkeydown=e=>{
    if (botoes.hidden) return
    if(e.key==='ArrowRight') explorar(atual+1)
    if(e.key==='ArrowLeft') explorar(atual-1)
  }
  qs('#janela .x').onclick=()=>janela.close()
  janela.onclick=e=>{
    if (e.target!==janela)return
    const r=janela.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) janela.close()
  }
  // Limitar o gesto de troca à mídia mantém a rolagem dos textos e os botões livres.
  let toque
  corpo.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.pointerType==='mouse'||!e.target.closest('.visual'))return
    toque = {x:e.clientX,y:e.clientY,id:e.pointerId}
  })
  corpo.addEventListener('pointercancel',()=>{toque=null})
  corpo.addEventListener('pointerup',e=>{
    if (toque?.id!==e.pointerId) return
    const dx=e.clientX-toque.x, dy=e.clientY-toque.y
    toque=null
    if(Math.abs(dx)>46 && Math.abs(dx)>Math.abs(dy)*1.4) explorar(atual+(dx<0?1:-1))
  })

  // Animações pontuais. O conteúdo continua visível se o navegador não as suportar.
  const animacoes=new Set()
  const animar=(no,quadros,opcoes)=>{
    if(reduzido.matches||!no.animate)return
    const animacao=no.animate(quadros,opcoes)
    animacoes.add(animacao)
    animacao.onfinish=()=>animacoes.delete(animacao)
  }
  if('IntersectionObserver' in window){
    const aparecer=new IntersectionObserver((entradas,observador)=>{
      for(const entrada of entradas){
        if(!entrada.isIntersecting)continue
        const no=entrada.target
        const atraso=Number(no.dataset.atraso||0)
        const lateral=no.matches('#agencia .dupla > div:last-child,#perguntas') && innerWidth>760
        const titulo=no.matches('h2')
        const opcoes={duration:titulo?540:440,delay:atraso,easing:'cubic-bezier(.22,.78,.26,1)',fill:'backwards'}
        animar(no,[
          {opacity:.35,translate:lateral?'18px 0':titulo?'0 22px':'0 12px'},
          {opacity:1,translate:'0 0'}
        ],opcoes)
        const selo=no.querySelector('#contato em')
        if(selo)animar(selo,[{rotate:'4deg',scale:'.93'},{rotate:'0deg',scale:'1'}],{duration:420,delay:180,easing:'cubic-bezier(.2,.8,.3,1.3)',fill:'backwards'})
        const retrato=no.querySelector('.perfil img')
        if(retrato)animar(retrato,[{scale:'.96'},{scale:'1'}],{...opcoes,duration:600})
        const linha=no.querySelector('.sublinhado path')
        if(linha)animar(linha,[{strokeDashoffset:375},{strokeDashoffset:0}],{duration:580,delay:190,fill:'backwards',easing:'ease-out'})
        observador.unobserve(no)
      }
    },{threshold:.12})
    const entradas='.bloco h2,.cartaz,.perfil,#etapas li,#agencia .dupla > div:last-child,#perguntas,.linha-contato'
    all(entradas).forEach(no=>{
      if(no.matches('.cartaz,.perfil,#etapas li')){
        const indice=[...no.parentElement.children].indexOf(no)
        no.dataset.atraso=innerWidth>760?indice*65:0
      }else if(!no.matches('h2'))no.dataset.atraso=80
      aparecer.observe(no)
    })
  }
  const ponteiro=matchMedia('(hover:hover) and (pointer:fine)')
  const focoPorRolagem=matchMedia('(max-width:960px), (hover:none)')
  const fotos=all('#parede .cartaz').map(botao=>({botao,visual:botao.querySelector('.visual')}))
  const limites=all('#principal > .bloco:not([hidden])').map(secao=>{
    const curva=document.createElement('span')
    curva.className='curva-secao'
    curva.setAttribute('aria-hidden','true')
    secao.append(curva)
    return {secao,curva}
  })
  // Ler a geometria antes das alterações para não recalcular o layout a cada item.
  let quadroRolagem=0, destaque=-1
  function atualizarRolagem(){
    quadroRolagem=0
    if(focoPorRolagem.matches){
      // A barra retrátil não deve trocar a foto ativa nem deslocar a grade.
      const altura=document.documentElement.clientHeight
      const centro=(altura+qs('header').offsetHeight)/2
      const posicoes=fotos.map(({visual})=>{
        const r=visual.getBoundingClientRect()
        return r.top+r.height/2-centro
      })
      const distancias=posicoes.map(Math.abs)
      const menor=Math.min(...distancias)
      // Margem para não piscar entre duas fileiras durante pequenos gestos.
      if(destaque<0 || distancias[destaque]>menor+32)destaque=distancias.indexOf(menor)
      if(menor>altura*.24)destaque=-1
      fotos.forEach(({botao},i)=>{
        botao.classList.toggle('em-foco',destaque>=0 && Math.abs(posicoes[i]-posicoes[destaque])<2)
      })
      return
    }
    const altura=innerHeight
    const amplitudes=limites.map(({secao})=>{
      if(reduzido.matches)return 0
      const y=secao.getBoundingClientRect().top
      return y>0 && y<altura ? Math.sin(Math.PI*y/altura) : 0
    })
    limites.forEach(({curva},i)=>{
      const valor=amplitudes[i].toFixed(3)
      if(curva.style.getPropertyValue('--arco')!==valor)curva.style.setProperty('--arco',valor)
    })
  }
  function pedirRolagem(){
    if(!quadroRolagem)quadroRolagem=requestAnimationFrame(atualizarRolagem)
  }
  for(const evento of ['scroll','resize','pageshow'])window.addEventListener(evento,pedirRolagem,{passive:true})
  for(const media of [reduzido,focoPorRolagem])media.addEventListener('change',pedirRolagem)
  if('ResizeObserver' in window)new ResizeObserver(pedirRolagem).observe(qs('main'))
  pedirRolagem()
  all('.cartaz .visual,.marca-abertura').forEach(no=>{
    let quadro
    no.addEventListener('pointermove',e=>{
      if(!ponteiro.matches||reduzido.matches||e.pointerType==='touch')return
      const r=no.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
      cancelAnimationFrame(quadro)
      quadro=requestAnimationFrame(()=>{
        no.style.transform='perspective(850px) rotateX('+(-y*5)+'deg) rotateY('+(x*7)+'deg)'
      })
    })
    const limpar=()=>{cancelAnimationFrame(quadro);no.style.removeProperty('transform')}
    no.addEventListener('pointerleave',limpar)
    no.addEventListener('pointercancel',limpar)
    reduzido.addEventListener('change',limpar)
  })
  reduzido.addEventListener('change',()=>{
    if(reduzido.matches)for(const animacao of animacoes)animacao.cancel()
  })
})()
