// К моменту запуска defer-скрипта список уже есть на странице.
function record(text) {
  console.log(text);
  const item = document.createElement("li");
  item.textContent = text;
  document.getElementById("order").append(item);
}

record("order.js");
document.addEventListener("DOMContentLoaded", () => record("DOMContentLoaded"));
window.addEventListener("load", () => record("load"));
