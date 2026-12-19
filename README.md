# Vanness Lao: Portfolio

The portfolio of **Vanness Lao**, a graphic and UI/UX designer. He graduated Magna Cum Laude in BS Information Technology from the Polytechnic University of the Philippines and is now a Digital Creative & Multimedia Designer at ATDX.

The visual style follows Vanness's own Canva portfolio deck: a near-black background, violet gradient rules, italic uppercase headings and grainy aurora light.

> Status: prototype

## Tech stack

| Part | Used |
|---|---|
| Markup and styles | HTML and CSS, with no framework and no build step |
| Behaviour | Plain JavaScript (`app.js`) |
| 3D | [three.js](https://threejs.org) 0.180, loaded from the jsDelivr CDN with an import map (`vortex.js`) |
| Type | Inter Tight from Google Fonts |
| Images | WebP, resized and compressed from the original Drive, Canva and Figma files |

## Features

### 3D
- **Featured pieces:** eight posters hang on a spiral inside a tunnel lit from the far end. Scrolling flies the camera down the tunnel; each piece stops in front of you with its title, then the next one swings in.
  - Moving the mouse shifts the view slightly, and the poster under the cursor lifts toward you.
  - Clicking a poster opens it larger.
  - Uses real lighting, fog, drifting dust and tone mapping that keeps the artwork's own colours.
- **Web design window:** the browser-style preview tilts in 3D toward the mouse pointer.

### Interaction
- Hero entrance animation and a portrait that follows the pointer
- Design gallery of 31 pieces, filterable by brand identity, merchandise, posters and printables
- Lightbox with keyboard arrows, swipe, and a count of where you are
- Web design showcase: pick a project and scroll the full Figma page inside the window
- Experience accordion, scroll progress bar, active section in the menu
- Copy-email button and a résumé download

### Works for everyone
- Responsive: the layout is designed separately for phones, tablets and desktops, and phones get their own 3D camera shots.
- If three.js can't load or WebGL isn't available, the featured section shows the same pieces as a normal grid.
- `prefers-reduced-motion` is respected: no camera flights or tilts, and the 3D section steps from piece to piece instead.
- The 3D scene stops rendering when it's off screen.

## Vanness's skills shown on the site

- **UI/UX:** user research, wireframing, prototyping, design systems, user flows, responsive design, accessibility
- **Design tools:** Figma, Webflow, Canva, CapCut
- **Front-end:** HTML, CSS, React.js, Git, GitHub
- **Testing and teamwork:** manual testing, bug reporting, Agile, Google Workspace

## Run it locally

Serve the folder with any static server, for example:

```bash
python -m http.server 4180
```

Then open <http://localhost:4180>. The 3D section needs an internet connection to load three.js.

## Project structure

```
index.html            page structure and content
styles.css            design system, layout and breakpoints
app.js                gallery, lightbox, project switcher, menu and page data
vortex.js             the 3D featured-pieces scene
assets/img/           artwork, web design pages and the portrait
assets/img/3d/        lighter textures for the 3D scene
assets/Vanness_M_Lao_Resume.pdf
```

To change what appears, edit the arrays at the top of `app.js`. They hold the skills, the gallery pieces, the web projects, the jobs and the eight featured pieces.

## Credits

- All artwork and designs are by Vanness Lao.
- The PUP seal is from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Polytechnic_University_of_the_Philippines.svg) and is in the public domain.
- The 3D section draws on the [Immersive Section](https://github.com/DanteboIz420/immersive-section-skill) references by Oversight Supply.
