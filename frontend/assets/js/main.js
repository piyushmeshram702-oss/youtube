// 🔐 AUTH CHECK
const user = localStorage.getItem("user");

if (!user) {
    window.location.href = "auth.html";
}

// 👤 USER DATA
if (user) {
    const userData = JSON.parse(user);
    if (userData) {
        const userNameEl = document.getElementById("userName");
        if (userNameEl) {
            userNameEl.innerText = " • " + userData.name;
        }
    }
}


// 📄 PAGE SYSTEM
const pages = [...document.querySelectorAll('.page')];
const routeLinks = [...document.querySelectorAll('[data-route]')];
const navLinks = [...document.querySelectorAll('.nav-link')];
const mobileToggle = document.querySelector('.mobile-menu-toggle');
const mobilePanel = document.getElementById('mobilePanel');


// 🔁 ROUTING FUNCTION
function showPage(hash) {
    const id = hash && document.querySelector(hash) ? hash.slice(1) : 'home';

    pages.forEach(page => {
        page.classList.toggle('active', page.id === id);
    });

    navLinks.forEach(link => {
        const active = link.getAttribute('href') === '#' + id;
        link.classList.toggle('active', active);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (mobilePanel) {
        mobilePanel.classList.remove('open');
    }
}


// 🚪 LOGOUT
function logout() {
    api.logout();
    window.location.href = "auth.html";
}


// 📡 EVENTS
window.addEventListener('hashchange', () => showPage(location.hash));

routeLinks.forEach(link => {
    link.addEventListener('click', () => {
        setTimeout(() => showPage(location.hash), 0);
    });
});

if (mobileToggle && mobilePanel) {
    mobileToggle.addEventListener('click', () => {
        mobilePanel.classList.toggle('open');
    });
}


// 🚀 INITIAL LOAD
showPage(location.hash || '#home');

// FILE SELECT & UPLOAD LOGIC (only for upload page)
const fileInput = document.getElementById("videoFile") || document.getElementById("fileInput");
const chooseBtn = document.getElementById("chooseBtn");
const fileNameText = document.getElementById("fileNameText");
const fileStatusText = document.getElementById("fileStatusText");
const barFill = document.getElementById("barFill");
const progressLabel = document.getElementById("progressLabel");

if (chooseBtn && fileInput) {
  chooseBtn.addEventListener("click", () => fileInput.click());
}

if (fileInput) {
  fileInput.addEventListener("change", () => {
    if (!fileInput.files.length) return;

    const file = fileInput.files[0];

    if (fileNameText) fileNameText.textContent = file.name;
    if (fileStatusText) fileStatusText.textContent = "File selected";

    let p = 0;
    const timer = setInterval(() => {
      p += 10;
      if (barFill) barFill.style.width = p + "%";
      if (progressLabel) progressLabel.textContent = p + "%";
      if (p >= 100) clearInterval(timer);
    }, 100);
  });
}

// UPLOAD FORM HANDLER (only for upload page)
const uploadForm = document.getElementById("uploadForm");
if (uploadForm) {
  uploadForm.addEventListener("submit", function(e){
    e.preventDefault();

    const title = document.getElementById("title").value;
    const category = document.getElementById("category").value;
    const file = fileInput.files[0];

    if (!file) {
      alert("Select a video");
      return;
    }

    // Create object URL for the video file
    const url = URL.createObjectURL(file);

    // Get or initialize videos array
    let videos = JSON.parse(localStorage.getItem("videos")) || [];

    videos.push({
      title,
      category,
      url,
      uploadedAt: new Date().toISOString()
    });

    // Save to localStorage
    localStorage.setItem("videos", JSON.stringify(videos));

    alert("Video uploaded successfully!");
  });
}