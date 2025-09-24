(function () {
    "use strict";

    /** @typedef {{ id: string, title: string, completed: boolean }} TodoItem */

    var STORAGE_KEY = "todos:v1";
    var form = document.getElementById("todo-form");
    var input = document.getElementById("todo-input");
    var list = document.getElementById("todo-list");
    var clearCompletedButton = document.getElementById("clear-completed");

    /** @returns {TodoItem[]} */
    function loadTodos() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            var data = JSON.parse(raw);
            if (!Array.isArray(data)) return [];
            return data.filter(Boolean).map(function (t) {
                return {
                    id: String(t.id || cryptoRandomId()),
                    title: String(t.title || ""),
                    completed: Boolean(t.completed)
                };
            });
        } catch (_) {
            return [];
        }
    }

    /** @param {TodoItem[]} todos */
    function saveTodos(todos) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }

    function cryptoRandomId() {
        if (typeof crypto !== "undefined" && crypto.getRandomValues) {
            var buf = new Uint8Array(16);
            crypto.getRandomValues(buf);
            return Array.from(buf).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
        }
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }

    /** @type {TodoItem[]} */
    var todos = loadTodos();

    function render() {
        list.innerHTML = "";
        todos.forEach(function (todo) {
            var li = document.createElement("li");
            li.dataset.id = todo.id;

            var checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = todo.completed;
            checkbox.setAttribute("aria-label", "Toggle completed");

            var titleSpan = document.createElement("span");
            titleSpan.textContent = todo.title;
            titleSpan.contentEditable = "false";
            titleSpan.spellcheck = false;
            titleSpan.style.margin = "0 0.5rem";

            var editButton = document.createElement("button");
            editButton.textContent = "Edit";

            var deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            if (todo.completed) {
                li.style.opacity = "0.7";
                titleSpan.style.textDecoration = "line-through";
            }

            li.appendChild(checkbox);
            li.appendChild(titleSpan);
            li.appendChild(editButton);
            li.appendChild(deleteButton);
            list.appendChild(li);
        });
    }

    function addTodo(title) {
        var trimmed = title.trim();
        if (!trimmed) return;
        todos.unshift({ id: cryptoRandomId(), title: trimmed, completed: false });
        saveTodos(todos);
        render();
    }

    function removeTodo(id) {
        todos = todos.filter(function (t) { return t.id !== id; });
        saveTodos(todos);
        render();
    }

    function updateTodo(id, updates) {
        var changed = false;
        todos = todos.map(function (t) {
            if (t.id !== id) return t;
            changed = true;
            return Object.assign({}, t, updates);
        });
        if (changed) {
            saveTodos(todos);
            render();
        }
    }

    function setEditing(li, isEditing) {
        var span = li.querySelector("span");
        var editButton = li.querySelector("button:nth-of-type(1)");
        if (!span || !editButton) return;
        if (isEditing) {
            span.contentEditable = "true";
            span.focus();
            placeCaretAtEnd(span);
            editButton.textContent = "Save";
            li.dataset.editing = "true";
        } else {
            span.contentEditable = "false";
            editButton.textContent = "Edit";
            delete li.dataset.editing;
        }
    }

    function placeCaretAtEnd(el) {
        var range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        var sel = window.getSelection();
        if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
        }
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!input.value) return;
        addTodo(input.value);
        input.value = "";
        input.focus();
    });

    list.addEventListener("click", function (e) {
        var target = e.target;
        if (!(target instanceof HTMLElement)) return;
        var li = target.closest("li");
        if (!li) return;
        var id = li.dataset.id || "";

        if (target.tagName === "BUTTON") {
            if (target.textContent === "Edit") {
                setEditing(li, true);
            } else if (target.textContent === "Save") {
                var span = li.querySelector("span");
                if (span) {
                    var newTitle = span.textContent || "";
                    updateTodo(id, { title: newTitle.trim() });
                }
                setEditing(li, false);
            } else if (target.textContent === "Delete") {
                removeTodo(id);
            }
        }
    });

    list.addEventListener("change", function (e) {
        var target = e.target;
        if (!(target instanceof HTMLInputElement)) return;
        if (target.type !== "checkbox") return;
        var li = target.closest("li");
        if (!li) return;
        var id = li.dataset.id || "";
        updateTodo(id, { completed: target.checked });
    });

    clearCompletedButton.addEventListener("click", function () {
        todos = todos.filter(function (t) { return !t.completed; });
        saveTodos(todos);
        render();
    });

    // Initial render
    render();
})();



