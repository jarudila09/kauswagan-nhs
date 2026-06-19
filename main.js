/* ===========================================================
   KAUSWAGAN NATIONAL HIGH SCHOOL — Site interactivity
   =========================================================== */

// Mobile nav toggle
document.addEventListener("DOMContentLoaded", function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      const expanded = nav.classList.contains("open");
      toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    });
  }

  // Mark current page link active
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === path) link.classList.add("active");
  });

  renderHomeAnnouncements();
  renderAnnouncementsPage();
});

const CATEGORY_LABEL = {
  academic: "Academic",
  event: "Event",
  urgent: "Urgent"
};

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });
}

function announcementCardHTML(item) {
  const tagClass = item.category === "urgent" ? "urgent" : item.category === "event" ? "event" : "academic";
  return `
    <article class="announce-card">
      <span class="tag ${tagClass}">${CATEGORY_LABEL[item.category] || "Notice"}</span>
      <span class="date">${formatDate(item.date)}</span>
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.body)}</p>
    </article>
  `;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Home page: show up to 3 most recent/pinned announcements
function renderHomeAnnouncements() {
  const mount = document.getElementById("home-announcements");
  if (!mount || typeof KNHS_DATA === "undefined") return;
  const items = KNHS_DATA.getAll().slice(0, 3);
  if (items.length === 0) {
    mount.innerHTML = `<div class="announce-empty">No announcements yet. Please check back soon.</div>`;
    return;
  }
  mount.innerHTML = items.map(announcementCardHTML).join("");
}

// Full announcements page with filtering
function renderAnnouncementsPage() {
  const mount = document.getElementById("all-announcements");
  if (!mount || typeof KNHS_DATA === "undefined") return;

  const filterButtons = document.querySelectorAll("[data-filter]");
  let activeFilter = "all";

  function draw() {
    let items = KNHS_DATA.getAll();
    if (activeFilter !== "all") {
      items = items.filter((i) => i.category === activeFilter);
    }
    if (items.length === 0) {
      mount.innerHTML = `<div class="announce-empty">No announcements in this category yet.</div>`;
      return;
    }
    mount.innerHTML = items.map(announcementCardHTML).join("");
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("btn-primary"));
      filterButtons.forEach((b) => b.classList.add("btn-outline"));
      btn.classList.remove("btn-outline");
      btn.classList.add("btn-primary");
      activeFilter = btn.dataset.filter;
      draw();
    });
  });

  draw();
}
