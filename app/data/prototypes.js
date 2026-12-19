//
// The prototypes listed on the home page.
//
// status must be one of the keys in `statuses` below. Change it when a
// prototype moves between stages, and add a line to app/data/changes.js.
//
// olderVersions lists frozen copies kept from earlier research rounds,
// newest first, for example:
//   { name: 'Version 1', date: '2027-01-31', url: '/bovine-cph-establishment-updates/v1/', note: 'Tested in research round 1' }
// They show on the Older versions page.
//

const statuses = {
  'in-development': { text: 'In development', classes: 'govuk-tag--grey' },
  'ready-for-research': { text: 'Ready for research', classes: 'govuk-tag--green' },
  'in-research': { text: 'In research', classes: 'govuk-tag--blue' },
  paused: { text: 'Paused', classes: 'govuk-tag--yellow' },
  archived: { text: 'Archived', classes: 'govuk-tag--grey' }
}

const prototypes = [
  {
    id: 'bovine-cph-establishment-updates',
    name: 'Update bovine CPH and establishment details',
    url: '/bovine-cph-establishment-updates/',
    description: 'Cattle keepers updating their County Parish Holding (CPH) and establishment details.',
    status: 'ready-for-research',
    olderVersions: []
  },
  {
    id: 'porcine-supply-chains-registration',
    name: 'Register a porcine supply chain',
    url: '/porcine-supply-chains-registration/',
    description: 'Registration form for pig supply chains.',
    status: 'ready-for-research',
    olderVersions: []
  },
  {
    id: 'livestock-trader-registration',
    name: 'Register as a livestock trader',
    url: '/livestock-trader-registration/',
    description: 'Registration for livestock traders.',
    status: 'ready-for-research',
    olderVersions: []
  },
  {
    id: 'establishment-details',
    name: 'Update establishment details',
    url: '/establishment-details/',
    description: 'Register an establishment for keeping livestock, or update the details of an establishment that already has a County Parish Holding (CPH) number.',
    status: 'ready-for-research',
    olderVersions: []
  }
]

// Where the team records design decisions, for example a site made from
// https://github.com/x-govuk/govuk-design-history-template
// Leave empty until there is one.
const designHistoryUrl = ''

module.exports = { statuses, prototypes, designHistoryUrl }
