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
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const imageInput = document.getElementById("image");
const latInput = document.getElementById("lat");
const lngInput = document.getElementById("lng");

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

  if (!file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      saveLandmark(reader.result, title, description, lat, lng);
    };
    reader.readAsDataURL(file);
  } else {
    saveLandmark(null, title, description, lat, lng);
  }
}

function saveLandmark(image, title, description, lat, lng) {
  if (editingId) {
    const lm = landmarks.find((l) => l.id === editingId);
    lm.title = title;
    lm.description = description;
    lm.lat = lat;
    lm.lng = lng;

    if (image) lm.image = image;
    updateMarker(lm);
    editingId = null;
  } else {
    const landmark = {
      id: Date.now(),
      title,
      description,
      image,
      lat,
      lng,
      visible: true,
    };
    landmarks.push(landmark);
    addMarker(landmark);
  }

//   saveToStorage();
//   renderList();
  form.reset();
}

function addMarker(landmark) {
  const marker = new google.maps.Marker({
    position: { lat: landmark.lat, lng: landmark.lng },
    map,
  });

  const imgHtml = landmark.image
  ? `<img src="${landmark.image}" width="200" />`
  : "<p>No image available</p>";

  const infoWindow = new google.maps.InfoWindow({
    content: `
        <div class="marker-info">
            <h3>${landmark.title}</h3>
            <p>${landmark.description}</p>
            ${imgHtml}
        </div>
        `,
  });

  marker.addListener("click", () => {
    infoWindow.open(map, marker);
    highlightListItem(landmark.id);
  });

  markers[landmark.id] = marker;
}


