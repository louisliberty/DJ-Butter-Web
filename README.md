# DJ Butter website

The official site for DJ Butter (Barry Yett II), Detroit DJ, producer and CEO of Crazy Noise Productions.

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. No build step.

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole site |
| `css/style.css` | Colors, fonts and layout |
| `js/main.js` | Phone menu, builds The Crates from the release data, opens players, copy-address button |
| `data/releases.json` | **The 9 featured releases**: titles, years, descriptions, covers, tracklists, credits and links |
| `images/covers/` | Album and mixtape cover art |
| `images/share.jpg` | Picture shown when the link is shared in texts and social posts |
| `favicon.ico`, `images/*icon*.png` | Crazy Noise Productions logo for browser tabs and phone home screens |
| `404.html` | "This record skipped" page for broken links |
| `robots.txt`, `sitemap.xml` | Help search engines find the site |

## When the custom domain is connected

Replace `https://louisliberty.github.io/DJ-Butter-Web/` with the new address in:
`index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt` and `sitemap.xml`.

## Updating a release

Everything in The Crates comes from `data/releases.json`. Edit one release's line and the card updates itself.

- **Add a Bandcamp player:** paste the album page URL into `bandcamp`, and the number after `album=` from Bandcamp's
  Share/Embed code into `bandcampAlbumId`. The card's button switches from "Coming soon" to "Listen / Buy".
- **Add a Mixcloud player:** paste the mix URL into `mixcloud`.
- **Add a cover:** put the image in `images/covers/` and set `cover` to its path, like `images/covers/detroit-demo.jpg`.
- **Add a tracklist:** fill `tracklist` with one line per track.

Any release can be linked directly: `/#kill-the-dj` opens that card's liner notes.
