// Harbor landmarks in screen coordinates. Scale around the ground-level origin.
export function landmark(kind,scene,animate=false) {
  // Local coordinates put the nearest foundation corner at ground level.
  const day=scene.period==='day', dusk=scene.period==='twilight'
  const tone=(a,b,c)=>day?a:dusk?b:c
  const [stone,shade,deep,cap,lit,trim,metal,patina,green] = tone(
    ['#e9c898','#987d72','#455469','#fff1c8','#fffeeb','#f7dca6','#91acb1','#267e74','#114c55'],
    ['#ea9d79','#79506a','#382e52','#ffdeb0','#fff4c2','#ffc084','#a494ad','#526a7e','#264156'],
    ['#565579','#282d53','#111833','#b2a4a1','#fff1a4','#ffc566','#69869e','#26677b','#123347'])
  const steel = tone('#567281','#644966','#172644')
  const id='lm'+kind
  const ref=n=>`url(#${id}${n})`
  const defs=[]
  let s=''
  const n=x=>Math.round(x*10)/10
  function path(d,fill,opacity=1) {
    return `<path fill="${fill}" d="${d}"${opacity===1?'':` opacity="${opacity}"`}/>`
  }
  const add=(...p)=>{s+=path(...p)}
  const line=(d,c,w=1,opacity=1)=>{s+=`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${opacity}"/>`}
  const rect=(x,y,w,h)=>`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h-${n(w)}Z`
  const pattern=(key,w,h,shear,body)=>defs.push(`<pattern id="${id}${key}" patternUnits="userSpaceOnUse" width="${w}" height="${h}" patternTransform="skewY(${shear})">${body}</pattern>`)
  const gradient=(key,stops)=>{
    defs.push(`<linearGradient id="${id}${key}" x1="0" y1="0" x2="0" y2="1">${stops.map((c,i)=>`<stop offset="${n(100*i/(stops.length-1))}%" stop-color="${c}"/>`).join('')}</linearGradient>`)
  }
  function beacon(y){
    s+=`<circle cx="0" cy="${y}" r="1.1" fill="#ff553c">${animate?'<animate attributeName="opacity" values="1;.16;.16;1" dur="2.6s" repeatCount="indefinite"/>':''}</circle>`
  }
  function oneWorld(){
    // The broad square base turns through eight triangles into a smaller, rotated square.
    const [bright,other,side,rail]=tone(
      [['#b4effc','#86c7e4','#539bc4','#a0c6d1','#4c7495'],['#408bb8','#70acbf','#467a9d','#345f88'],['#2a5674','#407599','#305c89','#1d406a'],'#dcf6fc'],
      [['#ffddaf','#e7978d','#f2b398','#a07eaa','#70547b'],['#a07fa5','#d88383','#855e91','#523c69'],['#55406a','#795681','#483d71','#2b2755'],'#ffdcb5'],
      [['#7ca4d6','#3c6f9c','#225181','#1a3d64','#416894'],['#384c83','#2c3866','#1d3055','#141d3d'],['#18213e','#223558','#142746','#0b1834'],'#bfeeff'])
    gradient('a',bright);gradient('b',other);gradient('c',side)
    for(const [i,deg] of [14,11,-11,-15].entries()){
      let lights=''
      for(let r=0;r<11;r++){
        for(let k=0;k<11;k++) {
          const t=(r*53+k*47+r*k*17+i*19)%31
          if(t<(day?3:dusk?6:9))lights+=rect(k*2.5+.35,r*3.1+.52,1.85,1.74)
        }
      }
      pattern('gl'+i,27.5,34.1,deg,
        path(Array.from({length:11},(_,j)=>rect(0,j*3.1,27.5,.56)).join(''),deep,.45)+
        path(Array.from({length:11},(_,j)=>rect(j*2.5,0,.38,34.1)).join(''),rail,.32)+
        path(lights,day?rail:lit,day?.35:.84))
    }
    // The chamfered podium and its rows of glass fins.
    pattern('fins',3,10,0,path('M0 0h1v10H0z',rail,.46))
    const base='M-39 -11V-53L-8 -43 39 -50V-7L-8 0Z'
    add(base,steel)
    add('M-39 -53L-8 -43V0L-39 -11Z',metal)
    add(base,ref('fins'))
    add('M-37 -11l29 8 45 -7v-10l-45 6 -29 -8Z',deep,.66)
    line('M-39 -53L-8 -43 39 -50',rail,1.25)
    const planes=['M-39 -53L-25 -311 -8 -43Z','M-8 -43L-25 -311 8 -304Z','M-8 -43L8 -304 39 -50Z','M39 -50L8 -304 25 -310Z']
    planes.forEach((d,i)=>{
      add(d,ref('bacb'[i]))
      add(d,ref('gl'+i))
    })
    // Slivers of sky and low-lying mist reflected in the sloping glass.
    add('M-21 -244L-19 -209 1 -170 4 -232 6 -270 -4 -255Z',rail,.23)
    add('M-37 -95l9 3 -6 -66Z M-28 -250l9 41 -6 -90Z',rail,.24)
    add('M3 -222L16 -242 26 -155 20 -168 15 -185 -2 -160Z',metal,.25)
    add('M15 -301l15 94 -5 -103Z',rail,.41)
    line('M-39 -53L-25 -311 8 -304 25 -310 39 -50M-25 -311L-8 -43 8 -304 39 -50',rail,.94,.81)
    line('M-38 -59L-8 -49 38 -56 M-26 -302L8 -295 25 -301',deep,1.6,.69)
    // Copper-toned maintenance rings and the antenna above the broadcasting deck.
    add('M-25 -311L-4 -316 25 -310 8 -304Z',steel)
    line('M-25 -311L8 -304 25 -310',lit,1.5)
    add('M-18 -313l5 -4h24l7 4v4h-36z',deep)
    line('M-18 -313H18 M-14 -317H12',metal,1.2)
    line('M-19 -312L0 -353 18 -313 M-10 -311L0 -344 9 -311',metal,.75)
    add('M-3 -313L-1 -385H1L3 -313Z',steel)
    line('M0 -314V-399',rail,1.4)
    line('M-2 -314L-1 -376',day?cap:lit,1.2)
    line('M-5 -325H5M-4 -329H4M-3 -343H3M-2 -354H2M-2 -372H2',metal,1.8)
    line('M-3 -333H3M-3 -351H3M-2 -365H2M-1.6 -382H1.6',trim,1.3)
    beacon(-399)
  }
  function masonry(){
    // Small, irregular banks of windows on the two visible faces.
    for(const [k,deg] of [['l',16],['r',-11]]){
      let dark='',warm=''
      for (let i=0;i<5;i++) for (let j=0;j<7;j++){
        const pane=rect(i*4+.75,j*4.6+1,2.35,2.9)
        if ((i*17+j*13+i*j*5)%29<(day?3:dusk?9:14))warm+=pane
        else dark+=pane
      }
      pattern(k,20,32.2,deg,path(dark,deep,.9)+path(warm,day?steel:lit,.93)+path('M0 0h.6v32.2H0ZM4 0h.5v32.2H4ZM8 0h.5v32.2H8ZM12 0h.5v32.2H12ZM16 0h.5v32.2H16Z',cap,.27))
    }
  }
  function tier(w,z,h,tint=stone,shadow=shade,windows=true) {
    const x=n(-w*.14),y=-z,up=n(-z-h)
    const a=n(w*.275),b=n(w*.22)
    const left=`M${-w} ${n(y-a)}V${n(up-a)}L${x} ${up}V${y}Z`
    const right=`M${x} ${y}V${up}L${w} ${n(up-b)}V${n(y-b)}Z`
    add(left,tint);add(right,shadow)
    if(windows){
      add(left,ref('l'));add(right,ref('r'))
      line(`M${x} ${y}V${up} M${-w} ${n(y-a)}V${n(up-a)}`,tint,1.25)
    }
    add(`M${-w} ${n(up-a)}L0 ${n(up-a-b)}L${w} ${n(up-b)}L${x} ${up}Z`,cap)
    line(`M${-w} ${n(up-a+.6)}L${x} ${n(up+.6)}L${w} ${n(up-b+.6)}`,day?shade:trim,1.5,.88)
  }
  function pyramid(w,z,h,a=patina,b=green){
    const p=`M${-w} ${n(-z-w*.27)}L0 ${-h}L${n(-w*.15)} ${-z}Z`
    const q=`M${n(-w*.15)} ${-z}L0 ${-h}L${w} ${n(-z-w*.22)}Z`
    add(p,a);add(q,b)
    line(`M${-w} ${n(-z-w*.27)}L0 ${-h}L${n(-w*.15)} ${-z}`,day?metal:trim,1)
  }
  function flutes(xs,from,to,c,w){
    line(xs.map(x=>`M${x} ${-from}V${-to}`).join(''),c,w,.91)
  }
  function pier(x,z,h,w=2){
    add(rect(x-w,-z-h/2,w*2,h/2),cap)
    add(`M${x-w} ${n(-z-h/2)}L${x} ${-z-h}L${x+w} ${n(-z-h/2)}Z`,patina)
    add(rect(x,-z-h/2,w,h/2),shade)
  }
  switch(kind){
    case 'one':
      oneWorld()
      break
    case 'woolworth':
      masonry()
      tier(28,0,70)
      tier(23,73,9)
      tier(15,84,61)
      flutes([-14,-10,-6,-2],82,150,cap,1.25)
      flutes([3,7,11,14],83,147,stone,1)
      for(const x of [-26,-21,-15,15,21,26]) pier(x,75,14)
      tier(14,146,13)
      tier(11,160,5,cap,stone,false)
      pyramid(11,166,199)
      for(const x of [-13,-9,8,13]) pier(x,157,22,1.65)
      for(const x of [-5,4]) pier(x,169,17,1.6)
      line('M0 -190V-210',trim,1.6)
      add('M-3 -196l3 -6 3 6Z',cap)
      break
    case 'pine':
      masonry()
      tier(27,0,40)
      tier(23,42,32)
      tier(18,76,54)
      tier(15,131,27)
      tier(12,159,20)
      flutes([-14,-10,-6,-2],43,163,stone,1.8)
      flutes([2,6,11,14],42,159,shade,1.5)
      tier(9,181,9,stone,metal)
      tier(7,191,8,cap,stone,false)
      tier(5,200,6,trim,stone,false)
      pyramid(4,206,225,cap,metal)
      line('M0 -215V-235',metal,1.6)
      break
    case 'wall':
      masonry()
      tier(29,0,58)
      tier(25,60,27)
      tier(20,89,24)
      tier(16,115,45)
      tier(13,161,15)
      flutes([-15,-9,-3],90,161,stone,1.65)
      flutes([2,8,14],90,161,shade,1.6)
      tier(12,177,4,cap,stone,false)
      pyramid(12,182,217)
      line('M-6 -184L0 -214 5 -185 M-10 -190L-1 -188 10 -190 M-8 -199L-1 -197 7 -199',metal,.85)
      line('M0 -211V-230',trim,1.4)
      add(rect(-2,-219,4,5),stone)
      break
    case 'empire':
      masonry()
      tier(34,0,21)
      tier(30,24,52)
      tier(25,78,71)
      tier(21,150,36)
      tier(17,187,22)
      flutes([-20,-15,-10,-5],23,187,stone,1.65)
      flutes([0,5,10,15,20],24,187,shade,1.5)
      tier(16,209,9,cap,stone,false)
      tier(13,219,7,trim,shade,false)
      tier(10,227,7,stone,metal,false)
      flutes([-7,-3,1,5,8],212,239,cap,1.3)
      add('M-9 -235L-5 -247V-264H5V-247L9 -235Z',trim)
      add('M0 -235V-264H5V-247L9 -235Z',shade)
      tier(7,262,5,cap,metal,false)
      tier(5,268,6,cap,shade,false)
      add('M-3 -274L-1 -304H1L3 -274Z',steel)
      line('M0 -275V-319',day?steel:cap,1.4)
      line('M-4 -278H4 M-3 -287H3 M-2 -297H2 M-2 -305H2',metal,1.6)
      beacon(-319)
      break
    case 'chrysler':
      masonry()
      tier(28,0,52)
      tier(21,54,47)
      tier(17,103,48)
      flutes([-16,-11,-6,-2],58,155,stone,1.45)
      flutes([2,6,11,16],57,152,shade,1.35)
      tier(16,153,6,metal,steel,false)
      add('M-16 -150l-9 -8 9 1ZM16 -150l9 -8 -9 1Z',cap)
      for(let i=0;i<7;i++){
        const w=16-i*2, y=-152-i*10, h=27-i
        add(`M-${w} ${y}Q-${w} ${y-h} 0 ${y-h}Q${w} ${y-h} ${w} ${y}Z`,metal)
        add(`M-${w} ${y}Q-${w} ${y-h} 0 ${y-h}V${y}Z`,cap)
        line(`M-${w} ${y}Q-${w} ${y-h} 0 ${y-h}Q${w} ${y-h} ${w} ${y}`,steel,1.1)
        const glass=day?deep:lit
        add(`M-2 ${y-h+2}l2 8 2 -8ZM-${n(w*.62)} ${y-h+6}l3 7 0 -9ZM${n(w*.62)} ${y-h+6}l-3 7 0 -9Z`,glass)
      }
      add('M-2 -230L0 -260 2 -230Z',day?steel:cap)
      break
    default: throw new RangeError('Unknown tower '+kind)
  }
  return `<g><defs>${defs.join('')}</defs>${s}</g>`
}
