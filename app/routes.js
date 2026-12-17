//
// For guidance on how to create routes see:
// https://prototype-kit.service.gov.uk/create-routes/
//

const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()

// Add your routes here

// Each prototype has its own routes file and runs under its own URL prefix.
// See app/lib/mount-prototype.js
require('./routes/bovine-cph-establishment-updates')
require('./routes/porcine-supply-chains-registration')
require('./routes/livestock-trader-registration')

// ----------------------------------------------------------------
// Update establishment details (/establishment-details/)
// ----------------------------------------------------------------

const base = '/establishment-details'

// The order of the establishment questions
const flow = [
  'select-business',
  'select-location',
  'review-location',
  'size',
  'occupancy',
  'purpose',
  'fields',
  'housing',
  'slaughterhouse',
  'milking-parlour',
  'isolation-facility',
  'farm-shop',
  'holiday-lets',
  'badger-sets',
  'open-water',
  'public-access',
  'neighbouring-land',
  'check-answers'
]

// Answers that belong to a single location (cleared when updating another CPH)
const locationAnswers = [
  'location', 'size', 'occupancy', 'purpose', 'fields', 'housing',
  'slaughterhouse', 'milkingParlour', 'isolationFacility', 'farmShop',
  'holidayLets', 'badgerSets', 'openWater', 'publicAccess', 'neighbouringLand'
]

// Start page (old URL) now lives on the GOV.UK landing page
router.get(base + '/start', (req, res) => res.redirect(base + '/'))

// Each question goes to the next one.
// Change links add ?change=true so people come back to check answers.
flow.slice(0, -1).forEach((page, i) => {
  router.post(base + '/' + page, (req, res) => {
    if (req.query.change) return res.redirect(base + '/check-answers')
    res.redirect(base + '/' + flow[i + 1])
  })
})

// Confirm and update: record the CPH as updated
router.post(base + '/check-answers', (req, res) => {
  const data = req.session.data
  data.updatedLocations = data.updatedLocations || []
  if (data.location && !data.updatedLocations.includes(data.location)) {
    data.updatedLocations.push(data.location)
  }
  data.lastUpdatedLocation = data.location
  res.redirect(base + '/confirmation')
})

// Update another CPH: clear this location's answers and pick another
router.get(base + '/update-another', (req, res) => {
  locationAnswers.forEach(key => delete req.session.data[key])
  res.redirect(base + '/select-location')
})
