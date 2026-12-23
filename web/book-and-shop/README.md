# The book and the shop, joined (23 December 2026)

- `book-and-shop.mjs`: a build step for the book's website, read from one fixed commit by `scripts/patch-last.mjs`. The commit it is read from must never be removed.
- `shop.patch`: for `web/label-site` on `claude/project-thread-icqgfb`, made on c0ebf8c8. Item pages name the chapter their line comes from; the gifts page shows the book. Apply it with `git apply web/book-and-shop/shop.patch`.
