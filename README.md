# Carlos Higareda: Video Portfolio

A one-page portfolio site. Everything you see on the page comes from one file:
**`videos.json`**. You never need to touch the other files.

```
portfolio/
  videos.json      <- the only file you edit
  index.html       page layout
  css/style.css    colors and fonts
  js/app.js        builds the page from videos.json
  .nojekyll        tells GitHub Pages to serve the files as they are
```

---

## Editing videos.json: the rules

`videos.json` is a plain text file. Open it with **TextEdit** (Format menu, then
"Make Plain Text") or any code editor. It is strict about punctuation:

- Every piece of text sits inside straight double quotes: `"like this"`.
- Items in a list are separated by commas.
- **No comma after the last item** in a list.

If the page ever shows "Could not read videos.json", you broke one of those
rules. Paste the whole file into <https://jsonlint.com> and it will point at the
line.

---

## Getting a YouTube ID

1. Upload the video to YouTube and set **Visibility** to **Unlisted**.
2. Copy its link, for example `https://youtu.be/dQw4w9WgXcQ` or
   `https://www.youtube.com/watch?v=dQw4w9WgXcQ`.
3. The ID is the 11 characters at the end: `dQw4w9WgXcQ`.
   (For Shorts, `youtube.com/shorts/ABCDEFGHIJK`, the ID is the part after `/shorts/`.)

Anywhere `videos.json` says `PASTE_YOUTUBE_ID_HERE`, replace those words with
an ID. Until you do, that card shows a "Placeholder" tile.

---

## Add a video

Inside the `"videos"` list, copy an existing block and change it:

```json
{
  "youtubeId": "dQw4w9WgXcQ",
  "title": "Spray America RV Roof Ad",
  "role": "Shot and edited",
  "category": "Commercial and Ads"
},
```

- `role`: write "Shot", "Edited", or "Shot and edited".
- `category`: must match one of the names in `"categories"` **exactly**.
- Optional: add `"vertical": true` for 9:16 reels and Shorts, so the player
  opens tall instead of wide.
- Optional: add `"thumbnail": "images/my-cover.jpg"` to use your own cover image
  instead of YouTube's (put the image in an `images` folder).

Videos show up in the same order they appear in the file, so put your best work
first.

## Remove a video

Delete its whole block, from `{` to `},`. Check that the block just before the
closing `]` has no comma after it.

To hide a video without deleting it, add `"hidden": true` to its block.

---

## Add, rename, or remove a category

Edit the `"categories"` list:

```json
"categories": [
  "Commercial and Ads",
  "Social Media Reels",
  "Events: Weddings and XVs",
  "Real Estate",
  "Automotive",
  "Music Videos"
],
```

- The filter buttons appear in this order.
- A category only gets a button once at least one video uses it.
- If you rename a category, also update the `"category"` on every video in it.

---

## Change the featured reel

The big video at the top is your highlight reel, `media/sizzle.mp4`. It plays
silently on a loop as soon as the page opens, with buttons for sound and pause.
It lives on the site itself (no YouTube), so keep it small: about 20 seconds,
720x1280, under 10 MB.

To swap in a new reel, replace `media/sizzle.mp4` (and `media/sizzle-poster.jpg`,
the still shown while it loads) with new files of the same names. The block in
`videos.json` looks like this:

```json
"featured": {
  "video": "media/sizzle.mp4",
  "poster": "media/sizzle-poster.jpg",
  "vertical": true,
  "youtubeId": "",
  "title": "2026 Highlight Reel",
  "role": "Shot and edited"
},
```

To use a YouTube video instead (click to play, 16:9), set `"video": ""`, put the
ID in `"youtubeId"`, and set `"vertical": false`.

The reel is built by `~/Documents/portfolio-sizzle/build.py` (Deep Cuts by
Philip Ayers, category labels, 16 shots). Ask Claude to rebuild it when you have
new work.

## Change your info, About text, skills, or gear

All of it is in the `"profile"` block at the top. To add Instagram later, put
your handle in `"instagram": "yourhandle"` and a link appears under Contact.
Leave it as `""` to hide it.

## Change your photo

Your headshot is `images/headshot.jpg`. To swap it, replace that file with a
new one using the same name (a portrait around 800 to 1000 pixels tall loads
fast). To remove the photo, set `"photo": ""` in the `"profile"` block.

## Change the accent color

Open `css/style.css` and change `--accent: #2ec4b6;` on line 7 to any hex color.

---

## Preview on your Mac before publishing

The page reads `videos.json`, which browsers block when you double click
`index.html`. Run a tiny local server instead:

1. Open the **Terminal** app.
2. Paste this and press Return:
   ```bash
   cd ~/Documents/portfolio && python3 -m http.server 8090
   ```
3. Open <http://localhost:8090> in your browser.
4. When you are done, go back to Terminal and press **Control + C**.

---

## Publish on GitHub Pages (free), first time

You only do this once. No coding, everything happens in the browser.

### 1. Create a GitHub account
1. Go to <https://github.com/signup>.
2. Enter your email, a password, and a **username**. Pick it carefully: your
   site address will be `https://USERNAME.github.io`. Something like
   `carloshigareda` works well.
3. Verify your email when GitHub asks.

### 2. Create the repository (the folder that holds your site)
1. Signed in, click the **+** at the top right, then **New repository**.
2. **Repository name**: type exactly `USERNAME.github.io`, using your real
   username. Example: `carloshigareda.github.io`.
   Naming it this way makes the site live at the short address
   `https://carloshigareda.github.io`.
3. Set it to **Public** (GitHub Pages is free for public repositories).
4. Leave everything else as is and click **Create repository**.

### 3. Upload your files
1. On the new, empty repository page, click the link **uploading an existing file**.
2. Open Finder, go to `Documents/portfolio`, and press **Command + Shift + .**
   (period) so the hidden `.nojekyll` file shows up.
3. Select everything inside the folder (`index.html`, `videos.json`,
   `README.md`, `.nojekyll`, and the `css` and `js` folders) and drag it all
   onto the GitHub upload area. Drag the files, not the `portfolio` folder itself.
4. Wait until every file is listed, then click **Commit changes** at the bottom.

### 4. Turn on GitHub Pages
1. In the repository, click **Settings** (top bar), then **Pages** (left side).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to **main** and the folder to **/ (root)**, then click **Save**.
4. Wait about one to two minutes and refresh. A box at the top shows
   "Your site is live at https://USERNAME.github.io". Open it on your phone too.

That link is what you send with job applications.

---

## Publish updates later

Most updates are just a change to `videos.json`, and you can do that right on GitHub:

1. Go to your repository on github.com and click **videos.json**.
2. Click the **pencil icon** (Edit this file).
3. Make your change, then click **Commit changes**, then **Commit changes** again.
4. The live site updates in about a minute. If you don't see it, refresh with
   **Command + Shift + R**.

To replace any other file (for example after changing the CSS): open the
repository, click **Add file**, then **Upload files**, drag in the new version,
and commit. Uploading a file with the same name replaces the old one.

Tip: GitHub keeps every version. If an edit breaks something, click the file,
then **History**, to see and copy back an older version.
