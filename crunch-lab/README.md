# The Crunch Lab website

A one-page site for the Crunch Lab dessert truck, built from the Canva mockup. Plain HTML, CSS and JavaScript: no installs, no build step.

## Folder layout

```
crunch-lab/
├── index.html      ← all the page content
├── css/style.css   ← all the styling (colours are at the top)
├── js/main.js      ← menu toggle, animations, live open/closed badge
└── images/         ← logos (add your photos and video here too)
```

## How to run it

**Easiest:** double-click `index.html` to open it in your browser.

**Better (works like a real website):** in VS Code, install the **Live Server** extension, right-click `index.html`, then pick **Open with Live Server**. The page reloads every time you save.

Or from a terminal inside the `crunch-lab` folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Things to swap in

| What | Where |
|---|---|
| Hero video | Save it as `images/hero.mp4`. It plays on its own. |
| Gallery posts | The 3 boxes embed your Instagram post and 2 TikToks. To show a different post, change the code after `/p/` (Instagram) or the long video number (TikTok) in `index.html`. |
| Truck / Asser & Anas photo | Replace the `<span>` inside `.about__photo` with `<img src="images/truck.jpg" alt="The Crunch Lab truck">` |
| Phone number | Search `04XXXXXXXX` in `index.html` |
| Order link | The **Order Now** button currently opens Instagram. Change its `href` if you get an ordering page. |
| Opening hours | Change both the `HOURS` list at the top of `js/main.js` **and** the text in `index.html` |
| Logos | The logos in `images/` were cut from the mockup, so they're low-res. Replace them with the original PNG files, keeping the same names, for a sharper look. |

## Features

- Live address box: a real Google Map, a **Get directions** button, a **Copy address** button, and an **Open now / Closed** badge that uses Sydney time
- Animations: logo float, sections that slide in as you scroll, a map that opens in a circle, ripples around the pin, the address typing itself out, and a scrolling strip
- Interactive menu: category tabs, flavour tiles that light up on hover, and an extra-sauce picker that adds up the total
- Mobile layout with a hamburger menu
- Animations switch off automatically for visitors who turn on "reduce motion" on their device
