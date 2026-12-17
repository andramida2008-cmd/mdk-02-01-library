const library = new Library({ books, users, loans });
// До работы 4 проверяем выдачу с учётной записью Анны.
library.currentUser = users[0];

const state = { query: "", genre: "", sortKey: "", sortDir: 1 };
const search = document.getElementById("search-form");

function createRow(book) {
  const row = document.createElement("tr");
  row.className = "book";
  row.classList.toggle("unavailable", !book.available);
  row.dataset.id = book.id;
  row.dataset.genre = book.genre;
  row.dataset.available = book.available;
  for (const key of ["title", "author", "year", "genre", "rating"]) {
    const cell = row.insertCell();
    cell.className = key;
    cell.textContent = book[key];
  }
  const button = document.createElement("button");
  button.type = "button";
  button.className = "take";
  button.disabled = !book.available;
  button.textContent = book.available ? "Взять" : "Выдана";
  button.addEventListener("click", () => take(book.id));
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  document.querySelector("#books tbody").replaceChildren(...list.map(createRow));
}

function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.replaceChildren();
  if (!library.currentUser) return;
  for (const loan of library.getActiveLoans(library.currentUser.id)) {
    const book = library.books.find(item => item.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    li.textContent = `${book.title} — взята ${loan.takenAt}`;
    list.append(li);
  }
}

// 3.4. Поиск, фильтрация и сортировка
function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
}

function searchBooks() {
  state.query = search.elements.q.value;
  state.genre = search.elements.genre.value;
  refresh();
}

search.elements.q.addEventListener("input", searchBooks);
search.elements.genre.addEventListener("change", searchBooks);
search.addEventListener("submit", event => {
  event.preventDefault();
  searchBooks();
});

for (const header of document.querySelectorAll("th[data-sort]")) {
  header.addEventListener("click", () => {
    const key = header.dataset.sort;
    state.sortDir = state.sortKey === key ? -state.sortDir : 1;
    state.sortKey = key;
    refresh();
  });
}

// 3.5. Кнопки вызывают take с идентификатором своей книги.
function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
  } catch (error) {
    alert(error.message);
  }
}

refresh();
