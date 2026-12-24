# bayliebuffel.com

A static site with no build step. Edit `index.html`, `style.css` and `script.js`.

After changing `style.css` or `script.js`, raise the `?v=` number on both links in
`index.html`. Otherwise browsers can mix the new page with their old saved copies.

The previous music site is kept in `_backup/music-site/`. GitHub Pages doesn't publish
folders that start with an underscore. To bring it back, copy its `index.html` over the
one in this folder.
