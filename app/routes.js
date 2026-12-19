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
