# TrackMyBus — Hubballi–Dharwad Smart Transit

A responsive, front-end-only prototype based on the five-page design reference supplied for the project.

## Run the project
1. Extract the ZIP file.
2. Open the `trackmybus` folder.
3. Double-click `index.html`, or open it in Chrome/Edge.
4. Internet is required only for the optional hero background image and Google Fonts. The app itself runs locally.

## Included features
- Landing page with quick route/stop search
- Live tracking screen with illustrative SVG map
- Simulated bus markers that update automatically
- Stops, active buses and service-alert side panel
- Journey planner with sample route suggestions
- Popular corridor cards and sample schedule table
- About section
- Login/sign-up modal using browser localStorage (demo only)

## Important project notes
- This is a software-only simulation. It does not connect to real bus GPS devices, NWKRTC/Chigari APIs, or live public transport feeds.
- Bus positions, arrival times, routes, frequencies and fares are sample values for demonstration. Do not present them as official operational data.
- Authentication is front-end demonstration only. There is no secure account system or backend.
- The map is an illustrative schematic, not a geographically accurate map.

## Project structure
- `index.html` — page structure and sections
- `style.css` — responsive design and styling
- `app.js` — sample data, simulated movement and interactions

## Suggested next development step
For a full-stack version, add a backend API and database for routes, stops, simulated vehicle positions, alerts and user favourites. Keep the simulation label visible until verified live data is integrated.
