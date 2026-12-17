// 4.1. Опыт 1. Открыть library.html из версии pr-3, выполнить блок.
// Нажать «Взять» в строке «Мастер и Маргарита» и закрыть предупреждение.
{
  library.currentUser = null;
  refresh();
  document.body.addEventListener("click", () => console.log("BODY"));
  document.querySelector("table#books").addEventListener("click", () => console.log("books"));
  document.querySelector("#books tbody").addEventListener("click", () => console.log("TBODY"));
  const catalog = document.getElementById("catalog");
  catalog.addEventListener("click", () => console.log("catalog"));
  catalog.addEventListener("click", () => console.log("catalog capture"), true);
}
// Порядок в консоли: catalog capture → TBODY → books → catalog → BODY.
// Перехват идёт к кнопке. После клика событие всплывает в обратном направлении.

// 4.1. Опыт 2. После F5 выполнить только этот блок и нажать ту же кнопку.
{
  library.currentUser = null;
  refresh();
  document.body.addEventListener("click", () => console.log("BODY"));
  document.querySelector("#books tbody").addEventListener("click", event => {
    console.log("TBODY");
    event.stopPropagation();
  });
}
// Виден только TBODY. Кнопка уже обработала клик, а до body он не дошёл.
