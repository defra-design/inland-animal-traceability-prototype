window.GOVUKPrototypeKit.documentReady(() => {
  const mapElement = document.querySelector('#location-map')
  if (!mapElement || !window.L || !window.proj4) return

  const eastingInput = document.querySelector('#easting')
  const northingInput = document.querySelector('#northing')
  const latitudeInput = document.querySelector('#latitude')
  const longitudeInput = document.querySelector('#longitude')
  const status = document.querySelector('#location-map-status')
  const form = document.querySelector('#livestock-location-form')
  proj4.defs(
    'EPSG:27700',
    '+proj=tmerc +lat_0=49 +lon_0=-2 +k=0.9996012717 +x_0=400000 +y_0=-100000 +ellps=airy +towgs84=446.448,-125.157,542.06,0.1502,0.2470,0.8421,-20.4894 +units=m +no_defs +type=crs'
  )

  const englandBounds = L.latLngBounds([[49.8, -6.4], [55.9, 2.1]])
  const map = L.map(mapElement, { keyboard: true, maxBounds: englandBounds, maxBoundsViscosity: 1 }).setView([52.7, -1.7], 6.5)
  map.setMaxBounds(englandBounds)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
  }).addTo(map)

  let marker

  function setLocation (latitude, longitude, zoom = 15) {
    const point = L.latLng(latitude, longitude)
    if (!englandBounds.contains(point)) {
      status.textContent = 'Select a location in England.'
      return
    }
    const [easting, northing] = proj4('EPSG:4326', 'EPSG:27700', [longitude, latitude])

    eastingInput.value = String(Math.round(easting))
    northingInput.value = String(Math.round(northing))
    latitudeInput.value = latitude.toFixed(6)
    longitudeInput.value = longitude.toFixed(6)
    const markerPoint = [latitude, longitude]
    if (marker) {
      marker.setLatLng(markerPoint)
    } else {
      marker = L.marker(markerPoint, { draggable: true }).addTo(map)
      marker.on('dragend', () => {
        const position = marker.getLatLng()
        setLocation(position.lat, position.lng, map.getZoom())
      })
    }
    map.setView(markerPoint, zoom)
    status.textContent = `Location selected. Easting ${eastingInput.value}, northing ${northingInput.value}.`
  }

  function updateMapFromGridReference () {
    const easting = Number(eastingInput.value)
    const northing = Number(northingInput.value)
    if (!Number.isFinite(easting) || !Number.isFinite(northing)) return
    const [longitude, latitude] = proj4('EPSG:27700', 'EPSG:4326', [easting, northing])
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      setLocation(latitude, longitude, map.getZoom())
    }
  }

  function updateMapFromLatitudeLongitude () {
    const latitude = Number(latitudeInput.value)
    const longitude = Number(longitudeInput.value)
    if (!latitudeInput.value || !longitudeInput.value || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return
    setLocation(latitude, longitude, map.getZoom())
  }

  map.on('click', event => setLocation(event.latlng.lat, event.latlng.lng))
  eastingInput.addEventListener('change', updateMapFromGridReference)
  northingInput.addEventListener('change', updateMapFromGridReference)
  latitudeInput.addEventListener('change', updateMapFromLatitudeLongitude)
  longitudeInput.addEventListener('change', updateMapFromLatitudeLongitude)

  if (eastingInput.value && northingInput.value) updateMapFromGridReference()
  form.addEventListener('submit', event => {
    if (!eastingInput.value || !northingInput.value) {
      event.preventDefault()
      status.textContent = 'Select a point on the map to fill in the easting and northing.'
      mapElement.focus()
    }
  })
})
