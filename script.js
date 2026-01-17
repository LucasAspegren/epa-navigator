// 1. Skapa kartan
const map = L.map("map").setView([59.33, 18.06], 12); // Stockholm

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
}).addTo(map);

let routeControl;

// 2. Hjälpfunktion: sök plats → koordinater
async function geocode(place) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.length === 0) return null;
  return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
}

// 3. När man klickar på "Visa väg"
document.getElementById("routeBtn").addEventListener("click", async () => {
  const startText = document.getElementById("start").value;
  const endText = document.getElementById("end").value;
  const speed = Number(document.getElementById("vehicle").value);

  if (!startText || !endText) {
    alert("Skriv både start och mål");
    return;
  }

  const start = await geocode(startText);
  const end = await geocode(endText);

  if (!start || !end) {
    alert("Kunde inte hitta platsen");
    return;
  }

  // Ta bort gammal rutt
  if (routeControl) {
    map.removeControl(routeControl);
  }

  // 4. Skapa rutt längs vägar
  routeControl = L.Routing.control({
    waypoints: [
      L.latLng(start[0], start[1]),
      L.latLng(end[0], end[1])
    ],
    routeWhileDragging: false,
    show: false
  }).addTo(map);

  // 5. När rutt hittas → räkna tid
  routeControl.on("routesfound", function (e) {
    const route = e.routes[0];
    const distanceKm = route.summary.totalDistance / 1000;
    const minutes = Math.round((distanceKm / speed) * 60);

    document.getElementById("info").innerText =
      `Avstånd: ${distanceKm.toFixed(1)} km | Tid: ca ${minutes} min`;
  });
});
