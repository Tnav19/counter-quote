# Answers

- **Name:** Naveen Thammisetti
- **Email:** thamnaveen12@gmail.com
- **Phone:** 9602169807

## 1. What did you need to research, and how did you do it?

I looked for examples from businesses that sell countertop work. WareRite's catalog distinguishes square-foot pricing from per-foot edge upgrades and per-item shop work. It also shows how minimum orders and slab yield can affect a real quote. Home Depot's cost guide helped cross-check the relationship between material choice and base price.

- [WareRite catalog, fabrication options and pricing units](https://online.flipbuilder.com/ocwsg/qezr/files/basic-html/page16.html)
- [Home Depot countertop installation cost guide](https://www.homedepot.com/services/c/cost-install-countertops/6228e49a9)

## 2. How did you decide what to charge for, and how?

I used sample USD rates for material and standard fabrication per square foot. The upgraded edge rate applies only to sides marked finished and uses their nominal straight lengths. Outside corners can be rounded to a fixed 3-inch radius with a fee per corner. The area reflects that rounding. A sink cutout adds a fabrication fee by mount type and leaves the material charge intact because the stone still has to cover that opening before cutting.

The estimate shows the quantities and rates alongside each charge. Prices use full-precision quantities and round each line to cents, so multiplying the rounded quantities shown on screen can differ by a few cents. The sample rates demonstrate the model and would need replacing with a shop's own rate card.

## 3. How did you use AI? Where did it help, and how did you lead it?

I gave the AI assistant the starter project and set the priorities for the prototype: support the three core layouts, make pricing responsive to design changes, and keep the scope manageable. I used it to research how shops charge, build the drawing and pricing editor, and test that saved quotes reopen with the same design and estimate.

## 4. What would you ask an industry expert to check or improve this?

I'd walk through a recent U-shaped job with an estimator and compare which sides they bill, when a rounded corner changes the edge quantity, and when slab yield or a minimum overrides the footprint price. I'd ask a fabricator which dimensions they need at intake and what details they defer until field templating, especially seam placement and sink clearances.

## 5. What did you leave out, and what would you work on next?

The editor handles a rectangle and right-angle L and U layouts with a shared run depth. It uses a schematic sink position, with one cutout per drawing. It omits slab layout, seam planning, backsplashes, installation and tax. I'd validate the quoting rules against a few real jobs, then add editable shop rates and rate snapshots so past quotes can retain the prices originally offered.

## How to run it

Unzip the project. Choose one of these methods and open [the local app](http://localhost:5173).

**Docker Desktop with Compose** — run from the extracted project folder:

```sh
docker compose up --build
```

**Local SDKs** — install the .NET 8 SDK (or a newer SDK with the .NET 8 runtime) and Node 22.12+ LTS. In a terminal at the extracted project folder, run:

```sh
cd backend/CounterQuote.Api
dotnet run
```

In a second terminal at the same extracted project folder, run:

```sh
cd frontend
npm ci
npm run dev
```

The API creates the SQLite database in `data/` on first run. The local SDK path was verified from an extracted archive. Docker Desktop's engine was unavailable on the verification machine.

## What we should know to evaluate it

Start with the L-shape. Switch to a U-shape, adjust the overall width, and watch the plan and estimate update together. Toggle a finished side by clicking it in the drawing or selecting its numbered button below the plan. Open **Corners** to round an outside corner. Switch material or sink cutout type to see the corresponding breakdown line change. Name and save the quote, then reopen it from **Saved jobs**.

Changing shape starts with the new layout's default dimensions and edge selections, while keeping the material, edge profile and sink type. The drawing is for estimating. Field measurements and the actual sink template are still needed for fabrication.

## Screenshots

- [L-shaped layout with finished edges and a live estimate](screenshots/layout-estimate.png)
- [Saved U-shaped quote with two rounded corners](screenshots/rounded-corners.png)