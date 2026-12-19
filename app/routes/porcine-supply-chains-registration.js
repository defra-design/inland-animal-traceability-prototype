const mountPrototype = require('../lib/mount-prototype')
const router = mountPrototype('/porcine-supply-chains-registration')
const exampleAddresses = [
  'Green Farm, 1 Farm Road, York, YO1 2XX',
  'Meadow Farm, Church Lane, Thirsk, North Yorkshire, YO7 3AB',
  'Willowbank Farm, Mill Lane, Ripon, North Yorkshire, HG4 3QJ'
]
const holdingFields = [
  'cphNumber', 'location', 'correctLocation', 'sameContactDetails',
  'holdingContactDetails', 'holdingUses', 'pigMovements'
]

function formatApplicationDate(applicationDate) {
  return applicationDate
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(applicationDate))
    : 'Not recorded'
}

router.post('/clear-form', function (req, res) {
  req.session.data = {}
  res.redirect('/porcine-supply-chains-registration/')
})

router.get('/are-you-responsible', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}
  res.render('are-you-responsible.html', {
    answer: pigSupplyChain.responsiblePerson
  })
})

router.post('/are-you-responsible', function (req, res) {
  const answer = (req.body || {}).responsiblePerson

  if (answer !== 'yes') {
    return res.status(400).render('are-you-responsible.html', {
      answer,
      error: answer === 'no'
        ? 'You must be the responsible person for this supply chain.'
        : 'Select whether you are the responsible person for this supply chain.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.pigSupplyChain = req.session.data.pigSupplyChain || {}
  req.session.data.pigSupplyChain.responsiblePerson = answer
  res.redirect('/contact-details')
})

router.get('/contact-details', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}
  const applicationReference = req.query.applicationReference
  const application = ((req.session.data || {}).supplyChainApplications || [])
    .find(item => item.reference === applicationReference)

  if (applicationReference && !application) {
    return res.status(404).send('Supply chain application not found.')
  }

  res.render('contact-details.html', {
    contactDetails: application ? application.contactDetails : pigSupplyChain.contactDetails || {},
    applicationReference,
    returnToReview: req.query.returnTo === 'check-answers',
    errors: {},
    errorList: []
  })
})

router.post('/contact-details', function (req, res) {
  const returnToReview = (req.body || {}).returnTo === 'check-answers'
  const applicationReference = (req.body || {}).applicationReference
  const application = ((req.session.data || {}).supplyChainApplications || [])
    .find(item => item.reference === applicationReference)

  if (applicationReference && !application) {
    return res.status(404).send('Supply chain application not found.')
  }
  const contactDetails = {
    fullName: String((req.body || {}).fullName || '').trim(),
    telephoneNumber: String((req.body || {}).telephoneNumber || '').trim(),
    emailAddress: String((req.body || {}).emailAddress || '').trim()
  }
  const errors = {}

  if (!contactDetails.fullName) {
    errors.fullName = 'Enter your full name.'
  }

  if (!contactDetails.telephoneNumber) {
    errors.telephoneNumber = 'Enter your telephone number.'
  }

  if (!contactDetails.emailAddress) {
    errors.emailAddress = 'Enter your email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactDetails.emailAddress)) {
    errors.emailAddress = 'Enter an email address in the correct format, like name@example.com.'
  }

  if (Object.keys(errors).length) {
    const errorList = Object.entries(errors).map(([field, text]) => ({
      text,
      href: `#${field.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`
    }))

    return res.status(400).render('contact-details.html', {
      contactDetails,
      applicationReference,
      returnToReview,
      errors,
      errorList
    })
  }

  if (application) {
    application.contactDetails = contactDetails
    return res.redirect(`/supply-chains/${application.reference}`)
  }

  req.session.data = req.session.data || {}
  req.session.data.pigSupplyChain = req.session.data.pigSupplyChain || {}
  req.session.data.pigSupplyChain.contactDetails = contactDetails
  res.redirect(returnToReview ? '/check-answers' : '/add-holdings')
})

router.get('/cph-number', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (req.query.new === '1') {
    for (const field of holdingFields) delete pigSupplyChain[field]
    delete pigSupplyChain.currentHoldingIndex
    delete pigSupplyChain.returnToReview
    return res.redirect('/cph-number')
  }

  res.render('cph-number.html', {
    cphNumber: pigSupplyChain.cphNumber || ''
  })
})

router.post('/cph-number', function (req, res) {
  const cphNumber = String((req.body || {}).cphNumber || '').trim()

  if (!/^\d{2}\/\d{3}\/\d{4}$/.test(cphNumber)) {
    return res.status(400).render('cph-number.html', {
      cphNumber,
      error: cphNumber
        ? 'Enter a CPH number in the correct format, like 12/345/6789.'
        : 'Enter a CPH number.'
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.pigSupplyChain = req.session.data.pigSupplyChain || {}
  const pigSupplyChain = req.session.data.pigSupplyChain
  pigSupplyChain.exampleLocations = pigSupplyChain.exampleLocations || {
    '12/345/6789': { displayText: exampleAddresses[0] }
  }

  if (!pigSupplyChain.exampleLocations[cphNumber]) {
    const index = Object.keys(pigSupplyChain.exampleLocations).length
    pigSupplyChain.exampleLocations[cphNumber] = {
      displayText: exampleAddresses[index] ||
        `Example Farm ${index + 1}, ${index + 1} Farm Lane, York, YO1 2XX`
    }
  }

  pigSupplyChain.cphNumber = cphNumber
  pigSupplyChain.location = pigSupplyChain.exampleLocations[cphNumber]
  res.redirect('/confirm-location')
})

router.get('/confirm-location', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (!pigSupplyChain.location || !pigSupplyChain.cphNumber) {
    return res.redirect('/cph-number')
  }

  res.render('confirm-location.html', {
    cphNumber: pigSupplyChain.cphNumber,
    location: pigSupplyChain.location
  })
})

router.post('/confirm-location', function (req, res) {
  const answer = (req.body || {}).correctLocation
  const pigSupplyChain = ((req.session.data || {}).pigSupplyChain || {})

  if (answer !== 'yes' && answer !== 'no') {
    return res.status(400).render('confirm-location.html', {
      cphNumber: pigSupplyChain.cphNumber,
      location: pigSupplyChain.location,
      answer,
      error: 'Select whether this is the correct location.'
    })
  }

  req.session.data.pigSupplyChain.correctLocation = answer

  if (answer === 'no') {
    return res.redirect('/cph-number')
  }

  res.redirect('/same-contact-details')
})

router.get('/same-contact-details', function (req, res) {
  const pigSupplyChain = ((req.session.data || {}).pigSupplyChain || {})

  if (pigSupplyChain.correctLocation !== 'yes') {
    return res.redirect('/confirm-location')
  }

  res.render('same-contact-details.html', {
    answer: pigSupplyChain.sameContactDetails
  })
})

router.post('/same-contact-details', function (req, res) {
  const answer = (req.body || {}).sameContactDetails
  const pigSupplyChain = ((req.session.data || {}).pigSupplyChain || {})

  if (answer !== 'yes' && answer !== 'no') {
    return res.status(400).render('same-contact-details.html', {
      answer,
      error: 'Select whether the contact details are the same.'
    })
  }

  req.session.data.pigSupplyChain.sameContactDetails = answer

  if (answer === 'no') {
    return res.redirect('/holding-contact-details')
  }

  res.redirect('/holding-use')
})

router.get('/holding-contact-details', function (req, res) {
  const pigSupplyChain = ((req.session.data || {}).pigSupplyChain || {})

  if (pigSupplyChain.sameContactDetails !== 'no') {
    return res.redirect('/same-contact-details')
  }

  res.render('holding-contact-details.html', {
    contactDetails: pigSupplyChain.holdingContactDetails || {},
    errors: {},
    errorList: []
  })
})

router.post('/holding-contact-details', function (req, res) {
  const contactDetails = {
    fullName: String((req.body || {}).holdingFullName || '').trim(),
    telephoneNumber: String((req.body || {}).holdingTelephoneNumber || '').trim(),
    emailAddress: String((req.body || {}).holdingEmailAddress || '').trim()
  }
  const errors = {}

  if (!contactDetails.fullName) {
    errors.fullName = 'Enter the contact’s full name.'
  }

  if (!contactDetails.telephoneNumber) {
    errors.telephoneNumber = 'Enter the contact’s telephone number.'
  }

  if (!contactDetails.emailAddress) {
    errors.emailAddress = 'Enter the contact’s email address.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactDetails.emailAddress)) {
    errors.emailAddress = 'Enter an email address in the correct format, like name@example.com.'
  }

  if (Object.keys(errors).length) {
    const errorList = Object.entries(errors).map(([field, text]) => ({
      text,
      href: `#holding-${field.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`
    }))

    return res.status(400).render('holding-contact-details.html', {
      contactDetails,
      errors,
      errorList
    })
  }

  req.session.data = req.session.data || {}
  req.session.data.pigSupplyChain = req.session.data.pigSupplyChain || {}
  req.session.data.pigSupplyChain.holdingContactDetails = contactDetails
  res.redirect('/holding-use')
})

router.get('/holding-use', function (req, res) {
  const pigSupplyChain = ((req.session.data || {}).pigSupplyChain || {})

  if (!pigSupplyChain.location) {
    return res.redirect('/cph-number')
  }

  res.render('holding-use.html', {
    selectedUses: pigSupplyChain.holdingUses || [],
    backUrl: pigSupplyChain.sameContactDetails === 'no'
      ? '/holding-contact-details'
      : '/same-contact-details'
  })
})

router.post('/holding-use', function (req, res) {
  const pigSupplyChain = ((req.session.data || {}).pigSupplyChain || {})

  if (!pigSupplyChain.location) {
    return res.redirect('/cph-number')
  }

  const submittedUses = (req.body || {}).holdingUses || []
  const selectedUses = Array.isArray(submittedUses) ? submittedUses : [submittedUses]
  const holdingUses = selectedUses.filter(value => ['breeding', 'rearing', 'finishing'].includes(value))

  if (!holdingUses.length) {
    return res.status(400).render('holding-use.html', {
      selectedUses: [],
      backUrl: pigSupplyChain.sameContactDetails === 'no'
        ? '/holding-contact-details'
        : '/same-contact-details',
      error: 'Select what this holding does as part of the supply chain.'
    })
  }

  pigSupplyChain.holdingUses = holdingUses
  res.redirect('/pig-movements')
})

router.get('/pig-movements', function (req, res) {
  const pigSupplyChain = ((req.session.data || {}).pigSupplyChain || {})

  if (!pigSupplyChain.holdingUses || !pigSupplyChain.holdingUses.length) {
    return res.redirect('/holding-use')
  }

  res.render('pig-movements.html', {
    selectedMovements: pigSupplyChain.pigMovements || []
  })
})

router.post('/pig-movements', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (!pigSupplyChain.location || !pigSupplyChain.holdingUses || !pigSupplyChain.holdingUses.length) {
    return res.redirect('/holding-use')
  }

  const submittedMovements = (req.body || {}).pigMovements || []
  const selectedMovements = Array.isArray(submittedMovements) ? submittedMovements : [submittedMovements]
  const pigMovements = selectedMovements.filter(value => ['arrive', 'leave'].includes(value))

  if (!pigMovements.length) {
    return res.status(400).render('pig-movements.html', {
      selectedMovements: [],
      error: 'Select how pigs move through this holding.'
    })
  }

  pigSupplyChain.pigMovements = pigMovements
  pigSupplyChain.holdings = pigSupplyChain.holdings || []
  const holding = Object.fromEntries(holdingFields.map(field => [field, pigSupplyChain[field]]))

  if (Number.isInteger(pigSupplyChain.currentHoldingIndex)) {
    pigSupplyChain.holdings[pigSupplyChain.currentHoldingIndex] = holding
  } else {
    pigSupplyChain.currentHoldingIndex = pigSupplyChain.holdings.length
    pigSupplyChain.holdings.push(holding)
  }

  const returnToReview = pigSupplyChain.returnToReview
  delete pigSupplyChain.returnToReview
  res.redirect(returnToReview ? '/check-answers' : '/holdings-summary')
})

router.get('/holdings-summary', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (!pigSupplyChain.holdings || !pigSupplyChain.holdings.length) {
    return res.redirect('/cph-number')
  }

  res.render('holdings-summary.html', {
    holdings: pigSupplyChain.holdings,
    contactDetails: pigSupplyChain.contactDetails || {},
    backUrl: Number.isInteger(pigSupplyChain.currentHoldingIndex)
      ? `/holdings/${pigSupplyChain.currentHoldingIndex}/change/pig-movements`
      : '/cph-number'
  })
})

router.get('/holdings/:index/change/:page', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}
  const index = Number(req.params.index)
  const pages = ['cph-number', 'confirm-location', 'same-contact-details', 'holding-use', 'pig-movements']
  const holding = (pigSupplyChain.holdings || [])[index]

  if (!Number.isInteger(index) || !holding || !pages.includes(req.params.page)) {
    return res.status(404).send('Holding or change page not found.')
  }

  for (const field of holdingFields) delete pigSupplyChain[field]
  Object.assign(pigSupplyChain, holding)
  pigSupplyChain.currentHoldingIndex = index
  pigSupplyChain.returnToReview = req.query.returnTo === 'check-answers'
  res.redirect(`/${req.params.page}`)
})

router.get('/check-answers', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (!pigSupplyChain.holdings || !pigSupplyChain.holdings.length) {
    return res.redirect('/cph-number')
  }

  if (!pigSupplyChain.contactDetails) {
    return res.redirect('/contact-details?returnTo=check-answers')
  }

  res.render('check-answers.html', {
    holdings: pigSupplyChain.holdings,
    contactDetails: pigSupplyChain.contactDetails
  })
})

router.post('/submit-registration', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (!pigSupplyChain.holdings || !pigSupplyChain.holdings.length || !pigSupplyChain.contactDetails) {
    return res.redirect('/check-answers')
  }

  if (!pigSupplyChain.submission) {
    req.session.data.supplyChainApplications = req.session.data.supplyChainApplications || []
    pigSupplyChain.submission = {
      reference: `PSC-${String(1245 + req.session.data.supplyChainApplications.length).padStart(6, '0')}`,
      emailAddress: pigSupplyChain.contactDetails.emailAddress,
      applicationDate: new Date().toISOString()
    }
    req.session.data.supplyChainApplications.push({
      ...pigSupplyChain.submission,
      contactDetails: { ...pigSupplyChain.contactDetails },
      holdings: JSON.parse(JSON.stringify(pigSupplyChain.holdings))
    })
  }

  res.redirect('/submission-complete')
})

router.get('/submission-complete', function (req, res) {
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (!pigSupplyChain.submission) {
    return res.redirect('/check-answers')
  }

  res.render('submission-complete.html', {
    submission: pigSupplyChain.submission
  })
})

router.get('/supply-chains', function (req, res) {
  const applications = (req.session.data || {}).supplyChainApplications || []
  const pigSupplyChain = (req.session.data || {}).pigSupplyChain || {}

  if (pigSupplyChain.submission && !applications.some(application => application.reference === pigSupplyChain.submission.reference)) {
    applications.push({
      ...pigSupplyChain.submission,
      contactDetails: { ...pigSupplyChain.contactDetails },
      holdings: JSON.parse(JSON.stringify(pigSupplyChain.holdings))
    })
    req.session.data.supplyChainApplications = applications
  }

  res.render('supply-chains.html', {
    applications: applications.map(application => ({
      ...application,
      dateLabel: formatApplicationDate(application.applicationDate)
    })),
    userName: applications.length ? applications[applications.length - 1].contactDetails.fullName : undefined
  })
})

router.post('/supply-chains/new', function (req, res) {
  delete req.session.data.pigSupplyChain
  res.redirect('/porcine-supply-chains-registration/')
})

router.get('/supply-chains/:reference', function (req, res) {
  const application = ((req.session.data || {}).supplyChainApplications || [])
    .find(application => application.reference === req.params.reference)

  if (!application) {
    return res.status(404).send('Supply chain application not found.')
  }

  res.render('supply-chain-details.html', {
    application,
    dateLabel: formatApplicationDate(application.applicationDate),
    holdings: application.holdings,
    contactDetails: application.contactDetails,
    userName: application.contactDetails.fullName
  })
})
