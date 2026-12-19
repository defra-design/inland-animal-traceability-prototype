# inland-animal-traceability-prototype
Prototypes for inland animal traceability, built with the [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk/). The home page links to each one.

| Prototype | URL | Views | Routes |
| --- | --- | --- | --- |
| Bovine CPH and establishment updates | `/bovine-cph-establishment-updates/` | `app/views/bovine-cph-establishment-updates/` | `app/routes/bovine-cph-establishment-updates.js` |
| Porcine supply chain registration | `/porcine-supply-chains-registration/` | `app/views/porcine-supply-chains-registration/` | `app/routes/porcine-supply-chains-registration.js` |
| Livestock trader registration | `/livestock-trader-registration/` | `app/views/livestock-trader-registration/` | `app/routes/livestock-trader-registration.js` |

Each prototype started as its own repository. Inside its folder you can keep writing links, form actions, redirects and `res.render` calls as if the prototype were at the root of the site (for example `href="/check-answers"`). `app/lib/mount-prototype.js` adds the folder's URL prefix for you. A link to exactly `/` goes to the home page that lists every prototype.

To add another prototype: copy its `app/views` into `app/views/<name>/`, its `app/routes.js` into `app/routes/<name>.js` (swap `setupRouter()` for `mountPrototype('/<name>')`), require it from `app/routes.js`, point its templates at `<name>/layouts/main.html`, and add a link on `app/views/index.html`.

Run it locally with `npm run dev`.

## Change log and prototype status

- `app/data/prototypes.js` lists the prototypes on the home page, with a status for each (In development, Ready for research, In research, Paused, Archived), any older versions (shown at `/older-versions`) and an optional design history link.
- `app/data/changes.js` is the change log. Add an entry at the top whenever you change a prototype: the date, which prototype, what changed and why. It shows at `/change-log` and at the bottom of each prototype's start page. "Last updated" on the home page comes from the latest entry for each prototype.
