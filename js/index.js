var STORAGE_KEY = "contactHubContacts";
var contacts = loadContacts();
var editingId = null;
var tempPhoto = null;
function loadContacts() {
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Couldn't load contacts:", error);
    return [];
  }
}

function saveContacts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  } catch (error) {
    console.error("Couldn't save contacts:", error);
  }
}

var addContactBtn = document.getElementById("addContactBtn");
var modalOverlay = document.getElementById("contactModalOverlay");
var closeModalBtn = document.getElementById("closeModalBtn");
var cancelBtn = document.getElementById("cancelBtn");
var saveContactBtn = document.getElementById("saveContactBtn");
var modalTitle = document.getElementById("modalTitle");

var contactIdInput = document.getElementById("contactId");
var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("email");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var avatarPreview = document.getElementById("avatarPreview");

var searchInput = document.getElementById("searchInput");
var contactsList = document.getElementById("contactsList");
var emptyState = document.getElementById("emptyState");

var totalCount = document.getElementById("totalCount");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var subtitleCount = document.getElementById("subtitleCount");

var favoritesBody = document.getElementById("favoritesBody");
var emergencyBody = document.getElementById("emergencyBody");

var nameRegex = /^[a-zA-Zأ-ي\s]{2,}$/;
var phoneRegex = /^01[0-2,5]{1}[0-9]{8}$/;
var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function showAlert(icon, title, text) {
  return Swal.fire({
    icon,
    title,
    text,
    confirmButtonColor: "#5538f8",
  });
}

function openModal(mode = "add", contact = null) {
  resetForm();

  if (mode === "edit" && contact) {
    modalTitle.textContent = "Edit Contact";
    editingId = contact.id;

    contactIdInput.value = contact.id;
    fullNameInput.value = contact.name;
    phoneNumberInput.value = contact.phone;
    emailInput.value = contact.email || "";
    addressInput.value = contact.address || "";
    groupInput.value = contact.group || "";
    notesInput.value = contact.notes || "";
    isFavoriteInput.checked = contact.isFavorite;
    isEmergencyInput.checked = contact.isEmergency;

    tempPhoto = contact.photo || null;
    if (tempPhoto) {
      avatarPreview.innerHTML = `<img src="${tempPhoto}" alt="avatar" />`;
    }
  } else {
    modalTitle.textContent = "Add New Contact";
    editingId = null;
  }

  modalOverlay.classList.add("show");
}

function closeModal() {
  modalOverlay.classList.remove("show");
  resetForm();
}

function resetForm() {
  document.getElementById("contactForm").reset();
  avatarPreview.innerHTML = `<i class="fa-solid fa-user"></i>`;
  tempPhoto = null;
  editingId = null;
}

addContactBtn.addEventListener("click", () => openModal("add"));
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

photoInput.addEventListener("change", (e) => {
  var file = e.target.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = (event) => {
    tempPhoto = event.target.result;
    avatarPreview.innerHTML = `<img src="${tempPhoto}" alt="avatar" />`;
  };
  reader.readAsDataURL(file);
});

saveContactBtn.addEventListener("click", () => {
  var name = fullNameInput.value.trim();
  var phone = phoneNumberInput.value.trim();
  var email = emailInput.value.trim();

  if (!name || !nameRegex.test(name)) {
    showAlert(
      "error",
      "Invalid Name",
      "Name should contain only letters and spaces (2-50 characters)",
    );
    fullNameInput.focus();
    return;
  }

  if (!phone || !phoneRegex.test(phone)) {
    showAlert(
      "error",
      "Invalid Phone",
      "Please enter a valid Egyptian phone number (e.g., 01012345678).",
    );
    phoneNumberInput.focus();
    return;
  }

  if (email && !emailRegex.test(email)) {
    showAlert(
      "error",
      "Invalid Email",
      "Please enter a valid email address (e.g., name@example.com).",
    );
    emailInput.focus();
    return;
  }

  var duplicatePhone = contacts.find(
    (c) => c.phone === phone && c.id !== editingId,
  );
  if (duplicatePhone) {
    showAlert(
      "error",
      "Duplicate Phone Number",
      `A contact with this phone number already exists: ${duplicatePhone.name}`,
    );
    phoneNumberInput.focus();
    return;
  }

  if (email) {
    var duplicateEmail = contacts.find(
      (c) =>
        c.email &&
        c.email.toLowerCase() === email.toLowerCase() &&
        c.id !== editingId,
    );
    if (duplicateEmail) {
      showAlert(
        "error",
        "Duplicate Email",
        `A contact with this email already exists: ${duplicateEmail.name}`,
      );
      emailInput.focus();
      return;
    }
  }

  var contactData = {
    id: editingId || Date.now().toString(),
    name,
    phone,
    email,
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: isFavoriteInput.checked,
    isEmergency: isEmergencyInput.checked,
    photo: tempPhoto,
  };

  if (editingId) {
    var index = contacts.findIndex((c) => c.id === editingId);
    contacts[index] = contactData;
    showAlert("success", "Updated!", "Contact has been updated successfully.");
  } else {
    contacts.push(contactData);
    showAlert("success", "Added!", "Contact has been added successfully.");
  }

  saveContacts();
  closeModal();
  renderAll();
});

function deleteContact(id) {
  var contact = contacts.find((c) => c.id === id);
  if (!contact) return;

  Swal.fire({
    icon: "warning",
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${contact.name}? This action cannot be undone.`,
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#64748b",
  }).then((result) => {
    if (!result.isConfirmed) return;

    contacts = contacts.filter((c) => c.id !== id);
    saveContacts();
    renderAll();
    showAlert("success", "Deleted!", "Contact has been deleted.");
  });
}

function toggleFavorite(id) {
  var contact = contacts.find((c) => c.id === id);
  if (!contact) return;

  contact.isFavorite = !contact.isFavorite;
  saveContacts();
  renderAll();
}

function toggleEmergency(id) {
  var contact = contacts.find((c) => c.id === id);
  if (!contact) return;

  contact.isEmergency = !contact.isEmergency;
  saveContacts();
  renderAll();
}

function editContact(id) {
  var contact = contacts.find((c) => c.id === id);
  if (!contact) return;
  openModal("edit", contact);
}

searchInput.addEventListener("input", () => {
  renderContactsList(searchInput.value.trim().toLowerCase());
});

function getFilteredContacts(query = "") {
  if (!query) return contacts;

  return contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query) ||
      (c.email && c.email.toLowerCase().includes(query)),
  );
}

function getInitial(name) {
  return name.trim().charAt(0).toUpperCase();
}

function createContactCardHTML(contact) {
  var avatarContent = contact.photo
    ? `<img src="${contact.photo}" alt="${contact.name}" />`
    : getInitial(contact.name);

  return `
    <div class="contact-card" data-id="${contact.id}">
      <div class="contact-card-top">
        <div class="contact-avatar-wrapper">
          <div class="contact-avatar">${avatarContent}</div>
          ${contact.isFavorite ? `<div class="badge-icon badge-favorite"><i class="fa-solid fa-star"></i></div>` : ""}
          ${contact.isEmergency ? `<div class="badge-icon badge-emergency"><i class="fa-solid fa-heart"></i></div>` : ""}
        </div>
        <div class="flex-grow-1">
          <p class="contact-name">${contact.name}</p>
          <div class="contact-detail-row mb-0">
            <div class="detail-icon-box icon-phone"><i class="fa-solid fa-phone"></i></div>
            <span>${contact.phone}</span>
          </div>
        </div>
      </div>

      ${
        contact.email
          ? `<div class="contact-detail-row">
              <div class="detail-icon-box icon-email"><i class="fa-solid fa-envelope"></i></div>
              <span>${contact.email}</span>
            </div>`
          : ""
      }

      ${
        contact.address
          ? `<div class="contact-detail-row">
              <div class="detail-icon-box icon-address"><i class="fa-solid fa-location-dot"></i></div>
              <span>${contact.address}</span>
            </div>`
          : ""
      }

      <div class="contact-tags">
        ${contact.group ? `<span class="tag-group">${contact.group}</span>` : ""}
        ${contact.isEmergency ? `<span class="tag-emergency"><i class="fa-solid fa-heart"></i> Emergency</span>` : ""}
      </div>

      <div class="contact-actions">
        <div class="contact-actions-left">
          <button class="action-btn action-call" title="Call" onclick="window.location.href='tel:${contact.phone}'">
            <i class="fa-solid fa-phone"></i>
          </button>
          ${
            contact.email
              ? `<button class="action-btn action-email" title="Email" onclick="window.location.href='mailto:${contact.email}'">
                  <i class="fa-solid fa-envelope"></i>
                </button>`
              : ""
          }
        </div>
        <div class="contact-actions-right">
          <button class="action-btn action-fav ${contact.isFavorite ? "active" : ""}" onclick="toggleFavorite('${contact.id}')" title="Favorite">
            <i class="fa-solid fa-star"></i>
          </button>
          <button class="action-btn action-emergency ${contact.isEmergency ? "active" : ""}" onclick="toggleEmergency('${contact.id}')" title="Emergency">
            <i class="fa-solid fa-heart"></i>
          </button>
          <button class="action-btn action-edit" onclick="editContact('${contact.id}')" title="Edit">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="action-btn action-delete" onclick="deleteContact('${contact.id}')" title="Delete">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderContactsList(query = "") {
  var filtered = getFilteredContacts(query);

  if (filtered.length === 0) {
    contactsList.innerHTML = "";
    emptyState.style.display = "flex";
    return;
  }

  emptyState.style.display = "none";
  contactsList.innerHTML = filtered.map(createContactCardHTML).join("");
}

function createMiniRowHTML(contact) {
  var avatarContent = contact.photo
    ? `<img src="${contact.photo}" alt="${contact.name}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;" />`
    : getInitial(contact.name);

  return `
    <div class="mini-contact-row">
      <div class="mini-contact-left">
        <div class="mini-avatar">${avatarContent}</div>
        <div>
          <p class="mini-contact-name">${contact.name}</p>
          <p class="mini-contact-phone">${contact.phone}</p>
        </div>
      </div>
      <button class="mini-call-btn" onclick="window.location.href='tel:${contact.phone}'">
        <i class="fa-solid fa-phone"></i>
      </button>
    </div>
  `;
}

function renderSidePanels() {
  var favs = contacts.filter((c) => c.isFavorite);
  var emergencies = contacts.filter((c) => c.isEmergency);

  favoritesBody.innerHTML = favs.length
    ? favs.map(createMiniRowHTML).join("")
    : `<p class="empty-text">No favorites yet</p>`;

  emergencyBody.innerHTML = emergencies.length
    ? emergencies.map(createMiniRowHTML).join("")
    : `<p class="empty-text">No emergency contacts</p>`;
}

function renderCounters() {
  totalCount.textContent = contacts.length;
  favoritesCount.textContent = contacts.filter((c) => c.isFavorite).length;
  emergencyCount.textContent = contacts.filter((c) => c.isEmergency).length;
  subtitleCount.textContent = contacts.length;
}

function renderAll() {
  renderContactsList(searchInput.value.trim().toLowerCase());
  renderSidePanels();
  renderCounters();
}
renderAll();
