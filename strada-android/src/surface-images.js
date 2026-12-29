import * as T from 'three'
import {asset} from './asset.js'

// Reduced base mip on handhelds. These are distant panoramas and the
// architecture/grain atlases, all addressed in continuous UV coordinates.
// Leave road markings, signage, paint and crisp dial artwork intact.
const compact=new Set(['luce.webp','tramonto.webp','aretes.webp','treeline.webp',
  'villages.webp','stella.webp','bridges.webp','forte.webp','tunnels.webp','relief.webp'])
const panoramic=new Set(['luce.webp','tramonto.webp','aretes.webp'])

export function handheld(coarse,width,height){
  return !!coarse&&Math.min(width,height)>0&&Math.min(width,height)<=960
}
export function mipSize(file,w,h,small,maxSide){
  const level=typeof small==='number'?small:(small?1:0)
  let shift=0
  if(level>=2&&panoramic.has(file))shift=2
  else if(level>=2&&file==='botany.webp')shift=1
  else if(level>=1&&compact.has(file))shift=1
  while(Math.max(w,h)/2**shift>maxSide&&shift<12)shift++
  return [Math.max(1,w>>shift),Math.max(1,h>>shift)]
}

const normal=new T.TextureLoader()
const path=file=>asset('./surface/'+file)
export function materialImage(file,bank){
  if(!bank||(!compact.has(file)&&file!=='botany.webp'))return normal.loadAsync(path(file))
  return bank.load(file)
}
const tick=()=>new Promise(resolve=>setTimeout(resolve,16))

// Do not use a 2D canvas as a conversion step for RGBA atlases. Several atlases
// store roughness or occlusion in alpha, independent of RGB data.
// Retain the reduced source so WebGL can restore it after a context loss.
export class SurfaceImages {
  constructor(touch,index,maxSide,redraw,source=new T.ImageLoader(),tierOverride){
    this.touch=touch
    this.tier=typeof tierOverride==='number'?tierOverride:(touch?(index<=1?1:0):0)
    this.small=this.tier>0
    // Strictly cap textures at 4096px on Android WebView to stay within Adreno/Mali limits.
    const cap=maxSide||8192
    this.maxSide=globalThis.AndroidBridge?Math.min(cap,4096):cap
    this.redraw=redraw
    this.source=source
    this.items=[]
  }
  async sample(file,tier){
    const original=await this.source.loadAsync(path(file))
    const {width:w,height:h}=original
    const [x,y]=mipSize(file,w,h,tier,this.maxSide)
    if((x!==w||y!==h)&&typeof createImageBitmap==='function'){
      try{
        const resized=await createImageBitmap(original,{
          imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none',
          resizeWidth:x,resizeHeight:y,resizeQuality:'medium'
        })
        if(resized.width===x&&resized.height===y)return {image:resized,flipY:false}
        resized.close?.()
      }catch{}
    }
    return {image:original,flipY:true}
  }
  async load(file){
    const tier=this.tier
    const data=await this.sample(file,tier)
    const texture=new T.Texture(data.image)
    texture.flipY=data.flipY
    texture.needsUpdate=true
    this.items.push({file,texture,small:tier>0,tier})
    return texture
  }
  select(index,tierOverride){
    const tier=typeof tierOverride==='number'?tierOverride:(this.touch?(index<=1?1:0):0)
    if(tier===this.tier)return
    this.tier=tier
    this.small=tier>0
    // Scrubbing through presets must not enqueue full texture sets.
    clearTimeout(this.timer)
    this.timer=setTimeout(()=>this.refresh(),550)
  }
  async refresh(){
    if(this.pending)return
    this.pending=true
    try{
      for(;;){
        const tier=this.tier
        for(const entry of this.items){
          if(tier!==this.tier)break
          if(entry.tier===tier)continue
          let data
          try{data=await this.sample(entry.file,tier)}
          catch{continue}
          if(tier!==this.tier){data.image.close?.();break}
          const t=entry.texture,old=t.image
          t.dispose()
          t.image=data.image
          t.flipY=data.flipY
          t.needsUpdate=true
          entry.tier=tier
          entry.small=tier>0
          old.close?.()
          this.redraw?.()
          await tick()
        }
        if(tier===this.tier)break
      }
    }finally{this.pending=false}
  }
}
