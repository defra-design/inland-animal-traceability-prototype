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

// Format a YYYY-MM-DD date the GOV.UK way, for example 19 December 2026
addFilter('govukDate', value => {
  const date = new Date(value + 'T00:00:00Z')
  if (isNaN(date)) return value
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
})
