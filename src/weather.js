async function geocode(query) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=id&format=json`,
  )
  if (!response.ok) throw new Error('Gagal mencari lokasi kegiatan.')
  const data = await response.json()
  return data.results?.[0] || null
}

export async function getWeatherForLocation(location) {
  const city = location.split(',').pop().trim()
  const place = (await geocode(location))
    || (city && city !== location ? await geocode(city) : null)
  if (!place) throw new Error(`Lokasi "${location}" tidak ditemukan.`)

  const weatherResponse = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`,
  )
  if (!weatherResponse.ok) throw new Error('Gagal mengambil informasi cuaca.')
  const weather = await weatherResponse.json()

  return {
    name: place.name,
    country: place.country,
    temperature: weather.current?.temperature_2m,
    humidity: weather.current?.relative_humidity_2m,
    windSpeed: weather.current?.wind_speed_10m,
  }
}
