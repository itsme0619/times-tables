# 🍦 Math Scoops

An addition, subtraction and multiplication tracker for kids. Master a number → pick a flavor → earn a scoop.
Get all 12 scoops on a cone → real ice cream!

## How it works

- **Pick a kid**, then pick a subject: **Addition**, **Subtraction** or **Multiplication**.
  Each subject shows its own cone and progress, like "(50% complete — let's keep working!)".
- Inside a subject, pick **any number** (the 1s through the 12s) in any order.
  - Addition 3s: 3 + 1 … 3 + 12 · Subtraction 3s: 4 − 3 … 15 − 3 · Multiplication 3s: 3 × 1 … 3 × 12
- **Test:** all 12 facts for that number in **random order**, a **2-minute** timer, and answers marked only after it's submitted.
  - **12/12:** pick a flavor and a scoop goes on that subject's cone.
  - **A miss:** try again right away. A **2nd miss in a row** locks that test until the kid does **1 practice session**. Other numbers stay open.
- **Final Test:** unlocks after all 12 scoops. It has **12 mixed facts** (one random fact from each number), with **1 minute** on the clock.
  The same retry/lock rule applies, using "Mixed practice". Passing with 100% earns a **topping** (sprinkles, M&M's, hot fudge, caramel, whipped cream, cherry, cookie crumbles or gummy bears) and makes the subject **100% complete**.
- **Practice ("Scoop Stacker"):** one fact at a time. Missed facts come back later in the round.
- **Charts** (📊 at the top, on each subject, and in practice; hidden during tests):
  - **List view:** a colorful card for each number. Sort options: *By number*, *Doubles* (3 + 3, 3 × 3, 6 − 3) and *Same answer*.
  - **Chart view:** a grid. The *Show doubles* button outlines the doubles.
  - Tap any fact: it turns **pink**, and every other fact with the same answer turns **yellow**.
- **Grown-ups:** add, rename, reset or delete kids, see each subject's progress, and unlock locked tests.

Progress is saved in **Firebase** (Firestore) under one family account, so kids can sign in from any device.
For each kid and subject it stores only the scoops earned (number and flavor), any locked tests, and whether a flavor still needs picking.
Paste your Firebase config into `src/firebase-config.js`. The database rules are in `firestore.rules`.

## Run it in GitHub Codespaces

1. Create a new **empty** repository on GitHub (check "Add a README" so it isn't blank).
2. Click **Code → Codespaces → Create codespace on main**.
3. Drag `times-table-scoops.zip` into the Codespace file explorer, then in the terminal run:
   ```bash
   unzip times-table-scoops.zip && cp -r times-table-scoops/. . && rm -rf times-table-scoops times-table-scoops.zip
   git add . && git commit -m "Times Table Scoops" && git push
   ```
4. Run **Codespaces: Rebuild Container** from the command palette (Ctrl/Cmd+Shift+P).
   After that, `npm install` and `npm run dev` start on their own each time you open the Codespace, and the app opens in a preview tab.
   You can also run it yourself: `npm install` then `npm run dev`. Open the **Ports** tab and click the globe icon on port 5173.

## Put it online with GitHub Pages (always available)

The repo has a workflow (`.github/workflows/deploy.yml`) that builds the app and publishes it every time you push to `main`.

1. On GitHub, go to your repo's **Settings → Pages**. Under **Build and deployment → Source**, choose **GitHub Actions**.
2. Push any change (or go to **Actions → Deploy to GitHub Pages → Run workflow**).
3. When the run finishes (about a minute), the app is live at
   `https://<your-username>.github.io/<repo-name>/`
   The link also appears under **Settings → Pages**.

Bookmark that link on the kids' devices. On an iPad or phone, use **Share → Add to Home Screen** so it opens like an app.

Notes:
- On the free GitHub plan, Pages needs the repo to be **public**. Kids' names show only inside the app on their own device, not in the code, so nothing personal ends up in the repo.
- Changes you make in the Codespace go live after you `git push`.

## Project layout

```
src/
  App.jsx               screens + all progress rules
  firebase.js           Firebase setup (config goes in firebase-config.js)
  subjects.js           the three subjects and their facts
  storage.js            saved-data shape + settings (test length, timer, practices after a fail)
  components/Login.jsx  family sign-in
  flavors.js            the 12 ice cream flavors
  components/
    Cone.jsx            the SVG cone and scoops
    KidPicker.jsx       "Who's scooping today?"
    KidSubjects.jsx     choose Addition / Subtraction / Multiplication (with % complete)
    SubjectHome.jsx     a subject's cone + Final Test + pick any number → Practice / Test
    ToppingPicker.jsx   choose a topping after the Final Test
    NumberChart.jsx     study charts: list + chart views, highlighting, sorting
    Test.jsx            timed test
    Practice.jsx        Scoop Stacker game
    FlavorPicker.jsx    choose your scoop flavor
    Grownups.jsx        parent settings
```

Settings you can change are at the top of `src/storage.js`: `TEST_SECONDS`, `FAILS_TO_LOCK`, `PRACTICE_AFTER_FAIL`, `FINAL_PER_NUMBER`, `FINAL_TEST_SECONDS`.
