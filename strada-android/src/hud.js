import {icon} from './icons.js'
import {tyreMessage} from './casing.js'
import {touchLayout,setTouch} from './touch.js'
import {Chart} from './chart.js'
import {timeToRepair} from './incident.js'
import {clamp,sections,stageAt,STAGE,LENGTH,finishName,timeStr} from './route.js'
import {outlinedSpeed,dial,startAngle,sweep} from './instruments.js'
import {compass} from './navigation.js'
import {tr} from './i18n.js'
export {dial}
const $=id=>document.getElementById(id)
const text=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const attribute=(el,key,v)=>{if(el.getAttribute(key)!==v)el.setAttribute(key,v)}

export function lengthLabel(m,imperial=false){
  const n=Math.max(0,m)
  const long=n*(imperial?1/1609.344:.001)
  if(long<.1)return imperial?Math.ceil(n*3.28084)+tr(' ft'):Math.ceil(n)+tr(' m')
  return long.toFixed(1)+tr(imperial?' mi':' km')
}
const waypoint=`<svg viewBox="0 0 24 24" fill="none" class="waypoint" aria-hidden="true">
  <path d="M12 1.65 22.35 12 12 22.35 1.65 12Z" stroke="currentColor" stroke-width="2.35"/>
  <path d="M12 8.95 15.05 12 12 15.05 8.95 12Z" fill="currentColor"/>
</svg>`

// Picture the car looking forward. Keep an individual marker even if two
// tyres fail at once and the text has switched to a count.
function axleDiagram(mask,ruptured){
  let wheels=''
  for(let i=0;i<4;i++){
    const ink=ruptured&(1<<i)?'#ff6246':mask&(1<<i)?'#ffc552':'#b0bdc0'
    wheels+='<rect x="'+(i%2?17.1:.9)+'" y="'+(i<2?3.5:18.5)+'" width="4" height="8" rx="1.25" fill="'+ink+'"/>'
  }
  return '<svg class="axle" viewBox="0 0 22 30" aria-hidden="true"><path fill="none" stroke="#dce8e7" stroke-width="1.2" stroke-linejoin="round" d="M7 25.5V6Q7 2 11 2T15 6V25.5Q15 28 11 28T7 25.5ZM7.3 10H15M7.3 21H15"/>'+wheels+'</svg>'
}

export class HUD{
  constructor(onAction){
    const hud=this.root=$('hud')
    hud.innerHTML=`
      <div class="objective">
        <aside id="standing" hidden><span>${tr('Position')}</span><div><strong id="rank">6</strong><small id="field">/ 6</small></div></aside>
        <div class="routeUnit">
          <div class="objectiveTitle"><span id="place"></span><span class="trackRule"><i id="progress"></i></span></div>
          <div class="nextLeg">`+waypoint+`<span id="next"></span><span id="remain">${lengthLabel(4000,false)}</span></div>
          <div id="partner" hidden></div>
          <div class="now" id="now" role="status"></div>
        </div>
      </div>
      <div class="corner">
        <aside id="timer" hidden>
          <span id="discipline">${tr('Time trial')}</span><strong id="chrono">00:00.000</strong>
          <small id="rival"></small><small id="penalty"></small>
        </aside>
        <div class="quick">
          <button class="tapCamera" data-hold="back" aria-label="${tr('Hold for rear view')}">`+icon('rear',18)+`</button>
          <button class="tapCamera" data-do="camera" aria-label="${tr('Change camera')}">`+icon('view',18)+`</button>
          <button data-do="lights" id="lights" aria-label="${tr('Headlights')}" title="${tr('Headlights')} · L">`+icon('headlight',19)+`</button>
          <button data-do="sound" id="sound" aria-label="${tr('Toggle audio')}" title="${tr('Toggle audio')} · M"></button>
          <i></i>
          <button data-do="pause" aria-label="${tr('Pause')}" title="${tr('Pause')} · Escape">`+icon('pause',18)+`</button>
        </div>
        <div id="fps" hidden></div>
      </div>
      <div class="navigator"><canvas id="map" width="448" height="448" aria-label="${tr('Route ahead')}"></canvas></div>
      <div class="instruments">
        `+dial()+`
        <span id="gear">1</span>
        <span id="speed">0</span>
        <svg id="speedFace" viewBox="-78 -36 156 72" fill="none" stroke="currentColor" stroke-width="5.66" stroke-linecap="butt" stroke-linejoin="round" aria-hidden="true"></svg>
        <span id="units">km/h</span>
        <div class="assists"><span id="abs">ABS</span><span id="driveMode">${tr('Tour')}</span><span id="tcs">TCS</span></div>
      </div>
      <strong id="duoCount" hidden aria-live="polite"></strong>
      <button class="signal" id="signal" aria-live="polite" data-do="recover" hidden disabled></button>
      `+touchLayout()
    this.chart=new Chart()
    this.drawMap=compass($('map'),this.chart)
    this.redline=7850
    this.showTime=0;this.nextMap=0
    this.announce=''
    this.isTouch=matchMedia('(pointer:coarse)')
    this.wideCabin=matchMedia('(min-aspect-ratio:4/3)')
    this.mapFrame=hud.querySelector('.navigator')
    this.lastRpmStep=-1
    this.lastProgress=''
    this.el={
      place:$('place'),next:$('next'),remain:$('remain'),progress:$('progress'),
      timer:$('timer'),standing:$('standing'),discipline:$('discipline'),
      chrono:$('chrono'),rank:$('rank'),field:$('field'),rival:$('rival'),penalty:$('penalty'),
      fps:$('fps'),lights:$('lights'),sound:$('sound'),units:$('units'),paddles:$('paddles'),
      needle:$('needle'),rpmPath:$('rpmPath'),speed:$('speed'),speedFace:$('speedFace'),
      gear:$('gear'),driveMode:$('driveMode'),tcs:$('tcs'),abs:$('abs'),
      now:$('now'),partner:$('partner'),duoCount:$('duoCount'),signal:$('signal'),
      instruments:hud.querySelector('.instruments')
    }
    this.lastLightsKey=''
    this.lastGear=''
    this.lastGearManual=null
    this.lastGearShift=null
    this.lastDriveMode=''
    this.lastTcs=null
    this.lastAbs=null
    this.lastRpmStroke=''
    hud.querySelectorAll('button[data-do]').forEach(b=>b.onclick=()=>{onAction(b.dataset.do);b.blur()})
  }
  updatePrefs(p){
    this.el.sound.innerHTML=icon(p.muted?'muted':'volume',20)
    this.el.sound.setAttribute('aria-pressed',String(!p.muted))
    this.el.units.textContent=p.imperial?'mph':'km/h'
    this.el.fps.hidden=!p.fps
    this.el.paddles.hidden=!p.gearbox
    setTouch(this.root,p)
    this.imperial=p.imperial
    this.headlightMode=p.headlights??0
    this.compact=p.layout===1
    this.root.classList.toggle('compact',this.compact)
    this.el.instruments.hidden=p.camera===4
    this.dialVisible=p.camera!==4
    this.current=-1;this.announce='';this.nextMap=0;this.lastRpmStep=-1;this.lastProgress=''
    this.lastLightsKey=''
    const standingLabel=this.root.querySelector('#standing span')
    if(standingLabel)text(standingLabel,tr('Position'))
    const backBtn=this.root.querySelector('[data-hold="back"]')
    if(backBtn)attribute(backBtn,'aria-label',tr('Hold for rear view'))
    const camBtn=this.root.querySelector('[data-do="camera"]')
    if(camBtn)attribute(camBtn,'aria-label',tr('Change camera'))
    const lightsBtn=this.el.lights
    if(lightsBtn){
      attribute(lightsBtn,'aria-label',tr('Headlights'))
      attribute(lightsBtn,'title',tr('Headlights')+' · L')
      this.setLights(this.headlightMode===1||(this.headlightMode===0&&this.lightsLit))
    }
    attribute(this.el.sound,'aria-label',tr('Toggle audio'))
    attribute(this.el.sound,'title',tr('Toggle audio')+' · M')
    const pauseBtn=this.root.querySelector('[data-do="pause"]')
    if(pauseBtn){attribute(pauseBtn,'aria-label',tr('Pause'));attribute(pauseBtn,'title',tr('Pause')+' · Escape')}
    attribute($('map'),'aria-label',tr('Route ahead'))
  }
  setLights(lit){
    const next=!!lit,manualOff=this.headlightMode===2
    const key=(next?'1':'0')+(manualOff?'1':'0')
    if(key===this.lastLightsKey)return
    this.lastLightsKey=key
    this.lightsLit=next
    const el=this.el.lights
    if(!el)return
    el.classList.toggle('lit',next)
    el.classList.toggle('manualOff',manualOff)
    el.setAttribute('aria-pressed',String(next))
  }
  peer(value){
    const partner=this.el.partner
    text(partner,value)
    partner.hidden=!value
    if(!value)this.el.duoCount.hidden=true
  }
  toast(value,seconds=2){
    text(this.el.now,value)
    this.el.now.classList.add('in')
    this.showTime=performance.now()+seconds*1000
  }
  expire(now){
    if(this.showTime&&now>this.showTime){this.el.now.classList.remove('in');this.showTime=0}
  }
  update(s,now,fps,lightsOn){
    if(lightsOn!==undefined)this.setLights(lightsOn)
    const section=stageAt(s.d)
    const dest=Math.min(LENGTH,(section+1)*STAGE)
    const v=s.kmh*(this.imperial?.621371:1)
    const racing=s.competing&&s.race
    const el=this.el
    if(this.current!==section||this.mode!==s.mode){
      this.current=section;this.mode=s.mode
      text(el.place,tr(sections[section].name))
      text(el.next,tr(sections[section+1]?.name||finishName))
      el.timer.hidden=!(s.racing||racing)
      el.standing.hidden=!racing
      text(el.discipline,tr(racing?'Road race':'Time trial'))
      this.root.classList.toggle('inEvent',!!(racing||s.racing))
      this.nextMap=0
    }
    this.root.classList.toggle('rolling',s.started)
    this.expire(now)
    if(now>=this.nextMap){
      // The Corsa and Falco show the route on their passenger-side
      // display. Keep the HUD map on the classic car and on narrow views
      // where the in-dash display is outside the camera's field of view.
      const onDash=!this.dialVisible&&s.carId!==2&&this.wideCabin.matches
      if(this.mapFrame.hidden!==onDash)this.mapFrame.hidden=onDash
      if(!this.compact&&!onDash)this.drawMap(s,dest)
      this.nextMap=now+(globalThis.AndroidBridge||this.isTouch.matches?84:48)
      text(el.remain,lengthLabel(dest-s.d,this.imperial))
      const prog=clamp((s.d-section*STAGE)/STAGE,.01,1).toFixed(3)
      if(prog!==this.lastProgress){this.lastProgress=prog;el.progress.style.transform='scaleX('+prog+')'}
      if(!el.fps.hidden)text(el.fps,fps>0?Math.round(fps)+' FPS':'— FPS')
    }
    if(racing){
      text(el.chrono,timeStr(s.timing))
      const first=racing.place===1,gap=first?racing.behind:racing.ahead
      text(el.rank,String(racing.place))
      text(el.field,'/ '+racing.total)
      el.rival.classList.toggle('ahead',first)
      text(el.rival,s.started&&gap!=null?(tr(first?'Lead  ':'Next  '))+lengthLabel(gap,this.imperial):'')
      text(el.penalty,'')
    }else if(s.racing){
      text(el.chrono,timeStr(s.timing))
      const target=s.rival,delta=target?.delta??0
      const lead=delta<-.0049
      el.rival.classList.toggle('ahead',lead)
      text(el.rival,target?tr(target.label)+'   '+(s.started?(lead?'−':'+')+Math.abs(delta).toFixed(2):timeStr(target.target)):'')
      text(el.penalty,s.penalty?'+'+s.penalty+' s':'')
    }
    if(this.redline!==s.maxRPM){
      this.redline=s.maxRPM
      this.lastRpmStep=-1
      this.lastRpmStroke=''
      this.root.querySelector('.rpm').outerHTML=dial(s.maxRPM)
      el.needle=$('needle')
      el.rpmPath=$('rpmPath')
    }
    if(this.dialVisible){
      const rpm=clamp(s.rpm/(1000*Math.ceil(s.maxRPM/1000)),0,1)
      if(!this.compact){
        const rpmStep=Math.round(rpm*240)
        if(rpmStep!==this.lastRpmStep){
          this.lastRpmStep=rpmStep
          attribute(el.needle,'transform','rotate('+(startAngle+sweep*rpm).toFixed(1)+' 132 132)')
          attribute(el.rpmPath,'stroke-dasharray',(rpm*100).toFixed(3)+' 100')
          const stroke=s.rpm>.89*s.maxRPM?'#ff634a':'#fff'
          if(stroke!==this.lastRpmStroke){this.lastRpmStroke=stroke;attribute(el.rpmPath,'stroke',stroke)}
        }
      }
      const n=Math.round(v)
      if(n!==this.lastSpeed){
        this.lastSpeed=n
        text(el.speed,String(n))
        el.speedFace.innerHTML=outlinedSpeed(n)
      }
      const manual=s.manual&&!s.autopilot&&s.gear>0
      const gearText=s.gear<0?'R':manual?'M'+s.gear:String(s.gear)
      if(gearText!==this.lastGear){this.lastGear=gearText;text(el.gear,gearText)}
      if(manual!==this.lastGearManual){this.lastGearManual=manual;el.gear.classList.toggle('sequential',manual)}
      const shiftReady=manual&&s.rpm>s.maxRPM*.92
      if(shiftReady!==this.lastGearShift){this.lastGearShift=shiftReady;el.gear.classList.toggle('shiftReady',shiftReady)}
      const modeText=s.autopilot?tr('Cruise'):tr(s.assist==='sport'?'Sport':'Tour')
      if(modeText!==this.lastDriveMode){this.lastDriveMode=modeText;text(el.driveMode,modeText)}
      const tcsOn=s.tcs>.14,absOn=s.abs>.14
      if(tcsOn!==this.lastTcs){this.lastTcs=tcsOn;el.tcs.classList.toggle('active',tcsOn)}
      if(absOn!==this.lastAbs){this.lastAbs=absOn;el.abs.classList.toggle('active',absOn)}
    }
    const fade=Math.max(s.ride?.frontFade??0,s.ride?.rearFade??0)
    this.hot=fade>(this.hot?.054:.124)
    const tyre=tyreMessage(s)
    const mechanical=!!(tyre||s.engineDamage>.27||s.tyreDamage?.some(w=>w>.38))
    const touch=this.isTouch.matches
    const repair=!!(s.wrecked||tyre||mechanical&&!this.hot)
    const note=s.wrecked?tr('Recovering in '+Math.max(1,Math.ceil(timeToRepair(s)))+' s'):
      tr(tyre)||(this.hot?tr('Brake temperature high'):mechanical?tr(s.engineDamage>.27?'Engine damage':'Wheel damage'):'')
    let mask=s.ride?.burstMask||0
    if(note)for(let i=0;i<4;i++)if(s.tyreDamage?.[i]>.38||s.ride?.wheels[i]?.pressure<.81)mask|=1<<i
    const burst=s.ride?.burstMask||0
    const key=note?note+','+mask+','+burst+','+touch:''
    if(key!==this.announce){
      this.announce=key
      const el=$('signal')
      el.hidden=!note
      el.disabled=!repair
      if(!note){el.textContent='';el.removeAttribute('aria-label');return}
      // Only fixed HUD copy and locally computed numerical values are drawn.
      const mark=mask?axleDiagram(mask,burst):icon(this.hot&&!repair?'brake':'car',22)
      const hint=tr(touch?'Tap to repair':'Press R to repair')
      el.setAttribute('aria-label',note+(repair?'. '+hint:''))
      el.classList.toggle('severe',!!burst||s.wrecked)
      el.innerHTML=mark+'<span><b>'+note+'</b>'+(repair?'<small>'+hint+'</small>':'')+'</span>'
    }
  }
}
