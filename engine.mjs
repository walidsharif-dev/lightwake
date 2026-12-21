// Each letter in a track represents one simulated second. This reference
// trace is the Detour example with the central service lane closed.
export const example = '#v1=04RRRRUUURRRRDDDRRRRRRRR.01RRRRRRRRRRRRRRRR.g7LLLLLLLLLLLLLLLL'
const offsets = { R:[1,0], U:[0,-1], D:[0,1], L:[-1,0], W:[0,0] }
const starts = ['04','01','g7']

export function parseTrace(hash) {
  if (typeof hash !== 'string' || hash.length > 132 || !hash.startsWith('#v1=')) return null
  const tracks = hash.slice(4).split('.')
  if (tracks.length !== starts.length) return null
  const paths = []
  for (const [index,track] of tracks.entries()) {
    if (!track.startsWith(starts[index]) || track.length > 42 || /[^RUDLW]/.test(track.slice(2))) return null
    let x = parseInt(track[0],36), y = Number(track[1])
    const path = [[x,y]]
    for (const letter of track.slice(2)) {
      const [dx,dy] = offsets[letter]
      x += dx; y += dy
      if (x < 0 || x > 16 || y < 1 || y > 7 || (y%3 !== 1 && x%4 !== 0)) return null
      path.push([x,y])
    }
    paths.push(path)
  }
  return paths
}

export function readTrace(hash) {
  const paths = parseTrace(hash)
  const source = paths ? 'Detour' : hash ? 'Invalid' : 'Example'
  const data = paths || parseTrace(example)
  return {source, data, duration:Math.max(...data.map(path=>path.length-1))}
}

export function randomStream(seed) {
  let state = seed >>> 0
  return () => {
    state = state + 0x6D2B79F5 | 0
    let v = Math.imul(state ^ state >>> 15, 1 | state)
    v ^= v + Math.imul(v ^ v >>> 7, 61 | v)
    return ((v ^ v >>> 14) >>> 0) / 4294967296
  }
}

const {cos,sin,exp,PI} = Math
const tau = 2*PI

// Three projections share a single 1500 × 1000 coordinate system. The same
// deformation is applied to the sounding lines and to the trajectory threads.
function projection(mode,seed) {
  const rng = randomStream(seed)
  const phase = rng()*tau
  const centre = 7+2*rng()
  const drift = phase*.35
  const fields = [
    [408+rng()*158,377+rng()*155, 232+45*rng(), 4.0+rng()*1.2],
    [999+rng()*110,560+rng()*110,235+rng()*42,-4.6-rng()*.8]
  ]
  if (mode === 'orbit') return (x,y) => {
    const a = x*.372 - 1.41 + drift + Math.sin(y-.2)*.04
    const r = 311 + (y-4)*41 + 42*sin(3*a + drift + y*.68) + 14*sin(5*a + y)
    return [750 + r*1.38*cos(a)+57*cos(2*a+drift),520+r*.94*sin(a)+44*sin(a*2+.5)]
  }
  if (mode === 'ridge') return (x,y) => {
    const k = x + (y-4)*.38
    const d = (k-centre)*.43
    const high = Math.exp(-d*d*.16)
    const a = 1.8*k + y*.62 + phase
    const crest = 134 + 113*cos(1.28*k+y*.48) + 56*cos(a) + 18*cos(a*2.5) + 15*sin(k*8+.8*y) + 6*cos(k*13)
    return [148+k*75, 626+(y-4)*59 - high*crest + 54*sin(k*.7 + .75*y + drift) - (k-8)*10]
  }
  return (x,y) => {
    let u = 112+x*79.75
    let v = 500 + (y-4)*73 + 64*sin(x*.56+drift+y*.2) - (x-8)*18
    for (const [cx,cy,scale,turns] of fields) {
      const dx = u-cx, dy = v-cy
      const a = turns*exp(-(dx*dx+dy*dy)/(scale*scale))
      u = cx + dx*cos(a) - dy*sin(a)
      v = cy + dx*sin(a) + dy*cos(a)
    }
    return [u,v]
  }
}

function curve(a,b,c,d,t) {
  return b + .5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-3*c+d-a)))
}

function snapshots(paths,time) {
  const counts = new Map()
  let steps = 0, waits = 0
  const tracks = paths.map(path => path.slice(0,time+1))
  for (const path of tracks) {
    for (const [i,point] of path.entries()) {
      const key = point.join(',')
      counts.set(key,(counts.get(key)||0)+1)
      if (i && key===path[i-1].join(',')) waits++
      else if (i) steps++
    }
  }
  const shared = [...counts.values()].filter(value=>value>1).length
  return {tracks,counts,steps,waits,shared}
}

export function compose(paths,mode,seed,time) {
  const {tracks,counts,steps,waits,shared} = snapshots(paths,time)
  const project = projection(mode,seed)
  const nodes = tracks.map(path => path.map(([x,y]) => {
    return {point:project(x,y),weight:counts.get([x,y].join(','))}
  }))
  const threads = []
  for (const [id,path] of tracks.entries()) {
    const rng = randomStream(seed+id*311)
    const phase = rng()*tau
    const samples = []
    for (let i=0; i<path.length-1; i++) {
      const a=path[i-1] || path[i], b=path[i], c=path[i+1], d=path[i+2] || c
      const weight = counts.get(b.join(','))
      for (let j=0; j<20; j++) {
        const t = j/20
        const x = curve(a[0],b[0],c[0],d[0],t)
        const y = curve(a[1],b[1],c[1],d[1],t)
        const distance = i+t
        const w = .43+.23*sin(.77*distance+phase)+.15*cos(1.31*distance+1.3)
        const width = (.17+w*w)*Math.min(2,Math.sqrt(weight))
        samples.push([x,y,distance,width,Math.min(1,distance)])
      }
    }
    samples.push([...path[path.length-1],path.length-1,.15,1])
    for (let i=0; i<92; i++) {
      const side = (rng()*2-1)
      const offset = side*(.29+side*side*1.49)
      const shift = rng()*tau
      const pitch = .64+rng()*.49
      const bend = rng()-.5
      const pts = samples.map(([x,y,distance,width,start])=>{
        const ripple = .12*sin(distance*.99+shift) + .23*sin(distance*pitch+offset*2+phase)
        const size = start*width
        const u = x + size*(offset*cos(distance*.45+shift)*.42 + bend*.51)
        const v = y + size*(offset + ripple + bend*.25)
        return project(u,v)
      })
      threads.push({id,pts,weight:rng(),bright:rng()})
    }
  }
  return {project,mode,seed,nodes,threads,steps,waits,shared}
}
