class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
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

    // У книги № 2 в исходных данных есть открытая выдача при available: true.
    const taken = this.loans.some(loan => loan.bookId === bookId && loan.returnedAt === null);
    if (!book.available || taken) throw new Error("Книга уже выдана");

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
    return loan;
  }
}
