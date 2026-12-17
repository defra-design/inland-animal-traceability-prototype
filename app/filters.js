//
// For guidance on how to create filters see:
// https://prototype-kit.service.gov.uk/filters/
//

const govukPrototypeKit = require('govuk-prototype-kit')
const addFilter = govukPrototypeKit.views.addFilter

// Add your filters here

// Find the first item in a list where item[key] equals value
// Usage: {{ data.locations | findBy('cph', data.location) }}
addFilter('findBy', (list, key, value) => (list || []).find(item => item[key] === value) || {})

// Show answers, or a "Not provided" message when empty
addFilter('orNotProvided', value => (value === undefined || value === null || value === '') ? 'Not provided' : value)

