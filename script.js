// ------------------------------------
// ÉLITE - Luxury Task Manager
// Main JavaScript file
// ------------------------------------

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dateInput = document.getElementById("dateInput");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const searchInput = document.getElementById("searchInput");

const editModal = document.getElementById("editModal");
const editTaskInput = document.getElementById("editTaskInput");
const editPriority = document.getElementById("editPriority");
const editDate = document.getElementById("editDate");

const toast = document.getElementById("toast");

// Store tasks in an array
let tasks = [];

// Keep track of the selected filter
let currentFilter = "all";

// Store the ID of the task being edited
let editingTaskId = null;


// ------------------------------------
// LOAD TASKS FROM LOCAL STORAGE
// ------------------------------------

function loadTasks() {
    const savedTasks = localStorage.getItem("eliteTasks");

    if (savedTasks) {
        try {
            const parsedTasks = JSON.parse(savedTasks);
            tasks = Array.isArray(parsedTasks) ? parsedTasks : [];
        } catch (error) {
            tasks = [];
        }
    }

    displayTasks();
}


// ------------------------------------
// SAVE TASKS TO LOCAL STORAGE
// ------------------------------------

function saveTasks() {
    localStorage.setItem("eliteTasks", JSON.stringify(tasks));
}


// ------------------------------------
// SHOW NOTIFICATION
// ------------------------------------

function showMessage(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showMessage.timer);

    showMessage.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2300);
}


// ------------------------------------
// ADD A NEW TASK
// ------------------------------------

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (taskName === "") {
        showMessage("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
        name: taskName,
        priority: priorityInput.value,
        date: dateInput.value,
        completed: false
    };

    // Add the new task at the beginning
    tasks.unshift(newTask);

    saveTasks();
    displayTasks();

    // Clear the form
    taskForm.reset();

    priorityInput.value = "Medium";
    taskInput.focus();

    showMessage("Your new task has been added!");

});


// ------------------------------------
// DISPLAY ALL TASKS
// ------------------------------------

function displayTasks() {

    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    // Filter tasks based on the selected option
    let filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.name
            .toLowerCase()
            .includes(searchText);

        if (currentFilter === "pending") {
            return !task.completed && matchesSearch;
        }

        if (currentFilter === "completed") {
            return task.completed && matchesSearch;
        }

        return matchesSearch;

    });

    // Show a message if there are no tasks
    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-message";

        const heading = document.createElement("h3");
        heading.textContent = tasks.length === 0
            ? "Your list is waiting for you"
            : "No tasks found";

        const description = document.createElement("p");
        description.textContent = tasks.length === 0
            ? "Add your first task and start being productive."
            : "Try changing your search or filter.";

        emptyMessage.appendChild(heading);
        emptyMessage.appendChild(description);

        taskList.appendChild(emptyMessage);

    } else {

        filteredTasks.forEach(function(task, index) {

            const taskItem = document.createElement("div");

            taskItem.className = "task";

            if (task.completed) {
                taskItem.classList.add("done");
            }

            taskItem.style.animationDelay = (index * 40) + "ms";

            // Create checkbox
            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = task.completed;
            checkbox.setAttribute("aria-label", "Complete task");
            checkbox.dataset.action = "complete";
            checkbox.dataset.id = task.id;

            // Create task information
            const details = document.createElement("div");

            const taskName = document.createElement("div");
            taskName.className = "task-name";
            taskName.textContent = task.name;

            const taskStatus = document.createElement("div");
            taskStatus.className = "task-meta";

            taskStatus.textContent = task.completed
                ? "✓ Completed"
                : "✧ In progress";

            details.appendChild(taskName);
            details.appendChild(taskStatus);

            // Create priority label
            const priority = document.createElement("span");

            priority.className = "priority " + task.priority.toLowerCase();
            priority.textContent = task.priority;

            // Create date
            const date = document.createElement("span");
            date.className = "task-date";

            if (task.date) {
                const formattedDate = new Date(task.date + "T00:00:00");

                date.textContent = "▦ " +
                    formattedDate.toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric"
                    });
            } else {
                date.textContent = "No due date";
            }

            // Create action buttons
            const actions = document.createElement("div");
            actions.className = "task-actions";

            const editButton = document.createElement("button");

            editButton.textContent = "✎";
            editButton.title = "Edit task";
            editButton.dataset.action = "edit";
            editButton.dataset.id = task.id;

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "⌫";
            deleteButton.title = "Delete task";
            deleteButton.className = "delete";
            deleteButton.dataset.action = "delete";
            deleteButton.dataset.id = task.id;

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);

            // Add everything to the task
            taskItem.appendChild(checkbox);
            taskItem.appendChild(details);
            taskItem.appendChild(priority);
            taskItem.appendChild(date);
            taskItem.appendChild(actions);

            taskList.appendChild(taskItem);

        });

    }

    updateStatistics();
}


// ------------------------------------
// UPDATE TASK COUNTS AND PROGRESS
// ------------------------------------

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    // Update dashboard numbers
    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    // Update filter counts
    document.getElementById("allCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("completedCount").textContent = completed;

    // Calculate progress percentage
    let percentage = 0;

    if (total > 0) {
        percentage = Math.round((completed / total) * 100);
    }

    document.getElementById("progressText").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";

}


// ------------------------------------
// COMPLETE, EDIT AND DELETE TASKS
// ------------------------------------

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("[data-action]");

    if (!button) {
        return;
    }

    const taskId = button.dataset.id;

    const selectedTask = tasks.find(function(task) {
        return task.id === taskId;
    });

    if (!selectedTask) {
        return;
    }

    const action = button.dataset.action;

    // Mark task as completed
    if (action === "complete") {

        selectedTask.completed = button.checked;

        saveTasks();
        displayTasks();

        showMessage(
            selectedTask.completed
                ? "Task completed successfully!"
                : "Task moved to pending!"
        );

    }

    // Edit task
    else if (action === "edit") {

        editingTaskId = taskId;

        editTaskInput.value = selectedTask.name;
        editPriority.value = selectedTask.priority;
        editDate.value = selectedTask.date || "";

        editModal.classList.add("show");

        editTaskInput.focus();

    }

    // Delete task
    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (confirmDelete) {

            tasks = tasks.filter(function(task) {
                return task.id !== taskId;
            });

            saveTasks();
            displayTasks();

            showMessage("Task deleted successfully!");

        }

    }

});


// ------------------------------------
// FILTER TASKS
// ------------------------------------

const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(function(filter) {
            filter.classList.remove("active");
        });

        button.classList.add("active");

        displayTasks();

    });

});


// ------------------------------------
// SEARCH TASKS
// ------------------------------------

searchInput.addEventListener("input", function() {
    displayTasks();
});


// ------------------------------------
// OPEN AND CLOSE EDIT WINDOW
// ------------------------------------

function closeEditWindow() {
    editModal.classList.remove("show");
    editingTaskId = null;
}

document.getElementById("cancelButton").addEventListener("click", function() {
    closeEditWindow();
});

// Close popup when clicking outside
editModal.addEventListener("click", function(event) {

    if (event.target === editModal) {
        closeEditWindow();
    }

});


// ------------------------------------
// SAVE EDITED TASK
// ------------------------------------

document.getElementById("saveButton").addEventListener("click", function() {

    const updatedName = editTaskInput.value.trim();

    if (updatedName === "") {
        showMessage("Task name cannot be empty!");
        editTaskInput.focus();
        return;
    }

    const selectedTask = tasks.find(function(task) {
        return task.id === editingTaskId;
    });

    if (selectedTask) {

        selectedTask.name = updatedName;
        selectedTask.priority = editPriority.value;
        selectedTask.date = editDate.value;

        saveTasks();
        displayTasks();

        closeEditWindow();

        showMessage("Task updated successfully!");

    }

});


// ------------------------------------
// DARK AND LIGHT MODE
// ------------------------------------

const themeButton = document.getElementById("themeButton");

// Load previously selected theme
const savedTheme = localStorage.getItem("eliteTheme");

if (savedTheme === "light") {
    document.body.classList.add("light");
    themeButton.textContent = "☾";
}

themeButton.addEventListener("click", function() {

    document.body.classList.toggle("light");

    const lightMode = document.body.classList.contains("light");

    themeButton.textContent = lightMode ? "☾" : "☼";

    localStorage.setItem(
        "eliteTheme",
        lightMode ? "light" : "dark"
    );

});


// ------------------------------------
// START THE APPLICATION
// ------------------------------------

loadTasks();