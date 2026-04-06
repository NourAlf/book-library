/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, Book as BookIcon, MapPin, Trash2, CheckCircle, XCircle, Plus, Library as LibraryIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Book, ReferenceBook, Library } from './library.ts';

// Initial data for demonstration
const initialBooks = [
  new Book("The Great Gatsby", "F. Scott Fitzgerald", "Fiction"),
  new Book("A Brief History of Time", "Stephen Hawking", "Science"),
  new ReferenceBook("Oxford English Dictionary", "Oxford University Press", "Reference", "REF-001"),
  new Book("1984", "George Orwell", "Dystopian"),
  new ReferenceBook("World Atlas 2024", "National Geographic", "Reference", "REF-002"),
  new Book("The Hobbit", "J.R.R. Tolkien", "Fantasy"),
  new Book("The Selfish Gene", "Richard Dawkins", "Science"),
];

export default function App() {
  const [library] = useState(() => {
    const lib = new Library();
    initialBooks.forEach(book => lib.addBook(book));
    return lib;
  });

  const [books, setBooks] = useState<Book[]>(library.allBooks);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isAdding, setIsAdding] = useState(false);

  // Form state for new book
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    category: '',
    isReference: false,
    locationCode: ''
  });

  const categories = useMemo(() => library.categories, [books]);

  const filteredBooks = useMemo(() => {
    let result = library.allBooks;
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(b => 
        b.title.toLowerCase().includes(q) || 
        b.author.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== 'All') {
      result = result.filter(b => b.category === selectedCategory);
    }

    return result;
  }, [books, searchQuery, selectedCategory]);

  const handleToggleAvailability = (id: string) => {
    library.toggleAvailability(id);
    setBooks([...library.allBooks]);
  };

  const handleRemoveBook = (id: string) => {
    library.removeBook(id);
    setBooks([...library.allBooks]);
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author || !newBook.category) return;

    let book: Book;
    if (newBook.isReference) {
      book = new ReferenceBook(newBook.title, newBook.author, newBook.category, newBook.locationCode || 'N/A');
    } else {
      book = new Book(newBook.title, newBook.author, newBook.category);
    }

    library.addBook(book);
    setBooks([...library.allBooks]);
    setIsAdding(false);
    setNewBook({ title: '', author: '', category: '', isReference: false, locationCode: '' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-indigo-200 shadow-lg">
              <LibraryIcon className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Library Manager</h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by title or author..."
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <select
                className="pl-10 pr-8 py-2 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setIsAdding(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md shadow-indigo-100 text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Add Book
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-slate-500 text-sm font-medium">Total Books</p>
            <p className="text-3xl font-bold text-slate-900">{books.length}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-slate-500 text-sm font-medium">Available</p>
            <p className="text-3xl font-bold text-emerald-600">{books.filter(b => b.isAvailable).length}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-slate-500 text-sm font-medium">Borrowed</p>
            <p className="text-3xl font-bold text-amber-600">{books.filter(b => !b.isAvailable).length}</p>
          </div>
        </div>

        {/* Book Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredBooks.map((book) => (
              <motion.div
                key={book.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                <div className="p-5 flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-2 rounded-lg ${book instanceof ReferenceBook ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'}`}>
                      <BookIcon className="w-5 h-5" />
                    </div>
                    <button
                      onClick={() => handleRemoveBook(book.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-1 line-clamp-2 leading-tight">
                    {book.title}
                  </h3>
                  <p className="text-slate-500 text-sm mb-3">{book.author}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-md">
                      {book.category}
                    </span>
                    {book instanceof ReferenceBook && (
                      <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-md flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {book.locationCode}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {book.isAvailable ? (
                        <span className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold uppercase tracking-wider">
                          <CheckCircle className="w-4 h-4" />
                          Available
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-amber-600 text-xs font-bold uppercase tracking-wider">
                          <XCircle className="w-4 h-4" />
                          Borrowed
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleAvailability(book.id)}
                  className={`w-full py-3 text-sm font-bold transition-colors ${
                    book.isAvailable 
                      ? 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600' 
                      : 'bg-amber-50 text-amber-700 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  {book.isAvailable ? 'Mark as Borrowed' : 'Mark as Available'}
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-20">
            <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="text-slate-400 w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No books found</h3>
            <p className="text-slate-500">Try adjusting your search or filters.</p>
          </div>
        )}
      </main>

      {/* Add Book Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Add New Book</h2>
                <form onSubmit={handleAddBook} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
                    <input
                      required
                      type="text"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={newBook.title}
                      onChange={e => setNewBook({...newBook, title: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Author</label>
                    <input
                      required
                      type="text"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={newBook.author}
                      onChange={e => setNewBook({...newBook, author: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                    <input
                      required
                      type="text"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={newBook.category}
                      onChange={e => setNewBook({...newBook, category: e.target.value})}
                    />
                  </div>
                  
                  <div className="flex items-center gap-3 py-2">
                    <input
                      type="checkbox"
                      id="isReference"
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                      checked={newBook.isReference}
                      onChange={e => setNewBook({...newBook, isReference: e.target.checked})}
                    />
                    <label htmlFor="isReference" className="text-sm font-medium text-slate-700">This is a Reference Book</label>
                  </div>

                  {newBook.isReference && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                    >
                      <label className="block text-sm font-semibold text-slate-700 mb-1">Location Code</label>
                      <input
                        required={newBook.isReference}
                        type="text"
                        placeholder="e.g. REF-101"
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        value={newBook.locationCode}
                        onChange={e => setNewBook({...newBook, locationCode: e.target.value})}
                      />
                    </motion.div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsAdding(false)}
                      className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-indigo-100"
                    >
                      Add Book
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
