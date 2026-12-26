// Manhattan in oblique projection. Each lot corresponds to one contribution day.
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
  const sea = gradient('harbor',pick(
    haze ? ['#526581','#7697a9','#9fbfcd'] : ['#0c3b5f','#187994','#62c2bf'],
    ['#332b61','#775387','#ec926e'],['#090e29','#142850','#194569']),
    'x1=".1" y1="0" x2=".7" y2="1"')
  const light = pick('#ffebaa','#ffce77','#ffc760')
  const land = pick(snow?'#dbe6ef':'#abaca4','#936883','#354363')
  const road = pick('#4b5869','#463954','#182342')
  const edge = pick('#344e62','#583956','#172341')
  const lamp = pick('#ffefb0','#ffca6a','#ffd882')
  const wake = pick('#dcfffa','#ffc8b0','#7bb5d1')
  const g = (x,y,z=0) => [80 + 40*x + 22*y, 378-7*x+16*y-z]
  const box = (x,y,w,d,z=0,proj=g) =>
    [proj(x,y,z),proj(x+w,y,z),proj(x+w,y+d,z),proj(x,y+d,z)]
  const tile = (x,y,w,d,c) => poly(box(x,y,w,d),c)
  const water = []
  water.push(rect(0,0,1584,704,sea))
  for(let i=0;i<680;i++) {
    const x=rnd()*1584,y=rnd()*700
    if (y>400-x*.16 && y<550-x*.15 && x>160 && x<1320) continue
    water.push(rect(x,y,2+Math.floor(rnd()**3*49),rnd()<.28?2:1,rnd()>.35?wake:edge,opacity(num(.06+rnd()*.26))))
  }
  const quay = [], street = [], blocks = [], front = []
  // Along the long axis each block holds two weeks. A wider central avenue splits them.
  const X = c => .5+c + Math.floor(c/2)*.13 + (c>=13?.36:0)
  const Y = r => .5+r + Math.floor(r/2)*.085 + (r>=7?.38:0)
  const L = X(25)+.5, D=Y(13)+.5
  const shore = [[-.36,1.1],[1.2,-.42],[L-2,-.42],[L+.42,.48],[L+.42,D-1.05],
    [L-.75,D+.42],[16,D+.42],[15.55,D+.87],[12.55,D+.87],[12.1,D+.42],
    [1.25,D+.42],[-.36,D-1],[-.36,9],[-1.4,8.25],[-1.4,5.8],[-.36,5.18]]
  const rim = shore.map(([x,y])=>g(x,y))
  for(let j=0;j<4;j++) {
    const x=2+j*2.45
    quay.push(tile(x,-2.25,.66,2.8,edge),tile(x,-2.3,.58,2.68,land))
  }
  const shorePoly = (offset,col,o='') => poly(rim.map(([x,y])=>[x,y+offset]),col,o)
  quay.push(shorePoly(17,edge,opacity(.23)),shorePoly(10,edge),shorePoly(6,'#344360'),shorePoly(2,light),shorePoly(0,land))
  quay.push(tile(0,0,L,D,road))
  for (let i=0;i<26;i+=2) {
    for (let j=0;j<14;j+=2) {
      const x = X(i)-.407, y=Y(j)-.385
      const w=1.815, d=1.77
      if(j===6) {
        quay.push(tile(x,y,w,.78,land),tile(x,y+1.38,w,.78,land))
      } else {
        quay.push(tile(x,y,w,d,land))
      }
    }
  }
  const mid = (Y(6)+Y(7))/2
  for(const [a,b] of [[g(0,mid),g(L,mid)],[g(X(12)+.67,0),g(X(12)+.67,D)]]) {
    quay.push(line([a,b],road,11),line([a,b],light,1,' stroke-dasharray="7 5" opacity=".7"'))
  }
  // Glimmers along the quay. The longest reflections form at night.
  for(let i=0;i<95;i++) {
    const t=rnd()*L, [x,y]=g(t,D+.48)
    const length=(day?16:64)*rnd()
    if(t>12&&t<16) continue
    let s=''
    for(let k=0;k<length;k+=5) s+=rect(x+rnd()*6,y+11+k,2+rnd()*9,2,any([wake,light]),opacity(num(.6-.5*k/length)))
    water.push(s)
  }
  for (const t of [2,3.48,6,9.2,10.6,17,17.95,20.7]) {
    const size = .75+rnd()*.85
    quay.push(tile(t,D+.45,.55,size,edge),tile(t,D+.4,.48,size-.08,pick('#b7a58e','#d28d75','#506680')))
    for(let j=0;j<5;j++)quay.push(tile(t+.09*j,D+.4,.025,size-.08,edge))
  }
  const treeColor = pick(['#0d6864','#449462','#92c563'],['#273c5b','#3d6560','#b69361'],['#112940','#23505a','#368173'])
  define('tree',rect(-1.5,-7,3,7,edge)+circle(0,-9,6.5,treeColor[0])+circle(2,-11,5.2,treeColor[1])+circle(3,-14,3,snow?'#f3fbff':treeColor[2]))
  const tree = (x,y)=> use('tree',...g(x,y))
  for(let i=0;i<55;i++) {
    const x=.54+i*.49
    if(i%7<5)front.push(tree(x,D+.18))
    if(i%3===0)front.push(circle(...g(x,D+.4),1.65,lamp))
  }
  for(let i=0;i<27;i++)front.push(tree(-.15,.95+i*.5))
  for(let i=0;i<8;i++)front.push(tree(12.8+i*.35,D+.65))
  const cab = (paint) => path('M0 0l14 -2.45 4 3 -14 2.45z',edge)+path('M0 -3l14 -2.45 4 3v3L4 3 0 0z',paint)+
    path('M2 -3l3 -4 6 -1 4 4-11 2z','#223553')+path('M5 -7l6 -1 2 1.6-6 1z',paint)+
    circle(5,2,1.45,'#131933')+circle(15,.25,1.45,'#131933')+circle(17,-1,1.1,'#fffadb')
  define('cab',cab('#ffb016'));define('bus',cab('#e0dfcc'))
  for(let i=0;i<8;i++){
    const f=rnd(), direction=i%2?1:-1
    const [x,y]=g(direction>0?.1:L-.1,mid+direction*.14)
    const dx=direction*(L-.52)*40,dy=-direction*(L-.52)*7
    const car=use(i%3===0?'bus':'cab',0,0)
    street.push(animate?group(`<g>${motion(dx,dy,24+(i%3)*4,f)}${car}</g>`,x,y):group(car,x+dx*f,y+dy*f))
  }
  // Project the long facades toward the viewer. Reuse window patterns and building geometry.
  seed = 3308
  const facades = pick(
    [['#506381','#9baab3','#ece4cf'],['#7e534e','#c87a57','#f9ce94'],['#354a68','#536e83','#b4d8e1'],['#647490','#c2bbb1','#f6edd8'],['#306075','#709ca7','#d2eee9']],
    [['#4b385a','#987089','#ffc490'],['#582e4a','#b25d57','#ffab70'],['#302e59','#625384','#e3918d'],['#58405a','#c08176','#ffce9c'],['#363661','#596896','#efb69a']],
    [['#15203e','#303e64','#566089'],['#261d3a','#613951','#af6c78'],['#0e1b38','#1e3158','#3c547d'],['#212541','#414363','#98708a'],['#0e253f','#174468','#3a7496']])
  for(let i=0;i<12;i++){
    let s=''
    for(let col=0;col<6;col++)for(let row=0;row<12;row++){
      const bright = rnd() < (night?.47:dusk?.38:.16)
      const tint = bright ? any(day?['#f7f8e9','#e3f2ec','#ffe39e']:['#f7b454','#ffde84','#fff2b8',i%3?'#ffd075':'#87e5ef']):any(day?['#1e3653','#45516b','#243d58']:['#10182d','#111b3a','#182645'])
      s+=`M${col*5+1} ${row*6+2}h${i%3===1?4:2.8}v${i%3?3:4}h-${i%3===1?4:2.8}z${tint};`
    }
    const colors={}
    for(const entry of s.split(';').filter(Boolean)){
      const [d,color]=entry.split('#')
      colors[color]=(colors[color]||'')+d
    }
    defs.push(`<pattern id="w${i}" patternUnits="userSpaceOnUse" width="30" height="72">${Object.keys(colors).map(c=>path(colors[c],'#'+c)).join('')}</pattern>`)
  }
  const p = (x,y,z=0)=>[40*x+22*y,-7*x+16*y-z]
  function cuboid(w,d,z,h,palette,windows=-1,dx=0,dy=0) {
    const [a,b,c,e]=box(dx-w/2,dy-d/2,w,d,z+h,p)
    const [l,r,roof]=palette
    const wall=(a,b,tint,shade) => {
      let width=b[0]-a[0]
      let inner=rect(0,0,width,h+.3,tint)
      if (windows>=0 && h>6){
        inner+=rect(1.1,1.5,width-2.2,h-2.5,`url(#w${windows})`,shade?opacity(.68):'')
        if(windows%3===0) inner+=rect(0,0,width,1.3,roof,opacity(.7))
      }
      return `<g transform="matrix(1 ${shade?'.7273':'-.175'} 0 1 ${point(a)})">${inner}</g>`
    }
    return wall(a,e,l,true)+wall(e,c,r,false)+poly([a,b,c,e],roof)
  }
  function building(floors,palette,variant,crown){
    const h=floors*6, pa=facades[palette]
    // The busiest day gets a tapered glass tower. Two smaller Art Deco spires flank it.
    if(crown===1){
      const steel = pick('#254668','#534576','#142954')
      const glass = pick('#7bb8cb','#e29186','#447294')
      const sky = pick('#deffff','#ffe2a6','#86e5fb')
      const roof = h+23
      let tower = path(`M-23 -3L-13 -${roof}L2 -${roof-4}L-8 9Z`,steel)+
        path(`M-8 9L2 -${roof-4}L13 -${roof-6}L23 3Z`,glass)+
        path(`M-8 9L13 -${roof-6}L23 3Z`,pa[0])+
        path(`M-23 -3L2 -${roof-4}L-8 9Z`,pa[1])
      for(let i=1;i<roof/5;i++){
        const r=5*i/roof
        tower+=line([[-22+r*10,-3-i*5],[-8+r*10,8-i*5-10*r],[22-9*r,2-i*5+2*r]],i%5===0?light:sky,i%5===0?1.4:.8,opacity(i%5===0?.9:.55))
      }
      tower+=path(`M-13 -${roof}l12 -3 14 9 -11 2z`,sky)+
        line([[0,-roof],[0,-roof-39]],sky,2)+rect(-3,-roof-14,6,13,pa[0])+
        circle(0,-roof-39,2.3,'#ff5140',animate?' class="blink"':'')
      return tower
    }
    const w=variant%3===2?.68:.77,d=variant%2?.68:.745
    let s=cuboid(w,d,0,h,pa,variant)
    if(floors>3) s+=cuboid(w+.02,d+.02,h,1.6,pa)
    const top=h+(floors>3?1.6:0)
    s+=poly(box(-w*.42,-d*.42,w*.84,d*.84,top,p),snow?'#fcfaff':pa[1])
    if(crown){
      const scale=crown===2?.65:1
      let z=top
      for(let i=0;i<3;i++) {
        const width=.55-i*.145
        s+=cuboid(width,width,z,(12-i*2)*scale,pa,variant)
        z+=(12-i*2)*scale
        s+=cuboid(width,width,z,2,[pa[0],light,pa[2]])
        z+=2
      }
      const a=13+scale*13
      s+=path(`M-3 -${num(z)}l3 -${num(a)} 3 ${num(a)}z`,light)
      s+=circle(0,-z-a,2,'#ff5f4c',animate?' class="blink"':'')
    } else if(variant%4===0 && floors>=2){
      s+=cuboid(.22,.25,top,6,[edge,pa[0],pa[2]],-1,-.12,0)
      s+=rect(-6,-top-15,8,10,pick('#6d4940','#40283e','#271c31'))+path(`M-8 -${num(top+14)}l6 -5 6 5z`,edge)
    } else {
      s+=cuboid(.24,.28,top,3.2,pa,-1,-.12,0)
      if(variant%2===0)s+=cuboid(.16,.19,top,2,pa,-1,.16,.08)
    }
    return s
  }
  const peak = Math.max(1,...days.map(d=>d.count))
  const built=new Set()
  const topSites = [...days.keys()].sort((a,b)=>days[b].count-days[a].count).slice(0,5)
  for(let i=0;i<365;i++){
    // The newest parcel sits at the point of the island.
    const age=364-i
    const col=Math.floor((age-1)/14)
    const row=(age-1)%14
    const [x,y]=age===0?[-.63,mid]:[X(col),Y(row)]
    const {date,count}=days[i]
    const [u,v]=g(x,y)
    seed=Number(date.replaceAll('-','')) * 38737
    const f=1+Math.round(27*(Math.log1p(count)/Math.log1p(peak))**1.4)
    const crown=count>0 && topSites.includes(i) && v>f*6+74?(topSites[0]===i?1:2):0
    const variant=Math.floor(rnd()*12),palette=f>=13?any([0,2,3,4]):any([0,1,1,2,3])
    const id=`b${f}-${palette}-${variant}-${crown}`
    if(!built.has(id)){define(id,building(f,palette,variant,crown));built.add(id)}
    const shadow=path('M-25 -4l29 -6 18 12 -35 8 -17 -6z','#08172f',opacity(.32))
    const garden = count===0 && variant%2===1 ? use('tree',-11,-9)+use('tree',-4,-8) : ''
    const html=`<g data-day="${date}" data-count="${count}"><title>${date} · ${count}</title>${group(shadow+use(id,0,0)+garden,u,v)}</g>`
    blocks.push({v,html})
  }
  blocks.sort((a,b)=>a.v-b.v)
  // A tree-lined waterfront boulevard in front of the piers.
  const strip = []
  const across = (x,y) => [x,-x*.175+y]
  const lane = (y,w,color) => poly([across(0,y),across(765,y),across(765,y+w),across(0,y+w)],color)
  strip.push(lane(0,23,edge),lane(0,18,land),lane(2,13,road),line([across(2,9),across(762,9)],light,1,' stroke-dasharray="8 9"'))
  for(let i=0;i<9;i++){
    const pos=(i+.7)/9
    const dir=i%2===0?1:-1
    const [a,b]=across(dir===1?4:742,dir===1?13:7)
    const lightcone=!night?'':path('M14 -1l24 -8v8z','#fff9c6',opacity(.3))
    const vehicle = lightcone+use(i%3?'cab':'bus',0,0)
    const car=animate?`<g>${motion(dir*738,-dir*129.15,32,pos)}${vehicle}</g>`:group(vehicle,...across(dir*738*pos,0))
    strip.push(group(car,a,b))
  }
  for(let i=2;i<762;i+=21){
    const [x,y]=across(i,19)
    strip.push(rect(x,y-9,1.65,10,edge)+circle(x,y-9,2.1,lamp))
    if(!day)strip.push(circle(x,y-9,5,lamp,opacity(.17)))
  }
  front.push(group(strip.join(''),...g(1.55,D+.34)))
  // Brooklyn Bridge. A road deck with two masonry towers and a suspended span.
  const bridge = []
  const steel = pick('#23384c','#302641','#101727')
  const stone = pick('#dec199','#db946e','#8d6c66')
  const tw = pick('#aa8066','#82445b','#584051')
  const deck = (x,z=0) => [x, x*.346-z]
  const pier = (x) => {
    const y=deck(x)[1]
    bridge.push(poly([[x-22,y+39],[x+21,y+28],[x+37,y+39],[x-6,y+50]],steel,opacity(.55)))
    bridge.push(group(path('M-30 45V-84L15 -95V33Z',tw)+path('M15 -95l12 9V41l-12 -8z',steel)+
      path('M-30 -84l12 9 45 -11 -12 -9z',stone)+
      path('M-18 -75v128l45 -12V-86z',stone)+
      path('M-12 44v-91l7 -19 7 15V40M9 40v-92l6 -19 7 15v92',steel)+
      path('M-32 -84l14 10 47 -12v6l-47 12 -14 -10z',tw)+
      line([[-16,-72],[25,-83]],lamp,2.4)+rect(-1,-101,2,20,steel)+path('M1 -101l16 1 -4 6 -12 1z','#fa633f'),x,y))
  }
  const a=86,b=273
  function cable(dx,dy,color) {
    const pts=[]
    let s=''
    for(let x=-9;x<445;x+=4){
      const t=(x-a)/(b-a)
      const height=x<a ? 4+(x+9)*.82 : x>b ? Math.max(4,82-(x-b)*.58) : 82-254*t*(1-t)
      const q=deck(x+dx,height+dy)
      pts.push(q)
      if ((x+9)%12===0) s+=line([q,deck(x+dx,dy)],color,1)
      if ((x+9)%16===0) s+=circle(...q,1.45,lamp)
    }
    return s+line(pts,color,2)
  }
  bridge.push(cable(8,6,steel))
  for(const x of [a,b])pier(x)
  bridge.push(poly([deck(-19,-3),deck(448,-3),deck(448,-16),deck(-19,-16)],steel))
  bridge.push(poly([deck(-22,10),deck(448,10),deck(448,-6),deck(-22,-6)],road))
  bridge.push(line([deck(-22,2),deck(448,2)],light,1.4,' stroke-dasharray="7 6"'))
  const kart = path('M0 0h25v-6h-8l-4 3H7v-7H0z','#ef4c24')+
    path('M4 -7l-2 -13 6 4 6 -5 1 7 6 2 -6 5z','#ff8328')+
    path('M8 -10l12 -2 -5 5H9z','#fff1c6')+circle(13,-14,1,steel)+
    circle(5,0,4,'#100f1d')+circle(21,0,4,'#100f1d')+circle(21,0,1.6,stone)+circle(5,0,1.6,stone)
  for(let j=0;j<4;j++){
    const x = [0.08,.39,.62,.83][j],v=j%2?-1:1
    const offset= v===1?-19:425
    const car= j===1 ? kart : use(j===2?'bus':'cab',0,0)
    const drive=animate?`<g>${motion(444*v,444*.346*v,22,x)}${car}</g>`:group(car,x*444*v,x*444*.346*v)
    bridge.push(group(drive,...deck(offset,v>0?6:0)))
  }
  bridge.push(line([deck(-20,-7),deck(444,-7)],lamp,2),cable(-8,-6,steel))
  for(const x of [a,b]){
    bridge.push(group(path('M-30 45l12 8V-75l-12 -9Z',tw)+path('M-18 53l6 -2V-71l-6 -4z',stone)+
      line([[-27,-62],[-27,36]],steel,1.4),...deck(x)))
  }
  front.push(group(bridge.join(''),...g(20.6,D+.02)))
  // A tug crossing the East River and a small Staten Island ferry.
  const boat = path('M-9 1l-79 -3 81 7 -54 9 65 -10z',wake,opacity(.62))+
    path('M-14 -3l41 -7 10 2 -10 7 -29 5z',steel)+path('M-13 -5l4 -8 28 -4 9 7v5l-35 6z','#fa8124')+
    path('M-10 -9l32 -5v4l-32 5z',steel)+path('M-5 -13l18 -3 -4 -7 -10 2z','#ffe7bb')+
    line([[-7,-7],[21,-12]],light,1.8,' stroke-dasharray="2 2"')
  const ferry = (x,y,w,t) => group(animate?`<g>${motion(w,-w*.175,52,t)}${boat}</g>`:group(boat,w*t,-w*t*.175),x,y)
  water.push(ferry(205,772,1500,.52),ferry(-80,206,1080,.62))
  // Liberty Island
  const green=pick('#77d7af','#508678','#498d87')
  front.push(group(
    path('M-67 17L-36 0 28 -8 62 9 65 17 9 31 -41 32Z',edge)+
    path('M-67 11L-36 -8 28 -15 62 4 65 11 9 25 -41 26Z',treeColor[1])+
    use('tree',-35,8)+use('tree',31,4)+
    path('M-24 11v-8l8 -4 4 -30h24l3 26 10 4v8l-32 8Z',stone)+
    path('M-24 11v-8l8 -4 4 -30 7 1 -2 45Z',tw)+
    path('M-15 -32l31 -4v9l-31 4Z',stone)+
    path('M-14 -31l8 -35 -13 -23 4 -3 14 17 4 -4 -3 -7 10 1 -3 8 6 5 3 8 -5 6 5 26Z',green)+
    path('M-13 -31l9 -34 4 -3 -6 35M3 -33l4 -21 4 21',edge,opacity(.65))+
    path('M-16 -90l-6 -10 10 -1 -1 10Z',green)+path('M-18 -100l-4 -6 5 -12 4 13 -1 4Z',lamp)+
    path('M0 -81l-8 -6 9 2 -3 -9 6 8 4 -9 -1 10 9 -5 -7 8Z',green)+
    path('M9 -64l7 -8 4 8 -9 7Z',treeColor[0])+use('tree',-22,18),102,616))
  const fx=[]
  if(wet||snow){
    for(let n=0;n<2;n++){
      let d=''
      for(let i=0;i<400;i++)d+=`M${Math.floor(rnd()*1790)} ${Math.floor(rnd()*915)-210}${snow?'h.1':'l-5 12'}`
      const str=path(d,'none',` stroke="#fff" stroke-linecap="round" stroke-width="${snow?3+n:1.7}" opacity="${snow?.8:.38}"`)
      fx.push(`<g>${motion(snow?-25:-80,192,snow?5+n*3:.8+n*.4,.3+n*.37)}${str}</g>`)
    }
  }
  if(scene.sky==='Fog')fx.push(rect(0,0,1584,704,'#d8e7ef',opacity(.26)))
  const skyLabel=[scene.degrees,scene.sky].filter(Boolean).join(' · ')
  const label = (x,y,t,size,bold=false) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold?650:400}" fill="#fff">${esc(t)}</text>`
  const c = scene.location
  const strong = c.length>13?36:47
  const large=label(48,72,c,strong,true)+label(49,117,scene.stamp,31)+label(49,158,skyLabel,31)
  const small=label(38,65,c,48,true)+label(38,118,skyLabel,40)
  const weatherLabel=`<style>@media(max-width:550px){.wide{display:none}.small{display:inline}}</style><g font-family="system-ui, sans-serif"><g class="wide">${large}</g><g class="small" display="none">${small}</g></g>`
  const summary = `${scene.location} · ${scene.stamp} · ${skyLabel}`
  const desc=`${summary}. ${days.length} days from ${days[0].date} to ${days.at(-1).date}. Each building represents one day. Taller buildings mean more contributions.`
  defs.push(`<clipPath id="frame">${rect(0,0,1584,704,'white',' rx="22"')}</clipPath>`)
  const wash=gradient("shade",pick(["#0b244c","#0d455f"],["#2b1e4c","#684667"],["#050d23","#14234a"]))
  water.push(path("M0 0H1584V200L0 475Z",wash,opacity(.045)))
  const artwork = water.join('')+quay.join('')+street.join('')+blocks.map(b=>b.html).join('')+front.join('')+fx.join('')
  const anim=animate?'<style>@keyframes flash{0%,85%{opacity:1}92%{opacity:.25}} .blink{animation:flash 2.8s infinite}</style>':''
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1584" height="704" viewBox="0 0 1584 704" role="img"><title>${esc(desc)}</title>${anim}<defs>${defs.join('')}</defs><g clip-path="url(#frame)">${artwork}${weatherLabel}</g></svg>\n`
}
