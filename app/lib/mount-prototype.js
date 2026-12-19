//
// Mounts a prototype that was built as its own Prototype Kit app under a
// URL prefix, for example /livestock-trader-registration.
//
// Each prototype keeps its views in app/views/<prefix>/ and writes links,
// form actions, redirects and render calls as if it were at the root of the
// site ("/check-answers", res.render('check-answers.html')). This router adds
// the prefix to all of them, so the prototypes can keep being edited the same
// way they were before they were combined.
//
// A link or redirect to exactly "/" is left alone, so the GOV.UK header link
// still goes back to the home page that lists every prototype. Links to the
// site-wide pages in SKIP, such as /change-log, are left alone too.
//

const govukPrototypeKit = require('govuk-prototype-kit')

// Site-wide paths that stay as they are
const SKIP = ['public/', 'manage-prototype', 'plugin-assets/', 'assets/', 'change-log']

function mountPrototype (prefix) {
  const name = prefix.replace(/^\/|\/$/g, '')
  const base = '/' + name

  function prefixUrl (url) {
    if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) return url
    if (url === '/' || url === base || url.startsWith(base + '/') || url.startsWith(base + '?')) return url
    if (SKIP.some(skip => url.startsWith('/' + skip))) return url
    return base + url
  }

  function prefixHtml (html) {
    return html.replace(/(\s(?:href|action|formaction)=)(["'])(\/[^"']*)\2/g,
      (match, attr, quote, url) => attr + quote + prefixUrl(url) + quote)
  }

  function prefixView (view) {
    const clean = String(view).replace(/^\//, '')
    return clean.startsWith(name + '/') ? clean : name + '/' + clean
  }

  const router = govukPrototypeKit.requests.setupRouter(base)

  router.use(function (req, res, next) {
    const redirect = res.redirect.bind(res)
    res.redirect = function (status, url) {
      if (url === undefined) return redirect(prefixUrl(status))
      return redirect(status, prefixUrl(url))
    }

    const render = res.render.bind(res)
    res.render = function (view, options, callback) {
      if (typeof options === 'function') {
        callback = options
        options = {}
      }
      render(prefixView(view), options || {}, function (error, html) {
        if (!error) html = prefixHtml(html)
        if (callback) return callback(error, html)
        if (error) return req.next(error)
        res.send(html)
      })
    }

    next()
  })

  return router
}

module.exports = mountPrototype
