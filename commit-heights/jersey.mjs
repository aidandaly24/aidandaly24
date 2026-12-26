export function jersey(scene) {
  // View over the Hudson toward the west bank. These layers share a vanishing
  // line, from the nearer Jersey City piers to the base of the Palisades.
  const day=scene.period==='day', night=scene.period==='night'
  const tone=(a,b,c)=>day?a:night?c:b
  const mist=/fog|rain|drizzle|snow|storm/i.test(scene.sky)
  const palette=[
    // inland hills, distance, cliffs, urban haze
    tone('#dbbcb2','#bf8994','#323555'),
    tone('#b5a6a8','#996f8c','#282d50'),
    tone('#9796a3','#805f80','#212d4b'),
    tone('#9298a4','#785a79','#1d2946'),
    // receding skyline, illuminated and shaded glass, deep shadow
    tone('#7f8c9e','#674e73','#172444'),
    tone('#d7b092','#d38078','#2c3556'),
    tone('#65829a','#574a74','#233559'),
    tone('#3f607c','#40385c','#14213d'),
    // highlights, warm masonry, waterside trees, island edge
    tone('#ffdb9f','#ffcc85','#b48269'),
    tone('#c27e5d','#9d5862','#3d2d48'),
    tone('#506b75','#494365','#122137'),
    tone('#485f78','#3d375b','#111b35'),
    // light reflected from windows, tower's sky-facing glass, clock tower
    tone('#fff2cd','#ffd991','#ffcf7e'),
    tone('#94afbd','#8c708e','#344367'),
    tone('#54827d','#65647a','#40617a')
  ]
  let seed=1896
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const rnd=n=>Math.floor(random()*n)
  const shore=x=>Math.round(364-x*71/1800)
  const color=i=>palette[i]||i
  const paint=(d,c,opacity=1)=>d?`<path fill="${color(c)}"${opacity<1?` opacity="${opacity}"`:''} d="${d}"/>`:''
  const box=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}Z`
  const rect=(x,y,w,h,c,opacity)=>paint(box(x,y,w,h),c,opacity)
  const use=(id,x,y)=>`<use xlink:href="#nj${id}" x="${x}" y="${y}"/>`
  const shift=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`
  const tex=n=>`url(#nj${n})`
  const gradient=(name,c1,c2,o1=1,o2=1)=>`<linearGradient id="nj${name}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${palette[c1]}" stop-opacity="${o1}"/><stop offset="1" stop-color="${palette[c2]}" stop-opacity="${o2}"/></linearGradient>`
  let defs=gradient('shade',7,13)+gradient('sun',8,5)+gradient('cliff',2,3)+gradient('reed',10,11)
  for (let i=0;i<3;i++){
    const rows=['','','']
    for(let row=0;row<11;row++)for(let col=0;col<6;col++){
      const r=random()
      const n=r<tone(.06,.24,.31)?2:r<.58?1:0
      rows[n]+=box(col*4+1,row*4+1,i===1?3:2,i===0?1.5:2.5)
    }
    defs+=`<pattern id="njw${i}" width="24" height="44" patternUnits="userSpaceOnUse">${paint(rows[0],11,.52)}${paint(rows[1],13,.57)}${paint(rows[2],12,tone(.54,.88,.91))}</pattern>`
  }
  defs+=`<g id="njcrown">${paint('M-6 0l-2 -5 1 -6 5 -4 6 1 4 4v6L4 0Z',10)+paint('M-8 -5l1 -6 5 -4 3 1 -4 5v4Z',14)}</g>`
  let hills='',skyline='',bank='',piers='',ripples=''
  // Keep the far ridge opaque over the horizon even on foggy days.
  let ridgeline='M0 364'
  for(let x=0;x<=1800;x+=12){
    const y=266+Math.sin(x*.023)*5+Math.cos(x*.051)*2+Math.sin(x*.12)-x*.011
    ridgeline+='L'+x+' '+Math.round(y)
  }
  const haze=paint(ridgeline+'L1800 293Z',tone('#ebc9ad','#cc8c90','#3a3f61'))
  // Blue-violet ridge lines get closer to the river toward the north.
  for(let layer=0;layer<3;layer++){
    let d='M0 364'
    for(let x=0;x<=1800;x+=12){
      const north=Math.min(1,Math.max(0,(x-760)/320))
      const height=39+33*north+7*Math.cos(x*.008+layer)+3*Math.cos(x*.033+layer)+rnd(5)+10*(2-layer)
      d+=`L${x} ${shore(x)-Math.round(height)}`
    }
    hills+=paint(d+'L1800 293Z',layer===2?tex('cliff'):layer)
  }
  // The New Jersey waterfront has a low inland silhouette behind its towers.
  const bands=['','','','']
  for(let x=0;x<1800;){
    const w=5+rnd(19),h=6+rnd(19)+Math.round(16*Math.exp(-((x-365)**2)/84000))
    bands[0]+=box(x,shore(x)-34-h,w,h+26)
    if (rnd(5)===0)bands[0]+=box(x+2,shore(x)-40-h,w-4,7)
    if (x>890)bands[1]+=box(x,shore(x)-48-h,w,20)
    x+=w-1
  }
  for(let x=0;x<1800;){
    const w=9+rnd(16),h=13+rnd(25)+Math.round(33*Math.exp(-((x-486)**2)/53000))
    bands[2]+=box(x,shore(x)-h-9,w,h+9)
    bands[3]+=box(x,shore(x)-h-9,w-1,h-3)
    x+=w
  }
  hills+=paint(bands[1],2)+paint(bands[0],4,.74)+paint(bands[2],4)+paint(bands[3],tex('w0'),.45)
  function office(x,w,h,sun=5,glass=6,frontage=0){
    const y=shore(x)-17-frontage
    const side=Math.round(w*.34), roof=2+Math.floor(w*.09)
    const fork=side+rnd(Math.max(1,w-side-6))
    const sides=paint(`M0 0v-${h}l${side} ${roof}V0Z`,sun)+
      paint(`M${side} 0V${-h+roof}L${w} ${-h}V0Z`,glass)+
      paint(`M0 -${h}l${side} ${-roof+1}H${w-5}l5 ${roof-1} -${w-side} ${roof}Z`,5)
    let s=sides+rect(fork,-h-4,6,4,glass)+rect(1,-h+roof,side-1,h-roof,tex('w1'),.48)+rect(side+1,-h+roof+1,w-side-2,h-roof-1,tex('w2'),.75)
    if (w>20){
      s+=rect(side,-h+roof,1,h-roof,8,.77)
      for(let yy=11;yy<h;yy+=17)s+=rect(side+1,yy-h,w-side-1,1,13,.7)
    }
    return shift(x,y,s)
  }
  for(const [x,w,h] of [[99,20,42],[139,16,49],[163,20,69],[191,27,85],[211,18,76],[259,22,104],[337,27,89],[357,26,103],[385,25,73],[419,26,96],[461,14,67],[498,29,82],[536,24,74],[560,21,96],[598,26,86],[630,21,84],[652,25,79],[687,23,64],[717,16,53],[946,16,42],[996,15,46],[1130,19,39],[1265,15,47],[1368,21,60],[1400,12,42],[1481,17,52],[1623,16,46],[1683,18,49]]) {
    skyline+=office(x,w,h,5,4,10)
  }
  // 30 Hudson Street. Copper-lit chamfers and a wide screen crown.
  let gold=paint('M-29 0v-137l6 -5v-11l13 -5 25 1 9 5v10l6 4V0Z',7)
  gold+=paint('M-29 -137l6 -5 10 3V0h-16Z',tex('sun'))+
    paint('M-13 -139l30 -3V0h-30Z',tex('shade'))+
    paint('M17 -142l7 1 6 3V0H17Z',7)+
    paint('M-23 -153l13 -5 25 1 9 5 -34 3Z',8)+
    paint('M-23 -153l13 4v10l-13 -4Z',5)+
    paint('M-10 -149l34 -3v10l-34 3Z',6)+
    paint('M-29 -137l6 -5 11 3 35 -3 7 4 -43 4Z',13)
  gold+=rect(-27,-135,13,133,tex('w1'),.54)+rect(-12,-134,40,134,tex('w0'),.64)
  let floors='',struts=''
  for(let y=-133;y<-4;y+=4)floors+=`M-28 ${y}l15 3 42 -3v1l-42 3 -15 -3Z`
  for(const x of [-27,-24,-21,-18,-14,-10,-5,2,9,16,22,27])struts+=box(x,-132,1,132)
  gold+=paint(struts,13,.68)+paint(floors,11,.54)+rect(-14,-135,2,135,8,.85)+rect(-22,-72,1.5,69,12,.69)+rect(-23,-151,2,144,8,.82)+rect(-12,-134,2,131,12,.49)
  gold+=paint('M-23 -154l13 4 34 -3v1l-34 3 -13 -4Z',12)
  skyline+=shift(230,shore(230)-19,gold)
  skyline+=office(259,31,121,13,6)+office(280,24,110,5,7)
  // 99 Hudson. Staggered limestone shoulders around the tall, clear central fin.
  let tower=paint('M-23 0v-133h4v-27h5v-16h6v-15h6v-4h11v9h5v19h4v16h4V0Z',tex('shade'))
  tower+=paint('M-23 0v-133h4v-27h5v-16h6v-15h6V0Z',tex('sun'))+
    paint('M-2 -195h11v9h5v18h4v16h4V0h-5v-143h-5v-17H8v-23H-2Z',13)+
    rect(-19,-153,37,152,tex('w1'),.63)+rect(-13,-176,26,24,tex('w0'),.6)
  for(const [x,h] of [[-23,133],[-19,160],[-14,176],[-8,191],[-2,195],[9,186],[14,167],[18,151]]) {
    tower+=rect(x,-h,2,h,x<0?8:13)+rect(x,-h,5,1.5,12)
  }
  tower+=rect(2,-193,6,183,7,.8)+rect(3,-193,1.5,183,13)+rect(-2,-195,12,2,12)+rect(-8,-191,2,168,12,.76)+rect(-19,-159,1,134,12,.8)
  skyline+=shift(320,shore(320)-16,tower)
  // Exchange Place to Harborside to Newport.
  skyline+=office(341,32,76,13,6)+office(372,25,68,5,7)+office(398,37,81,5,6)
  let urby=''
  for(let n=0;n<7;n++){
    const x=n%3===2?-27:n%3===1?-15:-20
    const y=-21*(n+1)
    urby+=rect(x,y,42,22,7)+rect(x,y,12,21,5)+rect(x+1,y+1,40,18,tex('w2'),.86)+
      paint(`M${x} ${y}l7 -3 36 1 -1 2Z`,13)+rect(x,y+18,42,3,11)+rect(x,y,12,1,8)+rect(x+10,y,1,18,8,.94)
  }
  skyline+=shift(480,shore(480)-18,urby)
  for(const [x,w,h] of [[442,27,62],[502,21,59],[531,24,64],[585,24,72],[614,17,56],[678,20,54],[730,19,41]])skyline+=office(x,w,h,5,7)
  const streets=['','','','','']
  for(let x=0;x<1800;){
    const w=9+rnd(22),h=7+rnd(16)+(x>150&&x<635?rnd(27):0)
    const y=shore(x)-h-6
    streets[0]+=box(x,y,w,h)
    streets[1]+=box(x+1,y+3,w-3,h-4)
    streets[2]+=box(x,y,w-1,1)
    if (rnd(4)===0)streets[3]+=box(x+2,y-3,4,4)
    x+=w
  }
  bank+=paint(streets[0],7)+paint(streets[1],tex('w1'),.72)+paint(streets[2],5)+paint(streets[3],7)
  // Two historic ferry terminals. Clock faces and lanterns stay bright into the evening.
  function station(x,y,scale){
    let s=paint('M-68 0v-15l8 -7H53l11 7V0Z',9)+rect(-68,-14,132,13,tex('w2'))+
      paint('M-72 -15l10 -8H55l13 8Z',14)+rect(-71,-15,139,2,7)+
      rect(-8,-58,17,54,10)+rect(-7,-57,5,53,14)+rect(-10,-63,21,13,14)+
      rect(-12,-65,25,3,10)+rect(-11,-51,23,3,10)+
      paint('M-11 -65l7 -11 2 -10h4l2 10 7 11Z',14)+
      paint('M1 -65v-21l3 10 7 11Z',7)+rect(0,-94,1,13,11)+
      '<circle cx="1" cy="-57" r="4.3" fill="'+color(12)+'"/>'+rect(1,-60,1,4,11)+rect(1,-57,3,1,11)
    for(let k=-60;k<62;k+=14)s+=rect(k,-13,1,13,8,.89)
    return `<g transform="translate(${x} ${y}) scale(${scale})">${s}</g>`
  }
  bank+=station(850,shore(850)-2,.72)
  bank+=shift(60,shore(60)-3,rect(-45,-17,95,17,9)+rect(-44,-14,91,12,tex('w2'))+
    paint('M-50 -16l12 -10h27l11 -9 10 9h28l17 10Z',10)+rect(-4,-39,9,20,9)+
    paint('M-7 -39l7 -13 7 13Z',14)+rect(-2,-35,4,5,12))
  let strip='M0 364'
  for(let x=0;x<=1800;x+=12) strip+=`L${x} ${shore(x)-rnd(7)-5}`
  bank+=paint(strip+'L1800 293Z',tex('reed'))
  for(let x=0;x<1800;x+=6+rnd(14)){
    if((x<140&&rnd(5)!==0)||rnd(3)===0)bank+=use('crown',x,shore(x)-4)
  }
  bank+=paint('M0 362L1800 291V294L0 365Z',11)+paint('M0 361L1800 290V291L0 362Z',8,.76)
  // Ferry slips, timber pile lines and broken glints on the river.
  for(const x of [7,41,115,164,205,259,274,329,356,420,465,495,570,610,684,724,822,852,891,1000,1180,1350,1600]){
    const y=shore(x)-2,w=12+rnd(19),d=4+rnd(9)
    let pier=paint(`M0 0h${w}l${d} ${d}v3h-${w}L0 1Z`,11)+
      paint(`M0 0h${w}l${d} ${d}h-${w}Z`,5)+rect(d,d-1,w,1,8)
    for(let n=1;n<w;n+=6)pier+=rect(n+d,d,1.4,5,11)
    if(w>=17 && x%3!==0){
      const l=w-6
      // The light roof of a passenger shelter seen end-on from the harbor.
      pier+=shift(d+2,d-2,rect(0,-5,l,5,7)+
        rect(1,-4,l-2,3,tex('w0'))+
        paint(`M-4 -8h${l}l5 3h-${l}Z`,8)+
        paint('M-4 -8l4 3v5l-4 -2Z',9)+
        rect(0,-5,l,1,12,.85))
    }else{
      pier+=rect(d+1,d-7,1,8,11)+rect(d,d-7,3,1.4,12)
    }
    piers+=shift(x,y,pier)
  }
  const reflection=['','','','']
  for(let i=0;i<86;i++){
    const x=rnd(1800),d=rnd(24)+14,c=rnd(3)
    for(let y=3;y<d;y+=3+rnd(4)) reflection[c]+=box(x+rnd(10)-6,shore(x)+y,3+rnd(17),1+rnd(2))
    reflection[3]+=box(x,shore(x)-5,1+rnd(3),2)
  }
  for(const x of [228,233,277,315,323,373,474,488,850]){
    for(let y=5;y<53;y+=4)reflection[y%3]+=box(x-5+rnd(8),shore(x)+y,2+rnd(12),1+rnd(2))
  }
  ripples+=paint('M0 363L1800 292V300L0 377Z',7,.23)
  reflection.forEach((s,i)=>ripples+=paint(s,[11,13,12,12][i],i===3?.88:i===2?(day?.38:.66):.31))
  return `<defs>${defs}</defs>${haze}<g opacity="${mist?.68:.96}">${hills}${skyline}${bank}${ripples}${piers}</g>`
}
