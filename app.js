const library = new Library();
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

const $search = $("#search-form");
const $auth = $("#auth");
const $login = $("#login");
const $loginForm = $("#login-form");
const $addForm = $("#add-form");

// 6.2. Построение каталога
function makeButton(text, className) {
  return $("<button>", { type: "button", class: className }).text(text);
}

function createRow(book) {
  const $row = $("<tr>", {
    class: "book",
    "data-id": book.id,
    "data-genre": book.genre,
    "data-available": String(book.available)
  }).toggleClass("unavailable", !book.available);

  // Текст из формы не должен превращаться в HTML.
  for (const key of ["title", "author", "year", "genre"]) {
    $("<td>").addClass(key).text(book[key]).appendTo($row);
  }

  const $rating = $("<td>", { class: "rating", "data-value": book.rating });
  if (book.rating) {
    $rating.append($("<span>", { class: "star" }).text("★ "));
    $rating.append($("<span>").text(book.rating));
    $rating.toggleClass("top", book.rating >= 4.7);
  } else {
    $rating.text("—");
  }
  const $button = makeButton(book.available ? "Взять" : "Выдана", "take")
    .prop("disabled", !book.available)
    .attr("title", book.available ? "Взять книгу" : "Книга выдана");

  return $row.append($rating, $("<td>").append($button));
}

function renderCatalog(list) {
  const $body = $("#books tbody").empty();
  for (const book of list) $body.append(createRow(book));
  $("#count").text(`Найдено ${list.length} из ${library.books.length}`);
  $("#empty").toggleClass("hidden", list.length > 0);
  $("#books th[data-sort]").each(function () {
    const $header = $(this);
    if ($header.data("sort") === state.sortKey) {
      $header.attr("aria-sort", state.sortDir === 1 ? "ascending" : "descending");
    } else {
      $header.removeAttr("aria-sort");
    }
  });
}

function renderAuth() {
  const user = library.currentUser;
  const $button = makeButton(user ? "Выйти" : "Войти", "secondary");
  if (user) {
    $button.attr("id", "logout-btn");
  } else {
    $button.attr({ id: "login-btn", "aria-controls": "login", "aria-expanded": "false" });
  }
  $auth.text(user ? user.name : "Гость").append($button);
}

function showLogin(open) {
  $login.toggleClass("hidden", !open);
  const $button = $("#login-btn").text(open ? "Закрыть" : "Войти");
  $button.attr("aria-expanded", String(open));
  if (open) {
    $("#username").trigger("focus");
  } else {
    $loginForm.trigger("reset");
    $button.trigger("focus");
  }
}

let messageTimer;
function showMessage(text, error = false, permanent = false) {
  clearTimeout(messageTimer);
  if (!error && library.warning) {
    text = library.warning;
    error = true;
  }
  const $message = $("#message").text(text).toggleClass("error", error);
  if (!permanent) messageTimer = setTimeout(() => $message.empty(), 4500);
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

function createLoanItem(loan) {
  const book = library.books.find(item => item.id === loan.bookId);
  const $item = $("<li>", { "data-loan-id": loan.id, "data-book-id": book.id });
  const date = loan.returnedAt ? "Возвращена " + loan.returnedAt : "Взята " + loan.takenAt;
  const $title = $("<span>").text(book.title);
  $title.append($("<span>", { class: "date" }).text(date));
  $item.append($title);

  if (loan.returnedAt === null) {
    $item.append(makeButton("Вернуть", "return secondary"));
  } else {
    const $select = $("<select>", { class: "rate", "aria-label": "Оценка книги «" + book.title + "»" });
    $select.append($("<option>", { value: "", disabled: true }).text("Оценить"));
    for (let i = 1; i <= 5; i++) {
      $select.append($("<option>", { value: i }).text("★".repeat(i)));
    }
    $item.append($select.val(loan.rating || ""));
  }
  return $item;
}

function renderMyBooks() {
  const user = library.currentUser;
  const active = user ? library.getActiveLoans(user.id) : [];
  const history = user ? library.getHistory(user.id) : [];
  const $list = $("#my-list").empty();
  const $history = $("#history").empty();
  for (const loan of active) $list.append(createLoanItem(loan));
  for (const loan of history) $history.append(createLoanItem(loan));

  $("#my-empty").text(active.length ? "" : "На руках пока нет книг.");
  if (!user) $("#my-empty").text("Войдите, чтобы взять книгу и посмотреть свои выдачи.");
  $("#history-empty").text(history.length ? "" : "Нет возвращённых книг.");
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
}

function searchBooks() {
  state.query = $search.find("[name=q]").val();
  state.genre = $search.find("[name=genre]").val();
  renderCatalog(library.find(state));
}

function clearError($form) {
  $form.find("[aria-invalid=true]").attr("aria-invalid", "false").removeAttr("aria-describedby");
  $form.closest("section").find(".error").empty();
}

function formError($form, error, fieldName) {
  clearError($form);
  const $error = $form.closest("section").find(".error").text(error.message);
  if (fieldName) {
    $form.find(`[name="${fieldName}"]`)
      .attr({ "aria-invalid": "true", "aria-describedby": $error.attr("id") })
      .trigger("focus");
  }
}

// 6.1. Поиск и делегирование событий таблицы
$search.on("input", "[name=q]", searchBooks);
$search.on("change", "[name=genre]", searchBooks);
$search.on("submit", event => {
  event.preventDefault();
  searchBooks();
});
$search.on("reset", () => {
  Object.assign(state, { query: "", genre: "", sortKey: "", sortDir: 1 });
  refresh();
});

$("#books thead").on("click", "th[data-sort]", function () {
  const key = $(this).data("sort");
  state.sortDir = state.sortKey === key ? -state.sortDir : 1;
  state.sortKey = key;
  renderCatalog(library.find(state));
});

$("#books tbody").on("click", ".take", function () {
  const id = $(this).closest("tr").data("id");
  act(() => library.takeBook(id), "Книга добавлена в раздел «Мои книги».");
});

// Вход, выход и формы
$auth.on("click", "#login-btn", () => showLogin($login.hasClass("hidden")));
$auth.on("click", "#logout-btn", () => {
  act(() => library.logout(), "Вы вышли из библиотеки.");
  renderAuth();
});

$(document).on("keydown", event => {
  if (event.key === "Escape" && !$login.hasClass("hidden")) showLogin(false);
});

$loginForm.add($addForm).on("input reset", function () {
  clearError($(this));
});

$loginForm.on("submit", function (event) {
  event.preventDefault();
  try {
    library.login($("#username").val(), $("#password").val());
    showLogin(false);
    renderAuth();
    refresh();
    showMessage("Здравствуйте, " + library.currentUser.name + "!");
  } catch (error) {
    formError($loginForm, error, "login");
  }
});

$addForm.on("submit", function (event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(this));
  data.available = $addForm.find("[name=available]").prop("checked");
  try {
    const book = library.addBook(data);
    $addForm.trigger("reset");
    $search.trigger("reset");
    showMessage("Книга «" + book.title + "» добавлена.");
  } catch (error) {
    formError($addForm, error, error.field);
  }
});

// Списки после refresh заново получают элементы, поэтому слушаем их родителей.
$("#my-list").on("click", ".return", function () {
  const id = $(this).closest("li").data("loanId");
  act(() => library.returnBook(id), "Книга возвращена. Её можно оценить в истории.");
});

$("#history").on("change", ".rate", function () {
  const id = $(this).closest("li").data("loanId");
  const rating = Number($(this).val());
  act(() => library.rateLoan(id, rating), "Оценка сохранена.");
});

const originalTitle = $(document).prop("title");
$(window).on("resize", () => console.log(window.innerWidth));
$(document).on("visibilitychange", function () {
  $(this).prop("title", $(this).prop("hidden") ? "Вернись" : originalTitle);
});

async function init() {
  $("#year").text(new Date().getFullYear());
  try {
    await library.load();
    renderAuth();
    refresh();
    if (library.warning) showMessage(library.warning, true);
    $("main section[inert]").removeAttr("inert");
  } catch (error) {
    const reason = location.protocol === "file:" ? "откройте library.html через Live Server." : error.message;
    showMessage("Не удалось загрузить данные: " + reason, true, true);
  }
}

init();
