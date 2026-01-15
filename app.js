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
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: latitude, lng: longitude },
    zoom: 14,
  });
}

const form = document.getElementById("landmarkForm");
const error = document.getElementById("error");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  addOrEditLandmark();
});

function addOrEditLandmark() {
  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const lat = parseFloat(latInput.value);
  const lng = parseFloat(lngInput.value);
  const file = imageInput.files[0];

  if (
    !title ||
    !description ||
    (!file && editingId === null) ||
    isNaN(lat) ||
    isNaN(lng)
  ) {
    error.textContent = "All fields required";
    return;
  }

  error.textContent = "";

  if(!file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        saveLandmark(reader.result, title, description, lat, lng);
    };
    reader.readAsDataURL(file);

  } else {
    saveLandmark(null, title, description, lat, lng);
  }
}

