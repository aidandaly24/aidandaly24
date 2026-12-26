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
    haze?['#3f5e78','#90a8b4','#dfd4c0']:['#1d5179','#61a0c1','#ffdaa7','#fff1c9'],
    ['#332b61','#995985','#ff8a66','#ffdea0'],['#0a122e','#20275b','#56437a','#cd787e']))
  const flare=(id,c)=>{
    defs.push(`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity=".76"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`)
    return `url(#${id})`
  }
  sky.push(rect(0,0,1800,354,upper))
  if(night){
    for(let i=0;i<140;i++)sky.push(circle(rnd()*1800,rnd()*226,.4+num(rnd()),'#fff3ce',opacity(num(.25+rnd()*.7))))
  }
  const sunX=night?1122:962,sunY=night?72:dusk?181:137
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
  if(!night)sky.push(group(`<g>${motion(170,-12,38,.10)}${use('gull',0,0)}${use('gull',48,12)}${use('gull',87,-6)}</g>`,746,85,opacity(.8)))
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
  water.push(shimmer(952,547,260,255,shine,368,.36),shimmer(975,530,185,295,'#fffdd6',174,.48))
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
      const rank=mass*(1-r*.065)+rnd()*.86-r*.037-(x>1557&&x<1625&&y>347?.44:0)
      parcels.push({x,y,r,rank})
    }
  }
  parcels.sort((a,b)=>b.rank-a.rank)
  const sorted=[...days].sort((a,b)=>b.count-a.count||a.date.localeCompare(b.date))
  for(let i=0;i<365;i++){
    const {date,count}=sorted[i],{x,y,r}=parcels[i]
    const w=Math.floor((r*.86+29)*(.73+rnd()*.61))
    const k=Math.floor(rnd()*12)
    const val=Math.log1p(count)/Math.log1p(peak)
    const height=12+Math.round(38*val**1.54)*5
    const tint=height>=88?any([3,4,5,2,4,5,6]):any([1,1,0,0,2,3,4,5,6])
    const id=`lot${i}`
    define(id,highrise(w,height,tint,k))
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
  feature('empire',1370,354,.855,.93)
  feature('chrysler',1592,356,.858,.96)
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
  // Piers, promenades and the south end of Manhattan.
  const lit=pick('#fbf1da','#ffc072','#ffcb6c')
  const brass=pick('#ac7952','#bf6851','#866067')
  const terminal=pick('#73b1b2','#bb8589','#446074')
  const parkTrees=[]
  seed=3317
  for(let j=0;j<92;j++){
    const x=402+rnd()*184
    const y=coastY(x)-4-rnd()*Math.min(72,(x-388)*.71)
    parkTrees.push({x,y})
  }
  for (let i=0;i<204;i++){
    const x=500+1300*rnd()
    if(x>610&&x<767)continue
    parkTrees.push({x,y:coastY(x)-3-rnd()*14})
  }
  parkTrees.sort((a,b)=>a.y-b.y).forEach(({x,y})=>coast.push(tree(x,y,.34+rnd()*.63)))
  const walk=[]
  for (let x=440;x<=1804;x+=8)walk.push([x,coastY(x)-1])
  coast.push(line(walk,granite,4))
  // The elevated East River drive bends along the shoreline above the piers.
  const roadPoints=[]
  for(let x=712;x<=1832;x+=16) roadPoints.push([x,coastY(x)-4])
  const raised=(h)=>roadPoints.map(([x,y])=>[x,y-h])
  for(let n=0;n<roadPoints.length;n+=2){
    const [x,y]=roadPoints[n]
    coast.push(rect(x,y-8,5,13,deep),rect(x,y-8,1.4,11,granite))
  }
  coast.push(line(raised(3),deep,10),line(raised(7),granite,11),line(raised(7),asphalt,8),
    line(raised(7),lit,.9,' stroke-dasharray="6 5"'))
  for(let n=0;n<roadPoints.length;n+=2){
    const [x,y]=roadPoints[n]
    coast.push(line([[x,y-2],[x,y-15],[x-3,y-16]],deep,1.25),circle(x-3,y-16,1.6,lit))
  }
  for(let i=0;i<26;i++){
    const sign=i%2?1:-1
    const road=sign>0?raised(9):raised(5).reverse()
    const at=(i+.3)/26
    const body=path('M-5 -3h9l2 3H-5Z',any(['#ffb226','#ffb226','#e4e5d7','#b43a2b','#132739']))+
      path('M-4 -3l2 -2h4l1 2z',deep)+circle(5*sign,-1,1.2,'#ffe199')+circle(-4*sign,-1,.8,'#e54522')
    coast.push(animate?`<g><animateMotion path="M${coords(road)}" rotate="0" dur="42s" begin="-${num(42*at)}s" repeatCount="indefinite"/>${body}</g>`:group(body,...road[Math.floor(at*road.length)]))
  }
  for(const [x,w,d] of [[794,40,26],[853,17,20],[947,22,27],[987,19,21],[1048,40,40],[1109,39,57],[1194,20,36],[1432,56,24],[1586,18,17]]){
    const y=coastY(x)+5
    let s=poly([[0,5],[w,-.2*w+5],[w+d*.93,d*.54+6-.2*w],[d*.93,d*.54+6]],deep)
    s+=poly([[0,-2],[w,-.2*w-2],[w+d*.93,d*.54-.2*w],[d*.93,d*.54]],granite)
    for(let k=1;k<d;k+=6)s+=rect(k*.93,k*.54-1,2,7,deep)
    if(w>=39){
      s+=poly([[2,-16],[w-4,-.2*w-16],[w+d*.85-4,d*.48-16-.2*w],[2+d*.85,d*.48-16]],lit)
      s+=poly([[2,-16],[2+d*.85,d*.48-16],[2+d*.85,d*.48-1],[2,-1]],brass)
      s+=poly([[2+d*.85,d*.48-16],[w+d*.85-4,d*.48-16-.2*w],[w+d*.85-4,d*.48-.2*w],[2+d*.85,d*.48]],deep)
      for(let k=6;k<w-5;k+=5)s+=rect(k+d*.85,d*.48-12-.2*k,3,8,lampTone())
    }
    if(w>=39){
      for(let e=5;e<d*.8;e+=5) s+=rect(2+e,e*.555-12,2.4,6,deep)
      for(let e=4;e<w-4;e+=7) s+=line([[e,-16-.2*e],[e+d*.84,d*.48-16-.2*e]],brass,.7,opacity(.7))
    }
    coast.push(group(s,x,y))
  }
  function lampTone(){return night?lit:terminal}
  let hub=''
  hub+=path('M-39 14L-68 -4L-26 -26 49 -21 84 -4 83 6 46 20 -36 23Z',deep)
  hub+=path('M-40 13L-69 -9L-28 -29 50 -27 84 -6 44 14Z',granite)
  for(let i=0;i<3;i++){
    const a=path('M0 0L-24 -14V-31L0 -18Z',brass)+path('M0 0V-20L35 -25V-4Z',deep)+
      path('M-24 -31L-7 -39 13 -36 35 -25 16 -28 0 -20Z',lit)+
      path('M0 -18L16 -27 35 -24 34 -20Z',terminal)+rect(5,-15,23,12,night?'#ffb135':'#152941')+
      path('M4 0l14 10v6L4 7ZM29 -3L44 6v6L29 3Z',deep)
    hub+=group(a,i*36-42,-3*i)
  }
  coast.push(group(hub,666,611))
  for(let j=0;j<5;j++)coast.push(tree(571+j*10,599,.86))
  const ferry=path('M-49 3L-121 7 -99 4 -156 2 -66 -1 -137 -8 -66 -5 -58 -2Z',waterLight,opacity(.57))+
    path('M-55 -9H57L46 2 -44 3Z',deep)+
    path('M-52 -19L-42 -24H39L54 -15V-7H-52Z','#e46a20')+
    rect(-53,-13,108,4,'#ffac40')+rect(-40,-23,79,3,deep)+
    rect(-33,-28,66,4,'#e48b2f')+rect(13,-35,16,7,lit)+rect(14,-33,13,3,deep)+
    path('M-12 -27V-40H-3V-27M-2 -26V-40H5V-26',deep)+
    path('M-13 -38H5V-35H-13Z','#dd5424')+rect(19,-46,1.3,12,deep)+
    line([[-44,-16],[43,-16]],night?lit:deep,3.4,' stroke-dasharray="4 2"')+line([[-39,-10],[43,-10]],deep,2,' stroke-dasharray="3 2"')+circle(19,-46,1.6,lit)
  const liner=path('M-21 1L-81 7 -36 1 -72 -4 -25 -3Z',waterLight,opacity(.6))+
    path('M-24 -9H29L20 1H-18Z',lit)+path('M-19 -9V-17H9L22 -9Z',terminal)+rect(-14,-15,24,4,deep)+rect(-24,-6,50,2,brass)
  const pass=(sprite,x,y,dx,dy,time,f,s)=>{
    const still=[x+dx*f,y+dy*f]
    const hull=`<g transform="scale(${dx<0?-s:s} ${s})">${sprite}</g>`
    return animate?group(`<g>${motion(dx,dy,time,f)}${hull}</g>`,x,y):group(hull,...still)
  }
  boats.push(pass(ferry,-110,797,2120,-232,126,.39,1.17))
  water.push(pass(liner,1950,553,-2160,221,101,.369,1.05))
  water.push(pass(liner,-54,408,692,-26,57,.475,.71))
  for(let i=0;i<3;i++){
    const wind=path('M-13 0H15L9 4H-9Z',deep)+path('M-11 -2L2 -29V-2ZM4 -25L12 -3H4Z',lit)
    const size=[.69,1.04,.81][i]
    const rig=line([[2,-34],[2,1]],deep,1)+path('M2 -34l9 2 -9 2Z','#d23d39')
    const yacht=wind+rig+line([[-16,6],[10,6]],waterLight,1,opacity(.45))
    water.push(group(`<g transform="scale(${size})">${yacht}</g>`,298+i*43,489+Math.sin(i*4)*26,opacity(.93)))
  }
  // Fort Wood and the eleven-point sea wall, with a copper figure facing the harbor.
  const jade=pick(['#99dbc5','#56af99','#268078','#185464'],['#a3c1aa','#659687','#436a79','#263857'],['#7edaba','#479d91','#2f6a6d','#173755'])
  const plinth=pick(['#f8d299','#c29a76','#7a645b','#524d52'],['#ffbe75','#ad715d','#71465d','#392742'],['#dab478','#857264','#474358','#282c49'])
  const statue=[]
  statue.push(shimmer(0,32,138,84,waterLight,122,.32),shimmer(14,30,94,105,deep,92,.49))
  const island=[[-189,-24],[-128,-50],[-58,-54],[32,-44],[117,-15],[129,3],[101,22],[43,21],[27,34],[-72,22],[-147,0]]
  statue.push(facet(island,11,deep),facet(island,7,plinth[2]),facet(island,3,plinth[0]),poly(island,park))
  for(let i=0;i<22;i++)statue.push(tree(-153+rnd()*208,-20-rnd()*18,.7+rnd()*.77))
  statue.push(path('M-116 -24L-10 -6L87 8M-88 -40L-52 4M-133 -16L-52 3L-15 7L30 7L57 1L84 -5','none',' stroke="'+plinth[0]+'" stroke-width="4"'))
  for(let i=0;i<10;i++)statue.push(tree(62+rnd()*51,-10+rnd()*18,.45+rnd()*.68))
  for(let i=0;i<10;i++)statue.push(tree(-105+6*i,-4+12*rnd(),.56+rnd()*.37))
  const fort=Array.from({length:22},(_,i)=>{
    const rad=i%2?56:78,t=i*Math.PI/11+.19
    return [Math.cos(t)*rad,Math.sin(t)*rad*.35]
  })
  statue.push(facet(fort,-3,plinth[3]),facet(fort,-9,plinth[1]),facet(fort,-12,plinth[0]))
  function baseStone(z,w,h){
    const x=-.12*w
    const corners=[[-w,-z-w*.27],[x,-z],[w,-z-w*.21],[0,-z-w*.42]]
    statue.push(poly([[-w,-z-w*.27],[x,-z],[x,-z-h],[-w,-z-w*.27-h]],plinth[1]))
    statue.push(poly([[x,-z],[w,-z-w*.21],[w,-z-w*.21-h],[x,-z-h]],plinth[2]))
    statue.push(facet(corners,-h,plinth[0]))
  }
  baseStone(2,43,13)
  baseStone(17,37,9)
  baseStone(27,32,5)
  statue.push(path('M-29 -42L-23 -83L19 -85L28 -39L-4 -31Z',plinth[2])+path('M-29 -42L-23 -83L-3 -78L-4 -31Z',plinth[1]))
  for(let n=0;n<4;n++){
    const x=-1+n*6
    statue.push(rect(x,-68-n*1.3,3.2,17,plinth[3]))
  }
  statue.push(path('M4 -34v-8q5 -6 9 -1v7',plinth[3]))
  baseStone(74,26,5)
  baseStone(80,24,10)
  baseStone(91,26,3)
  baseStone(95,21,5)
  const robe=(d,j)=>statue.push(path(d,jade[j]))
  robe('M-23 -109L-14 -139L-13 -161L-17 -181L-29 -191L-28 -201L-19 -205L-7 -194L-5 -198L7 -198L8 -193L18 -189L23 -172L18 -160L15 -155L17 -133L23 -108L30 -104L13 -102L1 -106L-8 -102L-23 -104Z',2)
  robe('M-24 -108L-16 -137L-13 -159L-5 -177L-7 -146L-12 -110L-6 -104L-18 -106Z',1)
  robe('M-16 -121L-12 -152L-4 -167L-8 -139L-6 -150Z',0)
  robe('M-13 -108L-4 -128L0 -155L11 -167L5 -133L10 -110L19 -104L0 -107L-3 -110Z',1)
  robe('M-5 -107L2 -148L4 -128L9 -110L3 -113L1 -110Z',3)
  robe('M13 -160L19 -132L25 -107L17 -111L9 -146Z',3)
  robe('M-7 -195L2 -189L-5 -180L-13 -159L-19 -180L-28 -190L-17 -202Z',1)
  robe('M-20 -176L-22 -192L-17 -201L-28 -198L-28 -187Z',3)
  robe('M-21 -183L-12 -193L-16 -199L-21 -193Z',0)
  robe('M-13 -159L9 -192L16 -188L4 -162L-13 -144L-6 -163Z',2)
  robe('M-16 -159L0 -177L12 -191L3 -173L-10 -162L-14 -151Z',0)
  robe('M-12 -148L6 -175L11 -184L6 -163Z',3)
  robe('M-12 -151L13 -170L8 -159L-7 -144Z',1)
  // Tablet under the left arm, and the seven rays.
  robe('M15 -187L32 -195L23 -166L8 -158Z',3)
  robe('M18 -185L30 -192L22 -172L10 -166Z',1)
  robe('M16 -184L18 -187L32 -195L31 -193L19 -185L10 -163Z',0)
  robe('M7 -158L19 -162L25 -178L28 -176L24 -161L17 -154L12 -154Z',2)
  robe('M-8 -197L-10 -210L-5 -217L5 -217L10 -210L5 -195L2 -191Z',3)
  robe('M-7 -208L-2 -212L6 -209L5 -202L1 -197L-4 -199Z',1)
  robe('M-5 -208H0L-2 -204L1 -202L-4 -203Z',0)
  robe('M-10 -207L-26 -208L-10 -211L-24 -220L-7 -214L-15 -231L-3 -217L0 -237L3 -218L13 -232L8 -215L23 -224L10 -211L27 -214L10 -207L5 -211L-5 -211Z',1)
  robe('M-10 -208L-9 -214L-2 -218L6 -216L10 -211L9 -208L2 -212L-4 -211Z',0)
  for(let i=0;i<5;i++)statue.push(rect(-7+i*3,-213-Math.sin(i*.8)*2,1.5,3,jade[3]))
  robe('M-28 -191L-32 -220L-36 -230L-31 -235L-25 -228L-24 -215L-17 -202Z',2)
  robe('M-31 -213L-34 -229L-31 -233L-28 -222L-25 -201L-29 -200Z',0)
  robe('M-33 -221L-37 -238L-41 -242L-40 -247L-22 -247L-21 -242L-26 -237L-28 -222Z',3)
  statue.push(rect(-42,-246,22,3,plinth[0])+rect(-39,-241,16,2,plinth[1]))
  statue.push(circle(-31,-257,32,flare('torch','#ffb72e'))+path('M-37 -247Q-44 -257 -35 -265L-35 -259Q-28 -264 -28 -274Q-17 -260 -26 -247Z','#ff9d23')+path('M-35 -247Q-38 -253 -29 -263L-29 -256L-25 -259L-28 -248Z','#fff9b0'))
  coast.push(group(`<g transform="scale(.92)">${statue.join('')}</g>`,197,667))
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
  const small=label(36,67,[scene.location==='New York'?'NY Harbor':scene.location,scene.degrees].filter(Boolean).join(' · '),49,650)
  const weatherLabel=`<style>@media(max-width:550px){.wide{display:none}.small{display:inline}}</style><g font-family="system-ui, sans-serif" fill="#fff" style="text-shadow:0 2px 6px #14264360"><g class="wide">${large}</g><g class="small" display="none">${small}</g></g>`
  const desc=`${scene.location} · ${scene.stamp} · ${skyLabel}. New York Harbor with Jersey City across the Hudson. ${days.length} dates, ${days[0].date} to ${days.at(-1).date}. Taller buildings mark busier days.`
  defs.push(`<clipPath id="frame">${rect(0,0,1800,800,'white',' rx="22"')}</clipPath>`)
  const artwork=sky.join('')+water.join('')+streets.join('')+buildings.map(b=>b.s).join('')+coast.join('')+boats.join('')+bridge(scene,animate)+fx.join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1800" height="800" viewBox="0 0 1800 800" role="img"><title>${esc(desc)}</title><defs>${defs.join('')}</defs><g clip-path="url(#frame)">${artwork}${weatherLabel}</g></svg>\n`
}
