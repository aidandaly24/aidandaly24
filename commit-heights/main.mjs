import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {calendar, conditions, weather} from './data.mjs'
import {render} from './render.mjs'

const json = path => JSON.parse(readFileSync(path,'utf8'))
const [calendarPath,configPath,output='out'] = process.argv.slice(2)
const config=json(configPath)
const days=calendar(json(calendarPath))
const info=await weather(config)
const scene=conditions(config,Date.now(),info)
console.log('Rendering',scene)
mkdirSync(output,{recursive:true})
function save(name,view,animate){
  const svg=render(days,view,{animate})
  if(svg.includes('NaN') || (svg.match(/data-day=/g)||[]).length !== 365 || svg.length >= 1500000)
    throw Error('Refusing to publish an invalid render')
  writeFileSync(output+'/'+name+'.svg',svg)
}
save('city',scene,true)
save('still',scene,false)
if(process.env.PREVIEWS==='true'){
  for (const [period,sky] of [['night','Snow'],['day','Clear'],['twilight','Rain']]){
    save(period,{...scene,period,sky,degrees:'',stamp:'Lighting study'},false)
  }
}
