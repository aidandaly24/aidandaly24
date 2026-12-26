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
  const hour = Number(new Intl.DateTimeFormat('en-GB',{timeZone:timezone,hour:'numeric',hourCycle:'h23'}).format(now))
  const sunrise = data?.daily?.sunrise?.[0] * 1000
  const sunset = data?.daily?.sunset?.[0] * 1000
  const sun = valid && Number.isFinite(sunrise) && Number.isFinite(sunset)
  const edge = sun ? Math.min(Math.abs(now-sunrise), Math.abs(now-sunset)) <= 45*60000 : [6,18].includes(hour)
  const daylight = sun ? now > sunrise && now < sunset :
    valid && [0,1].includes(current.is_day) ? Boolean(current.is_day) : hour >= 7 && hour <= 17
  return {location, stamp:localTime(now,timezone), degrees, sky,
    period:edge ? 'twilight' : daylight ? 'day' : 'night'}
}

export async function weather(config) {
  const {latitude,longitude,timezone,unit} = config
  const query = new URLSearchParams({latitude,longitude,timezone,temperature_unit:unit,
    current:'temperature_2m,weather_code,is_day',daily:'sunrise,sunset',forecast_days:'1',timeformat:'unixtime'})
  for (let attempt=0; attempt<3; attempt++) {
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?' + query,{signal:AbortSignal.timeout(9000)})
      if (r.ok) return await r.json()
      if (r.status < 500 && r.status !== 429) break
    } catch { /* Retry transient errors. A missing reading must never look like fair weather. */ }
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 1200*(attempt+1)))
  }
  console.warn('Weather unavailable. Only the time of the snapshot will be shown.')
}
