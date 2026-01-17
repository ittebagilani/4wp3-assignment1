let map;
let landmarks = [];

let markers = {};
let editingId = null;

function isLegacyMarker(marker) {
  // google.maps.Marker has setPosition(). AdvancedMarkerElement does not.
  return marker && typeof marker.setPosition === "function";
}

function createMarker(position) {
  // Prefer the new marker library, but keep a safe fallback for older loads.
  if (google.maps.marker?.AdvancedMarkerElement) {
    return new google.maps.marker.AdvancedMarkerElement({
      position,
      map,
    });
  }

  return new google.maps.Marker({
    position,
    map,
  });
}

function setMarkerPosition(marker, position) {
  if (isLegacyMarker(marker)) {
    marker.setPosition(position);
  } else {
    marker.position = position;
  }
}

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

  // If a file is selected, read it as a data URL so it can be displayed in the InfoWindow.
  // If no file is selected (common when editing), keep the existing image.
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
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
  renderList();
  form.reset();
}

function addMarker(landmark) {
  const marker = createMarker({ lat: landmark.lat, lng: landmark.lng });

  const imgHtml = landmark.image ?
    `<img src="${landmark.image}" width="200" />` : "<p>No image available</p>";

  const infoWindow = new google.maps.InfoWindow({
    content: `<div class="marker-info">
    <h3>${landmark.title}</h3>
    <p>${landmark.description}</p>
    ${imgHtml}
    </div>`

  });

  marker.addListener("click", () => {
    infoWindow.open({ map, anchor: marker });
    highlightListItem(landmark.id);
  });

  markers[landmark.id] = marker;
}


function updateMarker(landmark) {
  const marker = markers[landmark.id];
  setMarkerPosition(marker, { lat: landmark.lat, lng: landmark.lng });

  const imgHtml = landmark.image ?
    `<img src="${landmark.image}" width="200" />` : "<p>No image available</p>";

  const infoWindow = new google.maps.InfoWindow({
    content: `<div class="marker-info">
    <h3>${landmark.title}</h3>
    <p>${landmark.description}</p>
    ${imgHtml}
    </div>`

  });

  // Prevent duplicate listeners when updating an existing marker.
  google.maps.event.clearInstanceListeners(marker);
  marker.addListener("click", () => {
    infoWindow.open({ map, anchor: marker });
    highlightListItem(landmark.id);
  });
}

function highlightListItem(id) {
  document.querySelectorAll("li").forEach(li => li.classList.remove("active"));
  document.getElementById(`lm-${id}`)?.classList.add("active");
}


function deleteLandmark(id) {
  landmarks = landmarks.filter(l => l.id !== id);

  const marker = markers[id];

  if (isLegacyMarker(marker)) {
    marker.setMap(null);
  } else {
    marker.map = null;
  }

  delete markers[id];
  renderList();
}


function startEdit(lm) {
  editingId = lm.id;
  titleInput.value = lm.title;
  descriptionInput.value = lm.description;
  latInput.value = lm.lat;
  lngInput.value = lm.lng;
}

document.getElementById("filter").addEventListener("input", e => {
  const q = e.target.value.toLowerCase();
  document.querySelectorAll("#landmarkList li").forEach(li => {
    li.style.display = li.textContent.toLowerCase().includes(q) ? "" : "none";
  });
});


function renderList() {
  const list = document.getElementById("landmarkList");
  list.innerHTML = "";

  landmarks.forEach((lm) => {
    const li = document.createElement("li");

    li.id = `lm-${lm.id}`;
    li.textContent = lm.title;

    li.onClick = () => {
      map.panTo({ lat: lm.lat, lng: lm.lng });
      highlightListItem(lm.id);
    };

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.onclick = (e) => {
      e.stopPropagation();
      startEdit(lm);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      deleteLandmark(lm.id);
    }

    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    list.appendChild(li);
  })
}