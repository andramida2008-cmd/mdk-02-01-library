// К моменту запуска defer-скрипта список уже есть на странице.
function record(text) {
  console.log(text);
  $("<li>").text(text).appendTo("#order");
}

record("order.js");
$(document).on("DOMContentLoaded", () => record("DOMContentLoaded"));
$(window).on("load", () => record("load"));
