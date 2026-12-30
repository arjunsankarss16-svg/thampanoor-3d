# Thampanoor in 3D

An interactive 3D model of the Thampanoor area in Thiruvananthapuram, Kerala. It covers the Central Railway Station, the KSRTC bus terminal, the road bridge, the roads, the drains and the Amayizhanchan thodu.

This is the first phase of a digital twin: the 3D model and asset information. It has no live sensor data and no simulations yet.

## How to use it

- Drag to turn, scroll or pinch to zoom, and click anything for its details.
- The buttons at the bottom move to set views. **Walk through** lets you walk or take a guided tour.
- The buttons at the top switch the time of day, the underground view, labels, vehicles, the cutaway and the studio view.

## Run it on a computer

The page needs a small web server and an internet connection, because the 3D library and fonts load from the web. Opening `index.html` directly does not work.

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## What is real and what is assumed

- **From map data:** routes of roads, tracks, foot overbridges and the thodu, and outlines of platforms and buildings.
- **From site photos and videos:** the look of the buildings and the level differences.
- **Estimated or assumed:** most heights and sizes, the bridge structure, the underground pipes, drains and manholes, and the positions of vehicles, poles and plants.

This model is not a survey. Do not use it for design or construction.

## Sources

- Map data: [Overture Maps](https://overturemaps.org), © OpenStreetMap contributors
- Ground heights: Copernicus DEM, 30 m
- 3D library: [three.js](https://threejs.org), MIT licence
