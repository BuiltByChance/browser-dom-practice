window.work = function paint(container, books, picked) {
  container.replaceChildren();
  books.forEach((book, position) => {
    const key = String(position);
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = book.title;
    item.setAttribute('aria-pressed', String(picked.has(key)));
    item.onclick = () => {
      if (picked.has(key)) picked.delete(key);
      else picked.add(key);
      paint(container, books, picked);
    };
    container.append(item);
  });
};
