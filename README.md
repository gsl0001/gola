# Gola — site

The help and landing page for **Gola**, a radial launcher for Windows 10 and 11.

Live at **https://gsl0001.github.io/gola/** — GitHub Pages, serving `main` at root.

One static page. No generator and no build step:

```
index.html    the page
day.css       the styles of index.html
styles.css    the styles of mac/ (the earlier dark design)
try.js        the wheel you can hold on the page, and the theme picker
keys.js       the feature list on phones, and the pause button of the looping picture
source.js     Store links with the visitor's source, and the send-to-PC buttons
assets/day/   pictures for index.html, all from Gola's own renders and recordings
assets/       v107, v109 and v113 belong to earlier versions; v107 also holds og.jpg
```

The only external request is the Google Fonts stylesheet for Archivo (variable width). It
falls back to Segoe UI Variable, which Windows visitors already have.

Open `index.html` in a browser to work on it. Anything pushed to `main` is live in a minute or so.

Clips are versioned by filename (`window-fanout-2.mp4`). GitHub Pages gives no control over
cache headers, so a corrected clip must get a new name — overwriting one in place leaves every
returning visitor on the old file.

## Before merging to main (Mac page)

`mac/index.html` ships with `STRIPE_PAYMENT_LINK` as the Buy button's href until the
Stripe Payment Link exists. Run `node check-placeholders.js` before every merge to `main`:
it exits 1 while the placeholder is still there.

## Contact

Questions or bugs: <gsl456789@gmail.com> ·
[Privacy policy](https://gist.github.com/gsl0001/0c2ba872f82c192507a5e0ded852b368)
