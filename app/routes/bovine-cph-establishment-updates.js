const mountPrototype = require('../lib/mount-prototype')
const router = mountPrototype('/bovine-cph-establishment-updates')

router.get('/are-you-18-or-older', function (req, res) {
  res.render('are-you-18-or-older.html')
})

router.post('/are-you-18-or-older', function (req, res) {
  const answer = (req.body || {})['over-18']

  if (answer === 'yes') {
    req.session.data = req.session.data || {}
    req.session.data.cphUpdates = req.session.data.cphUpdates || {}
    req.session.data.cphUpdates.over18 = answer
    return res.redirect('/select-country')
  }

  res.status(400).render('are-you-18-or-older.html', {
    answer,
    error: answer === 'no'
      ? 'You must be 18 or older to apply online.'
      : 'Select whether you are 18 or older.'
  })
})

const countries = ['England', 'Scotland', 'Wales', 'Northern Ireland']

router.get('/select-country', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('select-country.html', { country: cphUpdates.country })
})

router.post('/select-country', function (req, res) {
  const country = req.body.country

  if (!countries.includes(country)) {
    return res.status(400).render('select-country.html', {
      error: 'Select the country where you will keep livestock.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.country = country
  res.redirect('/select-livestock')
})

const livestockOptions = [
  'Cattle',
  'Camelids',
  'Deer',
  'Goats',
  'Pigs',
  'Sheep',
  'More than 50 poultry',
  'Less than 50 poultry or other captive birds',
  'Racing pigeons'
]

router.get('/select-livestock', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('select-livestock.html', { livestock: cphUpdates.livestock || [] })
})

router.post('/select-livestock', function (req, res) {
  const selected = req.body.livestock || []
  const livestock = (Array.isArray(selected) ? selected : [selected])
    .filter(item => item !== '_unchecked' && livestockOptions.includes(item))

  if (!livestock.length) {
    return res.status(400).render('select-livestock.html', {
      livestock,
      error: 'Select at least one type of livestock.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.livestock = livestock
  res.redirect('/occupancy-period')
})

const occupancyPeriods = ['Continuously', 'Seasonally', 'For events']

router.get('/occupancy-period', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('occupancy-period.html', { occupancyPeriod: cphUpdates.occupancyPeriod })
})

router.post('/occupancy-period', function (req, res) {
  const occupancyPeriod = req.body['occupancy-period']

  if (!occupancyPeriods.includes(occupancyPeriod)) {
    return res.status(400).render('occupancy-period.html', {
      error: 'Select how long you will keep livestock for.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.occupancyPeriod = occupancyPeriod
  res.redirect('/arrival-date')
})

router.get('/arrival-date', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('arrival-date.html', { arrivalDate: cphUpdates.arrivalDate || {} })
})

router.post('/arrival-date', function (req, res) {
  const arrivalDate = {
    day: String(req.body['arrival-date-day'] || '').trim(),
    month: String(req.body['arrival-date-month'] || '').trim(),
    year: String(req.body['arrival-date-year'] || '').trim()
  }
  const day = Number(arrivalDate.day)
  const month = Number(arrivalDate.month)
  const year = Number(arrivalDate.year)
  const selectedDate = new Date(Date.UTC(year, month - 1, day))
  const isValidDate = /^\d{1,2}$/.test(arrivalDate.day) &&
    /^\d{1,2}$/.test(arrivalDate.month) &&
    /^\d{4}$/.test(arrivalDate.year) &&
    selectedDate.getUTCFullYear() === year &&
    selectedDate.getUTCMonth() === month - 1 &&
    selectedDate.getUTCDate() === day

  let error
  if (!isValidDate) {
    error = 'Enter a real date for when the livestock will arrive.'
  } else {
    const today = new Date()
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
    const latestArrivalUtc = todayUtc + (42 * 24 * 60 * 60 * 1000)
    if (selectedDate.getTime() > latestArrivalUtc) {
      error = "The arrival date must be no more than 6 weeks from today's date. If livestock will arrive later, do not apply for your CPH number now."
    }
  }

  if (error) {
    return res.status(400).render('arrival-date.html', { arrivalDate, error })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.arrivalDate = arrivalDate
  res.redirect('/business-or-hobbyist')
})

router.get('/business-or-hobbyist', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('business-or-hobbyist.html', { businessType: cphUpdates.businessType })
})

router.post('/business-or-hobbyist', function (req, res) {
  const businessType = req.body['business-type']

  if (!['hobbyist', 'business'].includes(businessType)) {
    return res.status(400).render('business-or-hobbyist.html', {
      error: 'Select whether you are a hobbyist keeper or registering on behalf of a business.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.businessType = businessType
  res.redirect('/applicant-name')
})

router.get('/applicant-name', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('applicant-name.html', { applicantName: cphUpdates.applicantName || {} })
})

router.post('/applicant-name', function (req, res) {
  const applicantName = {
    title: String(req.body.title || '').trim(),
    firstName: String(req.body['first-name'] || '').trim(),
    middleName: String(req.body['middle-name'] || '').trim(),
    lastName: String(req.body['last-name'] || '').trim()
  }

  if (!applicantName.firstName || !applicantName.lastName) {
    return res.status(400).render('applicant-name.html', {
      applicantName,
      error: "Enter the applicant's first and last name."
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.applicantName = applicantName
  res.redirect('/phone-numbers')
})

router.get('/phone-numbers', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('phone-numbers.html', { phoneNumbers: cphUpdates.phoneNumbers || {} })
})

router.post('/phone-numbers', function (req, res) {
  const phoneNumbers = {
    main: String(req.body['main-phone-number'] || '').trim(),
    second: String(req.body['second-phone-number'] || '').trim()
  }

  if (!phoneNumbers.main) {
    return res.status(400).render('phone-numbers.html', {
      phoneNumbers,
      error: "Enter your main phone number."
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.phoneNumbers = phoneNumbers
  res.redirect('/email-address')
})

router.get('/email-address', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('email-address.html', { emailAddress: cphUpdates.emailAddress || '' })
})

router.post('/email-address', function (req, res) {
  const emailAddress = String(req.body['email-address'] || '').trim()

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress)) {
    return res.status(400).render('email-address.html', {
      emailAddress,
      error: 'Enter an email address in the correct format, like name@example.com.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.emailAddress = emailAddress
  res.redirect('/home-address')
})

router.get('/home-address', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('home-address.html', { homeAddress: cphUpdates.homeAddress || {} })
})

router.post('/home-address', function (req, res) {
  const homeAddress = {
    postcode: String(req.body.postcode || '').trim(),
    buildingName: String(req.body['building-name'] || '').trim()
  }

  if (!homeAddress.postcode) {
    return res.status(400).render('home-address.html', {
      homeAddress,
      error: 'Enter a postcode to find an address.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.homeAddress = homeAddress
  res.redirect('/home-address/manual')
})

router.get('/home-address/manual', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('home-address-manual.html', { homeAddress: cphUpdates.homeAddress || {} })
})

router.post('/home-address/manual', function (req, res) {
  const homeAddress = {
    postcode: String(req.body.postcode || '').trim(),
    buildingName: String(req.body['building-name'] || '').trim(),
    addressLine1: String(req.body['address-line-1'] || '').trim(),
    addressLine2: String(req.body['address-line-2'] || '').trim(),
    town: String(req.body['town-or-city'] || '').trim(),
    county: String(req.body.county || '').trim()
  }

  if (!homeAddress.addressLine1 || !homeAddress.town || !homeAddress.postcode) {
    return res.status(400).render('home-address-manual.html', {
      homeAddress,
      error: 'Enter address line 1, town or city, and postcode.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.homeAddress = homeAddress
  res.redirect('/livestock-at-home')
})

router.get('/livestock-at-home', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('livestock-at-home.html', { keepsLivestockAtHome: cphUpdates.keepsLivestockAtHome })
})

router.post('/livestock-at-home', function (req, res) {
  const keepsLivestockAtHome = req.body['keeps-livestock-at-home']

  if (!['yes', 'no'].includes(keepsLivestockAtHome)) {
    return res.status(400).render('livestock-at-home.html', {
      error: 'Select whether you will keep livestock at your home address.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.keepsLivestockAtHome = keepsLivestockAtHome
  res.redirect(keepsLivestockAtHome === 'yes' ? '/livestock-location' : '/livestock-address')
})

router.get('/livestock-address', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('livestock-address.html', { livestockAddress: cphUpdates.livestockAddress || {} })
})

router.post('/livestock-address', function (req, res) {
  const livestockAddress = {
    postcode: String(req.body.postcode || '').trim(),
    buildingName: String(req.body['building-name'] || '').trim()
  }

  if (!livestockAddress.postcode) {
    return res.status(400).render('livestock-address.html', {
      livestockAddress,
      error: 'Enter a postcode to find an address.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.livestockAddress = livestockAddress
  res.redirect('/livestock-location')
})

router.get('/livestock-address/manual', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('livestock-address-manual.html', { livestockAddress: cphUpdates.livestockAddress || {} })
})

router.post('/livestock-address/manual', function (req, res) {
  const livestockAddress = {
    buildingName: String(req.body['building-name'] || '').trim(),
    addressLine1: String(req.body['address-line-1'] || '').trim(),
    addressLine2: String(req.body['address-line-2'] || '').trim(),
    town: String(req.body['town-or-city'] || '').trim(),
    postcode: String(req.body.postcode || '').trim()
  }

  if (!livestockAddress.addressLine1 || !livestockAddress.town || !livestockAddress.postcode) {
    return res.status(400).render('livestock-address-manual.html', {
      livestockAddress,
      error: 'Enter address line 1, town or city, and postcode.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.livestockAddress = livestockAddress
  res.redirect('/livestock-location')
})

router.get('/livestock-location', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  const locations = cphUpdates.livestockLocations || []
  const requestedIndex = Number.parseInt(req.query.index, 10)
  const locationIndex = req.query.new === '1'
    ? locations.length
    : Number.isInteger(requestedIndex) && requestedIndex >= 0 ? requestedIndex : 0
  res.render('livestock-location.html', {
    location: locations[locationIndex] || {},
    locationIndex,
    locationNumber: locationIndex + 1,
    country: cphUpdates.country,
    keepsLivestockAtHome: cphUpdates.keepsLivestockAtHome
  })
})

router.post('/livestock-location', function (req, res) {
  const rawEasting = String(req.body.easting || '').trim()
  const rawNorthing = String(req.body.northing || '').trim()
  const easting = Number(rawEasting)
  const northing = Number(rawNorthing)
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  const requestedIndex = Number.parseInt(req.body['location-index'], 10)
  const locationIndex = Number.isInteger(requestedIndex) && requestedIndex >= 0 ? requestedIndex : 0
  const maxEasting = 700000
  const maxNorthing = 700000

  if (!/^\d+$/.test(rawEasting) || !/^\d+$/.test(rawNorthing) || easting > maxEasting || northing > maxNorthing) {
    return res.status(400).render('livestock-location.html', {
      location: {
        easting: req.body.easting,
        northing: req.body.northing,
        latitude: req.body.latitude,
        longitude: req.body.longitude
      },
      locationIndex,
      locationNumber: locationIndex + 1,
      country: cphUpdates.country,
      keepsLivestockAtHome: cphUpdates.keepsLivestockAtHome,
      error: 'Select a location in England to get its easting and northing.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  const locations = req.session.data.cphUpdates.livestockLocations || []
  locations[locationIndex] = {
    easting: Math.round(easting),
    northing: Math.round(northing),
    latitude: String(req.body.latitude || '').trim(),
    longitude: String(req.body.longitude || '').trim()
  }
  req.session.data.cphUpdates.livestockLocations = locations
  res.redirect('/livestock-locations-summary')
})

router.get('/livestock-locations-summary', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('livestock-locations-summary.html', {
    locations: cphUpdates.livestockLocations || []
  })
})

router.get('/location-size', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  const locations = cphUpdates.livestockLocations || []
  const requestedIndex = Number.parseInt(req.query.index, 10)
  const firstUnmeasuredIndex = locations.findIndex(location => !location.areaHectares)
  const locationIndex = Number.isInteger(requestedIndex) && requestedIndex >= 0
    ? requestedIndex
    : Math.max(firstUnmeasuredIndex, 0)
  const location = locations[locationIndex]

  if (!location) return res.redirect('/livestock-locations-summary')

  res.render('location-size.html', {
    location,
    locationIndex,
    locationNumber: locationIndex + 1
  })
})

router.post('/location-size', function (req, res) {
  const locationIndex = Number.parseInt(req.body['location-index'], 10)
  const rawArea = String(req.body['area-hectares'] || '').trim()
  const area = Number(rawArea)
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  const locations = cphUpdates.livestockLocations || []
  const location = locations[locationIndex]

  if (!location) return res.redirect('/livestock-locations-summary')

  if (!/^\d+(?:\.\d{1,2})?$/.test(rawArea) || !Number.isFinite(area) || area <= 0) {
    return res.status(400).render('location-size.html', {
      location,
      locationIndex,
      locationNumber: locationIndex + 1,
      error: 'Enter the area in hectares.'
    })
  }

  location.areaHectares = rawArea
  req.session.data.cphUpdates.livestockLocations = locations

  const nextUnmeasuredIndex = locations.findIndex((item, index) => index > locationIndex && !item.areaHectares)
  if (nextUnmeasuredIndex !== -1) return res.redirect(`/location-size?index=${nextUnmeasuredIndex}`)

  res.redirect('/land-ownership')
})

router.get('/land-ownership', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('land-ownership.html', { ownsLand: cphUpdates.ownsLand })
})

router.post('/land-ownership', function (req, res) {
  const ownsLand = req.body['owns-land']

  if (!['yes', 'no'].includes(ownsLand)) {
    return res.status(400).render('land-ownership.html', {
      error: "Select whether you own the land."
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.ownsLand = ownsLand
  res.redirect(ownsLand === 'no' ? '/tenancy-duration' : '/fields-count')
  })

  router.get('/tenancy-duration', function (req, res) {
    const cphUpdates = (req.session.data || {}).cphUpdates || {}
    res.render('tenancy-duration.html', { tenancyOverOneYear: cphUpdates.tenancyOverOneYear })
  })

  router.post('/tenancy-duration', function (req, res) {
    const tenancyOverOneYear = req.body['tenancy-over-one-year']

    if (!['yes', 'no'].includes(tenancyOverOneYear)) {
      return res.status(400).render('tenancy-duration.html', {
        error: 'Select whether your tenancy agreement is for more than one year.'
      })
    }

    req.session.data = req.session.data || {}
    req.session.data.cphUpdates = req.session.data.cphUpdates || {}
    req.session.data.cphUpdates.tenancyOverOneYear = tenancyOverOneYear
    res.redirect('/landowner-cph')
  })

  router.get('/landowner-cph', function (req, res) {
    const cphUpdates = (req.session.data || {}).cphUpdates || {}
    res.render('landowner-cph.html', { landownerHasCph: cphUpdates.landownerHasCph })
  })

  router.post('/landowner-cph', function (req, res) {
    const landownerHasCph = req.body['landowner-has-cph']

    if (!['yes', 'no'].includes(landownerHasCph)) {
      return res.status(400).render('landowner-cph.html', {
        error: 'Select whether the landowner has a CPH number.'
      })
    }

    req.session.data = req.session.data || {}
    req.session.data.cphUpdates = req.session.data.cphUpdates || {}
    req.session.data.cphUpdates.landownerHasCph = landownerHasCph
    res.redirect('/fields-count')
})

router.get('/fields-count', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('fields-count.html', { fieldsCount: cphUpdates.fieldsCount, ownsLand: cphUpdates.ownsLand })
})

router.post('/fields-count', function (req, res) {
  const rawFieldsCount = String(req.body['fields-count'] || '').trim()
  const fieldsCount = Number(rawFieldsCount)

  if (!/^\d+$/.test(rawFieldsCount) || !Number.isSafeInteger(fieldsCount)) {
    const cphUpdates = (req.session.data || {}).cphUpdates || {}
    return res.status(400).render('fields-count.html', {
      fieldsCount: rawFieldsCount,
      ownsLand: cphUpdates.ownsLand,
      error: 'Enter the number of fields at this location, or 0 if there are none.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.fieldsCount = fieldsCount
  res.redirect('/housing-count')
})

router.get('/housing-count', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('housing-count.html', { housingCount: cphUpdates.housingCount })
})

router.post('/housing-count', function (req, res) {
  const rawHousingCount = String(req.body['housing-count'] || '').trim()
  const housingCount = Number(rawHousingCount)

  if (!/^\d+$/.test(rawHousingCount) || !Number.isSafeInteger(housingCount)) {
    return res.status(400).render('housing-count.html', {
      housingCount: rawHousingCount,
      error: 'Enter the number of livestock housing facilities or shelters.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.housingCount = housingCount
  res.redirect('/farm-shop')
})

const facilityQuestions = [
  { slug: 'farm-shop', key: 'farmShop', question: 'Is there a farm shop at this location?', previous: '/housing-count', next: 'isolation-facility' },
  { slug: 'isolation-facility', key: 'isolationFacility', question: 'Does this location have an isolation facility?', previous: '/farm-shop', next: 'milking-facility' },
  { slug: 'milking-facility', key: 'milkingFacility', question: 'Does this location have a milking facility?', previous: '/isolation-facility', next: 'slaughter-facility' },
  { slug: 'slaughter-facility', key: 'slaughterFacility', question: 'Does this location have a slaughter facility?', previous: '/milking-facility', next: 'outdoor-paddock' },
  { slug: 'outdoor-paddock', key: 'outdoorPaddock', question: 'Is there an outdoor fenced paddock with access to shelter?', previous: '/slaughter-facility', next: 'badger-sets' },
  { slug: 'badger-sets', key: 'badgerSets', question: 'Are there any badger sets at this location?', previous: '/outdoor-paddock', next: 'holiday-lets' },
  { slug: 'holiday-lets', key: 'holidayLets', question: 'Are there any holiday lets at this location?', previous: '/badger-sets', next: 'open-water' },
  { slug: 'open-water', key: 'openWater', question: 'Is there any open water at this location?', previous: '/holiday-lets', next: 'public-access' },
  { slug: 'public-access', key: 'publicAccess', question: 'Is there public access to this location?', previous: '/open-water', next: 'neighbouring-land' },
  { slug: 'neighbouring-land', key: 'neighbouringLand', question: 'Is livestock kept on land that neighbours this location?', previous: '/public-access', next: 'second-contact' }
]

facilityQuestions.forEach(function (item) {
  router.get(`/${item.slug}`, function (req, res) {
    const cphUpdates = (req.session.data || {}).cphUpdates || {}
    const facilities = cphUpdates.facilities || {}
    res.render('facility-question.html', {
      answer: facilities[item.key],
      question: item.question,
      previousUrl: item.previous,
      formAction: `/${item.slug}`
    })
  })

  router.post(`/${item.slug}`, function (req, res) {
    const answer = req.body.facility
    if (!['yes', 'no'].includes(answer)) {
      const cphUpdates = (req.session.data || {}).cphUpdates || {}
      const facilities = cphUpdates.facilities || {}
      return res.status(400).render('facility-question.html', {
        answer: facilities[item.key],
        question: item.question,
        previousUrl: item.previous,
        formAction: `/${item.slug}`,
        error: 'Select yes or no.'
      })
    }

    req.session.data = req.session.data || {}
    req.session.data.cphUpdates = req.session.data.cphUpdates || {}
    req.session.data.cphUpdates.facilities = req.session.data.cphUpdates.facilities || {}
    req.session.data.cphUpdates.facilities[item.key] = answer
    res.redirect(item.next ? `/${item.next}` : '/country-selected')
  })
})

router.get('/second-contact', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('second-contact.html', { addSecondContact: cphUpdates.addSecondContact })
})

router.post('/second-contact', function (req, res) {
  const addSecondContact = req.body['add-second-contact']

  if (!['yes', 'no'].includes(addSecondContact)) {
    return res.status(400).render('second-contact.html', {
      error: 'Select whether you want to add a second contact.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.addSecondContact = addSecondContact
  res.redirect(addSecondContact === 'yes' ? '/second-contact-details' : '/additional-information')
})

router.get('/second-contact-details', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('second-contact-details.html', { contact: cphUpdates.secondContact || {} })
})

router.post('/second-contact-details', function (req, res) {
  const contact = {
    title: String(req.body.title || '').trim(),
    firstName: String(req.body['first-name'] || '').trim(),
    middleName: String(req.body['middle-name'] || '').trim(),
    lastName: String(req.body['last-name'] || '').trim(),
    phoneNumber: String(req.body['phone-number'] || '').trim(),
    emailAddress: String(req.body['email-address'] || '').trim()
  }

  if (!contact.firstName || !contact.lastName || !contact.phoneNumber || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.emailAddress)) {
    return res.status(400).render('second-contact-details.html', {
      contact,
      error: 'Enter the second contact\'s first name, last name, phone number and a valid email address.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.secondContact = contact
  res.redirect('/second-contact-address')
})

router.get('/second-contact-address', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('second-contact-address.html', { address: cphUpdates.secondContactAddress || {} })
})

router.post('/second-contact-address', function (req, res) {
  const address = {
    buildingName: String(req.body['building-name'] || '').trim(),
    addressLine1: String(req.body['address-line-1'] || '').trim(),
    addressLine2: String(req.body['address-line-2'] || '').trim(),
    town: String(req.body['town-or-city'] || '').trim(),
    postcode: String(req.body.postcode || '').trim()
  }

  if (!address.addressLine1 || !address.town || !address.postcode) {
    return res.status(400).render('second-contact-address.html', {
      address,
      error: 'Enter address line 1, town or city, and postcode.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.secondContactAddress = address
  res.redirect('/additional-information')
})

router.get('/additional-information', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('additional-information.html', {
    answer: cphUpdates.wantsAdditionalInformation,
    addSecondContact: cphUpdates.addSecondContact,
    additionalInformation: cphUpdates.additionalInformation || ''
  })
})

router.post('/additional-information', function (req, res) {
  const answer = req.body['wants-additional-information']
  const additionalInformation = String(req.body['additional-information'] || '').trim()

  if (!['yes', 'no'].includes(answer)) {
    return res.status(400).render('additional-information.html', {
      answer,
      additionalInformation,
      error: 'Select yes or no.'
    })
  }

  if (answer === 'yes' && !additionalInformation) {
    return res.status(400).render('additional-information.html', {
      answer,
      additionalInformation,
      error: 'Enter the information you want to tell the Rural Payments Agency.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.wantsAdditionalInformation = answer
  req.session.data.cphUpdates.additionalInformation = additionalInformation
  res.redirect('/rural-payments')
})

router.get('/rural-payments', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('rural-payments.html', {
    answer: cphUpdates.intendsToClaimRpaFunding
  })
})

router.post('/rural-payments', function (req, res) {
  const answer = req.body['intends-to-claim-rpa-funding']

  if (!['yes', 'no'].includes(answer)) {
    return res.status(400).render('rural-payments.html', {
      answer,
      error: 'Select yes or no.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.intendsToClaimRpaFunding = answer
  res.redirect('/animal-disease')
})

router.get('/animal-disease', function (req, res) {
  res.render('animal-disease.html')
})

router.post('/animal-disease', function (req, res) {
  res.redirect('/cattle-contact-details')
})

router.get('/cattle-contact-details', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('cattle-contact-details.html', {
    answer: cphUpdates.cattleKeeperContactSameAsApplicant
  })
})

router.post('/cattle-contact-details', function (req, res) {
  const answer = req.body['cattle-keeper-contact-same-as-applicant']

  if (!['yes', 'no'].includes(answer)) {
    return res.status(400).render('cattle-contact-details.html', {
      answer,
      error: 'Select yes or no.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.cattleKeeperContactSameAsApplicant = answer
  res.redirect(answer === 'yes' ? '/cattle-use' : '/country-selected')
})

router.get('/cattle-use', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('cattle-use.html', {
    answer: cphUpdates.cattleMainUse || 'Beef'
  })
})

router.post('/cattle-use', function (req, res) {
  const answer = req.body['cattle-main-use']

  if (!['Beef', 'Calf rearer', 'Dairy'].includes(answer)) {
    return res.status(400).render('cattle-use.html', {
      answer,
      error: 'Select what the cattle will mainly be used for.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.cattleMainUse = answer
  if (answer === 'Beef') {
    return res.redirect('/beef-business-purpose')
  }
  if (answer === 'Calf rearer') {
    return res.redirect('/cattle-count')
  }
  res.redirect(answer === 'Dairy' ? '/dairy-business-purpose' : '/country-selected')
})

router.get('/cattle-count', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  const backUrl = cphUpdates.cattleMainUse === 'Beef'
    ? '/beef-business-purpose'
    : cphUpdates.cattleMainUse === 'Dairy' ? '/dairy-business-purpose' : '/cattle-use'
  const cattleCount = cphUpdates.averageCattleCount || (cphUpdates.cattleMainUse === 'Calf rearer' ? cphUpdates.calfRearerCattleCount : '')
  res.render('cattle-count.html', {
    cattleCount,
    backUrl
  })
})

router.post('/cattle-count', function (req, res) {
  const cattleCount = String(req.body['average-cattle-count'] || '').trim()
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  const backUrl = cphUpdates.cattleMainUse === 'Beef'
    ? '/beef-business-purpose'
    : cphUpdates.cattleMainUse === 'Dairy' ? '/dairy-business-purpose' : '/cattle-use'

  if (!/^\d+$/.test(cattleCount) || Number(cattleCount) < 1) {
    return res.status(400).render('cattle-count.html', {
      cattleCount,
      backUrl,
      error: 'Enter the average number of cattle you will keep, using a whole number greater than 0.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.averageCattleCount = cattleCount
  res.redirect('/cattle-already-on-site')
})

router.get('/cattle-already-on-site', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('cattle-already-on-site.html', {
    answer: cphUpdates.cattleAlreadyOnSite
  })
})

router.post('/cattle-already-on-site', function (req, res) {
  const answer = req.body['cattle-already-on-site']

  if (!['yes', 'no'].includes(answer)) {
    return res.status(400).render('cattle-already-on-site.html', {
      answer,
      error: 'Select yes or no.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.cattleAlreadyOnSite = answer
  res.redirect('/ear-tag-numbers')
})

router.get('/ear-tag-numbers', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('ear-tag-numbers.html', {
    answer: cphUpdates.cattleEarTagMethod
  })
})

router.post('/ear-tag-numbers', function (req, res) {
  const answer = req.body['cattle-ear-tag-method']
  const methods = ['manual', 'bulk-upload', 'email-later']

  if (!methods.includes(answer)) {
    return res.status(400).render('ear-tag-numbers.html', {
      answer,
      error: 'Select how you want to provide the cattle ear tag numbers.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.cattleEarTagMethod = answer
  res.redirect('/other-cattle-herds')
})

router.get('/other-cattle-herds', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('other-cattle-herds.html', {
    answer: cphUpdates.hasOtherCattleHerds
  })
})

router.post('/other-cattle-herds', function (req, res) {
  const answer = req.body['has-other-cattle-herds']

  if (!['yes', 'no'].includes(answer)) {
    return res.status(400).render('other-cattle-herds.html', {
      answer,
      error: 'Select yes or no.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.hasOtherCattleHerds = answer
  res.redirect('/veterinary-practice')
})

router.get('/veterinary-practice', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('veterinary-practice.html', {
    veterinaryPractice: cphUpdates.veterinaryPractice || ''
  })
})

router.post('/veterinary-practice', function (req, res) {
  const veterinaryPractice = String(req.body['veterinary-practice'] || '').trim()

  if (!veterinaryPractice) {
    return res.status(400).render('veterinary-practice.html', {
      veterinaryPractice,
      error: 'Enter the name of the veterinary practice you use for TB testing.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.veterinaryPractice = veterinaryPractice
  res.redirect('/veterinary-practice-address')
})

router.get('/veterinary-practice-address', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('veterinary-practice-address.html', {
    address: cphUpdates.veterinaryPracticeAddress || {}
  })
})

router.post('/veterinary-practice-address', function (req, res) {
  const address = {
    postcode: String(req.body.postcode || '').trim(),
    buildingName: String(req.body['building-name'] || '').trim()
  }

  if (!address.postcode) {
    return res.status(400).render('veterinary-practice-address.html', {
      address,
      error: 'Enter a postcode to find an address.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.veterinaryPracticeAddress = address
  res.redirect('/veterinary-practice-address/manual')
})

router.get('/veterinary-practice-address/manual', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('veterinary-practice-address-manual.html', {
    address: cphUpdates.veterinaryPracticeAddress || {}
  })
})

router.post('/veterinary-practice-address/manual', function (req, res) {
  const address = {
    postcode: String(req.body.postcode || '').trim(),
    buildingName: String(req.body['building-name'] || '').trim(),
    addressLine1: String(req.body['address-line-1'] || '').trim(),
    addressLine2: String(req.body['address-line-2'] || '').trim(),
    town: String(req.body['town-or-city'] || '').trim(),
    county: String(req.body.county || '').trim()
  }

  if (!address.addressLine1 || !address.town || !address.postcode) {
    return res.status(400).render('veterinary-practice-address-manual.html', {
      address,
      error: 'Enter address line 1, town or city, and postcode.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.veterinaryPracticeAddress = address
  res.redirect('/tb-testing-time-of-year')
})

router.get('/tb-testing-time-of-year', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('tb-testing-time-of-year.html', {
    answer: cphUpdates.tbTestingMonths || []
  })
})

router.post('/tb-testing-time-of-year', function (req, res) {
  const submittedMonths = req.body['tb-testing-months'] || []
  const selectedMonths = Array.isArray(submittedMonths) ? submittedMonths : [submittedMonths]
  const months = ['All year', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const answer = selectedMonths.filter(month => months.includes(month))

  if (answer.length === 0) {
    return res.status(400).render('tb-testing-time-of-year.html', {
      answer,
      error: 'Select when testing is most effective.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.tbTestingMonths = answer.includes('All year') ? ['All year'] : answer
  res.redirect('/cattle-reporting-service')
})

router.get('/cattle-reporting-service', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('cattle-reporting-service.html', {
    answer: cphUpdates.cattleReportingService
  })
})

router.post('/cattle-reporting-service', function (req, res) {
  const answer = req.body['cattle-reporting-service']

  if (!['cts-online', 'farm-software', 'none'].includes(answer)) {
    return res.status(400).render('cattle-reporting-service.html', {
      answer,
      error: 'Select the reporting service you use.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.cattleReportingService = answer
  res.redirect('/security-for-account')
})

router.get('/security-for-account', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('security-for-account.html', {
    securityAnswers: cphUpdates.securityAnswers || {}
  })
})

router.post('/security-for-account', function (req, res) {
  const securityAnswers = {
    day: String(req.body['memorable-date-day'] || '').trim(),
    month: String(req.body['memorable-date-month'] || '').trim(),
    year: String(req.body['memorable-date-year'] || '').trim(),
    event: String(req.body['memorable-event'] || '').trim(),
    town: String(req.body['memorable-town'] || '').trim()
  }
  const day = Number(securityAnswers.day)
  const month = Number(securityAnswers.month)
  const year = Number(securityAnswers.year)
  const memorableDate = new Date(Date.UTC(year, month - 1, day))
  const validDate = /^\d{1,2}$/.test(securityAnswers.day) &&
    /^\d{1,2}$/.test(securityAnswers.month) &&
    /^\d{4}$/.test(securityAnswers.year) &&
    memorableDate.getUTCFullYear() === year &&
    memorableDate.getUTCMonth() === month - 1 &&
    memorableDate.getUTCDate() === day

  let error
  if (!validDate) {
    error = 'Enter a real date for your memorable date.'
  } else if (!securityAnswers.event) {
    error = 'Enter your memorable event.'
  } else if (!securityAnswers.town) {
    error = 'Enter your memorable town or city.'
  }

  if (error) {
    return res.status(400).render('security-for-account.html', {
      securityAnswers,
      error
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  securityAnswers.monthName = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][month - 1]
  req.session.data.cphUpdates.securityAnswers = securityAnswers
  res.redirect('/country-selected')
})

router.get('/beef-business-purpose', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('beef-business-purpose.html', {
    answer: cphUpdates.beefBusinessPurpose
  })
})

router.post('/beef-business-purpose', function (req, res) {
  const answer = req.body['beef-business-purpose']
  const purposes = ['Bull hirer', 'Dealer', 'Finishing', 'Heifer rearer', 'Suckler', 'Stores']

  if (!purposes.includes(answer)) {
    return res.status(400).render('beef-business-purpose.html', {
      answer,
      error: 'Select the primary business purpose for keeping cattle for beef.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.beefBusinessPurpose = answer
  res.redirect('/cattle-count')
})

router.get('/dairy-business-purpose', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  res.render('dairy-business-purpose.html', {
    answer: cphUpdates.dairyBusinessPurpose
  })
})

router.post('/dairy-business-purpose', function (req, res) {
  const answer = req.body['dairy-business-purpose']
  const purposes = [
    'Bull hirer',
    'Dealer',
    'Domestic',
    'Flying herd',
    'Heifer rearer',
    'Producer',
    'Producer and caterer',
    'Producer and processor',
    'Producer and retailer',
    'Producer and wholesaler'
  ]

  if (!purposes.includes(answer)) {
    return res.status(400).render('dairy-business-purpose.html', {
      answer,
      error: 'Select the primary business purpose for keeping cattle for dairy.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.dairyBusinessPurpose = answer
  res.redirect('/cattle-count')
})

router.get('/country-selected', function (req, res) {
  const cphUpdates = (req.session.data || {}).cphUpdates || {}
  const securityAnswers = cphUpdates.securityAnswers || {}
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  res.render('check-your-answers.html', {
    over18: cphUpdates.over18 || 'yes',
    country: cphUpdates.country,
    livestock: cphUpdates.livestock || [],
    occupancyPeriod: cphUpdates.occupancyPeriod,
    arrivalDate: cphUpdates.arrivalDate,
    businessType: cphUpdates.businessType,
    applicantName: cphUpdates.applicantName,
    phoneNumbers: cphUpdates.phoneNumbers || {},
    emailAddress: cphUpdates.emailAddress,
    homeAddress: cphUpdates.homeAddress || {},
    keepsLivestockAtHome: cphUpdates.keepsLivestockAtHome,
    ownsLand: cphUpdates.ownsLand,
    fieldsCount: cphUpdates.fieldsCount,
    livestockAddress: cphUpdates.livestockAddress || {},
    livestockLocations: cphUpdates.livestockLocations || [],
    tenancyOverOneYear: cphUpdates.tenancyOverOneYear,
    landownerHasCph: cphUpdates.landownerHasCph,
    facilities: cphUpdates.facilities || {},
    addSecondContact: cphUpdates.addSecondContact,
    secondContact: cphUpdates.secondContact || {},
    secondContactAddress: cphUpdates.secondContactAddress || {},
    wantsAdditionalInformation: cphUpdates.wantsAdditionalInformation,
    additionalInformation: cphUpdates.additionalInformation,
    intendsToClaimRpaFunding: cphUpdates.intendsToClaimRpaFunding,
    cattleKeeperContactSameAsApplicant: cphUpdates.cattleKeeperContactSameAsApplicant,
    cattleMainUse: cphUpdates.cattleMainUse,
    beefBusinessPurpose: cphUpdates.beefBusinessPurpose,
    averageCattleCount: cphUpdates.averageCattleCount || (cphUpdates.cattleMainUse === 'Calf rearer' ? cphUpdates.calfRearerCattleCount : ''),
    dairyBusinessPurpose: cphUpdates.dairyBusinessPurpose,
    cattleAlreadyOnSite: cphUpdates.cattleAlreadyOnSite,
    cattleEarTagMethod: cphUpdates.cattleEarTagMethod,
    hasOtherCattleHerds: cphUpdates.hasOtherCattleHerds,
    veterinaryPractice: cphUpdates.veterinaryPractice,
    veterinaryPracticeAddress: cphUpdates.veterinaryPracticeAddress || {},
    tbTestingMonths: cphUpdates.tbTestingMonths || [],
    cattleReportingService: {
      'cts-online': 'CTS Online',
      'farm-software': 'Farm software package',
      none: 'I do not use a reporting service'
    }[cphUpdates.cattleReportingService],
    securityAnswers: {
      ...securityAnswers,
      monthName: securityAnswers.monthName || monthNames[Number(securityAnswers.month) - 1] || ''
    },
    confirmationEmail: cphUpdates.confirmationEmail || '',
    confirmationEmailError: cphUpdates.confirmationEmailError
  })
})

router.post('/country-selected', function (req, res) {
  const confirmationEmail = String(req.body['confirmation-email'] || '').trim()

  if (confirmationEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(confirmationEmail)) {
    req.session.data = req.session.data || {}
    req.session.data.cphUpdates = req.session.data.cphUpdates || {}
    req.session.data.cphUpdates.confirmationEmail = confirmationEmail
    req.session.data.cphUpdates.confirmationEmailError = 'Enter an email address in the correct format.'
    return res.redirect('/country-selected')
  }

  req.session.data = req.session.data || {}
  req.session.data.cphUpdates = req.session.data.cphUpdates || {}
  req.session.data.cphUpdates.confirmationEmail = confirmationEmail
  delete req.session.data.cphUpdates.confirmationEmailError
  res.redirect('/application-submitted')
})

router.get('/application-submitted', function (req, res) {
  res.render('application-submitted.html')
})