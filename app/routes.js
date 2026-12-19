//
// For guidance on how to create routes see:
// https://prototype-kit.service.gov.uk/create-routes/
//

const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()

// Add your routes here

// Prototype list, statuses and change log, for the home page, the change
// log page and each prototype's start page.
// Edit app/data/prototypes.js and app/data/changes.js to update them.
const { statuses, prototypes, designHistoryUrl } = require('./data/prototypes')
const changes = require('./data/changes')
  .slice()
  .sort((a, b) => b.date.localeCompare(a.date))

const prototypeNames = Object.fromEntries(prototypes.map(p => [p.id, p.name]))

router.use(function (req, res, next) {
  res.locals.prototypeStatuses = statuses
  res.locals.prototypes = prototypes.map(p => {
    const own = changes.filter(c => c.prototype === p.id)
    return { ...p, changes: own, lastUpdated: own.length ? own[0].date : null }
  })
  res.locals.prototypeChanges = changes.map(c => ({ ...c, prototypeName: prototypeNames[c.prototype] || 'All prototypes' }))
  res.locals.recentPrototypeChanges = res.locals.prototypeChanges.slice(0, 5)
  res.locals.designHistoryUrl = designHistoryUrl
  next()
})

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
