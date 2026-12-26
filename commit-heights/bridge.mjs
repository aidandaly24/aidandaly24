export function bridge(scene, animate = true) {
  // u follows the roadway from the Manhattan tower. v is the transverse
  // position on the road. The small perspective term grows toward Brooklyn.
  const night = scene.period === 'night', dusk = scene.period === 'twilight'
  const pick = (d,t,n) => night ? n : dusk ? t : d
  const col = pick('#d2aa7e','#c6835c','#746071')
  const cap = pick('#ffe4b2','#ffc384','#cb8d69')
  const rim = pick('#ffecc2','#ffdd9a','#feb56b')
  const mid = pick('#ae8463','#965557','#54435d')
  const shadow = pick('#66586a','#603e58','#282c4c')
  const shade = pick('#4a4c60','#473650','#18223c')
  const dark = pick('#263850','#2c2743','#0c132c')
  const truss = pick('#885f4d','#7b454c','#48354c')
  const cable = pick('#443d49','#472940','#13182e')
  const copper = pick('#c48048','#e07745','#99553f')
  const bulb = pick('#fff0bc','#fff0ac','#ffe398')
  const lamp = pick('#ffdea0','#ffb355','#ffac46')
  const asphalt = pick('#626071','#504459','#262941')
  const ochre = pick('#ffb700','#ffa414','#ffb324')
  const mortar = pick('#664c44','#592d31','#1b1d35')
  const round = x => Math.round(x*10)/10
  const str = xy => xy.map(round).join(' ')
  const path = (d,c,o=1) => `<path fill="${c}" d="${d}"${o===1?'':` opacity="${o}"`}/>`
  const line = (d,c,w=1,o=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`
  const translate = (x,y,s,extra='') => `<g transform="translate(${round(x)} ${round(y)})${extra}">${s}</g>`
  const dot = (x,y,r,c,o=1) => `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${c}" opacity="${o}"/>`
  const use = (id,x=0,y=0) => `<use xlink:href="#br${id}" x="${round(x)}" y="${round(y)}"/>`
  const face = (u,body) => `<g transform="matrix(1 -.27 0 1 ${u} ${round(u*.4)})">${body}</g>`
  const edge = (v,body) => `<g transform="matrix(1 .4 0 1 ${v} ${round(-v*.27)})">${body}</g>`
  const scale = u => .82 + u*.000625
  const proj = (u,v,h=0) => [u+v*scale(u),.4*u-(v*.27+h)*scale(u)]
  const pt = (...args) => str(proj(...args))
  const start = -185, end = 524
  const span = (v,h) => `M${pt(start,v,h)}L${pt(end,v,h)}`
  const strip = (v,h,v2,h2,color) => path(`${span(v,h)}L${pt(end,v2,h2)} ${pt(start,v2,h2)}Z`,color)
  let defs = '', back = '', deck = '', near = ''
  const def = (id,s) => { defs += `<g id="br${id}">${s}</g>` }
  const masonry = 'url(#brMasonry)'
  defs += `<pattern id="brMasonry" patternUnits="userSpaceOnUse" width="19" height="10">${
    line('M0 .4H19M0 5.4H19M4 0V5M13 5V10',mortar,.6,.46)+
    path('M4 1h15v4H4Z',cap,.095)+path('M0 6h13v4H0Z',dark,.08)
  }</pattern>`
  def('Glow',dot(0,0,3.1,lamp,pick(.025,.19,.3))+dot(0,0,1.17,bulb))
  // A cut-out face and a recessed copy let the view through each arch
  // change naturally where the traffic passes behind the stone.
  const arch = 'M-45 7V-120H45V7H35V-66Q35 -86 21 -103Q7 -86 7 -66V7H-7V-66Q-7 -86 -21 -103Q-35 -86 -35 -66V7Z'
  const trimmed = (v) => translate(v,0,
    line('M-15 3V-66Q-15 -87 0 -105Q15 -87 15 -66V3',mid,2)+
    line('M-17 3V-66Q-17 -87 0 -108Q17 -87 17 -66V3',cap,1.2)+
    path('M-2 -109h4l-.7 6 -1.3 2 -1.3 -2Z',rim)+
    line('M-15 -69h-4M-14 -77l-4 -1M-12 -84l-4 -2M-9 -91l-4 -2M-5 -98l-3 -3M15 -69h4M14 -77l4 -1M12 -84l4 -2M9 -91l4 -2M5 -98l3 -3',shadow,.82,.78))
  function cornice(y,w=46) {
    return translate(0,y,
      path(`M${-w-9} ${round(w*.27-3.6)}l18 7.2 ${2*w} ${round(-2*w*.27)} -18 -7.2Z`,cap)+
      edge(-w,path('M-9 0H9V4H-9Z',shade)+line('M-9 0H9',cap,1.2))+
      face(9,path(`M${-w} 0H${w}V4H${-w}Z`,mid)+line(`M${-w} 0H${w}`,rim,1.6)+line(`M${-w} 4H${w}`,shadow,1.25)))
  }
  const coursed = (d,paint)=>path(d,paint)+path(d,masonry)
  const flag = line('M0 -122V-151',dark,1.6)+dot(0,-151,1.5,bulb)+
    path('M1 -150q5 -2 10 0t11 -1v11q-5 3 -11 1t-10 0Z','#d65347')+
    line('M1 -147q5 -2 10 0t11 -1M1 -144q5 -2 10 0t11 -1M1 -141q5 -2 10 0t11 -1','#f5e8d9',1.4)+
    path('M1 -150q5 -2 10 0v6q-5 -2 -10 0Z','#2e4777')+line('M3 -149h2m2 0h1M4 -146h3','#cad9e7',1)
  let base = face(12,coursed('M-50 63H50V79H-50Z',shade))+
    edge(-50,path('M-12 63H12V79H-12Z',dark))+
    face(9,coursed('M-45 7H45L48 65H-48Z',mid))+
    edge(-46,coursed('M-10 7H10L13 66H-13Z',shade))+
    face(9,path('M-46 7H46V20L-46 36Z',dark,.54)+
      path('M-34 52V37Q-34 24 -21 21Q-8 24 -8 37V52ZM8 52V37Q8 24 21 21Q34 24 34 37V52Z',shade,.67)+
      line('M-34 53V37Q-34 25 -21 21Q-8 25 -8 37V53M8 53V37Q8 25 21 21Q34 25 34 37V53',col,1.7)+
      path('M-40 7h4v49h-4zM-3 7h4v49h-4zM38 7h3v49h-3z',col,.45))+
    cornice(55,49)+cornice(61,51)
  let tower = face(-8,path(arch,shade))+
    [-7,35].map(v=>edge(v,coursed('M-8 4V-66Q-8 -90 0 -82L8 -66V5Z',shade))).join('')+
    edge(-45,coursed('M-8 7H8V-120H-8Z',shadow)+line('M-8 6V-119',cap,1.4))+
    face(8,coursed(arch,col)+trimmed(-21)+trimmed(21)+
      line('M-44 4V-116M-6 4V-66M36 4V-66',rim,1.7)+
      line('M44 4V-115M-36 4V-66M6 4V-66',shadow,1.6)+
      path('M-45 -116H45V-111H-45Z',shadow,.43))+
    cornice(-117)+cornice(-123,47)+flag
  for(const v of [-40,0,40]){
    tower+=translate(v,-.27*v,
      edge(-4,path('M-6 -121h12v-7H-6Z',shade))+
      face(6,path('M-4 -121h8v-7H-4Z',mid))+
      path('M-10 -129l8 -2 12 5 -8 2Z',cap)+use('Glow',2,-125))
  }
  def('Base',base)
  def('Tower',tower)
  for (const u of [0,320]){
    const s=scale(u), sceneAt = body => translate(...proj(u,0),body,` scale(${s})`)
    let ripples=''
    for(let i=0;i<11;i++){
      const y=82+i*3.6,dx=Math.sin(i*7.2)*6
      const left=-39+i*.95+dx
      ripples+=line(`M${round(left)} ${round(y+13)}h13m5 -2h22m6 -6h9m5 -1h16`,dark,2.2,.42-i*.032)
      if (i%2===0) ripples+=line(`M${round(24-dx)} ${round(y+6)}h15m-46 7h8`,lamp,1.35,.59-i*.035)
    }
    back+=sceneAt(ripples+path('M-66 90L47 59 74 70 -31 105Z',dark,.3)+
      line('M-63 92l27 10 43 -12M23 85l32 -9',rim,1.9,.86)+use('Base'))
    near+=sceneAt(use('Tower'))
  }
  function wires(v,foreground) {
    const color=foreground?cable:shadow
    let hang='',stays='',suspension='',lights=''
    const top=123
    for (const [a,b,h0,h1,drop] of [[start,0,6,top,37],[0,320,top,top,92],[320,end,top,5,37]]) {
      const at = u => {
        const k=(u-a)/(b-a)
        return h0+(h1-h0)*k-4*k*(1-k)*drop
      }
      const n=Math.ceil((b-a)/10)
      for(let i=0;i<=n;i++){
        const u=a+i*(b-a)/n,h=at(u)
        suspension+=(i?'L':'M')+pt(u,v,h)
        if(h<7||i===0||i===n)continue
        hang+=`M${pt(u,v,h)}L${pt(u,v,6)}`
        if(foreground && i%2===0)lights+=use('Glow',...proj(u,v,h))
      }
    }
    for(const u of [0,320]){
      for(const sign of [-1,1])for(let i=1;i<=9;i++){
        stays+=`M${pt(u,v,top-4)}L${pt(u+sign*(11+i*13),v,6)}`
      }
    }
    return line(hang,color,.9,.83)+line(stays,color,.83,foreground?.82:.63)+
      line(suspension,color,foreground?3.4:2.6)+line(suspension,foreground?copper:mid,1.2)+lights
  }
  back+=wires(38,false)
  // Recessed north side, asphalt, and the pedestrian boardwalk.
  deck+=strip(34,5,34,-8,truss)+line(span(34,5),rim,1.4)+strip(34,0,-34,0,asphalt)
  for(const v of [-26,26])deck+=line(span(v,.5),cap,1,.75)
  let dashes=''
  for(let u=start;u<end;u+=18)for(const v of [-15,15])dashes+=`M${pt(u,v,.5)}L${pt(u+8,v,.5)}`
  deck+=line(dashes,'#ede6d3',1,.7)
  const vehicle = paint => path('M-11 0L-6 -4 10 2 13 6 6 9Z',dark,.53)+
    path('M-10 -4L-7 -5 8 1 10 4 8 6 -10 0Z',paint)+
    path('M-6 -4L-4 -8 4 -5 8 1Z',dark)+path('M-5 -8l3 -1 7 3 -3 1Z',paint)+
    path('M-9 -3l4 1v2l-4 -1Z',cap,.8)+dot(-6,.7,2,dark)+dot(5,5,2,dark)+dot(9,3,1.2,bulb)
  def('Taxi',vehicle(ochre)+path('M-2 -10l4 1v2l-4 -1Z',bulb))
  def('Car',vehicle(pick('#d8e6e6','#ffc6ac','#9aafce')))
  def('Fox',path('M-12 -4l7 1 2 3 11 4 3 -1 2 5 -21 -6Z','#f1552d')+
    path('M-6 -4l-5 -3 -2 -6 7 2 4 7Z','#ff871f')+path('M-12 -9l-1 -4 4 1z',rim)+
    path('M-4 -2l-2 -14 6 6 5 -3 1 7 4 3 -7 2Z','#ff8327')+
    path('M-2 -4l8 -2 4 3 -8 2Z','#fff1d1')+dot(3,-7,1.3,dark)+dot(9,-3,1,dark)+
    dot(-6,1,3,dark)+dot(8,7,3,dark)+dot(-6,1,1,cap)+dot(8,7,1,cap))
  function traffic(v,dir,n,duration) {
    let body=''
    const a=proj(dir>0?start:end,v,1),b=proj(dir>0?end:start,v,1)
    const transform=dir<0?'matrix(-1 -.8 0 1 0 0)':'scale(1)'
    for(let i=0;i<n;i++) {
      const t=(i+(dir===1?.18:.53))/n
      const id=dir===1&&i===4?'Fox':i%3===1?'Car':'Taxi'
      const moving=`<animateTransform attributeName="transform" type="translate" values="${str(a)};${str(b)}" dur="${duration}s" begin="-${round(t*duration)}s" repeatCount="indefinite"/>`
      const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t
      body+=translate(x,y,(animate?moving:'')+`<g transform="${transform}">${use(id)}</g>`)
    }
    return body
  }
  deck+=traffic(16,-1,7,26)+strip(5,3,-5,3,mid)+line(span(-5,3),cap,1.2)+traffic(-18,1,8,29)
  // Front lattice girder, iron rail and laneside lamps.
  deck+=strip(-34,5,-34,-10,truss)
  let cross=''
  for(let u=start;u<end;u+=10)cross+=`M${pt(u,-34,-8)}L${pt(u+5,-34,3)} ${pt(u+10,-34,-8)}`
  deck+=line(cross,dark,1.5)+line(span(-34,4),cap,1.5)+line(span(-34,-10),dark,2.2)+line(span(-34,-6),copper,1)
  for(let u=start+15;u<end;u+=36)deck+=line(`M${pt(u,-33,5)}L${pt(u,-33,13)}`,dark,1.1)+use('Glow',...proj(u,-33,13))
  near+=wires(-39,true)
  return `<g id="brBridge" transform="translate(1340 552)"><defs>${defs}</defs>${back}${deck}${near}</g>`
}
