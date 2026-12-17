class Library {
  constructor(data = {}) {
    this.warning = "";
    this.setData(data);
  }

  setData({ books = [], users = [], loans = [], currentUserId = null }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = users.find(user => user.id === currentUserId) || null;
    // Активная выдача важнее флага в карточке книги.
    for (const loan of loans) {
      if (loan.returnedAt !== null) continue;
      const book = books.find(item => item.id === loan.bookId);
      if (book) book.available = false;
    }
  }

  // 5.3–5.4. Сначала ищем сохранённые данные в браузере.
  async load() {
    try {
      const saved = localStorage.getItem("library");
      if (saved !== null) {
        const data = JSON.parse(saved);
        if (![data.books, data.users, data.loans].every(Array.isArray)) {
          throw new Error("Неверный формат сохранения");
        }
        this.setData(data);
        return;
      }
    } catch (error) {
      this.warning = "Сохранение не читается. Загружены исходные данные.";
    }

    const res = await fetch("seed.json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    this.setData(await res.json());
  }

  save() {
    const data = {
      books: this.books,
      users: this.users,
      loans: this.loans,
      currentUserId: this.currentUser ? this.currentUser.id : null
    };
    try {
      localStorage.setItem("library", JSON.stringify(data));
      this.warning = "";
    } catch (error) {
      this.warning = "Не удалось сохранить изменения. Они видны до перезагрузки.";
    }
  }

  // 3.3. filter возвращает новый массив. Сортировка не меняет порядок this.books.
  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    const text = query.trim().toLowerCase();
    const result = this.books.filter(book => {
      const match = book.title.toLowerCase().includes(text) ||
                    book.author.toLowerCase().includes(text);
      return match && (!genre || book.genre === genre);
    });

    if (sortKey) {
      result.sort((a, b) => {
        const first = a[sortKey];
        const second = b[sortKey];
        const diff = typeof first === "string"
          ? first.localeCompare(second, "ru")
          : first - second;
        return diff * sortDir;
      });
    }
    return result;
  }

  // 3.5. Выдача
  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt === null);
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    const book = this.books.find(item => item.id === bookId);
    if (!book) throw new Error("Книга не найдена");

    if (!book.available) throw new Error("Книга уже выдана");

    const loan = {
      id: Math.max(0, ...this.loans.map(item => item.id)) + 1,
      userId: this.currentUser.id,
      bookId,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    };
    this.loans.push(loan);
    book.available = false;
    this.save();
    return loan;
  }

  // 4.3. Вход и выход
  login(login, password) {
    const user = this.users.find(item => item.login === login.trim() && item.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    this.save();
    return user;
  }

  logout() {
    this.currentUser = null;
    this.save();
  }

  // 4.4. Имя поля нужно, чтобы подсветить его в форме.
  addBook(data) {
    const title = (data.title || "").trim();
    const author = (data.author || "").trim();
    const year = Number(data.year);
    const genres = ["Роман", "Фантастика", "Повесть"];
    function invalid(field, message) {
      const error = new Error(message);
      error.field = field;
      throw error;
    }

    if (title.length < 2) invalid("title", "Введите название от двух символов.");
    if (!author) invalid("author", "Укажите автора книги.");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      invalid("year", "Укажите целый год от 1450 до 2026.");
    }
    if (!genres.includes(data.genre)) invalid("genre", "Выберите жанр из списка.");

    const book = {
      id: Math.max(0, ...this.books.map(item => item.id)) + 1,
      title, author, year, genre: data.genre,
      condition: data.condition === "used" ? "used" : "new",
      available: data.available === true || data.available === "on",
      rating: 0
    };
    this.books.push(book);
    this.save();
    return book;
  }

  // 4.5. Возврат и оценка по номеру выдачи
  getHistory(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt !== null);
  }

  myLoan(loanId) {
    if (!this.currentUser) throw new Error("Сначала войдите в библиотеку");
    const loan = this.loans.find(item => item.id === loanId && item.userId === this.currentUser.id);
    if (!loan) throw new Error("Выдача не найдена");
    return loan;
  }

  returnBook(loanId) {
    const loan = this.myLoan(loanId);
    if (loan.returnedAt !== null) throw new Error("Книга уже возвращена");
    const book = this.books.find(item => item.id === loan.bookId);
    if (!book) throw new Error("Книга не найдена");
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    book.available = true;
    this.save();
    return loan;
  }

  rateLoan(loanId, value) {
    const loan = this.myLoan(loanId);
    if (loan.returnedAt === null) throw new Error("Сначала верните книгу");
    const rating = Number(value);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Выберите оценку от 1 до 5");
    }
    loan.rating = rating;
    this.save();
    return loan;
  }
}
