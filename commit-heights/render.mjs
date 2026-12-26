import {jersey} from './jersey.mjs'
import {bridge} from './bridge.mjs'
import {landmark} from './landmarks.mjs'

export function render(days, scene, {animate = true} = {}) {
  const night = scene.period === 'night'
  const dusk = scene.period === 'twilight'
  const day = !night && !dusk
  const snow = scene.sky === 'Snow'
  const wet = /rain|drizzle|storm/i.test(scene.sky)
  const haze = wet || snow || /Fog|Overcast/.test(scene.sky)
  const pick = (a,b,c) => day ? a : dusk ? b : c
  const fill = s => ` fill="${s}"`
  const num = n => +n.toFixed(1)
  const point = p => p.map(num).join(',')
  const coords = p => p.map(point).join(' ')
  const path = (d,c,o='') => `<path d="${d}"${fill(c)}${o}/>`
  const poly = (p,c,o='') => path('M'+coords(p)+'Z',c,o)
  const line = (p,c,w=1,o='') => path('M'+coords(p),'none',` stroke="${c}" stroke-width="${w}"${o}`)
  const circle = (x,y,r,c,o='') => `<circle cx="${num(x)}" cy="${num(y)}" r="${r}"${fill(c)}${o}/>`
  const rect = (x,y,w,h,c,o='') => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${fill(c)}${o}/>`
  const use = (id,x,y,o='') => `<use xlink:href="#${id}" x="${num(x)}" y="${num(y)}"${o}/>`
  const opacity = v => ` opacity="${v}"`
  const group = (s,x=0,y=0,attrs='') => `<g transform="translate(${num(x)} ${num(y)})"${attrs}>${s}</g>`
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const motion = (x,y,dur,offset=0) => animate
    ? `<animateTransform attributeName="transform" type="translate" from="0 0" to="${num(x)} ${num(y)}" dur="${dur}s" begin="-${num(offset*dur)}s" repeatCount="indefinite"/>` : ''
  let seed = 201212
  function rnd() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed/4294967296
  }
  const any = values => values[Math.floor(rnd()*values.length)]
  const defs = []
  function define(id,s) { defs.push(`<g id="${id}">${s}</g>`) }
  const gradient = (id,colors,axis='x2="0" y2="1"') => {
    defs.push(`<linearGradient id="${id}" ${axis}>${colors.map((c,i)=>`<stop offset="${num(i*100/(colors.length-1))}%" stop-color="${c}"/>`).join('')}</linearGradient>`)
    return `url(#${id})`
  }

  const sky=[], water=[], streets=[], buildings=[], coast=[], boats=[], fx=[]
  const waterLight=pick('#d5f1df','#ffc194','#88bbcc')
  const shine=pick('#fff1c2','#ffba6c','#ffd982')
  const deep=pick('#153c54','#2f2447','#0a162d')
  const sea=gradient('estuary',pick(
    haze?['#a9b3bb','#517888','#1b4058']:['#84c7c1','#32849b','#185670','#113d5a'],
    ['#da8492','#654780','#303863','#222a46'],['#365288','#233967','#13274b','#081832']))
  const upper=gradient('horizon',pick(
    haze?['#3f5e78','#90a8b4','#dfd4c0']:['#326891','#75b3d0','#ffdaa7','#fff1c9'],
    ['#332b61','#995985','#ff8a66','#ffdea0'],['#0a122e','#20275b','#56437a','#cd787e']))
  const flare=(id,c)=>{
    defs.push(`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity=".76"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`)
    return `url(#${id})`
  }
  sky.push(rect(0,0,1800,354,upper))
  if(night){
    for(let i=0;i<140;i++)sky.push(circle(rnd()*1800,rnd()*226,.4+num(rnd()),'#fff3ce',opacity(num(.25+rnd()*.7))))
  }
  const sunX=night?1122:484,sunY=night?72:dusk?198:136
  if(!haze){
    sky.push(circle(sunX,sunY,night?120:310,flare('halo',night?'#75a1e5':'#ffdba2')))
    if(night) sky.push(path('M1140 57a23 23 0 1 1-34 27a26 26 0 0 0 34-27','#fff0c4'))
    else sky.push(circle(sunX,sunY,dusk?51:38,'#fffbdc'))
  }
  for(let i=0;i<(haze?44:23);i++){
    const x=rnd()*1920-130,y=28+rnd()*196
    if(x<410&&y<112)continue
    const w=47+rnd()*213
    let a=''
    for(let j=0;j<7;j++){
      const k=j/7
      a+=rect(k*w*.72,Math.floor(-Math.sin(k*3.6)*(haze?13:8)),w*(.14+rnd()*.24),3+Math.floor(5*rnd()),'#fff2d0')
    }
    sky.push(group(a,x,y,opacity(num(night?.04:.1+rnd()*.26))))
  }
  const bird=path('M-15 -4Q-8 -6 0 1Q7 -9 17 -7Q6 -4 0 5Q-7 -1 -15 -4',deep)
  define('gull',bird)
  if(!night)sky.push(group(`<g>${motion(170,-12,38,.27)}${use('gull',0,0)}${use('gull',48,12)}${use('gull',87,-6)}</g>`,853,89,opacity(.8)))
  water.push(rect(0,282,1800,518,sea))
  // Sample light in horizontal streaks so the harbor has a surface at small sizes.
  function shimmer(x,y,width,height,tint,n,alpha){
    let d=''
    for(let i=0;i<n;i++){
      const k=rnd(),u=x+(rnd()+rnd()-1)*width
      d+=`M${Math.round(u)} ${Math.round(y+height*k)}h${Math.ceil((.15+rnd()**2)*Math.min(width*.46,9+32*k))}v${1+Math.floor(rnd()*2)}h-${1}Z`
    }
    return path(d,tint,opacity(alpha))
  }
  for(let j=0;j<6;j++)water.push(shimmer(900,318,1780,500,j%2?deep:waterLight,275,.07+j*.039))
  water.push(shimmer(425,380,230,432,shine,368,.36),shimmer(386,365,170,400,'#fffdd6',174,.48))
  water.push(jersey(scene))
  const facet=(pts,dy,c,o='')=>poly(pts.map(([x,y])=>[x,y+dy]),c,o)
  const shore=[[391,528],[420,488],[473,471],[556,420],[759,377],[920,357],[1180,334],[1343,319],[1652,311],[1818,312],
    [1822,397],[1600,429],[1510,443],[1475,458],[1385,463],[1296,504],[1220,524],[1115,546],[1002,553],
    [888,584],[805,590],[742,601],[682,598],[610,611],[547,605],[488,588],[423,569],[389,548]]
  const park=pick(snow?'#dae3e2':'#47876a','#4a6564','#1e3c45')
  const asphalt=pick('#506371','#584662','#1d2540')
  const granite=pick('#c9b497','#bf7780','#5a5676')
  water.push(facet(shore,27,deep,opacity(.36)),facet(shore,12,deep),facet(shore,6,granite),poly(shore,park))
  streets.push(poly([[467,516],[655,411],[1167,338],[1800,315],[1800,389],[1499,439],[1211,515],[1077,532],[782,578],[599,595],[500,560]],asphalt))
  for(let i=0;i<80;i++){
    const x=443+i*17.3,y=coastY(x)
    water.push(shimmer(x,y+14,21,rnd()*108+12,any([shine,deep,waterLight]),12,night?.45:.27))
  }
  function coastY(x){
    const vertices=shore.slice(10)
    for(let j=1;j<vertices.length;j++){
      const [a,b]=vertices[j-1],[c,d]=vertices[j]
      if(x>=c&&x<=a)return b+(d-b)*(a-x)/(a-c)
    }
    return 550
  }
  const leafColors=pick([['#1c5348','#427340','#88a946'],['#244c46','#2a8070','#7cb063'],['#15434a','#336448','#abbb58']],
    [['#323146','#80504f','#f59a49'],['#262d4a','#5d474d','#98845b'],['#303048','#69505a','#be8159']],
    [['#102138','#184146','#3a6b58'],['#0c1d36','#1b383e','#428076'],['#0e1c34','#1b394b','#2a5c55']])
  leafColors.forEach(([shadow,mid,lite],i)=>{
    define('tree'+i,path('M-1 0v-11h2V0z',deep)+
      path('M-11 -7l3 -10 5 -6 9 1 5 9 -1 7 -7 3 -8 -1z',shadow)+
      path('M-11 -9l2 -9 6 -6 8 2 3 6 -3 6 -9 3z',mid)+
      path('M-10 -15l3 -7 6 -3 5 3 -6 1 -1 4z',snow?'#fffaee':lite)+
      rect(-6,-13,3,2,lite)+rect(3,-17,3,2,lite))
  })
  const tree=(x,y,s=1)=>group(`<g transform="scale(${num(s)})">${use('tree'+Math.floor(rnd()*3),0,0)}</g>`,x,y)
  for(let j=0;j<54;j++)streets.push(tree(440+rnd()*255,520+rnd()*37,.6+rnd()*.64))
  const palette=pick([
    ['#d49a6d','#804441','#ffce89'],['#cc7550','#733e43','#f8ad71'],['#efd2a2','#666673','#fff3d3'],
    ['#b7c8c4','#3c586b','#dee1d6'],['#78abbc','#284868','#b2d9d4'],['#407895','#1b314f','#a4d1d7'],['#f2cf9c','#787580','#fff5d2']
  ],[
    ['#f19a6d','#70415a','#ffc68e'],['#b05950','#502e4c','#ff936d'],['#f2a06c','#614c6b','#ffd892'],
    ['#9282a3','#39355b','#f4a283'],['#88628b','#342953','#f69c82'],['#594e86','#272550','#bd92aa'],['#daa07b','#654663','#ffb578']
  ],[
    ['#513653','#211d3d','#9c6663'],['#402644','#251b37','#795063'],['#625876','#252543','#ac8b88'],
    ['#444a73','#232344','#8281a0'],['#284872','#182749','#5b789e'],['#1e3558','#0f1b38','#556898'],['#414467','#212139','#8b6a7f']
  ])
  // Project window courses onto the sunny and shaded walls separately.
  for(let i=0;i<12;i++){
    const panes={}
    const glass=i>6
    for(let y=1;y<60;y+=5) for(let x=1;x<40;x+=4) {
      const lit = rnd()<(night?.46:dusk?.28:.11)
      const c= lit ? any(night?['#fff09f','#ffac4d','#f48c54','#a5ddff']:day?['#f9efcd','#e8d9c1','#accfd8']:['#ffcf88','#fe9665','#ac96b2']) :
        any(day?['#21374d','#254055','#2b4860','#385769']:['#0d172b','#0e1a38','#162846','#172945'])
      panes[c]=(panes[c]||'')+`M${x} ${y}h${glass?3:2}v${i%3===1?3.5:2.7}h-${glass?3:2}z`
    }
    defs.push(`<pattern id="pan${i}" patternUnits="userSpaceOnUse" width="40" height="60">${Object.entries(panes).map(([c,d])=>path(d,c)).join('')}</pattern>`)
  }
  const ambient = gradient('ambient',['#132e4b','#2e354e','#040f28'])
  defs.push(`<linearGradient id="shade" x2="0" y2="1"><stop stop-color="#182646" stop-opacity="0"/><stop offset="1" stop-color="#091632" stop-opacity=".58"/></linearGradient>`)
  const tank=rect(-4,-8,1,8,deep)+rect(3,-8,1,8,deep)+rect(-5,-12,10,9,pick('#874737','#67404a','#1b1b38'))+
    rect(-5,-12,3.5,9,pick('#ba7950','#ad6b51','#372642'))+path('M-6 -12L0 -16 6 -12Z',deep)
  define('tank',tank)
  const spray = (w,h,k,sl,offset) => {
    let d=''
    if(k%3===0) for(let xx=3;xx<w;xx+=8)d+=`M${xx} 0v${h}`
    else if(k>6) for(let yy=3;yy<h;yy+=12)d+=`M0 ${yy}h${w}`
    return d?path(d,'none',` stroke="${sl}" opacity=".56" stroke-width="${offset?1.2:.75}"`):''
  }
  function highrise(width,height,tint,k){
    const [left,right,top]=palette[tint]
    const glass=tint===4||tint===5
    const w1=Math.round(width*(k%2?.61:.36)),w2=width-w1
    let s=''
    const steps=height<48 ? 1 : glass ? k%2+1 : k%3+1
    let z=0
    for(let i=0;i<steps;i++) {
      const h=i===steps-1?height-z:Math.floor((height-z)*(i?.62:.71))
      const a=Math.max(4,w1-3*i),b=Math.max(5,w2-3*i)
      const slope=k%2?.235:.34
      for(const sunny of [true,false]){
        const w=sunny?a:b, col=sunny?left:right
        const off=sunny?-w:0,angle=sunny?slope:-.195
        const wt=glass?7+k%5:k%7
        const pane=rect(1,1,w-2,Math.max(1,h-2),`url(#pan${wt})`,opacity(sunny?(night?.78:.58):.88))
        const tinting=glass&&h>31 ? path(`M0 ${num(.33*h)}L${w} 4V${num(h*.39)}L0 ${num(h*.58)}Z`,top,opacity(.21)):''
        s+=`<g transform="matrix(1 ${angle} 0 1 ${off} ${num(-z-h+off*angle)})">${rect(0,0,w,h+.8,col)}${pane}${tinting}${spray(w,h,k,col,sunny)}${rect(0,0,w,1.4,sunny?top:col)}</g>`
      }
      z+=h
      s+=poly([[-a,-z-a*slope],[b-a,-z-a*slope-b*.195],[b,-z-b*.195],[0,-z]],snow?'#fff4eb':top)
    }
    const hw=Math.round(width*.32)
    s+=rect(-hw*.68,-z-6,hw,4,right)+rect(-hw*.68,-z-7,hw,1,top)
    if(height<66&&k%3===0&&width>22)s+=use('tank',5,-z-3)
    if(k===3||k===8)s+=rect(-1,-z-14,1,12,deep)+circle(0,-z-14,1.25,'#ff7257')
    if(height>32)s+=rect(-w1,-height*.71,width,height*.71,'url(#shade)',opacity(.47))
    return s
  }
  const project=(x,y,html,fade=1)=>buildings.push({y,s:group(html,x,y,fade===1?'':opacity(fade))})
  // The two business districts frame the lower roofs of the Village and the Seaport.
  const parcels=[]
  seed=51824
  const peak=Math.max(1,...days.map(d=>d.count))
  for(let r=0;r<10;r++){
    const n=41-r, start=[574,543,518,501,487,481,481,503,530,580][r]
    for(let i=0;i<n;i++){
      const x=Math.round(start+(i+.41+rnd()*.28)*(1832-start)/n)
      const far=420-(Math.min(790,x)-535)*.143-Math.max(0,Math.min(930,x-790))*.075
      const near=coastY(x)-23
      const y=Math.round(far+(near-far)*r/9 + (rnd()-.5)*8)
      const downtown=Math.exp(-(((x-766)/260)**2))
      const midtown=Math.exp(-(((x-1508)/252)**2))
      const mass=downtown*(1.1+.43*Math.sin((x-706)/41))+.92*midtown
      const rank=mass*(1-r*.065)+rnd()*.86-r*.037
      parcels.push({x,y,r,rank})
    }
  }
  parcels.sort((a,b)=>b.rank-a.rank)
  const sorted=[...days].sort((a,b)=>b.count-a.count||a.date.localeCompare(b.date))
  const built=new Set()
  for(let i=0;i<365;i++){
    const {date,count}=sorted[i],{x,y,r}=parcels[i]
    const w=Math.floor((r*.86+29)*(.73+rnd()*.61))
    const k=Math.floor(rnd()*12)
    const val=Math.log1p(count)/Math.log1p(peak)
    const height=12+Math.round(38*val**1.54)*5
    const tint=height>=88?any([3,4,5,2,4,5,6]):any([1,1,0,0,2,3,4,5,6])
    const id=`lot${i}`
    if(!built.has(id)){define(id,highrise(w,height,tint,k));built.add(id)}
    const tower=`<g data-day="${date}" data-count="${count}"><title>${date} · ${count}</title>${use(id,0,0)}</g>`
    const fog=x>1140 ? Math.max(0,(4-r)*.057):r<2?.075:0
    project(x,y,tower,1-fog)
  }
  function feature(kind,x,y,scale,alpha=1){
    project(x,y,`<g transform="scale(${scale})">${landmark(kind,scene,animate)}</g>`,alpha)
  }
  // Permanent landmarks are separate from the 365 data buildings.
  feature('one',668,441,.998)
  feature('wall',850,480,.99)
  feature('pine',968,493,.95)
  feature('woolworth',1063,411,.94)
  feature('empire',1370,343,.79,.9)
  feature('chrysler',1592,348,.72,.92)
  // Glass neighbors at the Trade Center, the supertalls uptown and residential infill.
  project(571,443,highrise(58,203,4,7))
  project(745,440,highrise(61,225,5,9))
  project(725,453,highrise(54,190,4,7))
  project(785,464,highrise(60,178,3,11))
  project(1469,347,highrise(19,203,3,2),.81)
  project(1764,325,highrise(28,219,4,11),.82)
  project(1690,330,highrise(16,239,2,10),.86)
  project(1542,340,highrise(38,184,4,6),.88)
  buildings.sort((a,b)=>a.y-b.y)

  if(wet||snow){
    for(let n=0;n<2;n++){
      let d=''
      for(let i=0;i<490;i++)d+=`M${Math.floor(rnd()*1950)} ${Math.floor(rnd()*1030)-210}${snow?'h.1':'l-5 12'}`
      const str=path(d,'none',` stroke="#fff" stroke-linecap="round" stroke-width="${snow?3+n:1.7}" opacity="${snow?.78:.33}"`)
      fx.push(`<g>${motion(snow?-25:-80,192,snow?5+n*3:.8+n*.4,.3+n*.37)}${str}</g>`)
    }
  }
  if(scene.sky==='Fog')fx.push(rect(0,0,1800,800,'#d8e7ef',opacity(.22)))
  const skyLabel=[scene.degrees,scene.sky].filter(Boolean).join(' · ')
  const label=(x,y,t,size,bold=400)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold}">${esc(t)}</text>`
  const large=label(48,60,scene.location==='New York'?'New York Harbor':scene.location,40,650)+label(49,102,[scene.stamp,skyLabel].filter(Boolean).join(' · '),25)
  const small=label(39,70,[scene.location,scene.degrees].filter(Boolean).join(' · '),49,650)
  const weatherLabel=`<style>@media(max-width:550px){.wide{display:none}.small{display:inline}}</style><g font-family="system-ui, sans-serif" fill="#fff" style="text-shadow:0 2px 6px #14264360"><g class="wide">${large}</g><g class="small" display="none">${small}</g></g>`
  const desc=`${scene.location} · ${scene.stamp} · ${skyLabel}. New York Harbor with Jersey City across the Hudson. ${days.length} dates, ${days[0].date} to ${days.at(-1).date}. Taller buildings mark busier days.`
  defs.push(`<clipPath id="frame">${rect(0,0,1800,800,'white',' rx="22"')}</clipPath>`)
  const artwork=sky.join('')+water.join('')+streets.join('')+buildings.map(b=>b.s).join('')+coast.join('')+boats.join('')+bridge(scene,animate)+fx.join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1800" height="800" viewBox="0 0 1800 800" role="img"><title>${esc(desc)}</title><defs>${defs.join('')}</defs><g clip-path="url(#frame)">${artwork}${weatherLabel}</g></svg>\n`
}
