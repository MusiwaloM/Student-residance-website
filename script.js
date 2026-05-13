const STORAGE_KEY = "residence_complaints";
const LAUNDRY_STORAGE_KEY = "residence_laundry_schedule";
const STUDENTS_STORAGE_KEY = "residence_students";
const MANAGERS_STORAGE_KEY = "residence_managers";
const STUDENT_SESSION_KEY = "residence_student_session";
const MANAGEMENT_SESSION_KEY = "residence_management_session";
const MANAGER_SESSION_KEY = "residence_manager_session";
const ACCOUNTS_RESET_MARKER_KEY = "residence_accounts_reset_once_v1";
const STUDENTS_MANAGER_PIN = "24";
const DEFAULT_MANAGER_ID = "admin";

const registrationSection = document.getElementById("registrationSection");
const managerRegistrationSection = document.getElementById("managerRegistrationSection");
const registeredStudentsSection = document.getElementById("registeredStudentsSection");
const authSection = document.getElementById("authSection");
const authStatus = document.getElementById("authStatus");
const authLoginForm = document.getElementById("authLoginForm");
const authLoginSubmitBtn = document.getElementById("authLoginSubmitBtn");
const studentLogoutBtn = document.getElementById("studentLogoutBtn");
const moreOptionsBtn = document.getElementById("moreOptionsBtn");
const moreOptionsMenu = document.getElementById("moreOptionsMenu");
const openStudentRegistrationBtn = document.getElementById("openStudentRegistrationBtn");
const openManagerRegistrationBtn = document.getElementById("openManagerRegistrationBtn");
const managementLogoutAction = document.getElementById("managementLogoutAction");
const complaintEntrySection = document.getElementById("complaintEntrySection");
const managementComplaintsSection = document.getElementById("managementComplaintsSection");
const laundryManagementSection = document.getElementById("laundryManagementSection");
const laundryDatesSection = document.getElementById("laundryDatesSection");

const studentForm = document.getElementById("studentForm");
const studentsTableBody = document.getElementById("studentsTableBody");
const studentsEmptyState = document.getElementById("studentsEmptyState");
const clearStudentsBtn = document.getElementById("clearStudentsBtn");
const studentSuccessMessage = document.getElementById("studentSuccessMessage");
const managerRegistrationForm = document.getElementById("managerRegistrationForm");
const managerRegistrationSuccess = document.getElementById("managerRegistrationSuccess");

const complaintForm = document.getElementById("complaintForm");
const complaintStudentNameInput = document.getElementById("studentName");
const complaintRoomNumberInput = document.getElementById("roomNumber");
const successMessage = document.getElementById("successMessage");
const complaintsTableBody = document.getElementById("complaintsTableBody");
const emptyState = document.getElementById("emptyState");
const clearComplaintsBtn = document.getElementById("clearComplaintsBtn");

const laundryForm = document.getElementById("laundryForm");
const laundryTableBody = document.getElementById("laundryTableBody");
const laundryEmptyState = document.getElementById("laundryEmptyState");
const clearLaundryBtn = document.getElementById("clearLaundryBtn");
const laundrySuccessMessage = document.getElementById("laundrySuccessMessage");

let loggedInStudent = null;
let loggedInManager = null;
let managementLoggedIn = false;
let activeRegistrationPanel = null;

function getAllRoomSlots() {
  const slots = [];
  const letters = ["A", "B", "C", "D"];
  for (let i = 1; i <= 50; i += 1) {
    for (const letter of letters) {
      slots.push(`ROOM ${i}${letter}`);
    }
  }
  return slots;
}

function allocateRandomAvailableRoom(existingStudents) {
  const allSlots = getAllRoomSlots();
  const occupied = new Set(
    (existingStudents || [])
      .map((student) => (student && student.apartment ? student.apartment.toString().trim().toUpperCase() : ""))
      .filter(Boolean)
  );
  const available = allSlots.filter((slot) => !occupied.has(slot));
  if (available.length === 0) return null;
  const pick = available[Math.floor(Math.random() * available.length)];
  return pick;
}

const readJson = (k) => {
  const raw = localStorage.getItem(k);
  return raw ? JSON.parse(raw) : [];
};
const saveJson = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const readComplaints = () => readJson(STORAGE_KEY);
const saveComplaints = (v) => saveJson(STORAGE_KEY, v);
const readLaundrySchedule = () => readJson(LAUNDRY_STORAGE_KEY);
const saveLaundrySchedule = (v) => saveJson(LAUNDRY_STORAGE_KEY, v);
const readStudents = () => readJson(STUDENTS_STORAGE_KEY);
const saveStudents = (v) => saveJson(STUDENTS_STORAGE_KEY, v);
const readManagers = () => {
  const managers = readJson(MANAGERS_STORAGE_KEY);
  if (managers.length > 0) return managers;
  const defaultManager = [{ id: DEFAULT_MANAGER_ID, name: "Default Manager", pin: STUDENTS_MANAGER_PIN, createdAt: Date.now() }];
  saveJson(MANAGERS_STORAGE_KEY, defaultManager);
  return defaultManager;
};
const saveManagers = (v) => saveJson(MANAGERS_STORAGE_KEY, v);
const readStudentSession = () => {
  const raw = localStorage.getItem(STUDENT_SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
};
const saveStudentSession = (v) => localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(v));
const clearStudentSession = () => localStorage.removeItem(STUDENT_SESSION_KEY);
const readManagementSession = () => localStorage.getItem(MANAGEMENT_SESSION_KEY) === "true";
const saveManagementSession = (v) => localStorage.setItem(MANAGEMENT_SESSION_KEY, v ? "true" : "false");
const readManagerSession = () => {
  const raw = localStorage.getItem(MANAGER_SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
};
const saveManagerSession = (v) => localStorage.setItem(MANAGER_SESSION_KEY, JSON.stringify(v));
const clearManagerSession = () => localStorage.removeItem(MANAGER_SESSION_KEY);

function resetAccountsOnce() {
  const alreadyReset = localStorage.getItem(ACCOUNTS_RESET_MARKER_KEY) === "true";
  if (alreadyReset) return;
  saveStudents([]);
  saveManagers([]);
  clearStudentSession();
  clearManagerSession();
  saveManagementSession(false);
  localStorage.setItem(ACCOUNTS_RESET_MARKER_KEY, "true");
}

const formatDate = (timestamp) => new Date(timestamp).toLocaleString();
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function renderComplaints() {
  complaintsTableBody.innerHTML = "";
  const complaints = readComplaints();
  if (complaints.length === 0) {
    emptyState.hidden = false;
    return;
  }
  emptyState.hidden = true;
  complaints.slice().reverse().forEach((complaint) => {
    const row = document.createElement("tr");
    const photoCellContent = complaint.issuePhoto
      ? `<img class="complaint-photo" src="${complaint.issuePhoto}" alt="Complaint evidence photo" />`
      : "No photo";
    row.innerHTML = `<td>${formatDate(complaint.createdAt)}</td><td>${complaint.studentName}</td><td>${complaint.roomNumber}</td><td>${complaint.category}</td><td>${complaint.issueDetails}</td><td>${photoCellContent}</td>`;
    complaintsTableBody.appendChild(row);
  });
}

function renderStudents() {
  if (!studentsTableBody || !studentsEmptyState) return;
  studentsTableBody.innerHTML = "";
  const students = readStudents();
  if (students.length === 0) {
    studentsEmptyState.hidden = false;
    return;
  }
  studentsEmptyState.hidden = true;
  students.slice().reverse().forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${formatDate(student.createdAt)}</td><td>${student.name}</td><td>${student.studentId}</td><td>${student.apartment || ""}</td>`;
    studentsTableBody.appendChild(row);
  });
}

function renderLaundrySchedule() {
  if (!laundryTableBody || !laundryEmptyState) return;
  laundryTableBody.innerHTML = "";
  const schedule = readLaundrySchedule();
  if (schedule.length === 0) {
    laundryEmptyState.hidden = false;
    return;
  }
  laundryEmptyState.hidden = true;
  schedule.slice().reverse().forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${item.apartment}</td><td>${item.laundryDate}</td>`;
    laundryTableBody.appendChild(row);
  });
}

function ensureStudentsHaveRooms() {
  const students = readStudents();
  let changed = false;
  students.forEach((student) => {
    if (student && !student.apartment) {
      const allocated = allocateRandomAvailableRoom(students);
      if (allocated) {
        student.apartment = allocated;
        changed = true;
      }
    }
  });
  if (changed) saveStudents(students);
}

function setActiveRegistrationPanel(panel) {
  activeRegistrationPanel = panel;
  if (registrationSection) registrationSection.hidden = panel !== "student";
  if (managerRegistrationSection) managerRegistrationSection.hidden = panel !== "manager";
  // Only toggle login visibility from registration when not in manager mode.
  // Otherwise setActiveRegistrationPanel(null) would re-show Login next to the dashboard.
  if (authSection && !managementLoggedIn) authSection.hidden = Boolean(panel);
}

function syncVisibleSections() {
  if (managementLoggedIn) {
    if (authSection) authSection.hidden = true;
    setActiveRegistrationPanel(null);
    if (registeredStudentsSection) registeredStudentsSection.hidden = false;
    if (managementComplaintsSection) managementComplaintsSection.hidden = false;
    if (laundryManagementSection) laundryManagementSection.hidden = false;
    if (laundryDatesSection) laundryDatesSection.hidden = false;
    if (complaintEntrySection) complaintEntrySection.hidden = true;
    return;
  }

  if (authSection) authSection.hidden = Boolean(activeRegistrationPanel);
  setActiveRegistrationPanel(activeRegistrationPanel);
  if (registeredStudentsSection) registeredStudentsSection.hidden = true;
  if (managementComplaintsSection) managementComplaintsSection.hidden = true;
  if (laundryManagementSection) laundryManagementSection.hidden = true;
  if (complaintEntrySection) complaintEntrySection.hidden = !loggedInStudent;
  if (laundryDatesSection) laundryDatesSection.hidden = !loggedInStudent;
}

function applyLoggedInStudentToComplaintForm() {
  if (!loggedInStudent || !complaintStudentNameInput || !complaintRoomNumberInput) return;
  complaintStudentNameInput.value = loggedInStudent.name;
  complaintRoomNumberInput.value = loggedInStudent.apartment;
}

function setStudentLoginState(student) {
  loggedInStudent = student;
  if (authStatus) {
    authStatus.textContent = student
      ? `Logged in as ${student.name} (${student.studentId}). You can submit complaints.`
      : "Enter your username and PIN.";
  }
  if (authLoginForm) authLoginForm.hidden = !student;
  if (studentLogoutBtn) studentLogoutBtn.hidden = !student;
  if (student) {
    saveStudentSession(student);
    applyLoggedInStudentToComplaintForm();
  } else {
    clearStudentSession();
    if (complaintForm) complaintForm.reset();
  }
  syncVisibleSections();
}

function setManagementLoginState(manager) {
  loggedInManager = manager || null;
  managementLoggedIn = Boolean(manager);
  if (authStatus && managementLoggedIn && loggedInManager) {
    authStatus.textContent = `Manager ${loggedInManager.name} logged in.`;
  }
  saveManagementSession(managementLoggedIn);
  if (managementLoggedIn) {
    saveManagerSession(loggedInManager);
  } else {
    clearManagerSession();
    if (authLoginForm) authLoginForm.hidden = false;
  }
  syncVisibleSections();
}

if (studentForm) {
  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(studentForm);
    const studentId = formData.get("residentStudentId").toString().trim();
    const studentPin = formData.get("residentStudentPin").toString().trim();
    if (!studentId) return window.alert("Student ID is required.");
    if (!studentPin) return window.alert("Student PIN is required.");
    const students = readStudents();
    if (students.find((s) => s.studentId && s.studentId.toLowerCase() === studentId.toLowerCase())) {
      return window.alert("This Student ID is already registered.");
    }
    const allocatedRoom = allocateRandomAvailableRoom(students);
    if (!allocatedRoom) {
      return window.alert("All rooms are full. No room slots available.");
    }
    students.push({
      name: formData.get("residentName").toString().trim(),
      studentId,
      pin: studentPin,
      apartment: allocatedRoom,
      createdAt: Date.now(),
    });
    saveStudents(students);
    studentForm.reset();
    if (studentSuccessMessage) {
      studentSuccessMessage.hidden = false;
      setTimeout(() => (studentSuccessMessage.hidden = true), 2200);
    }
    window.alert(`Student registered.\nAllocated room: ${allocatedRoom}\nStudent PIN: ${studentPin}`);
    renderStudents();
    setActiveRegistrationPanel(null);
    syncVisibleSections();
  });
}

if (clearStudentsBtn) {
  clearStudentsBtn.addEventListener("click", () => {
    if (!window.confirm("Are you sure you want to remove all recorded students?")) return;
    saveStudents([]);
    renderStudents();
  });
}

if (managementLogoutAction) {
  managementLogoutAction.addEventListener("click", () => setManagementLoginState(null));
}

if (moreOptionsBtn) {
  moreOptionsBtn.addEventListener("click", () => {
    if (!moreOptionsMenu) return;
    moreOptionsMenu.hidden = !moreOptionsMenu.hidden;
  });
}

if (openStudentRegistrationBtn) {
  openStudentRegistrationBtn.addEventListener("click", () => {
    setActiveRegistrationPanel("student");
    syncVisibleSections();
    if (moreOptionsMenu) moreOptionsMenu.hidden = true;
  });
}

if (openManagerRegistrationBtn) {
  openManagerRegistrationBtn.addEventListener("click", () => {
    setActiveRegistrationPanel("manager");
    syncVisibleSections();
    if (moreOptionsMenu) moreOptionsMenu.hidden = true;
  });
}

document.addEventListener("click", (event) => {
  if (!moreOptionsMenu || !moreOptionsBtn) return;
  if (moreOptionsMenu.hidden) return;
  const clickedInsideMenu = moreOptionsMenu.contains(event.target);
  const clickedButton = moreOptionsBtn.contains(event.target);
  if (!clickedInsideMenu && !clickedButton) moreOptionsMenu.hidden = true;
});

if (authLoginForm) {
  authLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(authLoginForm);
    const username = formData.get("loginUsername").toString().trim().toLowerCase();
    const pin = formData.get("loginPin").toString().trim();
    if (!username || !pin) return;

    const matchedManager = readManagers().find(
      (manager) => manager.id && manager.pin && manager.id.toLowerCase() === username && manager.pin === pin
    );
    if (matchedManager) {
      authLoginForm.reset();
      return setManagementLoginState(matchedManager);
    }

    const matchedStudent = readStudents().find(
      (student) =>
        ((student.studentId && student.studentId.toLowerCase() === username) ||
          (student.name && student.name.toLowerCase() === username)) &&
        student.pin === pin
    );
    if (!matchedStudent) {
      return window.alert("Login failed. Check your Username and PIN.");
    }
    authLoginForm.reset();
    return setStudentLoginState(matchedStudent);
  });
}

if (studentLogoutBtn) {
  studentLogoutBtn.addEventListener("click", () => setStudentLoginState(null));
}

if (managerRegistrationForm) {
  managerRegistrationForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(managerRegistrationForm);
    const managerId = formData.get("registerManagerId").toString().trim();
    const managerPin = formData.get("registerManagerPin").toString().trim();
    if (!managerId || !managerPin) return window.alert("Manager ID and PIN are required.");
    const managers = readManagers();
    if (managers.find((manager) => manager.id && manager.id.toLowerCase() === managerId.toLowerCase())) {
      return window.alert("This Manager ID already exists.");
    }
    managers.push({
      id: managerId,
      name: formData.get("registerManagerName").toString().trim(),
      pin: managerPin,
      createdAt: Date.now(),
    });
    saveManagers(managers);
    managerRegistrationForm.reset();
    if (managerRegistrationSuccess) {
      managerRegistrationSuccess.hidden = false;
      setTimeout(() => (managerRegistrationSuccess.hidden = true), 2200);
    }
    setActiveRegistrationPanel(null);
    syncVisibleSections();
  });
}

if (complaintForm) {
  complaintForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!loggedInStudent) return window.alert("Please login as a student to submit a complaint.");
    const formData = new FormData(complaintForm);
    const issuePhotoFile = formData.get("issuePhoto");
    if (!(issuePhotoFile instanceof File) || issuePhotoFile.size === 0) {
      return window.alert("Please attach a photo of the broken issue.");
    }
    let issuePhotoDataUrl = "";
    try {
      issuePhotoDataUrl = await readFileAsDataUrl(issuePhotoFile);
    } catch (error) {
      return window.alert("Photo upload failed. Please try again.");
    }
    const complaints = readComplaints();
    complaints.push({
      studentName: formData.get("studentName").toString().trim(),
      roomNumber: formData.get("roomNumber").toString().trim(),
      category: formData.get("category").toString(),
      issueDetails: formData.get("issueDetails").toString().trim(),
      issuePhoto: issuePhotoDataUrl,
      createdAt: Date.now(),
    });
    saveComplaints(complaints);
    complaintForm.reset();
    applyLoggedInStudentToComplaintForm();
    successMessage.hidden = false;
    setTimeout(() => (successMessage.hidden = true), 2200);
    renderComplaints();
  });
}

if (clearComplaintsBtn) {
  clearComplaintsBtn.addEventListener("click", () => {
    if (!window.confirm("Are you sure you want to remove all complaints?")) return;
    saveComplaints([]);
    renderComplaints();
  });
}

if (laundryForm) {
  laundryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(laundryForm);
    const schedule = readLaundrySchedule();
    schedule.push({
      apartment: formData.get("laundryApartment").toString().trim(),
      laundryDate: formData.get("laundryDate").toString(),
      createdAt: Date.now(),
    });
    saveLaundrySchedule(schedule);
    laundryForm.reset();
    if (laundrySuccessMessage) {
      laundrySuccessMessage.hidden = false;
      setTimeout(() => (laundrySuccessMessage.hidden = true), 2200);
    }
    renderLaundrySchedule();
  });
}

if (clearLaundryBtn) {
  clearLaundryBtn.addEventListener("click", () => {
    if (!window.confirm("Are you sure you want to remove all laundry dates?")) return;
    saveLaundrySchedule([]);
    renderLaundrySchedule();
  });
}

resetAccountsOnce();
const initialManagerSession = readManagementSession() ? readManagerSession() : null;
if (initialManagerSession) {
  const matchedManager = readManagers().find((manager) => manager.id === initialManagerSession.id);
  setManagementLoginState(matchedManager || null);
} else {
  setManagementLoginState(null);
}
ensureStudentsHaveRooms();
setStudentLoginState(readStudentSession());
setActiveRegistrationPanel(null);
syncVisibleSections();
renderStudents();
renderComplaints();
renderLaundrySchedule();
