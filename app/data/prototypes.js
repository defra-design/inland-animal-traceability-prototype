//
// The prototypes listed on the home page.
//
// status must be one of the keys in `statuses` below. Change it when a
// prototype moves between stages, and add a line to app/data/changes.js.
//
// label is optional text shown after the name, for example 'Bovine Option 2'.
//
// olderVersions lists frozen copies kept from earlier research rounds,
// newest first, for example:
//   { name: 'Version 1', date: '2027-01-31', url: '/bovine-cph-establishment-updates/v1/', note: 'Tested in research round 1' }
// They show on the Older versions page.
//

const statuses = {
  'in-development': { text: 'In development', classes: 'govuk-tag--grey' },
  'ready-for-research': { text: 'Ready for research', classes: 'govuk-tag--green' },
  'not-to-be-tested': { text: 'Not to be tested', classes: 'govuk-tag--red' },
  'in-research': { text: 'In research', classes: 'govuk-tag--blue' },
  paused: { text: 'Paused', classes: 'govuk-tag--yellow' },
  archived: { text: 'Archived', classes: 'govuk-tag--grey' }
}

const prototypes = [
  {
    id: 'bovine-cph-establishment-updates',
    name: 'Update bovine CPH and establishment details',
    label: 'Bovine Option 2',
    url: '/bovine-cph-establishment-updates/',
    description: 'Register an establishment and as an assembly operator for livestock as part of the CPH process.',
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
    label: 'Bovine Option 3',
    url: '/livestock-trader-registration/',
    description: 'Separate assembly operator registration form.',
    status: 'not-to-be-tested',
    olderVersions: []
  },
  {
    id: 'establishment-details',
    name: 'Update establishment details',
    label: 'Grandfathering Approach',
    url: '/establishment-details/',
    description: 'A form for updating information for establishments that already have a CPH number.',
    status: 'ready-for-research',
    olderVersions: []
  }
]

// Where the team records design decisions, for example a site made from
// https://github.com/x-govuk/govuk-design-history-template
// Leave empty until there is one.
const designHistoryUrl = ''

module.exports = { statuses, prototypes, designHistoryUrl }
