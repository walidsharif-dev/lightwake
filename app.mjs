import { compose, readTrace, randomStream } from './engine.mjs'

const papers = {
  tide: {title:'Tidal silk', bg:'#020817', ink:'#215d90', lights:['#ffad37','#1598ff','#0084ff'], cores:['#ffeb9c','#69c7ff','#21dafe']},
  orbit: {title:'Lunar drift', bg:'#070616', ink:'#544486', lights:['#ff7358','#9279ff','#10b8ff'], cores:['#ffce7a','#bcadff','#69f1ff']},
  ridge: {title:'Copper soundings', bg:'#0a1319', ink:'#405b61', lights:['#ff9b41','#ff4e2d','#12a5c0'], cores:['#ffd293','#ff9d5d','#76f2e3']}
}
const tau = 2*Math.PI

function stroke(ctx,pts,ink,width,alpha) {
  ctx.beginPath()
  ctx.moveTo(pts[0][0],pts[0][1])
  for (let j=1;j<pts.length;j++) ctx.lineTo(pts[j][0],pts[j][1])
  ctx.strokeStyle = ink
  ctx.lineWidth = width
  ctx.globalAlpha = alpha
  ctx.stroke()
}

function halo(ctx,x,y,ink,r,alpha) {
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,ink)
  gradient.addColorStop(.4,ink+'44')
  gradient.addColorStop(1,ink+'00')
  ctx.fillStyle=gradient
  ctx.globalAlpha=alpha
  ctx.fillRect(x-r,y-r,r*2,r*2)
}

function ring(ctx,x,y,r,ink,alpha) {
  ctx.strokeStyle=ink
  ctx.lineWidth=.84
  ctx.globalAlpha=alpha
  ctx.beginPath()
  ctx.arc(x,y,r,0,tau)
  ctx.stroke()
}

function soundings(ctx,scene,paper,rng) {
  const {project,mode} = scene
  const {ink} = paper
  const orbit = mode==='orbit'
  const ridge = mode==='ridge'
  for (let k=-62;k<=62;k++) {
    const y=4+k*(ridge ? .145 : .182)
    const pts=[]
    for (let i=-64;i<=464;i++) {
      const x = orbit?i*.03196+2.04:i*.056-3.2
      pts.push(project(x,y))
    }
    stroke(ctx,pts,ink,k%5===0 ? 1.1 : .72,(k%5===0 ? .59 : .36)*(.75+rng()*.32))
  }
  if (!ridge) {
    ctx.setLineDash([1.4,7.5])
    for(let i=0;i<=22;i++) {
      const pts=[]
      for(let j=-160;j<=160;j++) pts.push(project(i-3,j*.062+4))
      stroke(ctx,pts,ink,.88,.56)
    }
    ctx.setLineDash([])
  }
  if (orbit) {
    for(let i=0;i<7;i++) ring(ctx,750,500,54+i*79,ink,.42)
    for(let i=0;i<360;i++){
      const a=i*tau/360
      const r=i%10===0?109:98
      stroke(ctx,[[750+90*Math.cos(a),500+90*Math.sin(a)],[750+r*Math.cos(a),500+r*Math.sin(a)]],ink,1,.93)
    }
    halo(ctx,750,500,'#c38fff',150,.17)
  }
}

function dust(ctx,x,y,r,ink,amount,rng) {
  ctx.fillStyle=ink
  for(let i=0;i<amount;i++) {
    const a=rng()*tau
    const distance=r*rng()**1.55
    const size=.56+1.45*rng()**3
    ctx.globalAlpha=(.21+.79*rng())*(1-distance/r)
    ctx.fillRect(x+distance*Math.cos(a),y+distance*Math.sin(a),size,size)
  }
}

// Draw in design units for both the preview and the high-resolution export.
export function paint(canvas,scene) {
  const ctx=canvas.getContext('2d')
  const paper=papers[scene.mode]
  const rng=randomStream(scene.seed+101)
  const {bg,cores,lights}=paper
  ctx.save()
  ctx.scale(canvas.width/1500,canvas.height/1000)
  ctx.fillStyle=bg
  ctx.fillRect(0,0,1500,1000)
  ctx.globalCompositeOperation='lighter'
  halo(ctx,425,210,paper.ink,860,.3)
  halo(ctx,1165,700,paper.ink,800,.26)
  soundings(ctx,scene,paper,rng)
  for (let i=0;i<13550;i++) {
    ctx.fillStyle=i%6===0?'#ffcf82':'#83ceff'
    ctx.globalAlpha=.1+.58*rng()**4
    const size=.51+1.15*rng()**5
    ctx.fillRect(rng()*1500,rng()*1000,size,size)
  }
  for (const [id,path] of scene.nodes.entries()) {
    for (const {point:[x,y],weight} of path) {
      halo(ctx,x,y,lights[id],123,.19)
      halo(ctx,x,y,lights[id],37,.24)
      dust(ctx,x,y,129,cores[id],82+weight*32,rng)
      if (weight>1) ring(ctx,x,y,8+Math.sqrt(weight)*5,cores[id],.44)
    }
  }
  for (const {id,pts,weight,bright} of scene.threads) {
    if (weight>.83) stroke(ctx,pts,lights[id],12,.017)
    stroke(ctx,pts,bright>.8?cores[id]:lights[id],.43+.91*weight**3,.12+.31*bright**2)
    if (bright>.62) {
      for (let i=0;i<pts.length;i+=4) {
        const [x,y]=pts[i]
        dust(ctx,x,y,25+45*weight,cores[id],4,rng)
      }
    }
  }
  for (const [id,path] of scene.nodes.entries()) {
    for (const {point:[x,y]} of [path[0],path[path.length-1]]) {
      halo(ctx,x,y,lights[id],71,.84)
      halo(ctx,x,y,'#fcf9ed',15,.88)
      ring(ctx,x,y,6,'#fff8dc',.92)
      ring(ctx,x,y,19,cores[id],.4)
      for(const sign of [-1,1]) {
        stroke(ctx,[[x+3*sign,y],[x+41*sign,y]],cores[id],.9,.73)
        stroke(ctx,[[x,y+3*sign],[x,y+22*sign]],cores[id],.8,.65)
      }
    }
  }
  ctx.restore()
}

export function mount(root) {
  let trace=readTrace(location.hash)
  let mode='tide', frame=0, rendering=false
  root.innerHTML = `
    <section class="lw-studio" aria-label="Print studio">
      <figure>
        <canvas id="lw-print" width="1500" height="1000" role="img" aria-describedby="lw-caption"></canvas>
        <figcaption id="lw-caption">
          <span id="lw-source"></span> <span id="lw-counts"></span>
        </figcaption>
      </figure>
      <div class="lw-tools">
        <div class="lw-heading">
          <h2>Print studio</h2>
          <button id="lw-reset" type="button">Reset</button>
        </div>
        <fieldset>
          <legend>Art direction</legend>
          ${Object.entries(papers).map(([name,paper])=>`
            <button type="button" class="lw-look" data-mode="${name}" aria-pressed="${mode===name}">
              <span class="lw-swatches" aria-hidden="true">${paper.lights.map(ink=>`<i style="background:${ink}"></i>`).join('')}</span>
              ${paper.title}
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8L6 12L14 4" stroke="currentColor" stroke-width="2"/></svg>
            </button>`).join('')}
        </fieldset>
        <div class="lw-timing">
          <label for="lw-time">Trace time</label>
          <output for="lw-time" id="lw-tick"></output>
          <input id="lw-time" type="range" min="0" step="1">
        </div>
        <div class="lw-seeding">
          <label for="lw-seed">Print seed</label>
          <input id="lw-seed" type="number" inputmode="numeric" min="0" max="999999" step="1" required>
          <button id="lw-next" type="button">Shuffle</button>
        </div>
        <p role="status" id="lw-status"></p>
        <button id="lw-save" class="primary" type="button"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true"><path d="M10 2V13M5 8L10 13L15 8M3 13V17H17V13" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>Download PNG</button>
        <div class="lw-size">3,600 × 2,400 px</div>
      </div>
    </section>
    <p class="lw-explain">Each trail follows one robot. Extra light gathers where robots wait or revisit a cell. Change the seed to reshape the currents, or <a href="../detour/">run your own shift in Detour</a> and turn it into a print.</p>`
  const el = id=>root.querySelector('#lw-'+id)
  const canvas=el('print'), seed=el('seed'), time=el('time'), save=el('save'), status=el('status')
  const looks = root.querySelectorAll('.lw-look')
  const build = ()=>compose(trace.data,mode,seed.valueAsNumber,time.valueAsNumber)
  function redraw() {
    frame=0
    const scene=build()
    paint(canvas,scene)
    canvas.setAttribute('aria-label',papers[mode].title+' with three robot trails at '+time.value+' seconds, seed '+seed.value)
    const count=(n,word)=>n+' '+word+(n===1?'':'s')
    el('counts').textContent=[count(scene.steps,'move'),count(scene.waits,'wait'),count(scene.shared,'revisited cell')].join('  ·  ')
  }
  function update() {
    if (frame) cancelAnimationFrame(frame)
    const valid=seed.validity.valid
    save.disabled=!valid||rendering
    seed.setAttribute('aria-invalid',String(!valid))
    status.textContent=valid?'':'Use a whole number from 0 to 999999.'
    el('tick').textContent=time.value+' / '+trace.duration+' s'
    if (valid) frame=requestAnimationFrame(redraw)
  }
  function select(name) {
    mode=name
    for (const button of looks) button.setAttribute('aria-pressed',String(button.dataset.mode===mode))
    update()
  }
  function reset() {
    el('source').textContent=trace.source==='Invalid'?'Invalid route link. Showing the example shift.':trace.source==='Detour'?'Your Detour shift':'Example shift · Central lane closed'
    seed.value='207'
    time.max=String(trace.duration)
    time.disabled=trace.duration===0
    time.value=time.max
    select('tide')
  }
  for (const button of looks) button.addEventListener('click',()=>select(button.dataset.mode))
  el('next').addEventListener('click',()=>{
    const initial=seed.validity.valid?seed.valueAsNumber:207
    seed.value=String((Math.floor(Math.random()*999999)+1+initial)%1000000)
    update()
  })
  time.addEventListener('input',update)
  seed.addEventListener('input',update)
  el('reset').addEventListener('click',reset)
  window.addEventListener('hashchange',()=>{
    if (!location.hash || /^#v\d+=/.test(location.hash)) {
      trace=readTrace(location.hash)
      reset()
    }
  })
  save.addEventListener('click',()=>{
    if (save.disabled) return
    const filename='Lightwake-'+mode+'-'+seed.value+'-'+time.value+'s.png'
    const print=document.createElement('canvas')
    print.width=3600
    print.height=2400
    rendering=true
    save.disabled=true
    status.textContent='Rendering your print…'
    const finish=message=>{
      print.width=0
      rendering=false
      save.disabled=!seed.validity.valid
      if (!save.disabled) status.textContent=message
    }
    try {
      paint(print,build())
      print.toBlob(blob=>{
        if (!blob) return finish('Export failed. Please try again.')
        const link=document.createElement('a')
        link.href=URL.createObjectURL(blob)
        link.download=filename
        document.body.append(link)
        link.click()
        link.remove()
        setTimeout(()=>URL.revokeObjectURL(link.href),60000)
        finish('Print rendered. Download requested.')
      },'image/png')
    } catch {
      finish('Export failed. Please try again.')
    }
  })
  reset()
}
