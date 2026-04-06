import { logoutUser } from "./auth.js";
import { saveComplaint, listenToComplaints } from "./firestore.js";
import { formatHouseAddress, formatDate, showNotification } from "./utils.js";

/**
 * Logika untuk halaman Dashboard
 */
export function setupDashboard(appState) {
  updateUserInfo(appState.currentUser);
  setupNavigation();
  setupComplaintsForm(appState.currentUser);
  setupLogout();
  setupMobileMenu();

  // Update keluhan secara real-time
  listenToComplaints((complaints) => {
    appState.complaints = complaints; // Perbarui state bersama
    renderComplaints(appState.complaints);
  });
}

function updateUserInfo(user) {
  if (!user) return;

  const elements = {
    userNameTop: document.getElementById("userNameTop"),
    welcomeText: document.getElementById("welcomeText"),
    summaryHouseDetail: document.getElementById("summaryHouseDetail"),
    profileNameTitle: document.getElementById("profileNameTitle"),
    profileFullName: document.getElementById("profileFullName"),
    profileHouseNumber: document.getElementById("profileHouseNumber"),
    profileCluster: document.getElementById("profileCluster"),
    profileEmail: document.getElementById("profileEmail"),
    profilePhone: document.getElementById("profilePhone"),
    propertyAddressText: document.getElementById("propertyAddressText"),
  };

  const name = user.name || "Resident";
  const email = user.email || "";
  const phone = user.phone || "+62 ...";
  const cluster = user.cluster || "N/A";
  const houseNumber = user.houseNumber || "N/A";
  const house = user.house || `${cluster} • No. ${houseNumber}`;
  const address = formatHouseAddress(cluster, houseNumber);

  if (elements.userNameTop) elements.userNameTop.textContent = name;
  if (elements.welcomeText)
    elements.welcomeText.textContent = `Welcome, ${name}! 👋`;
  if (elements.summaryHouseDetail)
    elements.summaryHouseDetail.textContent = house;
  if (elements.profileNameTitle) elements.profileNameTitle.textContent = name;
  if (elements.profileFullName) elements.profileFullName.textContent = name;
  if (elements.profileHouseNumber)
    elements.profileHouseNumber.textContent = houseNumber;
  if (elements.profileCluster) elements.profileCluster.textContent = cluster;
  if (elements.profileEmail) elements.profileEmail.textContent = email;
  if (elements.profilePhone) elements.profilePhone.textContent = phone;
  if (elements.propertyAddressText)
    elements.propertyAddressText.textContent = address;
}

function setupNavigation() {
  const menuItems = document.querySelectorAll(".menu-item");
  const sections = document.querySelectorAll(".section");
  const pageTitle = document.getElementById("pageTitle");

  menuItems.forEach((item) => {
    item.addEventListener("click", function (e) {
      e.preventDefault();
      const sectionId = this.dataset.section;

      sections.forEach((s) => s.classList.remove("active"));
      menuItems.forEach((m) => m.classList.remove("active"));

      const activeSection = document.getElementById(sectionId);
      if (activeSection) activeSection.classList.add("active");
      this.classList.add("active");

      if (pageTitle) pageTitle.textContent = this.textContent.trim();

      const sidebar = document.querySelector(".sidebar");
      if (sidebar) sidebar.classList.remove("active");

      const wrapper = document.querySelector(".content-wrapper");
      if (wrapper) wrapper.scrollTop = 0;
    });
  });
}

function setupComplaintsForm(currentUser) {
  const form = document.getElementById("complaintsForm");
  if (!form) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const complaintData = {
      userId: currentUser.uid,
      name: document.getElementById("complaintName").value,
      type: document.getElementById("complaintType").value,
      description: document.getElementById("complaintDesc").value,
      date: formatDate(new Date()),
    };

    if (
      !complaintData.name ||
      !complaintData.type ||
      !complaintData.description
    ) {
      alert("Please fill in all fields.");
      return;
    }

    const { success, error } = await saveComplaint(complaintData);

    if (success) {
      form.reset();
      showNotification("✓ Request submitted successfully!");
    } else {
      alert(`Error: ${error}`);
    }
  });
}

function renderComplaints(complaints) {
  const complaintsList = document.getElementById("complaintsList");
  if (!complaintsList) return;

  complaintsList.innerHTML = "";

  if (!complaints || complaints.length === 0) {
    complaintsList.innerHTML =
      '<p style="color: grey; text-align: center; padding: 20px;">No requests submitted yet.</p>';
    return;
  }

  complaints.forEach((complaint) => {
    const item = document.createElement("div");
    item.className = "complaint-item";
    item.innerHTML = `
            <h4>${complaint.name}</h4>
            <span class="complaint-type">${complaint.type}</span>
            <p class="complaint-desc">${complaint.description}</p>
            <p class="complaint-date">${complaint.date || "N/A"}</p>
        `;
    complaintsList.appendChild(item);
  });
}

function setupLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (!logoutBtn) return;

  logoutBtn.addEventListener("click", async function (e) {
    e.preventDefault();
    if (confirm("Are you sure you want to logout?")) {
      await logoutUser();
      window.location.href = "index.html";
    }
  });
}

function setupMobileMenu() {
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.querySelector(".sidebar");

  if (!menuToggle || !sidebar) return;

  menuToggle.addEventListener("click", (e) => {
    e.preventDefault();
    sidebar.classList.toggle("active");
  });

  document.addEventListener("click", (e) => {
    if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
      sidebar.classList.remove("active");
    }
  });
}
