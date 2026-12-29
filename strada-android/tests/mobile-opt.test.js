import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reflectionSchedule,mobileViews} from '../src/fidelity.js'
import {reflectionBudget} from '../src/basin.js'
import {SurfaceImages} from '../src/surface-images.js'

test('reflectionSchedule relaxes wet-road and cube-map cadence on Lite/Minimal while keeping standard presets unchanged',()=>{
  // At 4 m of travel with no forced age, standard moving schedule updates road, lite skips it.
  assert.equal(reflectionSchedule(4,true,true,false,4,0,0,2,0,false)&1,1)
  assert.equal(reflectionSchedule(4,true,true,false,4,0,0,2,0,true)&1,0)
  // At 8 m of travel lite refreshes road.
  assert.equal(reflectionSchedule(4,true,true,false,8,0,0,2,0,true)&1,1)
  // Paint probe: standard refreshes at age 2 when idle, lite waits until age 3.
  assert.equal(reflectionSchedule(4,true,true,false,0,0,1.5,0,2,false)&2,2)
  assert.equal(reflectionSchedule(4,true,true,false,0,0,1.5,0,2,true)&2,0)
  assert.equal(reflectionSchedule(4,true,true,false,0,0,1.5,0,3,true)&2,2)
})

test('basin reflectionBudget scales down to 256px on Minimal',()=>{
  const min=reflectionBudget(0,mobileViews[1],false)
  const lite=reflectionBudget(0,mobileViews[0],false)
  assert.equal(min.width,256)
  assert.equal(lite.width,392)
})

test('SurfaceImages allows flagship Auto to keep full-res textures via smallOverride',async t=>{
  const previous=globalThis.createImageBitmap
  t.after(()=>{if(previous)globalThis.createImageBitmap=previous;else delete globalThis.createImageBitmap})
  const image={width:4096,height:1024}
  globalThis.createImageBitmap=async (orig,flags)=>({width:flags.resizeWidth,height:flags.resizeHeight,close(){}})
  const bank=new SurfaceImages(true,0,8192,()=>{},{loadAsync:async()=>image},false)
  const tex=await bank.load('luce.webp')
  assert.equal(tex.image,image)
  assert.equal(bank.small,false)
  bank.select(0,true)
  clearTimeout(bank.timer)
  await bank.refresh()
  assert.equal(tex.image.width,2048)
  assert.equal(bank.small,true)
})

test('air.js and optics.js contain guarded mobile low-tier fast paths',()=>{
  const air=readFileSync(new URL('../src/air.js',import.meta.url),'utf8')
  const optics=readFileSync(new URL('../src/optics.js',import.meta.url),'utf8')
  assert.match(air,/airQuality>\.63/)
  assert.match(air,/airQuality<\.55\?0\.:shafts/)
  assert.match(air,/if\(airQuality<\.55\)return vec2\(0\.\)/)
  assert.match(optics,/airQuality<\.65/)
  assert.match(optics,/airQuality>=\.55&&lightUV\.z>\.3/)
  assert.match(optics,/int steps=airQuality<\.69\?6:/)
})

test('SurfaceImages tier 2 quarters giant sky panoramas and halves botany atlas while keeping tier 0 full-res',async ()=>{
  const {mipSize}=await import('../src/surface-images.js')
  assert.deepEqual(mipSize('luce.webp',6144,1536,0,8192),[6144,1536])
  assert.deepEqual(mipSize('luce.webp',6144,1536,1,8192),[3072,768])
  assert.deepEqual(mipSize('luce.webp',6144,1536,2,8192),[1536,384])
  assert.deepEqual(mipSize('aretes.webp',8192,768,2,8192),[2048,192])
  assert.deepEqual(mipSize('botany.webp',2048,2048,0,8192),[2048,2048])
  assert.deepEqual(mipSize('botany.webp',2048,2048,1,8192),[2048,2048])
  assert.deepEqual(mipSize('botany.webp',2048,2048,2,8192),[1024,1024])
})

test('Crinale clamps draw range beyond fog line on mobile Lite/Minimal views',()=>{
  const crinale=readFileSync(new URL('../src/crinale.js',import.meta.url),'utf8')
  assert.match(crinale,/view\.lite\?Math\.min\(3710,Math\.round\(view\.sight\*1\.45\)\):3710/)
})

test('v1.6 uses lossless WebP surface maps, mirrorMips fast path, and guarded touch pointer capture',()=>{
  const light=readFileSync(new URL('../src/light.js',import.meta.url),'utf8')
  const surface=readFileSync(new URL('../src/surface.js',import.meta.url),'utf8')
  const touch=readFileSync(new URL('../src/touch.js',import.meta.url),'utf8')
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
  assert.match(light,/'weather\.webp','chip\.webp','fields\.webp'/)
  assert.match(light,/mirrorMips:U\(1\)/)
  assert.match(surface,/if\(mirrorMips>\.5\)/)
  assert.match(touch,/try\{node\.setPointerCapture/)
  assert.match(touch,/try\{if\(contact\.node\.hasPointerCapture/)
  assert.match(main,/onMemoryPressure\(level=10\)/)
})
