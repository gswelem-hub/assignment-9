
/* =====================================
   1. Select HTML Elements
===================================== */

const addContactBtn = document.getElementById("addContactBtn");
const contactModal = document.getElementById("contactModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const contactForm = document.getElementById("contactForm");

const contactName = document.getElementById("contactName");
const contactPhone = document.getElementById("contactPhone");
const contactEmail = document.getElementById("contactEmail");
const contactAddress = document.getElementById("contactAddress");
const contactGroup = document.getElementById("contactGroup");
const contactNotes = document.getElementById("contactNotes");

const isFavorite = document.getElementById("isFavorite");
const isEmergency = document.getElementById("isEmergency");

const photoInput = document.getElementById("photoInput");
const photoPreview = document.getElementById("photoPreview");

const contactsContainer = document.getElementById("contactsContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const emergencyContainer = document.getElementById("emergencyContainer");

const searchInput = document.getElementById("searchInput");

const totalCount = document.getElementById("totalCount");
const favoriteCount = document.getElementById("favoriteCount");
const emergencyCount = document.getElementById("emergencyCount");

const sectionTitle = document.getElementById("sectionTitle");
const contactsSubtitle = document.getElementById("contactsSubtitle");
const modalTitle = document.getElementById("modalTitle");


/* =====================================
   2. Application Data
===================================== */

// Load contacts from LocalStorage
let contacts = [];

try {
    const savedContacts = localStorage.getItem("contactHubContacts");
    const parsedContacts = savedContacts ? JSON.parse(savedContacts) : [];

    contacts = Array.isArray(parsedContacts) ? parsedContacts : [];
} catch (error) {
    console.error("Could not load saved contacts:", error);
    contacts = [];
}

let editingContactId = null;
let currentPhoto = "";


/* =====================================
   3. Save Data
===================================== */

function saveContacts() {
    try {
        localStorage.setItem(
            "contactHubContacts",
            JSON.stringify(contacts)
        );

        return true;

    } catch (error) {
        console.error("Could not save contacts:", error);

        Swal.fire({
            icon: "error",
            title: "Storage Error",
            text: "Unable to save your data. The image may be too large."
        });

        return false;
    }
}


/* =====================================
   4. HTML Safety
===================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}


/* =====================================
   5. Modal Functions
===================================== */

function openModal() {
    contactModal.classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    contactModal.classList.remove("show");
    document.body.style.overflow = "";
}

function resetForm() {
    contactForm.reset();

    currentPhoto = "";
    photoPreview.innerHTML = '<i class="bi bi-person-fill"></i>';

    editingContactId = null;
    modalTitle.textContent = "Add New Contact";
}

function openAddModal() {
    resetForm();
    openModal();
}

function closeAndResetModal() {
    closeModal();
    resetForm();
}

addContactBtn.addEventListener("click", openAddModal);

closeModalBtn.addEventListener("click", closeAndResetModal);

cancelModalBtn.addEventListener("click", closeAndResetModal);

// Close modal when clicking outside
contactModal.addEventListener("click", function (event) {
    if (event.target === contactModal) {
        closeAndResetModal();
    }
});

// Close modal using Escape key
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && contactModal.classList.contains("show")) {
        closeAndResetModal();
    }
});


/* =====================================
   6. Upload Contact Photo
===================================== */

photoInput.addEventListener("change", function () {
    const file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        Swal.fire("Invalid File", "Please choose an image.", "error");
        photoInput.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        Swal.fire(
            "Image Too Large",
            "Please choose an image smaller than 1 MB.",
            "warning"
        );

        photoInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        currentPhoto = event.target.result;

        photoPreview.innerHTML = `
            <img src="${currentPhoto}" alt="Contact Photo">
        `;
    };

    reader.readAsDataURL(file);
});


/* =====================================
   7. Render Contact Avatar
===================================== */

function getAvatar(contact) {
    if (contact.photo) {
        return `
            <img src="${contact.photo}" alt="Contact Photo">
        `;
    }

    return `<i class="bi bi-person-fill"></i>`;
}


/* =====================================
   8. Render Contacts
===================================== */

function renderContacts(list = contacts) {

    if (list.length === 0) {
        contactsContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="bi bi-person-vcard"></i>
                </div>

                <h3>No contacts found</h3>

                <p>Click "Add Contact" to get started</p>
            </div>
        `;

        return;
    }

    contactsContainer.innerHTML = list.map(function (contact) {

        const name = escapeHTML(contact.name);
        const phone = escapeHTML(contact.phone);
        const email = escapeHTML(contact.email);
        const address = escapeHTML(contact.address);
        const group = escapeHTML(contact.group);
        const notes = escapeHTML(contact.notes);

        const safePhone = contact.phone.replace(/[^\d+*#]/g, "");

        return `
            <div class="contact-card">

                <div class="contact-top">

                    <div class="contact-avatar">
                        ${getAvatar(contact)}
                    </div>

                    <div class="contact-info">
                        <h3>${name}</h3>
                        <p>${group || "No Group"}</p>
                    </div>

                </div>


                <div class="contact-tags">

                    ${contact.group ? `
                        <span class="tag">${group}</span>
                    ` : ""}

                    ${contact.favorite ? `
                        <span class="tag">
                            <i class="bi bi-star-fill"></i>
                            Favorite
                        </span>
                    ` : ""}

                    ${contact.emergency ? `
                        <span class="tag emergency-tag">
                            <i class="bi bi-heart-pulse-fill"></i>
                            Emergency
                        </span>
                    ` : ""}

                </div>


                <div class="contact-details">

                    <div>
                        <i class="bi bi-telephone"></i>
                        <span>${phone}</span>
                    </div>

                    ${contact.email ? `
                        <div>
                            <i class="bi bi-envelope"></i>
                            <span>${email}</span>
                        </div>
                    ` : ""}

                    ${contact.address ? `
                        <div>
                            <i class="bi bi-geo-alt"></i>
                            <span>${address}</span>
                        </div>
                    ` : ""}

                </div>

                ${contact.notes ? `
                    <p class="contact-notes">
                        ${notes}
                    </p>
                ` : ""}


                <div class="contact-actions">

                    <button
                        class="action-btn ${contact.favorite ? "active" : ""}"
                        data-action="favorite"
                        data-id="${escapeHTML(contact.id)}"
                        title="Toggle Favorite"
                    >
                        <i class="bi bi-star-fill"></i>
                    </button>

                    <a
                        class="action-btn call"
                        href="tel:${safePhone}"
                        title="Call"
                    >
                        <i class="bi bi-telephone-fill"></i>
                    </a>

                    ${contact.email ? `
                        <a
                            class="action-btn email"
                            href="mailto:${encodeURIComponent(contact.email)}"
                            title="Send Email"
                        >
                            <i class="bi bi-envelope-fill"></i>
                        </a>
                    ` : ""}

                    <button
                        class="action-btn"
                        data-action="edit"
                        data-id="${escapeHTML(contact.id)}"
                        title="Edit"
                    >
                        <i class="bi bi-pencil-fill"></i>
                    </button>

                    <button
                        class="action-btn delete"
                        data-action="delete"
                        data-id="${escapeHTML(contact.id)}"
                        title="Delete"
                    >
                        <i class="bi bi-trash-fill"></i>
                    </button>

                </div>

            </div>
        `;

    }).join("");
}


/* =====================================
   9. Render Sidebar
===================================== */

function renderSidebar() {

    const favorites = contacts.filter(contact => contact.favorite);

    const emergencyContacts = contacts.filter(
        contact => contact.emergency
    );

    // Favorites
    if (favorites.length === 0) {

        favoritesContainer.innerHTML = `
            <p class="side-empty">No favorites yet</p>
        `;

    } else {

        favoritesContainer.innerHTML = favorites.map(contact => `
            <div class="mini-contact">

                <div class="mini-avatar">
                    ${getAvatar(contact)}
                </div>

                <div>
                    <h4>${escapeHTML(contact.name)}</h4>
                    <p>${escapeHTML(contact.phone)}</p>
                </div>

            </div>
        `).join("");

    }


    // Emergency
    if (emergencyContacts.length === 0) {

        emergencyContainer.innerHTML = `
            <p class="side-empty">No emergency contacts</p>
        `;

    } else {

        emergencyContainer.innerHTML = emergencyContacts.map(contact => `
            <div class="mini-contact">

                <div class="mini-avatar">
                    ${getAvatar(contact)}
                </div>

                <div>
                    <h4>${escapeHTML(contact.name)}</h4>
                    <p>${escapeHTML(contact.phone)}</p>
                </div>

            </div>
        `).join("");

    }
}


/* =====================================
   10. Update Statistics
===================================== */

function updateStatistics() {

    const favorites = contacts.filter(
        contact => contact.favorite
    ).length;

    const emergency = contacts.filter(
        contact => contact.emergency
    ).length;

    totalCount.textContent = contacts.length;
    favoriteCount.textContent = favorites;
    emergencyCount.textContent = emergency;

    contactsSubtitle.textContent =
        `Manage and organize your ${contacts.length} contacts`;
}


/* =====================================
   11. Refresh Application
===================================== */

function refreshApp() {

    renderContacts();
    renderSidebar();
    updateStatistics();

}


/* =====================================
   12. Add New Contact
===================================== */

contactForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = contactName.value.trim();
    const phone = contactPhone.value.trim();
    const email = contactEmail.value.trim();
    const address = contactAddress.value.trim();
    const group = contactGroup.value;
    const notes = contactNotes.value.trim();

    // Name Validation
    if (name.length < 2) {

        Swal.fire(
            "Invalid Name",
            "Name must contain at least 2 characters.",
            "warning"
        );

        return;
    }

    // Phone Validation
    const phonePattern = /^\+?[0-9\s()-]{7,20}$/;

    if (!phonePattern.test(phone) || !/[0-9]/.test(phone)) {

        Swal.fire(
            "Invalid Phone",
            "Please enter a valid phone number.",
            "warning"
        );

        return;
    }

    // Email Validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email && !emailPattern.test(email)) {

        Swal.fire(
            "Invalid Email",
            "Please enter a valid email address.",
            "warning"
        );

        return;
    }


    // Create Contact Object
    const contactData = {

        id: editingContactId || (
            crypto.randomUUID
                ? crypto.randomUUID()
                : Date.now().toString()
        ),

        name: name,
        phone: phone,
        email: email,
        address: address,
        group: group,
        notes: notes,
        favorite: isFavorite.checked,
        emergency: isEmergency.checked,
        photo: currentPhoto

    };


    // Update Existing Contact
    if (editingContactId !== null) {

        const index = contacts.findIndex(
            contact => contact.id === editingContactId
        );

        if (index === -1) return;

        const previousContact = contacts[index];

        contactData.photo = currentPhoto || previousContact.photo;

        contacts[index] = contactData;

        if (!saveContacts()) {
            contacts[index] = previousContact;
            return;
        }

        closeAndResetModal();

        refreshApp();

        Swal.fire({
            icon: "success",
            title: "Contact Updated!",
            text: "Contact information has been updated.",
            timer: 1800,
            showConfirmButton: false
        });

    }

    // Add New Contact
    else {

        contacts.push(contactData);

        if (!saveContacts()) {
            contacts.pop();
            return;
        }

        closeAndResetModal();

        refreshApp();

        Swal.fire({
            icon: "success",
            title: "Contact Added!",
            text: "New contact has been added successfully.",
            timer: 1800,
            showConfirmButton: false
        });

    }

});


/* =====================================
   13. Edit Contact
===================================== */

function editContact(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );

    if (!contact) return;

    editingContactId = id;

    modalTitle.textContent = "Edit Contact";

    contactName.value = contact.name;
    contactPhone.value = contact.phone;
    contactEmail.value = contact.email || "";
    contactAddress.value = contact.address || "";
    contactGroup.value = contact.group || "";
    contactNotes.value = contact.notes || "";

    isFavorite.checked = contact.favorite;
    isEmergency.checked = contact.emergency;

    currentPhoto = contact.photo || "";

    if (currentPhoto) {
        photoPreview.innerHTML = `
            <img src="${currentPhoto}" alt="Contact Photo">
        `;
    } else {
        photoPreview.innerHTML = `
            <i class="bi bi-person-fill"></i>
        `;
    }

    openModal();

}


/* =====================================
   14. Delete Contact
===================================== */

function deleteContact(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );

    if (!contact) return;

    Swal.fire({

        title: "Are you sure?",
        text: `You are about to delete ${contact.name}.`,
        icon: "warning",

        showCancelButton: true,

        confirmButtonColor: "#e11d48",
        cancelButtonColor: "#6b7280",

        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel"

    }).then(function (result) {

        if (result.isConfirmed) {

            const oldContacts = [...contacts];

            contacts = contacts.filter(
                contact => contact.id !== id
            );

            if (!saveContacts()) {
                contacts = oldContacts;
                return;
            }

            refreshApp();

            Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Contact has been deleted.",
                timer: 1600,
                showConfirmButton: false
            });

        }

    });

}


/* =====================================
   15. Toggle Favorite
===================================== */

function toggleFavorite(id) {

    const contact = contacts.find(
        contact => contact.id === id
    );

    if (!contact) return;

    const previousValue = contact.favorite;

    contact.favorite = !contact.favorite;

    if (!saveContacts()) {
        contact.favorite = previousValue;
        return;
    }

    refreshApp();

}


/* =====================================
   16. Contact Actions
===================================== */

contactsContainer.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "edit") {
        editContact(id);
    }

    else if (action === "delete") {
        deleteContact(id);
    }

    else if (action === "favorite") {
        toggleFavorite(id);
    }

});


/* =====================================
   17. Search Contacts
===================================== */

searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value
        .trim()
        .toLowerCase();

    const filteredContacts = contacts.filter(function (contact) {

        return (
            contact.name.toLowerCase().includes(searchValue) ||

            contact.phone.toLowerCase().includes(searchValue) ||

            (contact.email || "").toLowerCase().includes(searchValue)
        );

    });

    renderContacts(filteredContacts);

});


/* =====================================
   18. Initial Application Load
===================================== */

refreshApp();
