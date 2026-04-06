/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// 6. Abstraction: Designing classes so properties are not directly accessible
// 4. Encapsulation: Using private fields (#) to protect internal data

export class Book {
  #id: string;
  #title: string;
  #author: string;
  #category: string;
  #isAvailable: boolean;

  constructor(title: string, author: string, category: string, isAvailable: boolean = true) {
    this.#id = Math.random().toString(36).substring(2, 9);
    this.#title = title;
    this.#author = author;
    this.#category = category;
    this.#isAvailable = isAvailable;
  }

  // Getters (Abstraction)
  get id(): string { return this.#id; }
  get title(): string { return this.#title; }
  get author(): string { return this.#author; }
  get category(): string { return this.#category; }
  get isAvailable(): boolean { return this.#isAvailable; }

  // Setters (Abstraction)
  set isAvailable(value: boolean) {
    this.#isAvailable = value;
  }

  // 5. Polymorphism: Base method to be overridden
  displayInfo(): string {
    return `${this.#title} by ${this.#author} [${this.#category}]`;
  }

  toggleAvailability(): void {
    this.#isAvailable = !this.#isAvailable;
  }
}

// 3. Inheritance: ReferenceBook inherits from Book
export class ReferenceBook extends Book {
  #locationCode: string;

  constructor(title: string, author: string, category: string, locationCode: string, isAvailable: boolean = true) {
    super(title, author, category, isAvailable);
    this.#locationCode = locationCode;
  }

  get locationCode(): string { return this.#locationCode; }

  // 5. Polymorphism: Overriding displayInfo to show locationCode
  displayInfo(): string {
    return `${super.displayInfo()} - Location: ${this.#locationCode}`;
  }
}

export class Library {
  #books: Book[] = [];

  // 2. Methods as requested
  addBook(book: Book): void {
    this.#books.push(book);
  }

  removeBook(id: string): void {
    this.#books = this.#books.filter(book => book.id !== id);
  }

  searchBooks(query: string): Book[] {
    const q = query.toLowerCase();
    return this.#books.filter(book => 
      book.title.toLowerCase().includes(q) || 
      book.author.toLowerCase().includes(q)
    );
  }

  filterByCategory(category: string): Book[] {
    if (!category || category === 'All') return this.#books;
    return this.#books.filter(book => book.category === category);
  }

  toggleAvailability(id: string): void {
    const book = this.#books.find(b => b.id === id);
    if (book) {
      book.toggleAvailability();
    }
  }

  get allBooks(): Book[] {
    return [...this.#books];
  }

  get categories(): string[] {
    const cats = new Set(this.#books.map(b => b.category));
    return ['All', ...Array.from(cats)];
  }
}
