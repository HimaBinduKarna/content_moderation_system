const typeSelect = document.getElementById("type");
const textInput = document.getElementById("textInput");
const uploadBox = document.getElementById("uploadBox");
const fileInput = document.getElementById("fileInput");
const uploadText = document.getElementById("uploadText");

const resultCard = document.getElementById("resultCard");
const loading = document.getElementById("loading");

const textResult = document.getElementById("textResult");
const mediaResult = document.getElementById("mediaResult");

let selectedFile = null;

/* ================= SWITCH UI ================= */
typeSelect.addEventListener("change", () => {
  if (typeSelect.value === "text") {
    textInput.style.display = "block";
    uploadBox.style.display = "none";
  } else {
    textInput.style.display = "none";
    uploadBox.style.display = "block";
  }
});

/* ================= FILE ================= */
uploadBox.onclick = () => fileInput.click();

fileInput.onchange = () => {
  selectedFile = fileInput.files[0];
  uploadText.innerText = selectedFile?.name || "Click to upload";
};

/* ================= RESET ================= */
function resetForm() {
  textInput.value = "";
  fileInput.value = "";
  selectedFile = null;
  uploadText.innerText = "Click to upload";
  resultCard.classList.add("d-none");
}

/* ================= TOGGLE SIDEBAR ================= */
function toggleSidebar() {
  const sidebar = document.getElementById("sidebarCol");
  const main = document.getElementById("mainContent");

  sidebar.classList.toggle("collapsed");

  if (sidebar.classList.contains("collapsed")) {
    main.classList.remove("col-md-9");
    main.classList.add("col-md-12");
  } else {
    main.classList.remove("col-md-12");
    main.classList.add("col-md-9");
  }
}

/* ================= MAIN ================= */
async function analyzeContent() {
  const type = typeSelect.value;

  resultCard.classList.remove("d-none");
  loading.classList.remove("d-none");

  try {
    let res, data;

    /* -------- TEXT -------- */
    if (type === "text") {

      if (!textInput.value.trim()) {
        alert("Enter text");
        return;
      }

      res = await fetch("http://127.0.0.1:8000/api/analyze-text/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textInput.value })
      });

      if (!res.ok) {
        const err = await res.text();
        console.error("TEXT ERROR:", err);
        throw new Error("Text API Error");
      }

      data = await res.json();
      console.log("TEXT:", data);

      showText(data);
    }

    /* -------- IMAGE -------- */
    else if (type === "image") {

      if (!selectedFile) {
        alert("Upload image");
        return;
      }

      let fd = new FormData();
      fd.append("image", selectedFile);   // ✅ FIXED

      res = await fetch("http://127.0.0.1:8000/api/analyze-image/", {
        method: "POST",
        body: fd
      });

      if (!res.ok) {
        const err = await res.text();
        console.error("IMAGE ERROR:", err);
        throw new Error("Image API Error");
      }

      data = await res.json();
      console.log("IMAGE:", data);

      showMedia(data, false);
    }

    /* -------- VIDEO -------- */
    else if (type === "video") {

      if (!selectedFile) {
        alert("Upload video");
        return;
      }

      let fd = new FormData();
      fd.append("video", selectedFile);   // ✅ FIXED

      res = await fetch("http://127.0.0.1:8000/api/analyze-video/", {
        method: "POST",
        body: fd
      });

      if (!res.ok) {
        const err = await res.text();
        console.error("VIDEO ERROR:", err);
        throw new Error("Video API Error");
      }

      data = await res.json();
      console.log("VIDEO:", data);

      showMedia(data, true);
    }

    /* -------- UPDATE HISTORY -------- */
    await fetchHistory();

  } catch (e) {
    console.error(e);
    alert("Error occurred. Check console (F12)");
  }

  loading.classList.add("d-none");
}

/* ================= TEXT RESULT ================= */
function showText(data) {
  textResult.classList.remove("d-none");
  mediaResult.classList.add("d-none");

  document.getElementById("resType").innerText = data.content_type;
  document.getElementById("resStatus").innerText = data.status;
  document.getElementById("resReason").innerText = data.reason;

  let conf = data.confidence_score;
  if (conf <= 1) conf *= 100;

  document.getElementById("resConfidence").innerText = conf.toFixed(2);
  document.getElementById("confidenceBar").style.width = conf + "%";
}

/* ================= MEDIA RESULT ================= */
function showMedia(data, isVideo) {
  textResult.classList.add("d-none");
  mediaResult.classList.remove("d-none");

  document.getElementById("mediaType").innerText = data.content_type;

  // Nudity
  let n = data.nudity.confidence_score;
  if (n <= 1) n *= 100;

  document.getElementById("nudityStatus").innerText = data.nudity.status;
  document.getElementById("nudityLabel").innerText = data.nudity.label;
  document.getElementById("nudityConfidence").innerText = n.toFixed(2);
  document.getElementById("nudityBar").style.width = n + "%";

  // Violence
  let v = data.violence.confidence_score;
  if (v <= 1) v *= 100;

  document.getElementById("violenceStatus").innerText = data.violence.status;
  document.getElementById("violenceLabel").innerText = data.violence.label;
  document.getElementById("violenceConfidence").innerText = v.toFixed(2);
  document.getElementById("violenceBar").style.width = v + "%";

  // Frames
  const frameBox = document.getElementById("framesBox");

  if (isVideo) {
    frameBox.classList.remove("d-none");
    document.getElementById("frames").innerText = data.total_frames_analyzed;
  } else {
    frameBox.classList.add("d-none");
  }
}

/* ================= HISTORY ================= */
async function fetchHistory() {
  try {
    const res = await fetch("http://127.0.0.1:8000/api/history/");
    const data = await res.json();

    const table = document.getElementById("historyTable");
    table.innerHTML = "";

    data.forEach(item => {
      let row = document.createElement("tr");

      row.innerHTML = `
        <td>${item.type}</td>
        <td>${item.status}</td>
        <td>${item.confidence.toFixed(2)}%</td>
        <td>${item.label}</td>
        <td>${item.time}</td>
      `;

      table.appendChild(row);
    });

  } catch (err) {
    console.error("History fetch error:", err);
  }
}

async function clearHistory() {
  const confirmDelete = confirm("Are you sure you want to clear all history?");
  if (!confirmDelete) return;

  try {
    const res = await fetch("http://127.0.0.1:8000/api/clear-history/", {
      method: "DELETE"
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("CLEAR ERROR:", err);
      throw new Error("Failed to clear history");
    }

    // ✅ Clear UI instantly
    document.getElementById("historyTable").innerHTML = "";

    // Optional: refresh again
    await fetchHistory();

    alert("History cleared successfully");

  } catch (e) {
    console.error(e);
    alert("Error clearing history");
  }
}

/* ================= INIT ================= */
window.onload = () => {
  uploadBox.style.display = "none";
  fetchHistory();   // ✅ load from DB
};