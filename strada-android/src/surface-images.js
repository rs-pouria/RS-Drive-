import * as T from 'three'
import {asset} from './asset.js'

// Half-size base mip on handhelds. These are distant panoramas and the
// architecture atlases, all addressed in continuous UV coordinates.
// Leave road markings, near foliage, signage, paint and instruments alone.
const skyPanoramas=new Set(['luce.webp','tramonto.webp','aretes.webp'])
const compact=new Set([...skyPanoramas,'treeline.webp',
  'villages.webp','stella.webp','bridges.webp','forte.webp','tunnels.webp'])
const minimalExtra=new Set(['botany.webp'])

export function handheld(coarse,width,height){
  return !!coarse&&Math.min(width,height)>0&&Math.min(width,height)<=960
}
export function mipSize(file,w,h,small,maxSide){
  const tier=typeof small==='number'?small:(small?1:0)
  let shift=0
  if(tier>=2&&skyPanoramas.has(file))shift=2
  else if(tier>=1&&compact.has(file))shift=1
  else if(tier>=2&&minimalExtra.has(file))shift=1
  while(Math.max(w,h)/2**shift>maxSide&&shift<12)shift++
  return [Math.max(1,w>>shift),Math.max(1,h>>shift)]
}

const normal=new T.TextureLoader()
const path=file=>asset('./surface/'+file)
export function materialImage(file,bank){
  if(!bank||(!compact.has(file)&&!minimalExtra.has(file)))return normal.loadAsync(path(file))
  return bank.load(file)
}
const tick=()=>new Promise(resolve=>setTimeout(resolve,16))

// Do not use a 2D canvas as a conversion step. Several atlases store
// roughness or occlusion in alpha, independent of the RGB data.
// Retain the reduced source so WebGL can restore it after a context loss.
export class SurfaceImages {
  constructor(touch,index,maxSide,redraw,source=new T.ImageLoader(),smallOverride){
    this.touch=touch
    const mode=smallOverride===undefined?(touch&&index<=1?1:0):Number(smallOverride)
    this.tier=mode
    this.small=mode>0
    this.maxSide=maxSide||8192
    this.redraw=redraw
    this.source=source
    this.items=[]
  }
  async sample(file,mode){
    const original=await this.source.loadAsync(path(file))
    const {width:w,height:h}=original
    const [x,y]=mipSize(file,w,h,mode,this.maxSide)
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
    const mode=this.tier
    const data=await this.sample(file,mode)
    const texture=new T.Texture(data.image)
    texture.flipY=data.flipY
    texture.needsUpdate=true
    this.items.push({file,texture,tier:mode,small:mode>0})
    return texture
  }
  select(index,smallOverride){
    const mode=smallOverride===undefined?(this.touch&&index<=1?1:0):Number(smallOverride)
    if(mode===this.tier)return
    this.tier=mode
    this.small=mode>0
    // Scrubbing through presets must not enqueue full texture sets.
    clearTimeout(this.timer)
    this.timer=setTimeout(()=>this.refresh(),550)
  }
  async refresh(){
    if(this.pending)return
    this.pending=true
    try{
      for(;;){
        const mode=this.tier
        for(const entry of this.items){
          if(mode!==this.tier)break
          if(entry.tier===mode)continue
          let data
          try{data=await this.sample(entry.file,mode)}
          catch{continue} // Keep the resident version if connectivity drops.
          if(mode!==this.tier){data.image.close?.();break}
          const t=entry.texture,old=t.image
          t.dispose()
          t.image=data.image
          t.flipY=data.flipY
          t.needsUpdate=true
          entry.tier=mode
          entry.small=mode>0
          old.close?.()
          this.redraw?.()
          await tick()
        }
        if(mode===this.tier)break
      }
    }finally{this.pending=false}
  }
}
