# Roku Link

Stream from an Android phone (or any phone) to a Roku **without casting, without an app, without ads.**

Roku doesn't speak Google Cast, and Pixels don't speak Miracast, so the usual "cast to Roku" apps work by screen-recording your phone and re-streaming it, badly. Roku Link skips all that: a tiny channel you install on the Roku plays streams directly, and a web page on your phone tells it what to play. Your phone can go to sleep while the Roku pulls the video itself.

**What it plays**

- **Vault** — public-domain films, classic cartoons, serials and old TV from the Internet Archive, browsable by shelf or search
- **Live TV** — the public iptv-org channel lists (classic, movies, animation, kids, news, by country…)
- **URL** — any direct stream link: `.m3u8`, `.mp4`, `.mp3`, Internet Archive downloads
- **Books** — free LibriVox audiobooks and old radio dramas, chapter by chapter; the Roku keeps your place
- **Cartoons** — Petunia and Atticus from [Petunia's Peculiarium](https://petuniaspeculiarium.com/tv.html), on a little stage
- **Games** — the Game Room: thirty games on the TV, sorted by kind (cards, tabletop, puzzles, trivia, action). Most have no clock, and the phone shows every move as a big button, with your phone or the Roku remote as the controller (press OK on the idle channel to open it)
- **Accessibility** — bigger text and buttons, high contrast, more space, double-tap filtering, less movement (the Aa button). Games open a full-screen controller that can't scroll. On the TV: game speed, clocks off, bigger words, captions
- **Fortune** — Madame Verdigris, a clockwork doll in a glass case: fortunes, a full 78-card tarot with nine spreads (or make your own), astrology from the real sky (with your own birth chart if you give her your birth details), and conversation. She works by herself; with your own Claude API key (kept in your phone's browser, never in this repo) she can hold a real conversation
- **Scanner** — random finds: numbers stations, world radio, TV from elsewhere, strange films and recordings
- **Web** — open sites like webshare.tv in the Android app and send their video to the TV
- **Home** — favorites, now playing, a sleep timer, and the screen shown while audio plays (fireside, dial glow, radio)
- **Remote** — basic Roku remote keys

**A note on the live stations:** they're real broadcasters and nobody here controls what they play. Records and radio dramas from the 1900s–1940s can carry the racism and other prejudices of their time. Petunia's Pirate Radio is hand-curated; the station list is not.

It can't play DRM services (Netflix, Max, Disney+…). Nothing can, except their own Roku apps.

**Two ways to use the phone page**

| | Hosted page | Page on the Roku |
|---|---|---|
| Address | `https://faemayhem.github.io/roku-link/` | `http://ROKU_IP:8765` |
| Needs | Roku IP typed once; allow "local network" when Chrome asks | Roku Link channel already open on the TV |
| Can launch the channel itself | yes | no |

Both are the same page. Start with the hosted one; if your browser refuses to let it reach the Roku, use the one the Roku serves.

---

## The Android app (optional)

Download [`roku-link.apk`](https://github.com/FaeMayhem/roku-link/releases/latest/download/roku-link.apk) on your phone and open it. Android will ask you to allow installs from your browser. The app shows the same page, plus a mini browser: start a video on a site and tap **Play on TV**. Locked (DRM) services won't work. GitHub builds it from the `android/` folder.

To move your favorites from Chrome into the app, install the app first, then in Chrome tap **Setup → Send my lists** and choose **Roku Link** from the menu. You can share any web page to the app the same way.

---

## The Game Room on your phone

All the games also run by themselves at **https://faemayhem.github.io/roku-link/gameroom/**. Open it in Chrome and choose **Install**. It keeps everything on the phone, so it plays with no signal.

It is made from the channel's own BrightScript: `node phone/build.js` translates every game into `docs/gameroom/`. Run it after changing or adding a game. How a finger plays each one is in `phone/touch.js`.

## Setup (once, about 10 minutes)

You need: a Roku on the same Wi-Fi as your phone, the Roku mobile app (or physical remote), and Chrome.

### 1. Find the Roku's IP address

On the TV: **Settings → Network → About**. Note the IP address, e.g. `192.168.1.229`.

### 2. Turn on Developer Mode

The Roku needs this to accept a sideloaded channel. It's a hidden button sequence on the remote:

> Home, Home, Home, Up, Up, Right, Left, Right, Left, Right

A "Developer Settings" screen appears. Choose **Enable installer and restart**, accept the agreement, and set a password. The Roku reboots.

**Using the Roku app's on-screen remote?** The sequence can be fussy there. Alternative: open the hosted page above, go to Setup, enter the IP, and use the Remote tab's keys — or open Chrome to `http://ROKU_IP:8060/query/device-info` to confirm the phone can see the Roku at all (you should get a page of XML).

### 3. Install the channel

1. Download **`roku-link-channel.zip`** from this repo (don't unzip it).
2. In Chrome, go to `http://ROKU_IP` (your Roku's IP, no port). Log in: username `rokudev`, password the one you set.
3. **Upload** → choose the zip → **Install**. Ignore "Convert to squashfs".
4. The TV shows *Roku Link — on your phone, open http://ROKU_IP:8765*.

### 4. Open the page

- **Hosted:** go to `https://faemayhem.github.io/roku-link/`, open **Setup**, enter the IP, Save. Chrome asks whether the page may access your local network — allow it. Tap **Open Roku Link on the TV**, then pick something in Vault. Add the page to your home screen.
- **On the Roku:** with the channel open on the TV, go to `http://ROKU_IP:8765` and bookmark it.

---

## Troubleshooting

- **"Could not reach the Roku"** — phone and Roku must be on the same Wi-Fi (not a guest network). Try `http://ROKU_IP:8060/query/device-info` in Chrome: XML means the network is fine.
- **Chrome bounces `file://` or blocks the page** — don't open the page from a downloaded file; use the hosted address or the one the Roku serves.
- **Spinner, then nothing** — that stream didn't work. The TV prints the Roku's error code. Public live streams come and go; Internet Archive MP4s are reliable.
- **Developer mode sequence does nothing** — type it faster, use the D-pad buttons rather than swipe mode, or send the keys from the page's Remote tab.
- **The Roku app warns about "developer mode"** — that's normal; it only means sideloading is allowed.

## Repo layout

- `channel/` — the Roku channel (BrightScript/SceneGraph). `web/index.html` is the page the Roku serves on port 8765; `components/WebServer.xml` is the little HTTP server behind it.
- `docs/index.html` — the hosted page (GitHub Pages).
- `build.sh` — zips `channel/` into `roku-link-channel.zip`.

## Credits

Content comes from the [Internet Archive](https://archive.org) and the [iptv-org](https://github.com/iptv-org/iptv) public lists. Roku Link doesn't host or own any of it.
