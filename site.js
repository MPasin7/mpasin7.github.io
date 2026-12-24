'use strict'
const dados = window.DMAIS
const el = id => document.getElementById(id)
function criar(tag, texto, classe) {
  const item = document.createElement(tag)
  if (texto) item.textContent = texto
  if (classe) item.className = classe
  return item
}
function icone(id) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', '#' + id)
  svg.append(use)
  svg.setAttribute('aria-hidden', 'true')
  return svg
}
function foto(arquivo, alt = '') {
  const img = criar('img')
  img.loading = 'lazy'
  img.alt = alt
  img.src = arquivo
  return img
}
function textoValido(valor) {
  return typeof valor === 'string' && valor.trim().length > 0
}
function bloco(titulo, texto) {
  const item = criar('div')
  item.append(criar('h3', titulo), criar('p', texto))
  return item
}
el('apresentacao').textContent = dados.agencia
if (dados.indicadores.validados === true) {
  el('indicadores').hidden = false
  for (const texto of dados.indicadores.textos) el('indicadores').append(criar('strong', texto))
}
el('lema').textContent = dados.lema.replace(/Mais /g,'Mais\u00a0')
const equipe = dados.equipe
if (equipe.exibir) {
  const perfis = el('perfis')
  if (equipe.foto && equipe.alt) {
    const grupo = foto(equipe.foto, equipe.alt)
    grupo.className = 'foto-equipe'
    perfis.before(grupo)
  }
  for (const pessoa of equipe.pessoas) {
    if (![pessoa.nome, pessoa.funcao, pessoa.apresentacao].every(textoValido)) continue
    const perfil = criar('div', '', 'perfil')
    if (pessoa.retrato) {
      const retrato = foto(pessoa.retrato, 'Retrato de ' + pessoa.nome)
      retrato.width = 504
      retrato.height = 560
      retrato.addEventListener('error', () => retrato.remove())
      perfil.append(retrato)
    }
    const nome = criar('div')
    nome.append(criar('h3', pessoa.nome), criar('p', pessoa.funcao, 'funcao'))
    perfil.append(nome, criar('p', pessoa.apresentacao, 'bio'))
    perfis.append(perfil)
  }
  el('equipe').hidden = !perfis.childElementCount && !(equipe.foto && equipe.alt)
}
const servicos=dados.servicos.filter(s=>[s.titulo,s.texto,s.botao].every(textoValido))
// Recomendações locais. Cada nome vem do cadastro de soluções.
;(() => {
  const bloco = el('desafio')
  const opcoes = el('escolhas')
  const resposta = el('recomendacao')
  const cabecalho = el('pergunta-desafio')
  const pergunta = [...cabecalho.childNodes]
  const trocar = el('trocar-desafio')
  const titulo = el('servico-indicado')
  const detalhes = el('ver-servico')
  const rotulo = el('rotulo-desafio')
  const rotuloInicial = rotulo.textContent
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
  let anterior,indiceIndicado
  function enquadrar(foco){
    foco.focus({preventScroll:true})
    const topo = document.querySelector('header').offsetHeight + 14
    const fim = innerHeight - 14
    const altura = fim - topo
    // Desconsidere as margens decorativas. Priorize os controles ao usar zoom.
    const painel = (resposta.hidden ? opcoes : resposta).getBoundingClientRect()
    let inicio = Math.min(rotulo.getBoundingClientRect().top, painel.top)
    let final = Math.max(painel.bottom, bloco.querySelector('.enunciado').getBoundingClientRect().bottom)
    if (final-inicio > altura) {
      inicio = resposta.hidden ? painel.top : Math.min(trocar.getBoundingClientRect().top,painel.top)
      final = painel.bottom
    }
    if (final-inicio > altura) {
      const r = foco.getBoundingClientRect()
      inicio = resposta.hidden ? r.top : painel.top
      final = resposta.hidden ? r.bottom : painel.bottom
    }
    if (inicio < topo || final > fim) {
      const folga = Math.max(0, (altura-(final-inicio))/2)
      window.scrollBy({top:inicio-topo-folga,behavior:reduzir.matches?'instant':'smooth'})
    }

  }
  function mostrarResposta(mostrar){
    bloco.classList.toggle('escolhido',mostrar)
    el('instrucao-desafio').hidden = mostrar
    opcoes.hidden = mostrar
    resposta.hidden = trocar.hidden = !mostrar
    rotulo.textContent = mostrar ? 'Seu objetivo' : rotuloInicial
  }
  function recomendar(desafio,servico,botao,i){
    anterior = botao
    indiceIndicado = i
    const destaque = criar('span',desafio.objetivo + '.')
    cabecalho.replaceChildren(destaque)
    titulo.textContent = servico.titulo
    el('motivo').textContent = desafio.motivo
    detalhes.setAttribute('aria-label','Ver detalhes de '+servico.titulo)
    mostrarResposta(true)
    enquadrar(titulo)
  }
  for(const item of dados.desafios || []){
    if(![item.objetivo,item.motivo,item.servico].every(textoValido))continue
    const servico = servicos.find(s=>s.icone===item.servico)
    const i = servicos.indexOf(servico)
    if(!servico||i===-1)continue
    const botao=criar('button')
    botao.type='button'
    botao.setAttribute('aria-controls','recomendacao')
    const mais=criar('span','','mais-desafio')
    mais.setAttribute('aria-hidden','true')
    botao.append(criar('span',item.objetivo),mais)
    botao.addEventListener('click',()=>recomendar(item,servico,botao,i))
    opcoes.append(botao)
  }
  if(!opcoes.childElementCount)return
  bloco.hidden=false
  trocar.addEventListener('click',()=>{
    cabecalho.replaceChildren(...pergunta)
    mostrarResposta(false)
    enquadrar(anterior)
  })
  detalhes.addEventListener('click',()=>el('parede').children[indiceIndicado]?.click())
})()

function midiaValida(m) {
  return ['imagem', 'video'].includes(m.tipo) && textoValido(m.arquivo) && textoValido(m.alt)
}
function video(m) {
  const v = criar('video')
  v.setAttribute('aria-label', m.alt)
  v.controls = true
  v.playsInline = true
  v.preload = 'none'
  if (m.capa) v.poster = m.capa
  v.src = m.arquivo
  if (m.legendas) {
    const faixa = criar('track')
    Object.assign(faixa, {kind:'captions', srclang:'pt-BR', label:'Português', src:m.legendas, default:true})
    v.append(faixa)
  }
  return v
}
for (const p of dados.projetos) {
  if (p.autorizado !== true || ![p.cliente,p.servico,p.objetivo,p.entrega].every(textoValido)
      || !Array.isArray(p.midias) || !p.midias.length || !p.midias.every(midiaValida)) continue
  const card = criar('article')
  const info = bloco(p.cliente, p.servico)
  const detalhes = criar('details')
  detalhes.append(criar('summary','Sobre o projeto'), bloco('Objetivo',p.objetivo), bloco('Entrega',p.entrega))
  if (p.resultadoDocumentado === true && textoValido(p.resultado)) detalhes.append(bloco('Resultado',p.resultado))
  function adicionarMidia(destino, m) {
    const item = m.tipo === 'imagem' ? foto(m.arquivo,m.alt) : video(m)
    item.addEventListener('error', () => {
      card.remove()
      el('galeria').hidden = !el('galeria').childElementCount
    })
    destino.append(item)
  }
  adicionarMidia(card,p.midias[0])
  detalhes.addEventListener('toggle', () => {
    if (detalhes.open && !detalhes.dataset.carregado) {
      p.midias.slice(1).forEach(m => adicionarMidia(detalhes,m))
      detalhes.dataset.carregado = 'sim'
    }
    if (!detalhes.open) detalhes.querySelectorAll('video').forEach(v => v.pause())
  })
  info.append(detalhes)
  card.append(info)
  el('galeria').append(card)
  el('galeria').hidden = false
}
for (const d of dados.depoimentos) {
  if (d.autorizado !== true || ![d.nome,d.identificacao,d.texto].every(textoValido)) continue
  const item = criar('figure')
  const autor = criar('figcaption')
  autor.append(criar('strong',d.nome),criar('p',d.identificacao))
  item.append(criar('blockquote',d.texto),autor)
  el('relatos').append(item)
  el('depoimentos').hidden = false
}
for (const [titulo, texto] of dados.etapas) {
  const item = criar('li')
  item.append(bloco(titulo,texto))
  el('etapas').append(item)
}
for (const [pergunta, resposta] of dados.perguntas) {
  const item = criar('details')
  item.append(criar('summary',pergunta),criar('p',resposta))
  el('perguntas').append(item)
}
document.querySelectorAll('[data-link]').forEach(a => {
  a.href = dados[a.dataset.link]
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
})

const menu = el('menu')
const nav = el('navegacao')
function alternar(aberto) {
  menu.setAttribute('aria-expanded',String(aberto))
  menu.setAttribute('aria-label',aberto ? 'Fechar menu' : 'Abrir menu')
  nav.classList.toggle('aberto',aberto)
}
menu.addEventListener('click', () => alternar(!nav.classList.contains('aberto')))
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && nav.classList.contains('aberto')) alternar(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('aberto')) {
    alternar(false)
    menu.focus()
  }
})
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && e.target !== menu && nav.classList.contains('aberto')) alternar(false)
})
matchMedia('(max-width: 960px)').addEventListener('change', () => alternar(false))

// No celular o contato fica no cabeçalho, liberando o espaço de leitura e de toque.
const atalho = document.querySelector('.flutuante')
const alvos = [document.querySelector('.hero'),el('contato'),document.querySelector('footer')]
const visiveis=new Set()
const observador=new IntersectionObserver(itens=>{
  for(const item of itens){
    if(item.isIntersecting)visiveis.add(item.target)
    else visiveis.delete(item.target)
  }
  atalho.classList.toggle('visivel',visiveis.size===0)
})
alvos.forEach(alvo=>observador.observe(alvo))

// O próprio vídeo é a área de toque. A capa continua visível até o primeiro quadro.
const faixaStories=el('stories-faixa')
const reduzirStories=matchMedia('(prefers-reduced-motion: reduce)')
const playersStories=[]
const trilho=document.querySelector('.trilho')
const economia=Boolean(navigator.connection?.saveData)
function centralizarStory(botao){
  if(faixaStories.scrollWidth<=faixaStories.clientWidth)return
  const alvo=botao.getBoundingClientRect(), faixa=faixaStories.getBoundingClientRect()
  faixaStories.scrollTo({
    left:faixaStories.scrollLeft + alvo.left + alvo.width/2 - faixa.left - faixa.width/2,
    behavior:reduzirStories.matches ? 'instant' : 'smooth'
  })
}
function tocar(story){
  const v=story.video
  if(!v.getAttribute('src'))v.src=story.arquivo
  if(v.paused && !v.error)v.play().catch(()=>{})
}
function atualizarPlaybackStories(){
  for(const story of playersStories){
    if(!story.visivel || document.hidden || el('janela').open || story.pausado || ((reduzirStories.matches||economia)&&!story.manual)){
      story.video.pause()
    }else{
      tocar(story)
    }
  }
}
const observarStories=new IntersectionObserver(entradas=>{
  for(const entrada of entradas){
    const item=playersStories.find(s=>s.botao===entrada.target)
    if(!item)continue
    // Uma pequena prévia do próximo story não dispara um segundo download.
    const r=entrada.intersectionRect,base=entrada.boundingClientRect
    item.visivel=entrada.isIntersecting && r.width>=base.width*.48 && r.height>=Math.min(100,base.height*.22)
  }
  atualizarPlaybackStories()
},{threshold:[0,.08,.12,.15,.2,.25,.3,.4,.48,.5,.6,.75,1]})
for(const story of dados.bastidores||[]){
  if(![story.titulo,story.arquivo,story.capa].every(textoValido))continue
  const card=criar('article','','story')
  const botao=criar('button','','story-midia')
  botao.type='button'
  const video=criar('video')
  Object.assign(video,{poster:story.capa,preload:'none',playsInline:true,muted:true,defaultMuted:true,loop:true})
  video.setAttribute('muted','')
  video.setAttribute('playsinline','')
  video.setAttribute('aria-hidden','true')
  const item={botao,video,arquivo:story.arquivo,visivel:false,pausado:false,manual:false}
  function rotulo(){
    botao.setAttribute('aria-label',(video.paused?'Reproduzir ':'Pausar ')+story.titulo)
  }
  botao.addEventListener('focus',()=>{
    if(botao.matches(':focus-visible'))centralizarStory(botao)
  })
  botao.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    const n=playersStories.indexOf(item)+(e.key==='ArrowRight'?1:-1)
    const vizinho=playersStories[n]?.botao
    if(!vizinho)return
    vizinho.focus({preventScroll:true})
    centralizarStory(vizinho)
  })
  botao.addEventListener('click',()=>{
    if(!item.visivel)centralizarStory(botao)
    if(video.paused){
      item.pausado=false
      item.manual=true
      tocar(item)
    }else{
      item.pausado=true
      item.manual=false
      video.pause()
    }
  })
  video.addEventListener('play',rotulo)
  video.addEventListener('pause',rotulo)
  video.addEventListener('error',()=>{
    botao.replaceWith(foto(story.capa,story.titulo))
    observarStories.unobserve(botao)
    item.visivel=false
    card.append(criar('p','Vídeo indisponível no momento.','story-erro'))
  },{once:true})
  rotulo()
  botao.append(video)
  card.append(botao,criar('h3',story.titulo))
  faixaStories.append(card)
  playersStories.push(item)
  observarStories.observe(botao)
}
function posicaoFaixa(){
  const total=faixaStories.scrollWidth,largura=faixaStories.clientWidth
  trilho.hidden=total<=largura
  if (trilho.hidden) return
  trilho.style.setProperty('--largura',100*largura/total+'%')
  trilho.style.setProperty('--avanco',100*Math.max(0,Math.min(faixaStories.scrollLeft,total-largura))/largura+'%')
}
posicaoFaixa()
faixaStories.addEventListener('scroll',posicaoFaixa,{passive:true})
window.addEventListener('resize',posicaoFaixa)
document.addEventListener('visibilitychange',atualizarPlaybackStories)
reduzirStories.addEventListener('change',()=>{
  for(const item of playersStories)item.manual=false
  atualizarPlaybackStories()
})
new MutationObserver(atualizarPlaybackStories).observe(el('janela'), {attributes:true, attributeFilter:['open']})

// Estado de navegação acompanha tanto os links quanto a rolagem manual.
const secoesNav=Array.from(nav.querySelectorAll('a[href^="#"]'),a=>({a,secao:el(a.hash.slice(1))}))
let rafMenu=0
function destacarSecao(){
  rafMenu=0
  const foco=document.querySelector('header').offsetHeight + innerHeight*.24
  const fim=Math.ceil(window.scrollY+innerHeight)>=document.documentElement.scrollHeight-1
  for(const {a,secao} of secoesNav){
    const r=secao.getBoundingClientRect()
    const ativa=fim ? secao.id==='contato' : (r.top<=foco && r.bottom>foco)
    if(ativa!==a.hasAttribute('aria-current')){
      if(ativa)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    }
  }
}
function pedirDestaque(){
  if(!rafMenu)rafMenu=requestAnimationFrame(destacarSecao)
}
destacarSecao()
window.addEventListener('scroll',pedirDestaque,{passive:true})
window.addEventListener('resize',pedirDestaque)
