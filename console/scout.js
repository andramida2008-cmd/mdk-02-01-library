// 1.6. Разведчик. При каждом вызове читаем текущее состояние страницы.
function getBookRows() {
  return [...document.querySelectorAll("#books tbody tr.book")];
}

function getRowByBookId(id) {
  return getBookRows().find(row => row.dataset.id === String(id)) || null;
}

function getAvailableTitles() {
  return getBookRows()
    .filter(row => row.dataset.available === "true")
    .map(row => row.querySelector(".title").textContent);
}

function findByAuthor(text) {
  const part = text.toLowerCase();
  return getBookRows()
    .filter(row => row.querySelector(".author").textContent.toLowerCase().includes(part))
    .map(row => row.querySelector(".title").textContent);
}

function getRowFromButton(btn) {
  return btn.closest("tr.book");
}

function readBooks() {
  return getBookRows().map(row => {
    const rating = row.querySelector(".rating");
    return {
      id: Number(row.dataset.id),
      title: row.querySelector(".title").textContent,
      author: row.querySelector(".author").textContent,
      year: Number(row.querySelector(".year").textContent),
      genre: row.dataset.genre,
      available: row.dataset.available === "true",
      rating: Number(rating.dataset.value ?? rating.textContent)
    };
  });
}

function getMyBookIds() {
  return Array.from(document.querySelectorAll("#my-list li[data-book-id]"),
    item => Number(item.dataset.bookId));
}
