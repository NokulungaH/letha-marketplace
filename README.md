# Letha: local delivery marketplace (demo)

A working demo of a delivery marketplace for Umbilo and nearby Durban suburbs. Customers order from local shops, shops manage their products and orders, drivers collect and deliver, and an administrator runs the platform.

**It is a demonstration.** Every business, person and transaction is fictional. There is no server: everything is saved in the visitor's own browser.

“Letha” (isiZulu for “bring”) is a working name. Check trade marks, company names and domains before using it.

## Demo accounts

Every account uses the password `Demo123!`. You can also switch roles with **View as** at the top of any page.

| Role | Email |
| --- | --- |
| Customer | customer@demo.co.za |
| Merchant (Bunny & Bean Takeaway) | merchant@demo.co.za |
| Driver | driver@demo.co.za |
| Administrator | admin@demo.co.za |

To see an order from every side, open the site in several tabs and pick a different role in each. The tabs update each other.

## Run it on your computer

Install [Node.js](https://nodejs.org) 22.12 or newer, then:

```bash
npm install
npm run dev
```

Open the address it prints, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app and reloads as you edit |
| `npm run build` | Checks types and builds into `dist/` |
| `npm run preview` | Serves the last build |
| `npm test` | Unit tests for pricing, orders, roles, storage and reports |
| `npm run test:e2e` | Browser tests on desktop and mobile sizes (needs Google Chrome) |

## Publish on GitHub Pages

1. Create a repository on GitHub. Any name works.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Push this folder to the `main` branch:

   ```bash
   git init -b main
   git add .
   git commit -m "First version"
   git remote add origin https://github.com/YOUR-NAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

4. Watch the **Actions** tab. The site goes live at `https://YOUR-NAME.github.io/YOUR-REPOSITORY/` once the tests pass.

**Updating:** push to `main` again. If any test fails, the live site stays as it was.

**Renaming the repository:** nothing to change in the code. The workflow reads the name and sets the base path. Run it again after renaming (**Actions > Test and deploy > Run workflow**).

**Custom domain:** add a repository variable `CUSTOM_DOMAIN` with the value `true` (**Settings > Secrets and variables > Actions > Variables**), then run the workflow again. A repository named `YOUR-NAME.github.io` is handled automatically.

**Building for a sub-path yourself:** set `BASE_PATH`, for example `BASE_PATH=/my-repo npm run build`. In PowerShell: `$env:BASE_PATH='/my-repo'; npm run build`.

**Shared links and refreshes:** GitHub Pages doesn't know the app's routes, so the build copies `index.html` to `404.html`. Deep links open correctly, but GitHub still sends a 404 status with them.

**Search engines:** the demo is hidden with a `noindex` tag in `index.html` and `public/robots.txt`. Change both when you're ready to be found.

## Change the brand

- Name and tagline: `src/config/brand.ts`
- Colours and fonts: `src/index.css`
- Logo: `src/components/Brand.tsx` and `public/favicon.svg`

## How the code is organised

```
src/
  config/      brand name and demo password
  types/       every data type
  data/        sample shops, products, people, orders and suburbs
  services/    business rules, with no React or browser code in the rules
    pricing, orderFlow, cart, hours, reporting
    marketplace   every action, with its role and state checks
    store         the data access interface
    localStore    the LocalStorage version of it
    auth          demo sign-in
  context/     app state and messages
  hooks/       forms, page titles, adding to cart
  components/  reusable interface pieces and drawings
  layouts/     customer, merchant, driver and admin frames
  pages/       screens, grouped by role
  utils/       formatting, validation, errors
tests/
  unit/        business rules
  e2e/         full journeys, every route, accessibility, screen fit
```

Rules worth knowing:

- Money is stored in whole cents.
- An order keeps the prices, commission rate and fees it was placed with.
- **Gross merchandise value** is what shops sold. **Platform revenue** is commission, plus the customer fee, plus the delivery margin. Reports count delivered orders as earned.
- Status changes follow one table in `orderFlow.ts`. Anything not listed there is refused.

## Pricing assumptions

| Setting | Starting value |
| --- | --- |
| Delivery up to 2 / 4 / 6 / 8 km | R20 / R25 / R32 / R40 |
| Merchant commission | 10% of products |
| Customer service fee | R4 |
| Driver share of the delivery fee | 80% (an assumption, not from the brief) |

A distance exactly on a boundary gets the lower price. Administrators can change all of these in the app.

## What is simulated

- Sign-in: one shared password, no security. Role checks run in the browser, so they can be bypassed.
- Payments, refunds, payouts and banking details.
- Orders shared between people: each browser has its own copy.
- Tracking: moves when someone plays the shop or driver, or uses “Simulate next step”.
- Distances: estimated between approximate suburb centres, plus 30% for roads.
- Licence, insurance and document checks: only file names are kept.
- Opening hours: shown, but only enforced when the administrator turns that on.

## Moving to a real backend

Screens never touch LocalStorage for marketplace data. They call `run(action)`, which loads data, applies a rule from `services/marketplace.ts` and saves the result through the `DataStore` interface.

1. **Database (PostgreSQL or Supabase):** the types map to tables: users, businesses, products, drivers, orders, order items, order events, categories, settings.
2. **Data access:** write a `SupabaseStore` with the four `DataStore` methods and swap it in `services/index.ts`. `load()` reads everything at once, which suits a demo. Split it into smaller queries as the data grows.
3. **Rules on the server:** run the actions in `marketplace.ts` as server functions and add row-level security. Browser checks alone don't protect anything. Accepting a delivery must be a single database transaction, so two drivers can't take the same order.
4. **Sign-in:** replace `services/auth.ts` with real authentication.
5. **Then add:** a payment gateway with server-side confirmation, merchant settlements and driver payouts, mapping for addresses and distances, live updates through `subscribe()`, driver GPS, and SMS or WhatsApp messages.
6. **Phone apps:** `services/`, `types/` and `utils/` hold the reusable logic for React Native.

## Known limits

- Clearing browser data clears the demo. Browsers allow roughly 5 MB, so large numbers of product photos will fill it.
- No refunds, failed deliveries, tips, scheduled orders, stock counts or ratings.
- A driver carries one order at a time, and a cart holds one shop.
- VAT, card fees and other running costs aren't in the reports.
- Medicines, alcohol and tobacco are left out on purpose. They need licences and age checks.

## Before a real launch

Get advice on POPIA (personal information), the Consumer Protection Act, food safety rules for home kitchens, driver contracts and insurance, and holding money on behalf of merchants.
