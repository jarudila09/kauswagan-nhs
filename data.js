/* ===========================================================
   KAUSWAGAN NATIONAL HIGH SCHOOL — Shared data layer
   Announcements are stored in the browser's localStorage so the
   site needs no server or database to run. The admin page writes
   to this store; the public pages read from it.

   To upgrade later to a real shared database (so updates posted
   by the admin show up for every visitor, not just this browser),
   swap the functions in this file for calls to a backend such as
   Firebase, Supabase, or a small API — the rest of the site does
   not need to change, since every page only talks to KNHS_DATA.
   =========================================================== */

const KNHS_DATA = (function () {
  const STORAGE_KEY = "knhs_announcements";
  const AUTH_KEY = "knhs_admin_session";

  // Seed content so the site never looks empty on first load.
  const SEED = [
    {
      id: "seed-1",
      title: "Welcome to School Year 2026–2027",
      body: "Classes begin soon. Please check your section assignments posted at the school bulletin board and bring your enrollment slip on the first day.",
      category: "academic",
      date: "2026-06-15",
      pinned: true
    },
    {
      id: "seed-2",
      title: "Brigada Eskwela Volunteer Day",
      body: "Parents and community members are invited to help prepare the campus for the new school year. Bring cleaning materials if available.",
      category: "event",
      date: "2026-06-20",
      pinned: false
    },
    {
      id: "seed-3",
      title: "Submission of Form 137 for Incoming Grade 7",
      body: "Incoming Grade 7 students must submit their Form 137 and birth certificate to the Registrar's Office before classes start.",
      category: "urgent",
      date: "2026-06-18",
      pinned: false
    }
  ];

  function read() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED));
        return [...SEED];
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error("KNHS_DATA: failed to read announcements", e);
      return [...SEED];
    }
  }

  function write(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      console.error("KNHS_DATA: failed to save announcements", e);
      return false;
    }
  }

  function getAll() {
    return read().sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.date) - new Date(a.date);
    });
  }

  function add(announcement) {
    const list = read();
    const entry = {
      id: "a-" + Date.now(),
      title: announcement.title.trim(),
      body: announcement.body.trim(),
      category: announcement.category || "academic",
      date: announcement.date || new Date().toISOString().slice(0, 10),
      pinned: !!announcement.pinned
    };
    list.push(entry);
    write(list);
    return entry;
  }

  function remove(id) {
    const list = read().filter((item) => item.id !== id);
    write(list);
  }

  function togglePin(id) {
    const list = read().map((item) =>
      item.id === id ? { ...item, pinned: !item.pinned } : item
    );
    write(list);
  }

  function exportJSON() {
    const data = JSON.stringify(read(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "knhs-announcements.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  // --- Very simple client-side admin gate -------------------
  // NOTE: this checks a password in the browser only. It keeps
  // casual visitors out of the admin tools, but it is NOT secure
  // against a determined attacker, since the check happens on the
  // visitor's own device. See the README for how to harden this
  // with a real login backend before handling sensitive data.
  const ADMIN_PASSWORD = "Kauswagan2026!"; // change this before publishing

  function login(password) {
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, "true");
      return true;
    }
    return false;
  }

  function isLoggedIn() {
    return sessionStorage.getItem(AUTH_KEY) === "true";
  }

  function logout() {
    sessionStorage.removeItem(AUTH_KEY);
  }

  return { getAll, add, remove, togglePin, exportJSON, login, isLoggedIn, logout };
})();
