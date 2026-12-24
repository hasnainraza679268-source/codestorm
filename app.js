
/* =====================================
   WATERGUARD - COMPLETE DEMO APPLICATION
   Founder: Muhammad Hasnain
===================================== */

const DB = {
 complaints: "wg_complaints_v2",
 tankers: "wg_tankers_v2",
 ads: "wg_ads_v2",
 notifications: "wg_notifications_v2",
 settings: "wg_settings_v2"
};

let currentUser = "";
let currentCNIC = "";
let selectedPhotos = [];
let complaints = load(DB.complaints, []);
let tankers = load(DB.tankers, []);
let advertisements = load(DB.ads, []);
let notifications = load(DB.notifications, []);

function load(key, fallback) {
 try {
  return JSON.parse(localStorage.getItem(key)) ?? fallback;
 } catch {
  return fallback;
 }
}

function save(key, value) {
 localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value) {
 return String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;",
  '"':"&quot;", "'":"&#39;"
 })[ch]);
}

function makeID(prefix) {
 return prefix + "-" + Date.now().toString(36).toUpperCase();
}

/* LOGIN */

function login() {
 const name = document.getElementById("fullName").value.trim();
 const cnic = document.getElementById("cnic").value.trim();

 if (!name) {
  alert("Please enter your name.");
  return;
 }

 // CNIC is optional; no fixed digit length.
 if (cnic && !/^\d+$/.test(cnic)) {
  alert("Optional ID must contain digits only.");
  return;
 }

 currentUser = name;
 currentCNIC = cnic;

 document.getElementById("loginScreen").classList.add("hidden");
 document.getElementById("app").classList.remove("hidden");

 document.getElementById("welcomeName").textContent = name;
 document.getElementById("sideName").textContent = name;
 document.getElementById("profileName").textContent = name;

 ["sideAvatar", "topAvatar", "profileAvatar"].forEach(id => {
  document.getElementById(id).textContent = name.charAt(0).toUpperCase();
 });

 document.getElementById("tankerName").value = name;

 go("dashboard");
 renderDashboard();
}

function logout() {
 if (!confirm("Are you sure you want to logout?")) return;

 currentUser = "";
 currentCNIC = "";

 document.getElementById("app").classList.add("hidden");
 document.getElementById("loginScreen").classList.remove("hidden");
 document.getElementById("fullName").value = "";
 document.getElementById("cnic").value = "";
}

/* NAVIGATION */

function go(id, button) {
 document.querySelectorAll(".screen").forEach(s => {
  s.classList.remove("active");
 });

 const target = document.getElementById(id);
 if (!target) return;

 target.classList.add("active");

 document.querySelectorAll(".nav").forEach(n => {
  n.classList.remove("active");
 });

 if (button) button.classList.add("active");

 const titles = {
  dashboard: "Dashboard",
  report: "Report a Problem",
  tracking: "Complaint Tracking",
  cityMap: "Karachi Water Map",
  tanker: "Water Tanker",
  analytics: "Analytics",
  staff: "Staff Portal",
  admin: "Admin Portal",
  ads: "Advertisements",
  notifications: "Notifications",
  profile: "My Profile",
  settings: "Settings"
 };

 document.getElementById("pageTitle").textContent =
  titles[id] || "WaterGuard";

 refreshScreen(id);
}

function refreshScreen(id) {
 if (id === "dashboard") renderDashboard();
 if (id === "tracking") renderComplaints();
 if (id === "cityMap") renderMapReports();
 if (id === "tanker") renderTankers();
 if (id === "analytics") renderAnalytics();
 if (id === "notifications") renderNotifications();
 if (id === "ads") renderAds();
}

/* NOTIFICATIONS */

function notify(message) {
 notifications.unshift({
  id: makeID("NOT"),
  user: currentUser,
  message,
  date: new Date().toLocaleString()
 });

 notifications = notifications.slice(0, 100);
 save(DB.notifications, notifications);
}

function renderNotifications() {
 const own = notifications.filter(n => n.user === currentUser);

 document.getElementById("notificationList").innerHTML =
  own.map(n => `
   <div class="data-card">
    <b>♢ WaterGuard Update</b>
    <p>${escapeHTML(n.message)}</p>
    <small>${escapeHTML(n.date)}</small>
   </div>
  `).join("") || `<div class="data-card">No notifications yet.</div>`;
}

/* DASHBOARD */

function myComplaints() {
 return complaints.filter(c => c.user === currentUser);
}

function renderDashboard() {
 const own = myComplaints();

 const counts = {
  total: own.length,
  fresh: own.filter(c => c.status === "New").length,
  progress: own.filter(c => c.status === "In Progress").length,
  fixed: own.filter(c => c.status === "Fixed").length
 };

 document.getElementById("totalCount").textContent = counts.total;
 document.getElementById("newCount").textContent = counts.fresh;
 document.getElementById("progressCount").textContent = counts.progress;
 document.getElementById("fixedCount").textContent = counts.fixed;

 document.getElementById("recentComplaints").innerHTML =
  own.slice(-5).reverse().map(c => `
   <div class="data-card">
    <b>${escapeHTML(c.title)}</b>
    <p>${escapeHTML(c.id)} · ${escapeHTML(c.location)}</p>
    <span class="status">${escapeHTML(c.status)}</span>
   </div>
  `).join("") || `<div class="data-card">No complaints submitted yet.</div>`;
}

/* PHOTO UPLOAD */

function previewPhotos() {
 const files = [...document.getElementById("photos").files];

 if (files.length > 5) {
  alert("Maximum 5 photos are allowed.");
  document.getElementById("photos").value = "";
  selectedPhotos = [];
  document.getElementById("photoPreview").innerHTML = "";
  return;
 }

 selectedPhotos = files.filter(f => f.type.startsWith("image/"));

 const preview = document.getElementById("photoPreview");
 preview.innerHTML = "";

 selectedPhotos.forEach(file => {
  const img = document.createElement("img");
  img.src = URL.createObjectURL(file);
  img.alt = "Complaint preview";
  preview.appendChild(img);
 });
}

function readPhoto(file) {
 return new Promise(resolve => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => resolve("");
  reader.readAsDataURL(file);
 });
}

/* GPS LOCATION */

function getGPS() {
 if (!navigator.geolocation) {
  alert("GPS is not supported by this browser.");
  return;
 }

 navigator.geolocation.getCurrentPosition(
  position => {
   const lat = position.coords.latitude;
   const lng = position.coords.longitude;

   document.getElementById("coordinates").value =
    lat.toFixed(6) + ", " + lng.toFixed(6);

   document.getElementById("location").value =
    document.getElementById("location").value ||
    "GPS location: " + lat.toFixed(5) + ", " + lng.toFixed(5);

   const box = document.getElementById("locationMapBox");
   box.classList.remove("hidden");

   document.getElementById("locationMap").src =
    "https://maps.google.com/maps?q=" +
    lat + "," + lng + "&z=16&output=embed";
  },
  () => alert("Location unavailable. Please enter your address manually."),
  { enableHighAccuracy: true, timeout: 10000 }
 );
}

function openManualMap() {
 const address = document.getElementById("location").value.trim();

 const query = address
  ? address + ", Karachi, Pakistan"
  : "Karachi, Pakistan";

 window.open(
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(query),
  "_blank"
 );
}

/* AI PRIORITY DEMO */

function estimatePriority(text) {
 const value = text.toLowerCase();

 if (/flood|burst|overflow|severe|danger|contaminat|manhole/.test(value))
  return "Critical";

 if (/leak|dirty|blocked|damage|urgent/.test(value))
  return "High";

 if (/pressure|supply|slow/.test(value))
  return "Medium";

 return "Low";
}

function assistComplaint() {
 const text = document.getElementById("aiInput").value.trim();

 if (!text) {
  alert("Describe your problem first.");
  return;
 }

 const priority = estimatePriority(text);

 document.getElementById("aiOutput").textContent =
  "Suggested complaint: " + text +
  ". Suggested priority: " + priority +
  ". Please review before submitting.";

 document.getElementById("priority").value = priority;
}

/* SUBMIT COMPLAINT */

async function submitComplaint() {
 const title = document.getElementById("complaintTitle").value.trim();
 const description = document.getElementById("description").value.trim();
 const location = document.getElementById("location").value.trim();
 const contact = document.getElementById("contact").value.trim();

 if (!title || !description || !location || !contact) {
  alert("Please complete all required fields.");
  return;
 }

 if (!/^[0-9+\-\s()]{7,20}$/.test(contact)) {
  alert("Please enter a valid contact number.");
  return;
 }

 if (selectedPhotos.length > 5) {
  alert("Maximum 5 photos allowed.");
  return;
 }

 const button = document.querySelector("#report > .form-card .primary-btn");
 button.disabled = true;
 button.textContent = "Submitting...";

 try {
  const photoData = await Promise.all(
   selectedPhotos.map(readPhoto)
  );

  const complaint = {
   id: makeID("WG"),
   user: currentUser,
   title,
   description,
   category: document.getElementById("category").value,
   location,
   coordinates: document.getElementById("coordinates").value,
   priority: document.getElementById("priority").value,
   contact,
   date: document.getElementById("dateTime").value,
   photos: photoData,
   status: "New",
   created: new Date().toLocaleString(),
   resolutionNote: "",
   resolutionPhotos: []
  };

  complaints.push(complaint);
  save(DB.complaints, complaints);

  notify("Your complaint " + complaint.id + " was submitted.");

  document.getElementById("submitMessage").textContent =
   "Successfully submitted! Your Complaint ID: " + complaint.id;

  document.getElementById("complaintTitle").value = "";
  document.getElementById("description").value = "";
  document.getElementById("location").value = "";
  document.getElementById("coordinates").value = "";
  document.getElementById("contact").value = "";
  document.getElementById("photos").value = "";
  document.getElementById("photoPreview").innerHTML = "";
  document.getElementById("aiInput").value = "";
  document.getElementById("aiOutput").textContent = "";

  selectedPhotos = [];
  renderDashboard();

 } catch (error) {
  alert("Could not save the complaint. Try fewer or smaller photos.");
 } finally {
  button.disabled = false;
  button.textContent = "Submit Complaint →";
 }
}

/* TRACKING */

function renderComplaints() {
 const own = myComplaints();

 document.getElementById("allComplaints").innerHTML =
  own.slice().reverse().map(c => `
   <div class="data-card">
    <b>${escapeHTML(c.title)}</b>
    <p>ID: ${escapeHTML(c.id)}</p>
    <p>Category: ${escapeHTML(c.category)}</p>
    <p>Area: ${escapeHTML(c.location)}</p>
    <span class="status">${escapeHTML(c.status)}</span>
    <p>Priority: ${escapeHTML(c.priority)}</p>
    <button class="soft-btn" onclick="showComplaint('${c.id}')">View Details</button>
   </div>
  `).join("") || `<div class="data-card">No complaints found.</div>`;
}

function trackComplaint() {
 const id = document.getElementById("trackingID").value.trim();

 const c = complaints.find(item =>
  item.id.toLowerCase() === id.toLowerCase() &&
  item.user === currentUser
 );

 const output = document.getElementById("trackingResult");

 if (!c) {
  output.innerHTML = `<div class="data-card">Complaint not found in your account.</div>`;
  return;
 }

 output.innerHTML = `
  <div class="data-card">
   <h3>${escapeHTML(c.title)}</h3>
   <p>Complaint ID: ${escapeHTML(c.id)}</p>
   <p>Category: ${escapeHTML(c.category)}</p>
   <p>Location: ${escapeHTML(c.location)}</p>
   <p>Submitted: ${escapeHTML(c.created)}</p>
   <p>Priority: ${escapeHTML(c.priority)}</p>
   <span class="status">${escapeHTML(c.status)}</span>
   <p>${escapeHTML(c.resolutionNote)}</p>
  </div>
 `;
}

function showComplaint(id) {
 document.getElementById("trackingID").value = id;
 trackComplaint();
 document.getElementById("trackingResult").scrollIntoView({behavior:"smooth"});
}

/* CITY MAP */

function searchMap() {
 const query = document.getElementById("mapSearch").value.trim();

 if (!query) {
  alert("Enter an area or location.");
  return;
 }

 document.getElementById("cityMapFrame").src =
  "https://maps.google.com/maps?q=" +
  encodeURIComponent(query + ", Karachi, Pakistan") +
  "&z=14&output=embed";
}

function openGoogleMaps() {
 window.open(
  "https://www.google.com/maps/search/?api=1&query=Karachi+Pakistan",
  "_blank"
 );
}

function renderMapReports() {
 const own = myComplaints();

 document.getElementById("mapReports").innerHTML =
  own.map(c => `
   <div class="data-card">
    <b>${escapeHTML(c.title)}</b>
    <p>📍 ${escapeHTML(c.location)}</p>
    <span class="status">${escapeHTML(c.status)}</span>
    ${c.coordinates ? `<p>${escapeHTML(c.coordinates)}</p>` : ""}
   </div>
  `).join("") || `<div class="data-card">No mapped reports yet.</div>`;
}

/* WATER TANKER QUEUE */

function myTankers() {
 return tankers.filter(t => t.user === currentUser);
}

function submitTanker() {
 const name = document.getElementById("tankerName").value.trim();
 const phone = document.getElementById("tankerPhone").value.trim();
 const address = document.getElementById("tankerAddress").value.trim();
 const area = document.getElementById("tankerArea").value.trim();
 const size = document.getElementById("tankerSize").value;

 if (!name || !phone || !address || !area || !size) {
  alert("Complete all required tanker details.");
  return;
 }

 if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
  alert("Enter a valid contact number.");
  return;
 }

 const request = {
  id: makeID("TANK"),
  user: currentUser,
  name,
  phone,
  address,
  area,
  size,
  notes: document.getElementById("tankerNotes").value,
  status: "Pending",
  date: new Date().toLocaleString()
 };

 tankers.push(request);
 save(DB.tankers, tankers);

 notify("Your water tanker request " + request.id + " was received.");

 document.getElementById("tankerMessage").textContent =
  "Request received! Your queue position is " + myTankers().length;

 document.getElementById("tankerAddress").value = "";
 document.getElementById("tankerArea").value = "";
 document.getElementById("tankerPhone").value = "";
 document.getElementById("tankerNotes").value = "";
 document.getElementById("tankerSize").value = "";

 renderTankers();
}

function renderTankers() {
 const own = myTankers();

 document.getElementById("tankerTotal").textContent = own.length;
 document.getElementById("tankerPending").textContent =
  own.filter(t => t.status === "Pending").length;

 document.getElementById("tankerList").innerHTML =
  own.map((t, i) => `
   <div class="data-card">
    <b>${escapeHTML(t.id)}</b>
    <p>${escapeHTML(t.area)} · ${escapeHTML(t.size)} Tanker</p>
    <p>Address: ${escapeHTML(t.address)}</p>
    <div class="status">Status: ${escapeHTML(t.status)}</div>
    <p><b>Queue Position: ${i + 1}</b></p>
   </div>
  `).join("") || `<div class="data-card">No tanker requests yet.</div>`;
}

/* ANALYTICS */

function createBars(elementID, values) {
 const element = document.getElementById(elementID);
 const entries = Object.entries(values);
 const max = Math.max(1, ...entries.map(x => x[1]));

 element.innerHTML = entries.map(([label, value]) => `
  <div class="bar-row">
   <div class="bar-label"><span>${escapeHTML(label)}</span><b>${value}</b></div>
   <div class="bar-track">
    <div class="bar-fill" style="width:${value/max*100}%"></div>
   </div>
  </div>
 `).join("") || "No data yet.";
}

function renderAnalytics() {
 const own = myComplaints();

 const fresh = own.filter(c => c.status === "New").length;
 const progress = own.filter(c => c.status === "In Progress").length;
 const fixed = own.filter(c => c.status === "Fixed").length;

 document.getElementById("aTotal").textContent = own.length;
 document.getElementById("aNew").textContent = fresh;
 document.getElementById("aProgress").textContent = progress;
 document.getElementById("aFixed").textContent = fixed;

 const categories = {};
 const priorities = {};

 own.forEach(c => {
  categories[c.category] = (categories[c.category] || 0) + 1;
  priorities[c.priority] = (priorities[c.priority] || 0) + 1;
 });

 createBars("categoryChart", categories);
 createBars("priorityChart", priorities);
}

/* STAFF PORTAL */

function staffLogin() {
 const name = document.getElementById("staffName").value.trim();
 const code = document.getElementById("staffCode").value.trim();

 if (!name || code !== "STAFF-DEMO") {
  alert("For this demo, enter STAFF-DEMO as the code.");
  return;
 }

 const workspace = document.getElementById("staffWorkspace");
 workspace.innerHTML = "<div class='form-card'><h3>Staff Workspace</h3></div>";

 complaints.forEach(c => {
  const card = document.createElement("div");
  card.className = "data-card";

  const heading = document.createElement("b");
  heading.textContent = c.id + " — " + c.title;

  const details = document.createElement("p");
  details.textContent = c.location + " · " + c.category;

  const select = document.createElement("select");

  ["New", "In Progress", "Fixed"].forEach(status => {
   const option = document.createElement("option");
   option.value = status;
   option.textContent = status;
   option.selected = c.status === status;
   select.appendChild(option);
  });

  select.onchange = () => updateStatus(c.id, select.value);

  card.append(heading, details, select);
  workspace.appendChild(card);
 });
}

/* ADMIN PORTAL */

function adminLogin() {
 const password = document.getElementById("adminPassword").value;

 if (password !== "WG-ADMIN-DEMO") {
  alert("For this demo, use WG-ADMIN-DEMO.");
  return;
 }

 renderAdmin();
}

function renderAdmin() {
 const workspace = document.getElementById("adminWorkspace");

 workspace.innerHTML = `
  <div class="form-card">
   <h3>Admin Control Center</h3>
   <div class="stats-grid">
    <div class="stat-card"><small>Complaints</small><h2>${complaints.length}</h2></div>
    <div class="stat-card"><small>Tankers</small><h2>${tankers.length}</h2></div>
    <div class="stat-card"><small>Advertisements</small><h2>${advertisements.length}</h2></div>
   </div>
   <button class="primary-btn" onclick="exportCSV()">Export Complaints CSV</button>
   <button class="soft-btn" onclick="exportTankers()">Export Tankers CSV</button>
  </div>
  <div class="form-card"><h3>All Complaints</h3><div id="adminComplaints"></div></div>
  <div class="form-card"><h3>All Tanker Requests</h3><div id="adminTankers"></div></div>
 `;

 const complaintArea = document.getElementById("adminComplaints");

 complaints.forEach(c => {
  const card = document.createElement("div");
  card.className = "data-card";

  const heading = document.createElement("b");
  heading.textContent = c.id + " — " + c.title;

  const detail = document.createElement("p");
  detail.textContent = c.user + " · " + c.location;

  const select = document.createElement("select");

  ["New", "In Progress", "Fixed"].forEach(status => {
   const option = document.createElement("option");
   option.value = status;
   option.textContent = status;
   option.selected = c.status === status;
   select.appendChild(option);
  });

  select.onchange = () => updateStatus(c.id, select.value);

  const note = document.createElement("input");
  note.placeholder = "Resolution note";
  note.value = c.resolutionNote || "";

  const saveNote = document.createElement("button");
  saveNote.className = "soft-btn";
  saveNote.textContent = "Save Resolution Note";
  saveNote.onclick = () => {
   c.resolutionNote = note.value;
   save(DB.complaints, complaints);
   alert("Resolution note saved.");
  };

  card.append(heading, detail, select, note, saveNote);
  complaintArea.appendChild(card);
 });

 const tankerArea = document.getElementById("adminTankers");

 tankers.forEach(t => {
  const card = document.createElement("div");
  card.className = "data-card";

  const heading = document.createElement("b");
  heading.textContent = t.id + " — " + t.name;

  const detail = document.createElement("p");
  detail.textContent = t.area + " · " + t.size + " Tanker";

  const select = document.createElement("select");

  ["Pending", "Approved", "Dispatched", "Delivered", "Cancelled"].forEach(status => {
   const option = document.createElement("option");
   option.value = status;
   option.textContent = status;
   option.selected = t.status === status;
   select.appendChild(option);
  });

  select.onchange = () => {
   t.status = select.value;
   save(DB.tankers, tankers);
   notify("Tanker request " + t.id + " updated: " + t.status);
  };

  card.append(heading, detail, select);
  tankerArea.appendChild(card);
 });
}

/* SHARED STATUS UPDATE */

function updateStatus(id, status) {
 const c = complaints.find(item => item.id === id);
 if (!c) return;

 c.status = status;
 save(DB.complaints, complaints);

 notify("Complaint " + id + " status updated to " + status + ".");

 renderDashboard();
 renderComplaints();
 renderMapReports();
 renderAnalytics();
}

/* ADVERTISEMENTS */

function addAdvertisement() {
 const title = document.getElementById("adTitle").value.trim();
 const description = document.getElementById("adDescription").value.trim();

 if (!title || !description) {
  alert("Enter advertisement details.");
  return;
 }

 advertisements.push({
  id: makeID("AD"),
  title,
  description,
  date: new Date().toLocaleDateString()
 });

 save(DB.ads, advertisements);

 document.getElementById("adTitle").value = "";
 document.getElementById("adDescription").value = "";

 renderAds();
}

function renderAds() {
 document.getElementById("adList").innerHTML =
  advertisements.map(a => `
   <div class="data-card">
    <b>${escapeHTML(a.title)}</b>
    <p>${escapeHTML(a.description)}</p>
    <small>Sponsored / Demo Advertisement</small>
   </div>
  `).join("") || "No advertisements added.";
}

/* CSV REPORTS */

function downloadCSV(filename, rows) {
 if (!rows.length) {
  alert("No data available to export.");
  return;
 }

 const csv = rows.map(row =>
  row.map(value =>
   '"' + String(value ?? "").replace(/"/g, '""') + '"'
  ).join(",")
 ).join("\n");

 const blob = new Blob(["\uFEFF" + csv], {
  type: "text/csv;charset=utf-8;"
 });

 const url = URL.createObjectURL(blob);
 const link = document.createElement("a");

 link.href = url;
 link.download = filename;
 link.click();

 URL.revokeObjectURL(url);
}

function exportCSV() {
 const rows = [
  ["Complaint ID", "User", "Title", "Category", "Location", "Priority", "Status", "Date"]
 ];

 complaints.forEach(c => rows.push([
  c.id, c.user, c.title, c.category,
  c.location, c.priority, c.status, c.created
 ]));

 downloadCSV("WaterGuard_Complaints.csv", rows);
}

function exportTankers() {
 const rows = [
  ["Request ID", "User", "Area", "Address", "Size", "Status", "Date"]
 ];

 tankers.forEach(t => rows.push([
  t.id, t.user, t.area, t.address, t.size, t.status, t.date
 ]));

 downloadCSV("WaterGuard_Tankers.csv", rows);
}

/* SETTINGS */

function changeLanguage(language) {
 document.getElementById("language").value = language;
 save(DB.settings, {
  language,
  theme: document.getElementById("themePreference")?.value || "light"
 });

 alert("Language preference saved. Complete translations can be connected in the next localization phase.");
}

function changeTheme(theme) {
 document.body.classList.toggle("dark", theme === "dark");
}

function saveSettings() {
 const settings = {
  language: document.getElementById("language").value,
  notification: document.getElementById("notificationPreference").value,
  theme: document.getElementById("themePreference").value
 };

 save(DB.settings, settings);
 changeTheme(settings.theme);
 alert("Settings saved.");
}

/* INITIALIZATION */

function initialize() {
 const dateInput = document.getElementById("dateTime");

 dateInput.value = new Date().toISOString().slice(0, 16);

 const settings = load(DB.settings, {});

 if (settings.language) {
  document.getElementById("language").value = settings.language;
 }

 if (settings.theme) {
  document.getElementById("themePreference").value = settings.theme;
  changeTheme(settings.theme);
 }

 renderAds();
}

initialize();


