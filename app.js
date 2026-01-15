let map;
let landmarks = [];

let markers = {};
let editingId = null;

function initMap() {
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      createMap(pos.coords.latitude, pos.coords.longitude);
    },
    () => {
      createMap(43.2557, -79.8711);
    }
  );
}

function createMap(latitude, longitude) {
    map = new google.maps.Map(document.getElementById('map'), {
        center: { lat: latitude, lng: longitude },
        zoom: 14,
    })
}