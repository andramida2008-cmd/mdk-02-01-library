// 5.2. Запускать в консоли корневого library.html через Live Server.
(async () => {
  const res = await fetch("seed.json");
  console.log("seed.json", res.status, res.ok);
  if (res.ok) {
    const data = await res.json();
    console.log("Книг", data.books.length);
    console.log("Логины", data.users.map(user => user.login));
  }

  // При 404 сервер ответил, поэтому fetch вернул Response.
  const missing = await fetch("nothing.json");
  console.log("nothing.json", missing.status, missing.ok);

  // При сетевой ошибке ответа нет, промис переходит в состояние rejected.
  try {
    await fetch("http://localhost:9/x.json");
  } catch (error) {
    console.log("Ошибка сети", error.name);
  }
})();
