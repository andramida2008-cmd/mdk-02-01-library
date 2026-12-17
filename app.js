const library = new Library();
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

const table = document.getElementById("books");
const search = document.getElementById("search-form");
const auth = document.getElementById("auth");
const login = document.getElementById("login");
const loginForm = document.getElementById("login-form");
const addForm = document.getElementById("add-form");

function makeButton(text, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = className;
  return button;
}

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.classList.toggle("unavailable", !book.available);
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;
  for (const key of ["title", "author", "year", "genre"]) {
    const cell = row.insertCell();
    cell.className = key;
    cell.textContent = book[key];
  }

  const rating = row.insertCell();
  rating.className = "rating";
  rating.classList.toggle("top", book.rating >= 4.7);
  rating.dataset.value = book.rating;
  if (book.rating) {
    const star = document.createElement("span");
    star.className = "star";
    star.textContent = "★ ";
    rating.append(star, String(book.rating));
  } else {
    rating.textContent = "—";
  }
  const button = makeButton(book.available ? "Взять" : "Выдана", "take");
  button.disabled = !book.available;
  button.title = book.available ? "Взять книгу" : "Книга выдана";
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  table.tBodies[0].replaceChildren(...list.map(createRow));
  document.getElementById("count").textContent = `Найдено ${list.length} из ${library.books.length}`;
  document.getElementById("empty").classList.toggle("hidden", list.length > 0);
  for (const header of table.querySelectorAll("th[data-sort]")) {
    if (header.dataset.sort === state.sortKey) {
      header.setAttribute("aria-sort", state.sortDir === 1 ? "ascending" : "descending");
    } else {
      header.removeAttribute("aria-sort");
    }
  }
}

function renderAuth() {
  const user = library.currentUser;
  const button = makeButton(user ? "Выйти" : "Войти", "secondary");
  button.id = user ? "logout-btn" : "login-btn";
  if (!user) {
    button.setAttribute("aria-controls", "login");
    button.setAttribute("aria-expanded", "false");
  }
  auth.replaceChildren(user ? user.name : "Гость", button);
}

function showLogin(open) {
  const button = document.getElementById("login-btn");
  if (!button) return;
  login.classList.toggle("hidden", !open);
  button.textContent = open ? "Закрыть" : "Войти";
  button.setAttribute("aria-expanded", String(open));
  if (open) loginForm.elements.login.focus();
  else {
    loginForm.reset();
    button.focus();
  }
}

let messageTimer;
function showMessage(text, error = false, permanent = false) {
  const message = document.getElementById("message");
  clearTimeout(messageTimer);
  if (!error && library.warning) {
    text = library.warning;
    error = true;
  }
  message.textContent = text;
  message.classList.toggle("error", error);
  if (!permanent) messageTimer = setTimeout(() => message.textContent = "", 4500);
}

function act(action, message) {
  try {
    action();
    refresh();
    showMessage(message);
  } catch (error) {
    showMessage(error.message, true);
  }
}

// 4.5. В обоих списках храним id выдачи отдельно от id книги.
function createLoanItem(loan) {
  const book = library.books.find(item => item.id === loan.bookId);
  const li = document.createElement("li");
  li.dataset.loanId = loan.id;
  li.dataset.bookId = book.id;
  const name = document.createElement("span");
  name.textContent = book.title;
  const date = document.createElement("span");
  date.className = "date";
  date.textContent = loan.returnedAt ? "Возвращена " + loan.returnedAt : "Взята " + loan.takenAt;
  name.append(date);
  li.append(name);

  if (loan.returnedAt === null) {
    li.append(makeButton("Вернуть", "return secondary"));
  } else {
    const select = document.createElement("select");
    select.className = "rate";
    select.setAttribute("aria-label", "Оценка книги «" + book.title + "»");
    select.add(new Option("Оценить", ""));
    select.options[0].disabled = true;
    for (let i = 1; i <= 5; i++) select.add(new Option("★".repeat(i), i));
    select.value = loan.rating || "";
    li.append(select);
  }
  return li;
}

function renderMyBooks() {
  const user = library.currentUser;
  const active = user ? library.getActiveLoans(user.id) : [];
  const history = user ? library.getHistory(user.id) : [];
  document.getElementById("my-list").replaceChildren(...active.map(createLoanItem));
  document.getElementById("history").replaceChildren(...history.map(createLoanItem));
  const empty = document.getElementById("my-empty");
  empty.textContent = active.length ? "" : "На руках пока нет книг.";
  if (!user) empty.textContent = "Войдите, чтобы взять книгу и посмотреть свои выдачи.";
  document.getElementById("history-empty").textContent = history.length ? "" : "Нет возвращённых книг.";
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
}

function searchBooks() {
  state.query = search.elements.q.value;
  state.genre = search.elements.genre.value;
  renderCatalog(library.find(state));
}

search.elements.q.addEventListener("input", searchBooks);
search.elements.genre.addEventListener("change", searchBooks);
search.addEventListener("submit", event => {
  event.preventDefault();
  searchBooks();
});
search.addEventListener("reset", () => {
  Object.assign(state, { query: "", genre: "", sortKey: "", sortDir: 1 });
  refresh();
});

// 4.2. Одного обработчика хватает и для новых строк.
table.tHead.addEventListener("click", event => {
  const header = event.target.closest("th[data-sort]");
  if (!header) return;
  const key = header.dataset.sort;
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  renderCatalog(library.find(state));
});

table.tBodies[0].addEventListener("click", event => {
  const button = event.target.closest(".take");
  if (!button) return;
  const id = Number(button.closest("tr").dataset.id);
  act(() => library.takeBook(id), "Книга добавлена в раздел «Мои книги».");
});

// 4.3. Вход и выход
auth.addEventListener("click", event => {
  if (event.target.closest("#login-btn")) showLogin(login.classList.contains("hidden"));
  if (event.target.closest("#logout-btn")) {
    act(() => library.logout(), "Вы вышли из библиотеки.");
    renderAuth();
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !login.classList.contains("hidden")) showLogin(false);
});

function clearError(form) {
  form.querySelectorAll("[aria-invalid=true]").forEach(field => {
    field.setAttribute("aria-invalid", "false");
    field.removeAttribute("aria-describedby");
  });
  form.parentElement.querySelector(".error").textContent = "";
}

function formError(form, error, fieldName) {
  clearError(form);
  const message = form.parentElement.querySelector(".error");
  message.textContent = error.message;
  if (fieldName) {
    const field = form.elements[fieldName];
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", message.id);
    field.focus();
  }
}

for (const form of [addForm, loginForm]) {
  form.addEventListener("reset", () => clearError(form));
  form.addEventListener("input", () => clearError(form));
}

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(loginForm);
  try {
    library.login(data.get("login"), data.get("password"));
    showLogin(false);
    renderAuth();
    refresh();
    showMessage("Здравствуйте, " + library.currentUser.name + "!");
  } catch (error) {
    formError(loginForm, error, "login");
  }
});

// 4.4. Добавление
addForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(addForm));
  data.available = addForm.elements.available.checked;
  try {
    const book = library.addBook(data);
    addForm.reset();
    search.reset();
    showMessage("Книга «" + book.title + "» добавлена.");
  } catch (error) {
    formError(addForm, error, error.field);
  }
});

document.getElementById("my-list").addEventListener("click", event => {
  const button = event.target.closest(".return");
  if (!button) return;
  const id = Number(button.closest("li").dataset.loanId);
  act(() => library.returnBook(id), "Книга возвращена. Её можно оценить в истории.");
});

document.getElementById("history").addEventListener("change", event => {
  if (!event.target.matches(".rate")) return;
  const id = Number(event.target.closest("li").dataset.loanId);
  act(() => library.rateLoan(id, Number(event.target.value)), "Оценка сохранена.");
});

// 5.1. События окна и вкладки
const originalTitle = document.title;
window.addEventListener("resize", () => console.log(window.innerWidth));
document.addEventListener("visibilitychange", () => {
  document.title = document.hidden ? "Вернись" : originalTitle;
});

// 5.3. Каталог становится доступен после загрузки.
async function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  try {
    await library.load();
    renderAuth();
    refresh();
    if (library.warning) showMessage(library.warning, true);
    for (const section of document.querySelectorAll("main section[inert]")) {
      section.removeAttribute("inert");
    }
  } catch (error) {
    const reason = location.protocol === "file:" ? "откройте library.html через Live Server." : error.message;
    showMessage("Не удалось загрузить данные: " + reason, true, true);
  }
}

init();
