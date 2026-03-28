let selectedFile = null;
let isRendering = false;

/* ================= FILE ================= */
document.addEventListener("click", (e) => {
  if (e.target.closest("#uploadBox")) {
    document.getElementById("fileInput")?.click();
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id === "fileInput") {
    const fileInput = e.target;
    const uploadText = document.getElementById("uploadText");

    selectedFile = fileInput.files[0];
    uploadText.innerText = selectedFile?.name || "Click to upload";
  }
});

/* ================= RESET ================= */
function resetForm() {
  const textInput = document.getElementById("textInput");
  const fileInput = document.getElementById("fileInput");
  const uploadText = document.getElementById("uploadText");
  const resultCard = document.getElementById("resultCard");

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

/* ================= MAIN ANALYZE ================= */
async function analyzeContent() {

  if (isRendering) return;

  const type = document.getElementById("type")?.value;
  const textInput = document.getElementById("textInput");
  const resultCard = document.getElementById("resultCard");
  const loading = document.getElementById("loading");
  const textResult = document.getElementById("textResult");
  const mediaResult = document.getElementById("mediaResult");

  resultCard.classList.remove("d-none");
  textResult.classList.add("d-none");
  mediaResult.classList.add("d-none");

  loading.classList.remove("d-none");

  try {
    let res, data;

    if (type === "text") {
      if (!textInput.value.trim()) {
        window.alert("Enter text");
        loading.classList.add("d-none");
        return;
      }

      res = await fetch("http://127.0.0.1:8000/api/analyze-text/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textInput.value })
      });

      data = await res.json();
      showText(data);
    }

    else if (type === "image") {
      if (!selectedFile) {
        window.alert("Upload image");
        loading.classList.add("d-none");
        return;
      }

      let fd = new FormData();
      fd.append("image", selectedFile);

      res = await fetch("http://127.0.0.1:8000/api/analyze-image/", {
        method: "POST",
        body: fd
      });

      data = await res.json();
      showMedia(data, false);
    }

    else if (type === "video") {
      if (!selectedFile) {
        window.alert("Upload video");
        loading.classList.add("d-none");
        return;
      }

      let fd = new FormData();
      fd.append("video", selectedFile);

      res = await fetch("http://127.0.0.1:8000/api/analyze-video/", {
        method: "POST",
        body: fd
      });

      data = await res.json();
      showMedia(data, true);
    }

    loading.classList.add("d-none");

  } catch (e) {
    console.error(e);
    window.alert("Error occurred. Check console (F12)");
    loading.classList.add("d-none");
  }
}

/* ================= TEXT RESULT ================= */
function showText(data) {
  isRendering = true;

  const textResult = document.getElementById("textResult");
  const mediaResult = document.getElementById("mediaResult");

  textResult.classList.remove("d-none");
  mediaResult.classList.add("d-none");

  document.getElementById("resType").innerText =
    `${data.content_type} (User: ${data.user}, Count: ${data.upload_count})`;

  document.getElementById("resStatus").innerText = data.status;
  document.getElementById("resReason").innerText = data.label;

  let conf = data.confidence_score;
  if (conf <= 1) conf *= 100;

  document.getElementById("resConfidence").innerText = conf.toFixed(2);
  document.getElementById("confidenceBar").style.width = conf + "%";

  setTimeout(() => { isRendering = false; }, 300);
}

/* ================= MEDIA RESULT ================= */
function showMedia(data, isVideo) {
  isRendering = true;

  const textResult = document.getElementById("textResult");
  const mediaResult = document.getElementById("mediaResult");

  textResult.classList.add("d-none");
  mediaResult.classList.remove("d-none");

  document.getElementById("mediaType").innerText = data.content_type;

  let n = data.nudity.confidence_score;
  if (n <= 1) n *= 100;

  document.getElementById("nudityStatus").innerText = data.nudity.status;
  document.getElementById("nudityLabel").innerText = data.nudity.label;
  document.getElementById("nudityConfidence").innerText = n.toFixed(2);
  document.getElementById("nudityBar").style.width = n + "%";

  let v = data.violence.confidence_score;
  if (v <= 1) v *= 100;

  document.getElementById("violenceStatus").innerText = data.violence.status;
  document.getElementById("violenceLabel").innerText = data.violence.label;
  document.getElementById("violenceConfidence").innerText = v.toFixed(2);
  document.getElementById("violenceBar").style.width = v + "%";

  const frameBox = document.getElementById("framesBox");

  if (isVideo) {
    frameBox.classList.remove("d-none");
    document.getElementById("frames").innerText = data.total_frames_analyzed;
  } else {
    frameBox.classList.add("d-none");
  }

  let oldInfo = document.getElementById("extraInfo");
  if (oldInfo) oldInfo.remove();

  const extraInfo = document.createElement("p");
  extraInfo.id = "extraInfo";
  extraInfo.innerHTML = `<b>User:</b> ${data.user} | <b>Uploads:</b> ${data.upload_count}`;

  mediaResult.appendChild(extraInfo);

  setTimeout(() => { isRendering = false; }, 300);
}

/* ================= HISTORY ================= */
async function fetchHistory() {
  try {
    const res = await fetch("http://127.0.0.1:8000/api/history/");
    const data = await res.json();

    const table = document.getElementById("historyTable");
    if (!table) return;

    table.innerHTML = "";

    let grouped = {};

    data.forEach(item => {
      let key = item.text || item.file || item.label;

      if (!grouped[key]) {
        grouped[key] = { ...item, count: 1 };
      } else {
        grouped[key].count += 1;

        if (item.time > grouped[key].time) {
          grouped[key] = {
            ...item,
            count: grouped[key].count
          };
        }
      }
    });

    Object.values(grouped).forEach(item => {
      let row = document.createElement("tr");

      row.innerHTML = `
        <td>${item.type}</td>
        <td>${item.user || "-"}</td>
        <td>${getContentLink(item)}</td>
        <td>${item.count}</td>
        <td>${item.status}</td>
        <td>${item.confidence.toFixed(2)}%</td>
        <td>${item.label}</td>
        <td>${item.time}</td>   <!-- ✅ Direct display -->
      `;

      table.appendChild(row);
    });

  } catch (err) {
    console.error("History fetch error:", err);
  }
}

/* ================= CLEAR HISTORY ================= */
async function clearHistory() {
  if (!window.confirm("Are you sure you want to clear all history?")) return;

  await fetch("http://127.0.0.1:8000/api/clear-history/", {
    method: "DELETE"
  });

  fetchHistory();
}

/* ================= CONTENT LINK ================= */
function getContentLink(item) {
  if (item.text) {
    return `<a href="#" onclick="openText('${item.text.replace(/'/g, "\\'")}')">View</a>`;
  }

  if (item.file) {
    return `<a href="http://127.0.0.1:8000${item.file}" target="_blank">Open</a>`;
  }

  return "-";
}

function openText(text) {
  const newWindow = window.open("", "_blank");
  newWindow.document.write(`<h3>Text Content</h3><p>${text}</p>`);
}

function refreshPage() {
  window.location.reload();
}

/* ================= FIX FOR REACT ================= */
window.toggleSidebar = toggleSidebar;
window.fetchHistory = fetchHistory;
window.clearHistory = clearHistory;
window.analyzeContent = analyzeContent;
window.openText = openText;