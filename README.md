# Enzo Consumer Goods: inventory management

React + TypeScript + Vite.

```
npm install      # first time only
npm run dev      # start at http://localhost:5174
npm run build    # type-check and build the two files below
```

`Enzo Inventory.html` is the whole app in one file and opens with a double-click.
`index.html` is the same file, served by GitHub Pages. Both are generated, so change the
source (the page itself is `src/index.html`), rebuild, and push to update the website.

If PowerShell blocks `npm` with a script execution error, use `npm.cmd` instead.

## Pages

- **Dashboard** - stock value, units on hand, out-of-stock count, lowest stock, value by
  category, and units in and out over time. Generate summary describes a day or date range
  in words, ready to copy
- **Inventory** - products with search, filters and sorting. Select a name to edit or delete
  it, or Update stock to record stock in, stock out or a new count
- **Sales & loss** - total sales, cost of goods sold, lost stock and the overall profit or loss,
  for all time or a shorter period, with the top products. Stock out counts as sold unless
  Lost or damaged is chosen; deleting a product also removes its sales and losses
- **Stock history** - every stock change, by day

## Data

Everything is saved in the browser's localStorage. It stays on that browser and device,
nothing is shared between users, and clearing site data deletes it. The website, the
double-click file and the localhost address keep separate data.

Stock on hand is never stored: it is the sum of a product's stock changes, so the history
and the quantity always agree. Stock value uses each product's current unit cost.

## Structure

- `src/config.ts` - business name and currency
- `src/pages.ts` - list of pages; the navigation is built from it
- `src/pages/` - one component per page
- `src/inventory/` - product and stock-change types, storage, forms, dashboard calculations
  (`report.ts`), the day or date-range summary (`summary.ts`) and sample data
- `src/components/` - shared UI and charts
- `src/index.css` - theme colors and layout, light and dark

To move to a shared database later, replace the functions in `src/inventory/store.ts`; the
pages only talk to that file.
