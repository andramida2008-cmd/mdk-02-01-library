// 3.1. Выполнить на console/library.html
{
  const body = document.querySelector("#books tbody");
  body.prepend(body.lastElementChild);
  console.log("После переноса", body.firstElementChild.dataset.id);

  const rows = [...body.rows];
  rows.sort((a, b) => a.cells[0].textContent.localeCompare(b.cells[0].textContent, "ru"));
  // append перемещает существующие строки, поэтому их количество остаётся прежним.
  for (const row of rows) body.append(row);

  const template = document.createElement("template");
  template.innerHTML = '<li><span class="title"></span> <span class="due"></span></li>';
  const list = document.getElementById("my-list");
  for (const [id, title, date] of [[1, "Война и мир", "12.12"], [5, "Собачье сердце", "14.12"]]) {
    const copy = template.content.cloneNode(true);
    copy.querySelector("li").dataset.bookId = id;
    copy.querySelector(".title").textContent = title;
    copy.querySelector(".due").textContent = "вернуть до " + date;
    list.append(copy);
  }
}

// 3.2. Выполнить на том же стенде
{
  const button = document.getElementById("login-btn");
  const login = document.getElementById("login");
  function showLogin(open) {
    login.classList.toggle("hidden", !open);
    button.textContent = open ? "Закрыть" : "Войти";
  }

  button.addEventListener("click", () => showLogin(login.classList.contains("hidden")));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") showLogin(false);
  });

  const heading = document.querySelector("h1");
  function showHeading() {
    console.log(heading.textContent);
  }
  function showTag() {
    console.log("Этот обработчик снят");
  }
  heading.addEventListener("click", showHeading);
  heading.addEventListener("click", showTag);
  heading.removeEventListener("click", showTag);

  document.addEventListener("click", event => {
    console.log(event.type, event.target.tagName, event.clientX, event.clientY);
  });
}

// 3.3. Проверка на основной странице library.html, когда каталог уже загружен
if (typeof library !== "undefined") {
  console.log(library.find().length);
  console.log(library.find({ query: "БУЛ" }).map(b => b.title));
  console.log(library.find({ genre: "Повесть" }).length);
  console.log(library.find({ query: "гипер", genre: "Роман" }).length);
  console.log(library.find({ sortKey: "title" }).map(b => b.title));
  console.log(library.find({ sortKey: "year", sortDir: -1 })[0].title);
  console.log(library.books[0].title);
}
