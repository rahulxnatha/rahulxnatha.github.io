# Rahul Natha’s website

[Open the live site](https://rahulxnatha.github.io/) · [GitHub Pages deployments](https://github.com/rahulxnatha/rahulxnatha.github.io/actions)

This repository is the source for Rahul Natha’s personal website: an engineering portfolio and CV, German learning tools, and a collection of browser-based project demos. GitHub Pages serves the HTML, CSS, JavaScript, and static assets. Pages that load external data still depend on those services at runtime.

## Site map

| Area | Open | Source |
| --- | --- | --- |
| Portfolio and project overview | [Home](https://rahulxnatha.github.io/) | [`index.html`](index.html) |
| CV | [Current CV link](https://rahulxnatha.github.io/resume.html) | [`resume.html`](resume.html), [`cv.html`](cv.html) |
| DOCS access and viewer | [DOCS](https://rahulxnatha.github.io/docs/) | [`docs/index.html`](docs/index.html), [`docs/view.html`](docs/view.html) |
| German nouns | [Nomen](https://rahulxnatha.github.io/docs/de/nomen/) · [Nomen Beta](https://rahulxnatha.github.io/docs/de/beta/nomen/) | [`docs/de/nomen/`](docs/de/nomen/), [`docs/de/beta/nomen/`](docs/de/beta/nomen/) |
| German verbs | [Verben](https://rahulxnatha.github.io/docs/de/verben/) | [`docs/de/verben/`](docs/de/verben/) |
| German practice | [Minitests](https://rahulxnatha.github.io/docs/de/mock/) · [A2 speaking](https://rahulxnatha.github.io/practice/a2-speaking/) · [Doghouse game](https://rahulxnatha.github.io/docs/de/game/puppy.html) | [`docs/de/mock/`](docs/de/mock/), [`practice/a2-speaking/`](practice/a2-speaking/), [`puppy.html`](docs/de/game/puppy.html) |
| Engineering demos | [Torsion spring solver](https://rahulxnatha.github.io/design-automation.html) · [3D viewer](https://rahulxnatha.github.io/portfolio/viewer.html) | [`design-automation.html`](design-automation.html), [`portfolio/`](portfolio/) |

Shared site assets live in [`assets/`](assets/), including favicons and the homepage share image. The root [`404.html`](404.html) is the custom not-found page. Other HTML files and versioned folders include older snapshots, prototypes, and compatibility redirects. A similar name alone does not make a route safe to delete.

## Preview locally

Requires Git, Python 3, and a browser. There is no npm install or frontend build step in this repository.

```sh
git clone https://github.com/rahulxnatha/rahulxnatha.github.io.git
cd rahulxnatha.github.io
python -m http.server 8000
```

Open <http://localhost:8000/>. On Windows, if `python` is not recognized, try `py -3 -m http.server 8000`. Run the server from the repository root so paths such as `/assets/` and `/docs/` resolve correctly. Do not open the pages as `file://` URLs; browser fetches and JavaScript modules may not behave the same way. This preview does not emulate GitHub Pages’ extensionless URLs or custom 404 handling.

## Data and services

- **Portfolio:** The homepage requests data from Google Apps Script and uses Google Drive links for some documents and previews. Editing the HTML changes the interface; changing data managed outside the repository is a separate step.
- **DOCS:** The access and viewer pages call an Apps Script backend. Nomen and Verben also fetch data at runtime. DOCS access is browser-specific; an existing license on the production site may not carry over to `localhost`.
- **Demos:** Some pages load third-party libraries from a CDN. The A2 speaking page uses the browser’s installed speech voices.
- **Public repository:** Keep credentials, private files, and real access tokens out of commits and README examples. Test access only with an authorized account or a test license.

## Updating and publishing

1. Edit the source listed in the site map rather than an older copy. **Nomen Beta shares `nouns.css` and `nouns.js` with stable Nomen**: a change to either shared file needs checking on both pages. Beta-only HTML changes belong in the beta entry page.
2. Preview the affected pages at desktop and phone widths. Open at least one deep link directly, check for failed requests in the browser console, and check loading or access states if the page depends on Apps Script.
3. Review the diff and merge into `master`, the default branch. GitHub Pages handles deployment; check [Actions](https://github.com/rahulxnatha/rahulxnatha.github.io/actions) for the Pages build and deployment, then open the changed live URL.
4. Before retiring a public URL, replace internal references and check shared links, bookmarks, and destinations configured in Apps Script or Sheets. Keep a redirect if people still use the old address.

For publishing configuration, see [Settings → Pages](https://github.com/rahulxnatha/rahulxnatha.github.io/settings/pages) and [GitHub’s publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
