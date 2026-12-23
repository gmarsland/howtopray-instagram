# The feature place for jesusisthehealer.shop

One place under the first screen of the shop: a piece a week at its normal price, or a short offer while one is open.

- Put it in with `python3 apply.py <path of web/label-site>`. It copies the files and makes five small changes to shop-ui.js and lib/shell.mjs. It can be run twice.
- The times and codes are not here. They are in the server's private setting `SHOP_OFFERS`. This repository is public: never write them in it.
- On a preview, `/?at=2027-01-10T00:00Z` shows the place as it would be at that time. On the live site `at` does nothing.
- A page left open closes the offer by itself, and the code is no longer added to the checkout link.
