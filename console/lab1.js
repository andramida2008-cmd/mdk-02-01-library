// 1.1. Паспорт страницы
{
  console.log("Адрес", location.href);
  console.log("Файл", location.pathname.split("/").pop());
  console.log("Язык", navigator.language);
  console.log("Размер окна", window.innerWidth, window.innerHeight);
  console.log("В сети", navigator.onLine);

  const name = prompt("Как вас зовут?");
  console.log(name === null ? "Аноним" : name);

  setTimeout(() => {
    location.hash = "#my";
    setTimeout(() => {
      location.hash = "#catalog";
    }, 3000);
  }, 3000);

  let seconds = 0;
  const timer = setInterval(() => {
    seconds++;
    console.log(`Вы на странице ${seconds} с`);
    if (seconds === 10) clearInterval(timer);
  }, 1000);
}

// 1.2. Карта страницы
{
  // В childNodes входят в том числе текстовые узлы с отступами и переносами.
  // В children есть только элементы, поэтому у nav получается 7 и 3.
  for (const selector of ["nav", "#my-list", "#my", "main"]) {
    const node = document.querySelector(selector);
    console.log(selector, node.childNodes.length, node.children.length);
  }
  const list = document.getElementById("my-list");
  console.log(list.firstChild.nodeType, list.lastChild.nodeType);

  function countNodes(node) {
    const counts = { [node.nodeType]: 1 };
    for (const child of node.childNodes) {
      const part = countNodes(child);
      for (const type in part) {
        counts[type] = (counts[type] || 0) + part[type];
      }
    }
    return counts;
  }
  console.log(countNodes(list));
}

// 1.3. Навигация по таблице
{
  const table = document.getElementById("books");
  const body = table.tBodies[0];
  console.log(Array.from(table.tHead.rows[0].cells, cell => cell.textContent));
  console.log(body.rows[2].cells[1].textContent);

  let oldest = body.rows[0];
  for (const row of body.rows) {
    console.log(`${row.cells[0].textContent} — ${row.cells[2].textContent}`);
    if (Number(row.cells[2].textContent) < Number(oldest.cells[2].textContent)) {
      oldest = row;
    }
  }
  console.log(body.lastElementChild.cells[0].textContent);
  let current = body.firstElementChild;
  while (current) {
    console.log(current.dataset.id);
    current = current.nextElementSibling;
  }
  console.log(`${oldest.cells[0].textContent} (${oldest.cells[2].textContent})`);
}

// 1.4. Поиск селекторами
{
  const rows = [...document.querySelectorAll("#books tbody tr.book")];
  const title = row => row.querySelector(".title").textContent;

  console.log(rows.map(title));                                             // 1
  console.log(document.querySelectorAll('.book[data-available="true"]').length); // 2
  console.log(rows.filter(row => row.dataset.available === "false").map(title)); // 3
  console.log(document.querySelectorAll('.book[data-genre="Фантастика"]'));    // 4
  console.log(rows.filter(row => row.querySelector(".author").textContent.includes("Булгаков")).map(title)); // 5
  console.log(document.querySelector("#books tbody tr:last-child"));          // 6
  console.log(document.querySelectorAll("#books tbody tr:nth-child(even)"));  // 7
  console.log(document.querySelectorAll("th[data-sort]"));                   // 8
  console.log(document.querySelectorAll('a[href^="#"]'));                    // 9
  console.log(document.querySelectorAll("#add-form [required]"));            // 10

  function titlesByGenre(genre) {
    return rows.filter(row => row.dataset.genre === genre).map(title);
  }
  for (const genre of ["Роман", "Фантастика", "Повесть"]) {
    console.log(genre, titlesByGenre(genre));
  }
}

// 1.5. Первый способ. Запустить на исходной таблице.
{
  const rows = document.getElementsByClassName("book");
  // Коллекция живая. После удаления следующая строка станет первой.
  while (rows.length) rows[0].remove();
  console.log(document.getElementsByClassName("book").length); // 0
}

// 1.5. Второй способ. Обновить страницу (F5) и выполнить этот блок отдельно.
{
  document.querySelector("#books tbody").replaceChildren();
  console.log(document.getElementsByClassName("book").length); // 0
}

// 1.6. Функции чтения подключены к стенду из scout.js.
