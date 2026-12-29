import * as T from 'three'
import {meadowGeometry,meadowMaterial} from './meadow.js'
import {crownMesh,relaxSprays} from './nature-lod.js'
import {binary} from './asset.js'
import {profiles} from './fidelity.js'
import {CHUNK,roadPoint,heading} from './route.js'
import {STRIDE} from './scatter.js'
import {plantMaterials} from './vegetation.js'
import {Landscape} from './landscape.js'
import {Falesia} from './falesia.js'
import {Pietra} from './pietra.js'
import {Argine} from './argine.js'
import {StoneView} from './stone-view.js'
import {GroveView} from './grove-view.js'

export async function habitatData(){
  const res=await binary('./models/pass.bin')
  const buf=await res.arrayBuffer()
  let p=0
  return Array.from({length:11},(_,id)=>{
    const [n,i]=new Uint32Array(buf,p,2);p+=8
    const v=new Float32Array(buf,p,n*12);p+=n*48
    const idx=new Uint32Array(buf,p,i);p+=i*4
    const g=new T.BufferGeometry()
    const f=new T.InterleavedBuffer(v,12)
    g.setAttribute('position',new T.InterleavedBufferAttribute(f,3,0))
    g.setAttribute('normal',new T.InterleavedBufferAttribute(f,3,3))
    g.setAttribute('uv',new T.InterleavedBufferAttribute(f,2,6))
    g.setAttribute('info',new T.InterleavedBufferAttribute(f,4,8))
    g.setIndex(new T.BufferAttribute(idx,1))
    if(id<5)relaxSprays(g,id>=3)
    g.computeBoundingSphere()
    return g
  })
}
function growth(id){
  const pos=[],uv=[],info=[],idx=[]
  const cell=id-5
  const u0=cell%4*.25+.0007,v0=.75-Math.floor(cell/4)*.25+.0007
  const fern=id===11,litter=id===16,poster=id===17
  const planes=fern?7:litter||poster?1:id===12?2:3
  const spans=fern?5:poster?4:litter?1:2
  // Empty margins in the original botany atlas. Leave at least 14 texels
  // of transparent bleed before the foliage begins on each trimmed side.
  const half=fern?.37:litter?.417:.5
  const bottom=litter?.052:0
  const top=fern||poster?1:litter?.948:id===14||id===15?.837:.89
  for(let i=0;i<planes;i++){
    const a=fern?i*2.399:i/planes*Math.PI
    const u=Math.cos(a),v=Math.sin(a)
    for(let k=0;k<=spans;k++){
      const t=poster?[0,.15,.46,.74,1][k]:k===0?bottom:k===spans?top:k/spans,j=pos.length/3
      for(const x of [-half,half]){
        let w=x,h=t,reach=0
        if(fern){
          const c=i/planes
          h=t*(.723+.623*c)-t*t*(.606-.161*c)
          reach=t*(.831-.568*c)+t*t*.104
          w=x*.371
        }else if(litter){
          h=0;reach=t-.5
        }else if(!poster){
          reach=(i===0?-.18:i===1?.214:.024)*t*t
          w*=1-.137*t*t
          h*=1-i*.078
        }
        pos.push(u*w+v*reach,h,v*w-u*reach)
        if(poster)uv.push(.5+x,t)
        else uv.push(u0+(.5+x)*.2486,v0+t*.2486)
        const oc=litter?.917:fern?.517+.448*t:.369+t*.714
        info.push(poster?5:4,oc,1,litter||poster?0:t)
      }
      if(k)idx.push(j-2,j-1,j,j,j-1,j+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('info',new T.Float32BufferAttribute(info,4))
  geo.setIndex(idx);geo.computeVertexNormals()
  // Give intersecting sprays one rounded light field. A vertical leaf wall
  // should not flash between its front and back faces as the car passes.
  if(!fern&&!litter&&!poster){
    const normal=geo.attributes.normal
    for(let i=0;i<pos.length;i+=3)normal.setXYZ(i/3,pos[i],.069+pos[i+1]*.509,pos[i+2])
    geo.normalizeNormals()
  }
  return geo
}

function upload(attribute,count){
  if(count===0)return
  attribute.clearUpdateRanges()
  attribute.addUpdateRange(0,count*attribute.itemSize)
  attribute.needsUpdate=true
}
const names=['Oak','Maple','Birch','Fir','Cypress','Rock A','Rock B','Rock C','Rock D','Scree A','Scree B','Fern','Grass','Wildflower','Shrub','Spurge','Leaf litter','Tree line']
export class Nature {
  constructor(geos,u,landscape=new Landscape(),relief=null,strata=null,bankBeds=null){
    this.root=new T.Group()
    this.root.name='Passo | road forest'
    this.landscape=landscape
    Object.assign(this,plantMaterials(u))
    for(let i=11;i<=17;i++)geos.push(growth(i))
    geos.push(...geos.slice(0,5).map(crownMesh),meadowGeometry())
    this.meadow=meadowMaterial(u)
    this.sets=geos.map((geo,id)=>{
      const m=new T.InstancedMesh(geo,id===23?this.meadow:id>=5&&id<=10?this.rock:this.mat,id===23?640:id<5?162:id<11?932:id<17?2260:id===17?9670:320)
      m.count=0;m.frustumCulled=false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.setColorAt(0,new T.Color(1,1,1))
      m.instanceColor.setUsage(T.DynamicDrawUsage)
      m.name=id===23?'Verge • meadow':id>17?names[id-18]+' middle':names[id]
      m.renderOrder=id===23?4:id<5?2:id<11?0:id===17?6:id>17?3:4
      m.layers.set(3)
      this.root.add(m)
      return m
    })
    if(strata){
      this.pietra=new Pietra(strata,this.rock)
      this.root.add(this.pietra.root)
    }
    if(bankBeds){
      this.banks=new Argine(bankBeds,u)
      this.root.add(this.banks.root)
    }
    if(relief){
      this.falesia=new Falesia(relief,this.crag,this.escarpmentDepth)
      this.root.add(this.falesia.root)
    }
    this.stoneView=new StoneView(u.playerPos)
    this.groveView=new GroveView(this.sets,u.playerPos)
    this.last=-999
    this.density=1
    this.view=profiles[2]
    this.farRecords=new WeakMap()
    this.selection=new Float32Array(28400*STRIDE)
    this.passIndices=[new Uint16Array(28400),new Uint16Array(28400),new Uint16Array(28400)]
    this.passCounts=[0,0,0]
  }
  silhouettes(chunk){
    // Beyond the rock belt only trees are tall enough to reach the sky.
    // Peel those rows out once. They share lifetime with the worker
    // packet and never force traversal of the distant ground cover again.
    let rows=this.farRecords.get(chunk)
    if(rows)return rows
    let size=0
    for(let i=19;i<chunk.length;i+=STRIDE)if(chunk[i]===17)size+=STRIDE
    rows=new Float32Array(size)
    for(let i=0,k=0;i<chunk.length;i+=STRIDE){
      if(chunk[i+19]!==17)continue
      for(let j=0;j<STRIDE;j++)rows[k++]=chunk[i+j]
    }
    this.farRecords.set(chunk,rows)
    return rows
  }
  updateRelief(orbit){
    if(this.view?.lite){
      if(this.falesia){this.falesia.root.visible=false;this.falesia.dirtyMask=0}
      this.banks?.populate(this,this.origin,this.fx,this.fz,this.aperture,orbit,null)
      this.pietra?.populate(this,this.origin,this.fx,this.fz,this.aperture,orbit,null)
      return
    }
    const cut=this.stoneView.active?this.stoneView:null
    const origin=cut?cut.eye:this.origin
    this.banks?.populate(this,origin,this.fx,this.fz,this.aperture,orbit,cut)
    this.pietra?.populate(this,origin,this.fx,this.fz,this.aperture,orbit,cut)
    this.falesia?.populate(this,origin,this.fx,this.fz,this.aperture,orbit,cut)
  }
  populate(d,force=false,orbit=false,driver=false,camera=null){
    const view=this.view
    const step=view?.lite?16:this.mobile?10:5.5
    const pad=step-5.5
    const arrived=this.groveWait&&this.landscape.revision!==this.groveSeen
    const rebuild=force||arrived||Math.abs(d-this.last)>=step||!!orbit!==this.orbit||
      driver!==this.driver||this.lastDensity!==this.density||this.cachedView!==view
    const update=view?.lite?false:this.stoneView.begin(d,camera,orbit,rebuild)
    if(!rebuild){
      if(update){
        this.updateRelief(orbit)
        // The distant rocks remain in the shadow and reflection passes.
        // Refresh their main-view substitution flags after a lens change.
        if(this.falesia)for(let k=5;k<=10;k++){
          if(this.falesia.dirtyMask&(1<<(k-5)))upload(this.sets[k].instanceMatrix,this.sets[k].total)
        }
      }
      this.groveView.update(camera,view,false,update&&!!this.falesia?.dirtyMask)
      return
    }
    this.last=d;this.orbit=!!orbit;this.driver=driver;this.lastDensity=this.density
    this.cachedView=view
    const c=Math.floor(d/CHUNK),begin=c-(orbit?view.rear:driver?3:2)-(pad>0?1:0)
    const end=c+Math.ceil((view.forest+14+pad)/CHUNK)
    this.landscape.warm(c)
    const eye=roadPoint(d)
    const angle=heading(d),fx=Math.sin(angle),fz=-Math.cos(angle)
    const density=this.density
    const aperture=camera?Math.max(.92,Math.tan(camera.fov*Math.PI/360)*camera.aspect+.193):2.73
    this.mat.uniforms.woodAnchor.value.set(eye.x,eye.z)
    this.mat.uniforms.woodScale.value=density
    this.mat.uniforms.woodRange.value.set(view.limbs,view.crown*.59,view.crown,view.forest)
    const rearTrees=(orbit?view.back-10:driver?148:125)+pad
    this.mat.uniforms.woodRear.value=rearTrees
    this.meadow.uniforms.grassRange.value=density
    for(const o of this.sets){o.count=0;o.short=0;o.casters=0}
    let length=0
    const selected=this.selection,passIndices=this.passIndices,passCounts=this.passCounts
    passCounts[0]=passCounts[1]=passCounts[2]=0
    const push=(items,j,id,band,skip=0)=>{
      if(length>=28400)throw Error('Visible vegetation exceeded the survey budget')
      const offset=length*STRIDE
      selected.set(items.subarray(j,j+STRIDE),offset)
      if(skip)selected[offset+7]=skip
      selected[offset+19]=id
      passIndices[band][passCounts[band]++]=length++
    }
    const maxGrass=29*density+6+pad,maxGrass2=maxGrass*maxGrass
    const maxCrown=view.crown+13+pad,maxCrown2=maxCrown*maxCrown
    const maxLimbs=view.limbs+9+pad
    const maxStone=view.stone+9+pad,maxStone2=maxStone*maxStone
    const maxForest=view.forest+11+pad,maxForest2=maxForest*maxForest
    const maxVerge=36*view.verge,maxVergePad=maxVerge+9+pad,maxVerge2=maxVergePad*maxVergePad
    const minForestNear=Math.max(0,12*density-8.8),minForestNear2=minForestNear*minForestNear
    this.groveWait=false
    this.groveSeen=this.landscape.revision
    for(let k=begin;k<=end;k++){
      // Distant groves wait for the worker instead of scattering on the
      // main thread; they fade in from the fog line a moment later.
      if(this.landscape.worker&&!force&&(k<c-1||k>c+2)&&!this.landscape.has('grove',k)){
        this.groveWait=true
        continue
      }
      const raw=this.landscape.get('grove',k)
      const items=k*CHUNK>d+view.stone+20+pad||(k+1)*CHUNK<d-view.stone-20-pad?this.silhouettes(raw):raw
      for(let j=0;j<items.length;j+=STRIDE){
        const id=items[j+19]
        // Sottobosco, Pietra and Argine are culled independently.
        if(id>=24)continue
        const dx=items[j+12]-eye.x,dz=items[j+14]-eye.z
        const depth=dz*fz+dx*fx
        if(id===17){
          const ahead=items[j+15]-d
          if(ahead< -rearTrees-8||ahead>view.forest+9+pad)continue
        }else if(!orbit&&depth< -(driver&&id<=8?81:44)-pad)continue
        const r2=dx*dx+dz*dz
        const offset=Math.abs(dx*fz-dz*fx)
        // The small understorey is not needed in a reflection or a cast
        // shadow. Discard only those patches safely outside the sight lines.
        if(!orbit&&id>=9&&id<=16&&id!==14&&offset>aperture*(depth+13+pad)+7)continue
        if(!orbit&&id===17&&!driver&&r2>24025&&offset>aperture*(depth+25+pad)+39)continue
        let band=0
        if(id===23){
          if(r2>maxGrass2||!orbit&&(depth< -10-pad||offset>aperture*(depth+12+pad)+5))continue
        }else if(id<=4){
          if(r2>maxCrown2)continue
          const range=Math.sqrt(r2)
          // Include the full reflection fade plus the movement between
          // population updates. A change of bucket has zero visible area.
          band=range<19*density+8.8+pad?0:range<32*density+pad?1:2
          if(!orbit&&depth< -32*density-6-pad)continue
          const hero=(orbit||depth>-15-pad&&offset<aperture*(depth+14+pad)+14)&&range<maxLimbs
          if(hero)push(items,j,id,band,2)
          push(items,j,id+18,band,hero?1:0)
          continue
        }else if(id<=8){
          if(r2>maxStone2||(!orbit&&depth<(driver?-81:-29)-pad))continue
          const range=Math.sqrt(r2)
          // The mirror's last ten metres are invisible even when the
          // survey packet is a full update interval behind the camera.
          band=range<53*density+9+pad?0:range<88+pad?1:2
          push(items,j,id,band)
          selected[(length-1)*STRIDE+3]=-view.stone
          continue
        }else if(id<=10){
          if(r2>maxVerge2||!orbit&&depth< -14-pad)continue
          push(items,j,id,band)
          selected[(length-1)*STRIDE+3]=-maxVerge
          continue
        }else if(id<=16){
          const span=(id===14?87:id===11?36:id===16?39:52)*view.verge
          const sp=span+9+pad
          if(depth< -18-pad&&!orbit||r2>sp*sp)continue
          push(items,j,id,band)
          selected[(length-1)*STRIDE+3]=span
          continue
        }else{
          if(r2>maxForest2||items[j+11]===0&&r2<minForestNear2)continue
          band=r2<18225?0:2
        }
        push(items,j,id,band)
      }
    }
    // A single GPU upload per species. Other passes draw only a near prefix.
    for(let pass=0;pass<3;pass++){
      const list=passIndices[pass],nCount=passCounts[pass]
      for(let k=0;k<nCount;k++){
        const j=list[k]*STRIDE,o=this.sets[selected[j+19]]
        const at=o.count
        if(at>=o.instanceMatrix.count){this.overflow=o.name;continue}
        const m=o.instanceMatrix.array
        for(let r=0;r<16;r++)m[at*16+r]=selected[j+r]
        const col=o.instanceColor.array
        col[at*3]=selected[j+16];col[at*3+1]=selected[j+17];col[at*3+2]=selected[j+18]
        o.count++
      }
      if(!pass)for(const o of this.sets)o.short=o.count
      if(pass===1)for(const o of this.sets)o.casters=o.count
    }
    this.origin=eye;this.fx=fx;this.fz=fz;this.aperture=aperture
    this.updateRelief(orbit)
    for(const m of this.sets){
      m.total=m.count
      upload(m.instanceMatrix,m.count)
      upload(m.instanceColor,m.count)
    }
    this.groveView.update(camera,this.view,true,update)
  }
  selectPass(pass){
    if(this.falesia)this.falesia.root.visible=pass===0
    if(this.pietra)this.pietra.root.visible=pass===0
    if(this.banks)this.banks.root.visible=pass===0
    for(let i=0;i<this.sets.length;i++){
      const o=this.sets[i]
      const short=i<9||i>17&&i<23||i===17&&pass===2
      o.count=pass===3?o.casters:pass&&short?o.short:o.total
      o.visible=o.count!==0&&(pass===0||i>=5&&i<9||i>=17&&i<23||pass===2&&i===14)
    }
    this.groveView.select(pass===0)
  }
}
