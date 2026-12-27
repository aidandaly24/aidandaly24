import test from 'node:test'
import assert from 'node:assert/strict'
import {calendar,fromStation,weatherSources,describe,conditions,localTime} from './data.mjs'
import {render} from './render.mjs'

const raw=Array.from({length:371},(_,i)=>({
  date:new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10),
  contributionCount:i===27?161:i%9
}))
const days=calendar(raw)
const now=Date.parse('2026-12-26T19:00:00Z')
const config={location:'New York',unit:'fahrenheit',latitude:40.75,longitude:-73.98,timezone:'America/New_York'}
const weather={current:{time:now/1000,temperature_2m:42.6,weather_code:71,is_day:1},
  daily:{sunrise:[now/1000-22000],sunset:[now/1000+10000]}}
const scene=conditions(config,now,weather)

test('365 consecutive dates including leap day, discarding padding',()=>{
  assert.equal(days.length,365)
  assert.equal(days[0].date,raw[6].date)
  assert.equal(days.at(-1).date,raw.at(-1).date)
  assert.ok(days.some(d=>d.date==='2024-02-29'))
  assert.throws(()=>calendar(raw.slice(7)))
  assert.throws(()=>calendar(raw.toSpliced(64,1)))
  assert.throws(()=>calendar(raw.with(68,{...raw[68],contributionCount:-1})))
})
test('weather covers snowfall, rain and clear nights, with a stale-data fallback',()=>{
  assert.equal(scene.sky,'Snow')
  assert.equal(scene.period,'day')
  assert.equal(scene.degrees,'43°F')
  assert.equal(describe(63),'Rain')
  assert.equal(describe(0),'Clear')
  assert.equal(conditions(config,now,{...weather,daily:{...weather.daily,sunset:[now/1000-180]}}).period,'twilight')
  const stale=conditions(config,now+8*3600000,weather)
  assert.equal(stale.period,'night')
  assert.equal(stale.degrees,'')
  assert.equal(stale.sky,'')
  assert.equal(conditions(config,now).sky,'')
  assert.match(localTime(now,config.timezone),/2:00 PM EST/)
  assert.match(localTime(Date.parse('2026-07-04T19:00:00Z'),config.timezone),/3:00 PM EDT/)
})
test('one lot per day, reproducible, no script or unresolved reference',()=>{
  const svg=render(days,scene)
  assert.equal(svg,render(days,scene))
  assert.equal((svg.match(/data-day=/g)||[]).length,365)
  const ids=new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]))
  for (const [,id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(ids.has(id),id)
  assert.equal(new Set([...svg.matchAll(/data-day="([^"]+)"/g)].map(x=>x[1])).size,365)
  assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|foreignObject|href="(?!#)/)
  assert.ok(svg.length < 1500000)
  assert.match(svg,/animateTransform/)
})
test('a quiet year is renderable, and reduced motion is static',()=>{
  const zero=days.map(day=>({...day,count:0}))
  const still=render(zero,{...scene,location:'A & <B>',period:'night'},{animate:false})
  assert.match(still,/A &amp; &lt;B&gt;/)
  assert.doesNotMatch(still,/NaN|Infinity|<animate|@keyframes/)
})

test('New York station fallback converts units and handles missing temperatures',()=>{
  const raw={textDescription:'Light Snow',temperature:{value:-5},timestamp:new Date(now).toISOString()}
  const alt=conditions(config,now,fromStation(raw,'fahrenheit'))
  assert.equal(alt.degrees,'23°F')
  assert.equal(alt.sky,'Snow')
  assert.equal(alt.period,'day')
  assert.equal(fromStation({temperature:{value:null}},'fahrenheit'),undefined)
  assert.equal(conditions(config,Date.parse('2026-12-26T21:40:00Z')).period,'twilight')
})

test('the architecture keeps all dates across lighting and weather changes',()=>{
  const counts = new Map(days.map(d=>[d.date,d.count]))
  for (const [period,sky] of [['day','Clear'],['twilight','Rain'],['night','Snow']]) {
    const svg = render(days,{...scene,period,sky})
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
    assert.equal(new Set(ids).size,ids.length)
    const entries=[...svg.matchAll(/data-day="([^"]+)" data-count="(\d+)"/g)]
    assert.equal(entries.length,365)
    for(const [,date,count] of entries) assert.equal(counts.get(date),Number(count))
    assert.match(svg,/Jersey City across the Hudson/)
    assert.match(svg,/brBridge/)
    assert.ok(svg.length<1500000)
  }
})

test('New York uses only NWS observations and follows the sun without a weather feed',()=>{
  const feeds=weatherSources(config)
  assert.deepEqual(feeds.map(([name])=>name),['KNYC','KLGA','KEWR'])
  for(const [,url] of feeds) assert.match(url,/^https:\/\/api\.weather\.gov\/stations\//)
  assert.equal(weatherSources({...config,latitude:51.5,longitude:-.1})[0][0],'Open-Meteo')
  const samples=[
    ['2026-12-26T10:00:00Z','night'],['2026-12-26T12:15:00Z','twilight'],
    ['2026-12-26T17:00:00Z','day'],['2026-12-26T21:35:00Z','twilight'],
    ['2026-12-27T00:15:00Z','night'],['2026-06-21T22:00:00Z','day'],
    ['2026-06-22T00:28:00Z','twilight'],['2026-06-22T03:00:00Z','night']
  ]
  for(const [utc,period] of samples)assert.equal(conditions(config,Date.parse(utc)).period,period,utc)
})

test('no snapshot clock or calendar label in either profile image',()=>{
  for(const animate of [true,false]){
    const svg=render(days,{...scene,stamp:'Dec 26 · 10:51 PM EST'},{animate})
    const labels=[...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m=>m[1])
    assert.deepEqual(labels,['New York Harbor','43°F · Snow','NY Harbor · 43°F'])
    assert.doesNotMatch(svg,/10:51|Dec 26|[AP]M E[SD]T/)
    assert.match(svg,/data-day="/)
    const offline=render(days,conditions(config,now),{animate})
    assert.doesNotMatch(offline,/\d{1,2}:\d\d (?:AM|PM)|<text[^>]*><\/text>/)
  }
})
