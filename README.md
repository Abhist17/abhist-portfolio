# Abhist | Pit Lane Portfolio

An interactive 3D portfolio set in a race pit lane. The car rolls into its box; click the driver for About me, or a tire for Projects, Skills, Experience and Contact. Drive mode, night mode and rain are built in.

Live: https://abhistcodes.live

## How it's built

- Plain HTML + [three.js](https://threejs.org) 0.170 (bundled locally in `public/vendor/`, no CDN).
- The car paint is code, not image files: `public/livery.js` draws the Abhist #17 livery from each point's position on the car.
- Everything the site serves lives in `public/`. `index.html` holds the whole scene and the section content (`SECTIONS`).
- Models, textures and sounds ship as `.json` files next to it.

## Run it locally

```
npm run dev      # serves public/ on http://localhost:8080
npm run build    # copies public/ to dist/
```

## Deploy

Vercel builds from `main` using `vercel.json` (build `npm run build`, output `dist`).
