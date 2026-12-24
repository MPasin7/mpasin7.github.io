'use strict'
;(() => {
  const pista=el('jogo')
  const bola=el('bola')
  const linha=el('linha')
  const mira=el('mira')
  const guia=el('guia')
  const resposta=el('retorno')
  const movimento=matchMedia('(prefers-reduced-motion: reduce)')
  let centro=180,contagem=0,voando=false,puxando=null,quadro,pausa
  let forca=80,altura=55
  const g=750
  const limitar=(v,min,max)=>Math.max(min,Math.min(v,max))
  function posicao(t){
    return [146+forca*9*t,205-altura*9*t+g*t*t/2]
  }
  function pintar(x,y,graus=0){
    bola.setAttribute('transform','translate('+x+' '+y+') rotate('+graus+')')
  }
  function preparar(ajustar=false){
    const x=ajustar ? 146-forca : 146
    const y=ajustar ? 205+altura : 205
    pintar(x,y)
    linha.setAttribute('d','M105 205 L'+x+' '+y+' L186 205')
    const rastro=[]
    for(let i=0;i<30;i++){
      const [px,py]=posicao(i*.034)
      if(px>835||py>320)break
      rastro.push((i?'L':'M')+px+' '+py)
    }
    guia.setAttribute('d',rastro.join(' '))
    el('haste').setAttribute('d','M0 8V'+(312-centro))
    mira.setAttribute('transform','translate(865 '+centro+')')
    if(ajustar)resposta.textContent='Força '+forca+' · Altura '+altura
  }
  function fim(acerto,erro){
    el('lancar').disabled=false
    voando=false
    if(acerto){
      el('pontos').textContent=++contagem
      resposta.textContent='Na mosca! Vamos de novo?'
      centro=centro>148?100+Math.round(Math.random()*35):190+Math.round(Math.random()*35)
    } else {
      resposta.textContent=erro>0?'Passou por baixo. Mire mais alto!':'Passou por cima. Mire mais baixo!'
    }
    preparar()
  }
  function soltar(){
    if(voando)return
    voando=true
    puxando=null
    el('lancar').disabled=true
    linha.setAttribute('d','M105 205H186')
    guia.removeAttribute('d')
    const duracao=(865-146)/(9*forca)
    const erro=posicao(duracao)[1]-centro
    const acerto=Math.abs(erro)<=71
    const inicio=performance.now()
    function desenhar(agora){
      const t=movimento.matches?duracao:Math.min(duracao,(agora-inicio)/1000)
      const [x,y]=posicao(t)
      pintar(x,y,360*t)
      if(t>=duracao || y>=312){
        pausa=setTimeout(()=>fim(acerto,erro),movimento.matches?0:280)
      }else quadro=requestAnimationFrame(desenhar)
    }
    quadro=requestAnimationFrame(desenhar)
  }
  function apontar(e){
    const rect=pista.firstElementChild.getBoundingClientRect()
    const x=(e.clientX-rect.left)*1000/rect.width
    const y=(e.clientY-rect.top)*340/rect.height
    if(x<148){
      forca=limitar(Math.round(146-x),52,106)
      altura=limitar(Math.round(y-205),14,60)
    }else{
      forca=80
      const t=(865-146)/(forca*9)
      altura=limitar(Math.round((205-y+g*t*t/2)/(t*9)),14,60)
    }
    preparar(true)
  }
  pista.onpointerdown=e=>{
    if(voando||!e.isPrimary||e.button!==0)return
    pista.setPointerCapture(e.pointerId)
    puxando=e.pointerId
    apontar(e)
  }
  pista.onpointermove=e=>{if(e.pointerId===puxando)apontar(e)}
  pista.onpointerup=e=>{if(e.pointerId===puxando)soltar()}
  pista.onpointercancel=()=>{puxando=null;if(!voando)preparar()}
  pista.onkeydown=e=>{
    if(voando)return
    if(e.key==='Enter'||e.key===' '){e.preventDefault();soltar();return}
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    if(e.key==='ArrowRight')forca=limitar(forca+2,52,106)
    if(e.key==='ArrowLeft')forca=limitar(forca-2,52,106)
    if(e.key==='ArrowDown')altura=limitar(altura-2,14,60)
    if(e.key==='ArrowUp')altura=limitar(altura+2,14,60)
    preparar(true)
  }
  pista.onclick=e=>{if(!e.detail)soltar()}
  el('lancar').onclick=soltar
  el('zerar').onclick=()=>{
    cancelAnimationFrame(quadro)
    clearTimeout(pausa)
    voando=false
    el('lancar').disabled=false
    altura=55
    forca=80
    centro=180
    puxando=null
    el('pontos').textContent=contagem=0
    resposta.textContent='A mira é sua!'
    preparar()
  }
  preparar()
})()
