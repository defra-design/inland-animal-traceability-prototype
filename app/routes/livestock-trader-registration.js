const mountPrototype = require('../lib/mount-prototype')
const router = mountPrototype('/livestock-trader-registration')

function livestockTraderData (req) {
  req.session.data = req.session.data || {}
  req.session.data.livestockTrader = req.session.data.livestockTrader || {}
  return req.session.data.livestockTrader
}

router.get('/', function (req, res) {
  res.redirect('/livestock-trader')
})

router.get('/livestock-trader', function (req, res) {
  res.render('livestock-trader.html')
})

router.get('/livestock-trader/start', function (req, res) {
  req.session.data = req.session.data || {}
  delete req.session.data.livestockTrader
  req.session.data.livestockTrader = { type: 'individual' }
  res.redirect('/livestock-trader/contact-details')
})

router.get('/livestock-trader/type', function (req, res) {
  res.render('livestock-trader-type.html', { registration: livestockTraderData(req) })
})

router.post('/livestock-trader/type', function (req, res) {
  const registration = livestockTraderData(req)
  registration.type = req.body['registration-type']
  res.redirect(registration.type === 'business' ? '/livestock-trader/business-details' : '/livestock-trader/livestock')
})

router.get('/livestock-trader/contact-details', function (req, res) {
  res.render('livestock-trader-contact-details.html', { registration: livestockTraderData(req) })
})

router.post('/livestock-trader/contact-details', function (req, res) {
  const registration = livestockTraderData(req)
  registration.contact = {
    fullName: req.body['full-name'],
    phoneNumber: req.body['phone-number'],
    emailAddress: req.body['email-address']
  }
  res.redirect('/livestock-trader/address')
})

router.get('/livestock-trader/address', function (req, res) {
  res.render('livestock-trader-address.html', { registration: livestockTraderData(req) })
})

router.post('/livestock-trader/address', function (req, res) {
  const registration = livestockTraderData(req)
  registration.address = {
    line1: req.body['address-line-1'],
    line2: req.body['address-line-2'],
    town: req.body['town-or-city'],
    county: req.body.county,
    postcode: req.body.postcode
  }
  res.redirect('/livestock-trader/type')
})

router.get('/livestock-trader/business-details', function (req, res) {
  res.render('livestock-trader-business-details.html', { registration: livestockTraderData(req) })
})

router.post('/livestock-trader/business-details', function (req, res) {
  const registration = livestockTraderData(req)
  registration.business = {
    name: req.body['business-name']
  }
  res.redirect('/livestock-trader/business-address')
})

router.get('/livestock-trader/business-address', function (req, res) {
  res.render('livestock-trader-business-address.html', { registration: livestockTraderData(req) })
})

router.post('/livestock-trader/business-address', function (req, res) {
  const registration = livestockTraderData(req)
  registration.businessAddress = {
    line1: req.body['address-line-1'],
    line2: req.body['address-line-2'],
    town: req.body['town-or-city'],
    county: req.body.county,
    postcode: req.body.postcode
  }
  res.redirect('/livestock-trader/livestock')
})

router.get('/livestock-trader/livestock', function (req, res) {
  res.render('livestock-trader-livestock.html', { registration: livestockTraderData(req) })
})

router.post('/livestock-trader/livestock', function (req, res) {
  const registration = livestockTraderData(req)
  const species = req.body.species || []
  registration.species = (Array.isArray(species) ? species : [species])
    .filter(item => item !== '_unchecked')
  res.redirect('/livestock-trader/review')
})

router.get('/livestock-trader/review', function (req, res) {
  res.render('livestock-trader-review.html', { registration: livestockTraderData(req) })
})

router.post('/livestock-trader/review', function (req, res) {
  res.redirect('/livestock-trader/complete')
})

router.get('/livestock-trader/complete', function (req, res) {
  res.render('livestock-trader-complete.html')
})
