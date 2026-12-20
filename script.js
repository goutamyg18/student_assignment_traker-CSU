"use strict";

// Get HTML elements

const assignmentForm =
    document.getElementById("assignmentForm");

const assignmentTitle =
    document.getElementById("assignmentTitle");

const subject =
    document.getElementById("subject");

const deadline =
    document.getElementById("deadline");

const description =
    document.getElementById("description");

const assignmentList =
    document.getElementById("assignmentList");

const searchInput =
    document.getElementById("searchInput");

const statusFilter =
    document.getElementById("statusFilter");

const submitButton =
    document.getElementById("submitButton");

const cancelEditButton =
    document.getElementById("cancelEditButton");

const formHeading =
    document.getElementById("formHeading");


// Load assignments from Local Storage

let assignments = [];

try {
    const savedAssignments =
        JSON.parse(localStorage.getItem("studentAssignments"));

    assignments = Array.isArray(savedAssignments)
        ? savedAssignments
        : [];

} catch (error) {
    console.error("Could not load saved assignments:", error);
    assignments = [];
}


// Track which assignment is being edited

let editingId = null;


// Get today's date in local calendar format

function getToday() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// Save assignments to Local Storage

function saveAssignments() {

    localStorage.setItem(
        "studentAssignments",
        JSON.stringify(assignments)
    );

}


// Get current assignment status

function getAssignmentStatus(assignment) {

    if (assignment.status === "Completed") {
        return "Completed";
    }

    if (assignment.deadline < getToday()) {
        return "Overdue";
    }

    return "Pending";

}


// Add or update assignment

assignmentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = assignmentTitle.value.trim();

    const subjectName = subject.value.trim();

    const dueDate = deadline.value;

    const details = description.value.trim();

    if (!title || !subjectName || !dueDate) {

        alert("Please fill in all required fields.");

        return;

    }

    if (editingId !== null) {

        const assignment = assignments.find(
            item => item.id === editingId
        );

        if (assignment) {

            assignment.title = title;

            assignment.subject = subjectName;

            assignment.deadline = dueDate;

            assignment.description = details;

        }

        alert("Assignment updated successfully!");

    } else {

        const newAssignment = {

            id: Date.now(),

            title: title,

            subject: subjectName,

            deadline: dueDate,

            description: details,

            status: "Pending"

        };

        assignments.push(newAssignment);

        alert("Assignment added successfully!");

    }

    saveAssignments();

    assignmentForm.reset();

    resetEditMode();

    displayAssignments();

});


// Display assignments

function displayAssignments() {

    assignmentList.replaceChildren();

    const searchText =
        searchInput.value.trim().toLowerCase();

    const selectedStatus = statusFilter.value;

    const filteredAssignments = assignments.filter(
        function(assignment) {

            const matchesSearch =
                assignment.title.toLowerCase().includes(searchText) ||
                assignment.subject.toLowerCase().includes(searchText) ||
                (assignment.description || "").toLowerCase().includes(searchText);

            const currentStatus =
                getAssignmentStatus(assignment);

            const matchesStatus =
                selectedStatus === "All" ||
                currentStatus === selectedStatus;

            return matchesSearch && matchesStatus;

        }
    );

    if (filteredAssignments.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent = assignments.length === 0
            ? "No assignments added yet."
            : "No matching assignments found.";

        assignmentList.appendChild(message);

    }

    filteredAssignments.forEach(function(assignment) {

        const card = document.createElement("div");

        card.className = "assignment-card";


        const title = document.createElement("h3");

        title.textContent = assignment.title;


        const subjectText = document.createElement("p");

        subjectText.textContent =
            "Subject: " + assignment.subject;


        const deadlineText = document.createElement("p");

        deadlineText.textContent =
            "Deadline: " + assignment.deadline;


        const descriptionText = document.createElement("p");

        descriptionText.textContent =
            "Description: " +
            (assignment.description || "No description provided");


        const status = getAssignmentStatus(assignment);

        const statusText = document.createElement("span");

        statusText.className =
            "status " + status.toLowerCase();

        statusText.textContent = status;


        const buttons = document.createElement("div");

        buttons.className = "card-buttons";


        // Complete button

        const completeButton =
            document.createElement("button");

        completeButton.className = "complete-button";

        completeButton.textContent =
            status === "Completed"
                ? "Mark Pending"
                : "Mark Completed";

        completeButton.addEventListener("click", function() {

            toggleCompletion(assignment.id);

        });


        // Edit button

        const editButton =
            document.createElement("button");

        editButton.className = "edit-button";

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {

            editAssignment(assignment.id);

        });


        // Delete button

        const deleteButton =
            document.createElement("button");

        deleteButton.className = "delete-button";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            deleteAssignment(assignment.id);

        });


        buttons.appendChild(completeButton);

        buttons.appendChild(editButton);

        buttons.appendChild(deleteButton);


        card.appendChild(title);

        card.appendChild(subjectText);

        card.appendChild(deadlineText);

        card.appendChild(descriptionText);

        card.appendChild(statusText);

        card.appendChild(buttons);


        assignmentList.appendChild(card);

    });


    updateDashboard();

}


// Update dashboard counters

function updateDashboard() {

    const total = assignments.length;

    const completed = assignments.filter(
        item => getAssignmentStatus(item) === "Completed"
    ).length;

    const overdue = assignments.filter(
        item => getAssignmentStatus(item) === "Overdue"
    ).length;

    const pending = assignments.filter(
        item => getAssignmentStatus(item) === "Pending"
    ).length;


    document.getElementById("totalCount").textContent = total;

    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("completedCount").textContent = completed;

    document.getElementById("overdueCount").textContent = overdue;

}


// Mark assignment completed or pending

function toggleCompletion(id) {

    const assignment = assignments.find(
        item => item.id === id
    );

    if (!assignment) {
        return;
    }

    assignment.status =
        assignment.status === "Completed"
            ? "Pending"
            : "Completed";

    saveAssignments();

    displayAssignments();

}


// Edit assignment

function editAssignment(id) {

    const assignment = assignments.find(
        item => item.id === id
    );

    if (!assignment) {
        return;
    }

    editingId = id;

    assignmentTitle.value = assignment.title;

    subject.value = assignment.subject;

    deadline.value = assignment.deadline;

    description.value = assignment.description || "";


    formHeading.textContent = "Edit Assignment";

    submitButton.textContent = "Update Assignment";

    cancelEditButton.hidden = false;


    assignmentForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// Reset edit mode

function resetEditMode() {

    editingId = null;

    formHeading.textContent = "Add New Assignment";

    submitButton.textContent = "Add Assignment";

    cancelEditButton.hidden = true;

}


// Cancel editing

cancelEditButton.addEventListener("click", function() {

    assignmentForm.reset();

    resetEditMode();

});


// Delete assignment

function deleteAssignment(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this assignment?"
    );

    if (!confirmDelete) {
        return;
    }

    assignments = assignments.filter(
        item => item.id !== id
    );

    if (editingId === id) {

        assignmentForm.reset();

        resetEditMode();

    }

    saveAssignments();

    displayAssignments();

}


// Search assignments

searchInput.addEventListener("input", function() {

    displayAssignments();

});


// Filter assignments

statusFilter.addEventListener("change", function() {

    displayAssignments();

});


// Initial display when page loads

displayAssignments();

console.log("Student Assignment Tracker loaded successfully!");