import test from 'node:test'
import assert from 'node:assert/strict'
import {readTrace, parseTrace, example, compose} from './engine.mjs'
import {paint} from './app.mjs'

const open = '#v1=04RRRRRRRRRRRRRRRR.01RRRRRRRRRRRRRRRR.g7LLLLLLLLLLLLLLLL'

test('Detour captures preserve time, movement and repeat visits',()=>{
  const trace=readTrace(example)
  assert.equal(trace.source,'Detour')
  assert.equal(trace.duration,22)
  assert.deepEqual(trace.data.map(track=>track.at(-1)),[[16,4],[16,1],[0,7]])
  const full=compose(trace.data,'tide',207,22)
  assert.equal(full.steps,54)
  assert.equal(full.waits,0)
  assert.equal(full.shared,5)
  const brief=compose(trace.data,'tide',207,3)
  assert.equal(brief.steps,9)
  assert.equal(brief.shared,0)
})

test('invalid or oversized trace safely loads the reference run',()=>{
  assert.equal(readTrace('').source,'Example')
  for(const hash of ['#v2=04.01.g7','#v1=04.01.g7.','#v1=14.01.g7','#v1=04RLU%.01.g7','#v1=04RU.01.g7','#v1=04L.01.g7','#v1=04.01.g7R','#v1=04.01U.g7','#v1=04.01.g7D','#v1=04'+'W'.repeat(41)+'.01.g7','#v1=04.01.g7\n','#'.repeat(99999)]) {
    assert.equal(parseTrace(hash),null)
    assert.equal(readTrace(hash).source,'Invalid')
    assert.deepEqual(readTrace(hash).data,parseTrace(example))
  }
})

test('waiting builds density without additional distance',()=>{
  const waits='W'.repeat(40)
  const trace=readTrace('#v1=04'+waits+'.01'+waits+'.g7'+waits)
  assert.equal(trace.duration,40)
  const full=compose(trace.data,'orbit',11,40)
  assert.equal(full.steps,0)
  assert.equal(full.waits,120)
  assert.equal(full.shared,3)
  const initial=compose(trace.data,'orbit',11,0)
  assert.equal(initial.steps+initial.waits,0)
  assert.ok(initial.threads.every(thread=>thread.pts.length===1))
})

test('seed, projection and route affect the geometry, identical settings reproduce it',()=>{
  function scene(route,seed=207,mode='tide'){return compose(parseTrace(route),mode,seed,22)}
  const a=scene(example)
  assert.deepEqual(a.threads,scene(example).threads)
  assert.notDeepEqual(a.threads[0].pts[95],scene(open).threads[0].pts[95])
  assert.notDeepEqual(a.nodes,scene(example,209).nodes)
  assert.notDeepEqual(a.nodes,scene(example,207,'ridge').nodes)
})

test('all print directions draw finite paths at export resolution',()=>{
  let strokes=0,points=0,scale
  const finite=(x,y)=>{assert.ok(Number.isFinite(x)&&Number.isFinite(y));points++}
  const noop=()=>{}
  const ctx={save:noop,restore:noop,setLineDash:noop,scale:(x,y)=>{scale=[x,y]},fillRect:finite,
    moveTo:finite,lineTo:finite,arc:finite,beginPath:noop,stroke:()=>strokes++,
    createRadialGradient:()=>({addColorStop:noop})}
  for (const mode of ['tide','orbit','ridge']) {
    paint({getContext:()=>ctx,width:3600,height:2400},compose(parseTrace(example),mode,207,22))
    assert.deepEqual(scale,[2.4,2.4])
    assert.ok(strokes>380&&points>100000)
    strokes=points=0
  }
})

test('Unequal tracks stop independently, without inventing waits after arrival', () => {
  const {data, duration} = readTrace('#v1=04RWR.01R.g7')
  assert.equal(duration, 3)
  for (const mode of ['tide', 'orbit', 'ridge']) {
    const scene = compose(data, mode, 207, duration)
    assert.equal(scene.steps, 3)
    assert.equal(scene.waits, 1)
    assert.equal(scene.shared, 1)
    assert.deepEqual(scene.nodes.map(track => track.length), [4, 2, 1])
    assert.deepEqual(scene.nodes[0].map(node => node.weight), [1, 2, 2, 1])
  }
})
