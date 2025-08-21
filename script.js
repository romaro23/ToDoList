document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("input");
  const tasksList = document.getElementById("tasks-list");

  let activeDate = new Date();
  let selectedDateIndex = 1;

  const prevBtn = document.getElementById("prevDate");
  const nextBtn = document.getElementById("nextDate");
  const datesList = document.getElementById("dates-list");

  prevBtn.addEventListener("click", () => {
    activeDate.setDate(activeDate.getDate() - 1);
    renderDates();
    loadTasks(getSelectedDate());
    updateSelectedDate(1);
  });

  nextBtn.addEventListener("click", () => {
    activeDate.setDate(activeDate.getDate() + 1);
    renderDates();
    loadTasks(getSelectedDate());
    updateSelectedDate(1);
  });

  input.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const taskName = input.value.trim();
      if (!taskName) return;
      const task = {
        taskDate: getSelectedDate(),
        taskName: taskName,
        isCompleted: false,
      };
      try {
        const response = await fetch("http://localhost:5133/task", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(task),
        });

        if (!response.ok) {
          throw new Error(`Помилка: ${response.status}`);
        }

        const createdTaskId = await response.json();
        console.log("Задача додана з id:", createdTaskId);

        input.value = "";
        loadTasks(getSelectedDate());
      } catch (error) {
        console.error("Не вдалося додати задачу:", error);
      }
    }
  });

  const getSelectedDate = () => {
    const selected = new Date(activeDate);
    selected.setDate(activeDate.getDate() + (selectedDateIndex - 1));
    return selected.toLocaleDateString("en-CA"); // yyyy-MM-dd
  };

  const loadTasks = (date) => {
    fetch("http://localhost:5133/task") // або твій API-шлях
      .then((res) => res.json())
      .then((tasks) => {
        tasksList.innerHTML = "";
        let newTasks = tasks.filter((t) => t.taskDate === date);
        newTasks.forEach((task) => {
          const li = document.createElement("li");
          const checkbox = document.createElement("input");
          const button = document.createElement("button");
          const label = document.createElement("label");

          checkbox.type = "checkbox";
          checkbox.classList.add("form-check-input");
          checkbox.checked = task.isCompleted;

          if (checkbox.checked) {
            label.classList.add("completed");
          } else {
            label.classList.remove("completed");
          }

          button.type = "button";
          button.classList.add("btn-close");
          button.ariaLabel = "Close";

          label.textContent = task.taskName;
          label.style.marginLeft = "8px";

          checkbox.addEventListener("change", async () => {
            task.isCompleted = checkbox.checked;
            const id = task.id;
            try {
              const response = await fetch(`http://localhost:5133/task/${id}`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(task),
              });

              if (!response.ok) {
                throw new Error(`Помилка: ${response.status}`);
              }

              const updatedTaskId = await response.json();
              console.log("Задача оновлена з id:", updatedTaskId);

              input.value = "";
              loadTasks(getSelectedDate());
            } catch (error) {
              console.error("Не вдалося оновити задачу:", error);
            }
          });

          button.addEventListener("click", async () => {
            const id = task.id;
            try {
              const response = await fetch(`http://localhost:5133/task/${id}`, {
                method: "DELETE",
                headers: {
                  "Content-Type": "application/json",
                },
              });

              if (!response.ok) {
                throw new Error(`Помилка: ${response.status}`);
              }

              const deletedTaskId = await response.json();
              console.log("Задача видалена з id:", deletedTaskId);

              input.value = "";
              loadTasks(getSelectedDate());
            } catch (error) {
              console.error("Не вдалося видалити задачу:", error);
            }
          });

          li.appendChild(checkbox);
          li.appendChild(label);
          li.append(button);

          tasksList.appendChild(li);
        });
      })
      .catch((err) => console.error("Помилка завантаження задач:", err));
  };

  const updateSelectedDate = (index) => {
    const items = datesList.querySelectorAll("li");
    items.forEach((li) => li.classList.remove("active"));
    selectedDateIndex = index;
    if (items[selectedDateIndex])
      items[selectedDateIndex].classList.add("active");
    loadTasks(getSelectedDate());
  };

  const renderDates = () => {
    datesList.innerHTML = "";
    for (let i = -1; i <= 1; i++) {
      const li = document.createElement("li");
      const date = new Date(activeDate);
      date.setDate(date.getDate() + i);
      li.textContent = date.toLocaleDateString("uk-UA", {
        day: "numeric",
        month: "long",
      });
      datesList.appendChild(li);
    }

    const items = datesList.querySelectorAll("li");
    items.forEach((li, index) => {
      li.addEventListener("click", () => {
        updateSelectedDate(index);
        const activeLi = Array.from(items).find((item) =>
          item.classList.contains("active")
        );
        if (activeLi) {
          const dateStr = activeLi.getAttribute("data-date");
          if (dateStr) {
            activeDate = new Date(dateStr);
          }
        }
      });
    });
  };
  renderDates();
  updateSelectedDate(1);
});
