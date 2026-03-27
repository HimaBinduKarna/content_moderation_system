import React, { useEffect } from "react";
import "./App.css";
import "./script";

function App() {
  useEffect(() => {
  const interval = setInterval(() => {
    const type = document.getElementById("type");
    const uploadBox = document.getElementById("uploadBox");
    const textInput = document.getElementById("textInput");

    if (type && uploadBox && textInput) {

      // initial state
      uploadBox.style.display = type.value === "text" ? "none" : "block";

      // dropdown change fix
      type.onchange = () => {
        if (type.value === "text") {
          textInput.style.display = "block";
          uploadBox.style.display = "none";
        } else {
          textInput.style.display = "none";
          uploadBox.style.display = "block";
        }
      };

      window.fetchHistory();

      clearInterval(interval); // stop loop once ready
    }
  }, 100);
}, []);

  return (
    <div>

      <div className="header px-4 d-flex align-items-center">
        <button className="toggle-btn me-3" onClick={() => window.toggleSidebar()}>
          <i className="bi bi-list"></i>
        </button>

        <h1 className="logo m-0">CIVILITY.AI</h1>

        <button className="refresh-btn ms-auto" onClick={() => window.location.reload()}>
          <i className="bi bi-arrow-clockwise"></i>
        </button>
      </div>

      <div className="container-fluid main-container px-0 d-flex flex-column">
        <div className="row flex-grow-1 g-0">

          <div id="sidebarCol" className="col-md-3 d-flex">
            <div className="main-card p-3 sidebar w-100">

              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="m-0">🕒 History</h5>
                <button className="btn btn-sm btn-danger" onClick={() => window.clearHistory()}>Clear</button>
                <button className="btn btn-sm btn-primary ms-2" onClick={() => window.fetchHistory()}>Refresh</button>
              </div>

              <div id="historyScroll">
                <div className="table-wrapper">
                  <table className="table table-sm history-table">
                    <thead>
                      <tr>
                        <th>📄 Type</th>
                        <th>👤 User</th>
                        <th>📎 Content</th>
                        <th>🔢 Count</th>
                        <th>⚡ Status</th>
                        <th>🎯 Score</th>
                        <th>🏷 Label</th>
                        <th>⏰ Time</th>
                      </tr>
                    </thead>
                    <tbody id="historyTable"></tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>

          <div id="mainContent" className="col-md-9 d-flex justify-content-center align-items-start p-4">
            <div className="content-wrapper">

              <div className="main-card p-4 mb-3">
                <h1><i className="bi bi-shield-check"></i> Moderation</h1>

                <label className="mt-2">Content Type</label>
                <select
  id="type"
  className="form-select"
  onChange={(e) => {
    const textInput = document.getElementById("textInput");
    const uploadBox = document.getElementById("uploadBox");

    if (e.target.value === "text") {
      textInput.style.display = "block";
      uploadBox.style.display = "none";
    } else {
      textInput.style.display = "none";
      uploadBox.style.display = "block";
    }
  }}
>
                
                
                  <option value="text">Text</option>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>

                <textarea id="textInput" className="form-control mt-2" placeholder="Enter content..."></textarea>

                <div id="uploadBox" className="upload-box mt-2">
                  <i className="bi bi-cloud-upload"></i>
                  <p id="uploadText">Click to upload</p>
                </div>

                <input type="file" id="fileInput" className="d-none" />

                <button className="analyze-btn mt-3 w-100" onClick={() => window.analyzeContent()}>
                  Analyze
                </button>

                <div id="loading" className="mt-2 d-none text-primary">AI Processing...</div>
              </div>

              <div id="resultCard" className="main-card p-4 d-none">
                <h5>Analysis Result</h5>

                <div id="textResult">
                  <p><b>Type:</b> <span id="resType"></span></p>
                  <p><b>Status:</b> <span id="resStatus"></span></p>
                  <p><b>Reason:</b> <span id="resReason"></span></p>
                  <p><b>Confidence:</b> <span id="resConfidence"></span>%</p>

                  <div className="progress">
                    <div id="confidenceBar" className="progress-bar"></div>
                  </div>
                </div>

                <div id="mediaResult" className="d-none">

  <p><b>Type:</b> <span id="mediaType"></span></p>

  <h6>Nudity</h6>
  <p>Status: <span id="nudityStatus"></span></p>
  <p>Label: <span id="nudityLabel"></span></p>
  <p>Confidence: <span id="nudityConfidence"></span>%</p>
  <div className="progress mb-2">
    <div id="nudityBar" className="progress-bar"></div>
  </div>

  <h6>Violence</h6>
  <p>Status: <span id="violenceStatus"></span></p>
  <p>Label: <span id="violenceLabel"></span></p>
  <p>Confidence: <span id="violenceConfidence"></span>%</p>
  <div className="progress mb-2">
    <div id="violenceBar" className="progress-bar"></div>
  </div>

  <div id="framesBox" className="d-none">
    <p>Total Frames: <span id="frames"></span></p>
  </div>

</div>
              </div>

            </div>
          </div>

        </div>
      </div>

    </div>
  );
}

export default App;