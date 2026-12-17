// Сначала выполнить data.js. В 2.6 используется функция stars из 2.5.

// 2.1. Текст и разметка
{
  document.querySelector("h1").textContent = "Библиотека колледжа";
  document.getElementById("year").textContent = new Date().getFullYear();

  const auth = document.getElementById("auth");
  const link = ' <a href="#">Выйти</a>';
  auth.textContent = "Здравствуйте, Анна!";
  auth.insertAdjacentHTML("beforeend", link);

  const name = "<b>Анна</b>";
  auth.textContent = `Здравствуйте, ${name}!`;
  auth.insertAdjacentHTML("beforeend", link);
  console.log(auth.textContent); // В тексте видны и сами теги <b> и </b>.

  // Для опыта берём только готовую строку. innerHTML превратит теги в жирный текст.
  auth.innerHTML = `Здравствуйте, ${name}!`;
  auth.insertAdjacentHTML("beforeend", link);
  console.log(auth.textContent);
}

// 2.2. Атрибуты и data-*
{
  for (const header of document.querySelectorAll("th[data-sort]")) {
    console.log(header.dataset.sort);
  }
  for (const button of document.querySelectorAll(".take")) {
    button.setAttribute("title", button.disabled ? "Книга выдана" : "Взять книгу");
  }
  const row = document.querySelector('.book[data-id="6"]');
  const button = row.querySelector(".take");
  row.dataset.available = "true";
  button.disabled = false;
  button.textContent = "Взять";
  button.title = "Взять книгу";

  function typedDataset(data) {
    const result = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === "true" || value === "false") {
        result[key] = value === "true";
      } else if (value.trim() && Number.isFinite(Number(value))) {
        result[key] = Number(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  }
  const data = { ...row.dataset };
  console.log(data, typedDataset(data));
  console.table([...document.querySelectorAll(".book")].map(tr => typedDataset(tr.dataset)));
}

// 2.3. Классы и стили
{
  const rows = document.querySelectorAll("tr.book");
  rows.forEach((row, i) => {
    const rating = Number(row.querySelector(".rating").textContent);
    row.classList.toggle("highlight", rating >= 4.5);
    row.classList.toggle("odd", i % 2 === 0);
  });

  const login = document.getElementById("login");
  login.classList.remove("hidden");
  console.log("Форма открыта", !login.classList.contains("hidden"));
  login.classList.add("hidden");
  console.log(rows[0].classList.contains("highlight"), rows[0].className);

  const unavailable = document.querySelectorAll('.book[data-available="false"]');
  unavailable.forEach(row => row.style.opacity = "0.5");
  unavailable.forEach(row => row.style.removeProperty("opacity"));

  const style = document.createElement("style");
  style.textContent = ".odd { background: #f4f4f4 } .book.highlight { background: #fff3b0 }";
  document.head.append(style);
}

// 2.4. Создание и перемещение элементов
{
  const list = document.getElementById("my-list");
  function item(title) {
    const li = document.createElement("li");
    li.textContent = title;
    return li;
  }
  list.append(item("Гиперион"));
  list.prepend(item("Война и мир"));
  list.firstElementChild.after(item("Собачье сердце"));
  list.lastElementChild.remove();
  list.children[1].replaceWith(item("Солярис"));

  const body = document.querySelector("#books tbody");
  const copy = body.firstElementChild.cloneNode(true);
  copy.dataset.id = "7";
  copy.querySelector(".title").textContent = "Копия";
  body.append(copy);
}

// 2.4. Уровень B. Четыре позиции вставки. Можно запустить отдельно после F5.
{
  const list = document.getElementById("my-list");
  list.insertAdjacentHTML("beforeend", "<li>Гиперион</li>");
  list.insertAdjacentHTML("afterbegin", "<li>Война и мир</li>");
  // Внешние позиции берём относительно li, чтобы все пункты остались внутри ul.
  list.firstElementChild.insertAdjacentHTML("afterend", "<li>Собачье сердце</li>");
  list.lastElementChild.remove();
  const second = list.children[1];
  second.insertAdjacentHTML("beforebegin", "<li>Солярис</li>");
  second.remove();
}

// 2.5. Каталог из массива
function stars(rating) {
  const full = Math.round(rating);
  return ("★".repeat(full) + "☆".repeat(5 - full)).split("").join(" ");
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
  rating.textContent = stars(book.rating);
  rating.title = String(book.rating);

  const button = document.createElement("button");
  button.className = "take";
  button.type = "button";
  button.disabled = !book.available;
  button.textContent = book.available ? "Взять" : "Выдана";
  row.insertCell().append(button);
  return row;
}

function renderCatalog(list) {
  const body = document.querySelector("#books tbody");
  body.replaceChildren(...list.map(createRow));
  console.log("Строк в каталоге", body.rows.length);
}

renderCatalog(books);
renderCatalog(books.filter(book => book.available));
renderCatalog(books.filter(book => book.genre === "Роман"));
renderCatalog([...books].sort((a, b) => b.year - a.year));
console.log("Первая после сортировки", document.querySelector(".book .title").textContent);
renderCatalog([]);
renderCatalog([{ ...books[0], title: "<i>Тест</i>" }]);
console.log(document.querySelector(".book .title").innerHTML); // &lt;i&gt;Тест&lt;/i&gt;
renderCatalog(books);

// 2.6. Текущие выдачи и история
function renderMyBooks(userId) {
  const list = document.getElementById("my-list");
  let historyList = document.getElementById("history");
  if (!historyList) {
    const title = document.createElement("h3");
    title.textContent = "История";
    historyList = document.createElement("ul");
    historyList.id = "history";
    list.after(title, historyList);
  }

  list.replaceChildren();
  historyList.replaceChildren();
  for (const loan of loans.filter(item => item.userId === userId)) {
    const book = books.find(item => item.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = book.id;
    if (loan.returnedAt === null) {
      li.textContent = `${book.title} — взята ${loan.takenAt}`;
      list.append(li);
    } else {
      li.textContent = `${book.title} — ${stars(loan.rating)}`;
      historyList.append(li);
    }
  }
  console.log("Читатель", userId, "на руках", list.children.length, "в истории", historyList.children.length);
}

renderMyBooks(1);
renderMyBooks(2);
renderMyBooks(99);
renderMyBooks(1);
