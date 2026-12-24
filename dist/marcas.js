(()=>{
 // Nome, arquivo original, área útil (x,y,largura,altura), largura de exibição, tratamento.
 const marcas=[
 ['Ortobom Otto & Wenceslau','OrtobomOtto',[80,364,704,286],164,'ortobom'],
 ['Corsan','Corsan',[480,92,640,620],74,'azul'],
 ['Aline Carvalho Advocacia','AlineAdvocacia',[0,0,1600,794],172,'roxo'],
 ['OKÊ Human Tech','OKE',[66,518,948,312],170,'oke'],
 ['Renato Estética Automotiva','RenatoAutomotiva',[70,218,694,426],138,'renato'],
 ['Luiz Carlos Severo','Luiz Médico',[4,6,1474,472],171,'creme'],
 ['B','B',[65,63,716,712],80,'ouro'],
 ['OKÊ Log','OkeLog',[40,58,1546,330],182,'oke'],
 ['Mariana Zaluski, Personal Chef e Nutricionista','MariNutri',[76,74,348,307],114,'chef']
 ]
 const area=document.querySelector('.vitrine'), faixa=area.firstElementChild
 const lista=document.createElement('ul')
 faixa.append(lista)
 // Máscaras de contraste para os fundos incorporados nos arquivos WebP.
 function mostrar(canvas,img,recorte,tipo){
   const [x,y,w,h]=recorte
   canvas.width=Math.min(w,640)
   canvas.height=Math.round(canvas.width*h/w)
   const ctx=canvas.getContext('2d')
   ctx.drawImage(img,x,y,w,h,0,0,canvas.width,canvas.height)
   const dados=ctx.getImageData(0,0,canvas.width,canvas.height),p=dados.data
   for(let i=0;i<p.length;i+=4){
     const r=p[i],g=p[i+1],b=p[i+2],m=Math.max(r,g,b)
     let a=1,cor=[r,g,b]
     switch(tipo){
       case 'ortobom':a=(r-65)/160;cor=[255,255,255];break
       case 'azul':a=(248-r)/220;cor=[72,148,255];break
       case 'creme':a=(244-b)/21;cor=[235,229,196];break
       case 'ouro':a=(244-b)/85;cor=b<64?[255,255,255]:[218,184,117];break
       case 'roxo':a=(b-5)/22;cor=[213,167,229];break
       case 'oke':a=(m-9)/37;cor=r>100?[r,g,b]:[37,115,240];break
       case 'chef':a=(m-12)/42;cor=i/4/canvas.width>canvas.height*.77?[237,221,198]:[r,g,b];break
       case 'renato':a=(m-16)/125;break
     }
     const u=(i/4%canvas.width)/canvas.width,v=Math.floor(i/4/canvas.width)/canvas.height
     if(tipo==="ortobom" && v>.56 && (u<.15||u>.85))a=0
     if(tipo==="renato" && (v<.17||v>.66) && (u<.14||u>.86))a=0
     if(tipo==="ouro" && Math.hypot(u-.5,v-.5)>.499)a=0
     p[i]=cor[0];p[i+1]=cor[1];p[i+2]=cor[2];p[i+3]=Math.min(1,Math.max(0,a))*255
   }
   ctx.putImageData(dados,0,0)
 }
 const itens=marcas.map(([nome,arquivo,recorte,w,tipo])=>{
   const li=document.createElement('li'),canvas=document.createElement('canvas')
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',nome)
   if(tipo==='oke')li.className='oke'
   li.style.setProperty('--w',w);li.append(canvas);lista.append(li)
   const img=new Image()
   img.src='assets/marcas/'+arquivo+'.webp'
   return img.decode().then(()=>mostrar(canvas,img,recorte,tipo)).catch(()=>{li.textContent=nome})
 })
 Promise.all(itens).then(()=>{
   for(let i=0;i<2;i++){
     const copia=lista.cloneNode(true)
     copia.setAttribute('aria-hidden','true')
     copia.querySelectorAll('canvas').forEach((c,j)=>c.getContext('2d').drawImage(lista.querySelectorAll('canvas')[j],0,0))
     faixa.append(copia)
   }
   const reduzir=matchMedia('(prefers-reduced-motion:reduce)')
   let x=0,total=0,tempo=0,raf=0,visivel=false,pausa=false,mouse=false,id=null,inicio=0,origem=0
   function mover(valor){
     if(!total)return
     x=(valor%total+total)%total
     faixa.style.transform='translate3d('+(-x)+'px,0,0)'
   }
   function medir(){
     const fracao=total?x/total:0
     total=lista.getBoundingClientRect().width
     mover(fracao*total)
   }
   function passo(t){
     if(tempo)mover(x+Math.min(60,t-tempo)*.029)
     tempo=t;raf=requestAnimationFrame(passo)
   }
   function atualizar(){
     cancelAnimationFrame(raf);tempo=0
     if(visivel&&!document.hidden&&!reduzir.matches&&!pausa&&!mouse&&id===null)raf=requestAnimationFrame(passo)
   }
   medir()
   new ResizeObserver(medir).observe(lista)
   new IntersectionObserver(([e])=>{visivel=e.isIntersecting;atualizar()}).observe(area)
   document.addEventListener('visibilitychange',atualizar)
   reduzir.addEventListener('change',atualizar)
   area.onpointerenter=e=>{mouse=e.pointerType==='mouse';atualizar()}
   area.onpointerleave=()=>{mouse=false;atualizar()}
   area.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     id=e.pointerId;inicio=e.clientX;origem=x;area.setPointerCapture(id);atualizar()
   }
   area.onpointermove=e=>{if(e.pointerId===id)mover(origem+inicio-e.clientX)}
   area.onlostpointercapture=area.onpointercancel=area.onpointerup=e=>{
     if(e.pointerId!==id)return
     id=null
     if(e.pointerType==='mouse')mouse=area.matches(':hover')
     else if(e.type==='pointerup'&&Math.abs(e.clientX-inicio)<6)pausa=!pausa
     atualizar()
   }
   area.onkeydown=e=>{
     if(e.key===' ')pausa=!pausa
     else if(['ArrowLeft','ArrowRight'].includes(e.key)){pausa=true;mover(x+(e.key==='ArrowRight'?1:-1)*total/marcas.length)}
     else return
     e.preventDefault();atualizar()
   }
 })
})()
