import {execFileSync} from 'node:child_process'

// City time and the rolling calendar are independent. GitHub supplies the date of each column.
export function calendar(days) {
  if (!Array.isArray(days) || days.length < 365) throw Error('Incomplete GitHub calendar')
  const tail = days.slice(-365)
  for (const [i, {date,contributionCount:n}] of tail.entries()) {
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        !Number.isSafeInteger(n) || n < 0 ||
        (i > 0 && Date.parse(date) - Date.parse(tail[i-1].date) !== 86400000)) {
      throw Error('Invalid entry or gap on day ' + i)
    }
  }
  return tail.map(({date,contributionCount:count}) => ({date,count}))
}

export function describe(code) {
  if (code === 0) return 'Clear'
  if (code === 1) return 'Mostly clear'
  if (code === 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if ([45,48].includes(code)) return 'Fog'
  if ([56,57,66,67].includes(code)) return 'Freezing rain'
  if (code >= 51 && code <= 55) return 'Drizzle'
  if ([71,73,75,77,85,86].includes(code)) return 'Snow'
  if (code >= 95 && code <= 99) return 'Thunderstorms'
  if ([61,63,65,80,81,82].includes(code)) return 'Rain'
  return ''
}

export function localTime(timestamp, zone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US',{
    timeZone:zone,month:'short',day:'numeric',hour:'numeric',minute:'2-digit',hour12:true,
    timeZoneName:'short'
  }).formatToParts(timestamp).map(p => [p.type,p.value]))
  return parts.month + ' ' + parts.day + ' · ' + parts.hour + ':' + parts.minute + ' ' + parts.dayPeriod + ' ' + parts.timeZoneName
}

export function conditions(config, now, data) {
  const {timezone,location,unit} = config
  const current = data?.current
  const valid = Number.isFinite(current?.temperature_2m) && Number.isFinite(current?.time) &&
    Math.abs(now - current.time * 1000) < 90 * 60000
  const sky = valid ? describe(current.weather_code) : ''
  const degrees = valid ? Math.round(current.temperature_2m) + (unit === 'celsius' ? '°C' : '°F') : ''
  const sunrise = data?.daily?.sunrise?.[0] * 1000
  const sunset = data?.daily?.sunset?.[0] * 1000
  const sun = valid && Number.isFinite(sunrise) && Number.isFinite(sunset)
  const fallback = solar(config,now)
  const edge = sun ? Math.min(Math.abs(now-sunrise), Math.abs(now-sunset)) <= 45*60000 : fallback.edge
  const daylight = sun ? now > sunrise && now < sunset :
    valid && [0,1].includes(current.is_day) ? Boolean(current.is_day) : fallback.daylight
  return {location, stamp:localTime(now,timezone), degrees, sky,
    period:edge ? 'twilight' : daylight ? 'day' : 'night'}
}

function solar(config,now) {
  // NOAA fractional-year approximation. Used for lighting when a reading lacks sun times.
  const {latitude:lat,longitude:lon}=config
  const day = Math.floor((now - Date.UTC(new Date(now).getUTCFullYear(),0,1)) / 86400000)
  const radians = Math.PI/180, g=2*Math.PI/365*day
  const e = 229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g))
  const d=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g)
  const angle = Math.acos(Math.min(1,Math.max(-1,(Math.sin(-.833*radians)-Math.sin(lat*radians)*Math.sin(d))/(Math.cos(lat*radians)*Math.cos(d)))))
  const fromNoon = Math.abs(((now/60000+e+4*lon)%1440+1440)%1440-720)
  const span=4*angle/radians
  return {daylight:fromNoon<span,edge:span>0 && span<720 && Math.abs(fromNoon-span)<45}
}

export function fromStation(props,unit){
  const c=props?.temperature?.value
  if(!Number.isFinite(c))return
  const text = String(props.textDescription || '').toLowerCase()
  const choices=[[/thunder/,95],[/snow|flurr/,71],[/freezing rain/,66],[/drizzle/,53],[/rain|shower/,61],
    [/fog|mist/,45],[/partly cloudy|partly sunny|scattered/,2],[/mostly clear|mostly sunny|few clouds/,1],[/overcast|cloud|broken/,3],[/fair|clear|sunny/,0]]
  return {current:{time:Date.parse(props.timestamp)/1000,
    temperature_2m:unit==='fahrenheit'?c*1.8+32:c,weather_code:choices.find(([re])=>re.test(text))?.[1]}}
}

export function weatherSources({latitude,longitude,timezone,unit}) {
  // The NYC profile runs on station observations. Solar time is calculated locally.
  if (Math.abs(latitude-40.75)<.18 && Math.abs(longitude+73.98)<.22) {
    return ['KNYC','KLGA','KEWR'].map(id=>[id,'https://api.weather.gov/stations/'+id+'/observations/latest'])
  }
  const query = new URLSearchParams({latitude,longitude,timezone,temperature_unit:unit,
    current:'temperature_2m,weather_code,is_day',daily:'sunrise,sunset',forecast_days:'1',timeformat:'unixtime'})
  return [['Open-Meteo','https://api.open-meteo.com/v1/forecast?'+query]]
}

export async function weather(config) {
  const {unit} = config
  for(const [name,url] of weatherSources(config)){
    try{
      const res=execFileSync('curl',['-A','Commit-Heights (https://github.com/aidandaly24/aidandaly24)','--max-time','12',
        '--retry','1','--retry-max-time','15','--fail','-sS',url],{encoding:'utf8',timeout:26000})
      const json = JSON.parse(res)
      const data=name==='Open-Meteo'?json:fromStation(json.properties,unit)
      if(conditions(config,Date.now(),data).degrees){
        console.log('Weather source',name)
        return data
      }
      console.warn('Stale or missing weather observation',name)
    } catch(e) { console.warn('Weather source unavailable',name,e.status) }
  }
  console.warn('Weather unavailable. Rendering the skyline without a weather label.')
}
