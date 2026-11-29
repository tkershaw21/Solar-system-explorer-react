# Project 6 — Solar System Explorer

React + React Router DOM 7 + Firebase Authentication + Firebase Realtime Database.

This is a new Project 6 app. Keep Activity 7 in folder `9` and Project 5 in folder `7`.
The production build belongs in folder `10` of your existing GitHub Pages repository.
The React source belongs in a **new, separate GitHub repository**.

## Run in VS Code on Windows

1. Extract the download. Open the `react-source` folder in VS Code. This is the folder containing `package.json`.
2. Open **Terminal → New Terminal**. These commands work in Command Prompt or PowerShell without changing PowerShell execution policy:

```powershell
npm.cmd install
npm.cmd run dev
```

3. Open the localhost URL printed in the terminal.
4. If npm reports `ENOENT`, run `dir`. You must see `package.json` in the current folder before running npm.

Use Node 22.12 or newer. Run `node --version` to check. The supplied lockfile records the tested dependency versions.

## Firebase is already configured for your Project 5 project

`src/services/firebase-config.js` contains the public web configuration read from your published Project 5. It points to `solar-system-explorer-fcbe9`.

- Use the same email/password accounts as Project 5. You do not need a new Firebase project.
- Authentication uses Firebase email/password signup, login, logout, and password updates.
- Change password verifies the current password before updating it.
- The shared catalog is read from `catalog/categories` in Realtime Database.
- Contact records are created under `contacts/{signed-in-user-id}/{message-id}`.
- A saved confirmation and reference appear only when Firebase acknowledges the write.
- Review messages in **Firebase Console → Realtime Database → Data → contacts → user ID → message ID**. The form does not send email.

Keep Email/Password enabled. Check that Authentication's authorized domains include your GitHub Pages domain (`tkershaw21.github.io`) and `localhost` for local testing, if required by your Firebase setup.

Do not import the sample data over your existing database. `firebase/firebase-data.json` is a copy of the original Project 5 catalog for reference and local tests. The app reads Firebase, not that file.

`firebase/database.rules.json` preserves the original catalog/contact access model. If the deployed rules need updating, compare them first and publish the rules in Firebase Console. Uploading this JSON to GitHub does not deploy Firebase rules. Do not replace unrelated rules or existing data.

The public Firebase web configuration is meant to be in client code. Never upload a service-account private key or an account password. Database rules enforce database access; the React route guard controls normal page navigation. Static React source and bundled Learn content are publicly downloadable.

## Pages and components

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Landing page, signup, login | Public |
| `/explore` | Choose a category from Firebase | Signed in |
| `/explore/:categoryId` | Choose a world from that category | Signed in |
| `/explore/:categoryId/:objectId` | World image, facts, description, and sources | Signed in |
| `/learn` | Educational content retained from Project 5 | Signed in |
| `/contact` | Submit a message to Firebase | Signed in |
| `/password` | Change password after reauthentication | Signed in |

`HashRouter` makes routes work on static GitHub Pages, including refresh and Back/Forward. A page address looks like `/10/#/explore`. Vite's `base: "./"` generates relative asset paths, so you do not need to edit the generated asset links by hand.

| Source location | Responsibility |
| --- | --- |
| `src/App.jsx` | Route definitions |
| `src/main.jsx` | React root, router, auth provider |
| `src/auth/` | Session restoration and protected-route check |
| `src/pages/` | Home, Explore, Category, World, Learn, Contact, Password |
| `src/components/` | Navigation, layout, forms, feedback, catalog provider |
| `src/hooks/` | Shared asynchronous feedback and catalog context |
| `src/services/firebase.js` | Firebase calls and connection setup |
| `src/services/firebase-config.js` | Your existing Firebase web configuration |
| `src/utils/` | Validation and readable error messages |
| `src/styles.css` | Mobile-first astronomy theme |
| `firebase/` | Rules and sample catalog for reference/testing |
| `tests/` | Component, validation, emulator, and browser checks |

The Home page is the only public content route. Signup and login live on Home. Direct visits to protected routes return to Home and resume the requested route after login.

## Build

Save your edits, stop the development server with Ctrl+C, then run:

```powershell
npm.cmd run build
```

This creates `dist`. To inspect that production build locally:

```powershell
npm.cmd run preview
```

Open the printed localhost URL. Do not double-click `dist/index.html` as a local file.
Rebuild after every source change and upload the new build files together.

## GitHub Pages repository — folder 10

The download includes `github-pages/10`, already built from this source.

1. Open the existing repository that hosts your course landing page.
2. Create folder `10`. Upload everything **inside** `github-pages/10` to that folder. Keep `assets` inside `10`.
3. Keep all previous folders and your root `style.css`.
4. Add the following link alongside the existing links in your repository's root `index.html`:

```html
<a href="10/">Project 6 - React Solar System Explorer with Firebase</a>
```

The supplied `github-pages/index.html` contains the existing links 1–9 and this new Project 6 link. It also adds the viewport meta tag. If you have changed your landing page since this version was prepared, add just the link above to your current file instead of replacing it.

5. Commit and wait for your GitHub Pages deployment to finish.
6. Open your course landing page and select Project 6.

Expected destination after deployment: `https://tkershaw21.github.io/10/`.
This package has **not** been uploaded or published to GitHub for you.

## New source repository

1. Create a new GitHub repository, for example `solar-system-explorer-react`.
2. Upload the **contents of `react-source`** at that repository's root: `src`, `public`, `firebase`, `tests`, `index.html`, `package.json`, `package-lock.json`, Vite/ESLint/Firebase config files, `.gitignore`, and this README.
3. Do not upload `node_modules`. The supplied source folder does not contain it. The supplied `.gitignore` also excludes it and `dist`.
4. Make sure the repository is accessible to your instructor.

Do not upload only the production `assets` folder to the source repository: your instructor needs readable `.jsx` and `.js` source files.

## Blackboard submission

Submit both links in the comments:

1. Your GitHub Pages course landing page: `https://tkershaw21.github.io/`.
2. The URL of your new React source repository.

You can also include the direct Project 6 URL, `https://tkershaw21.github.io/10/`, for convenience. Confirm it works before submitting.

## Check before submitting

- Logged out: Home works; direct Explore, Learn, Contact, and Password visits return to Home.
- Sign up or log in with a real account; refresh a protected route.
- Choose a category and a world. Verify Firebase data appears and navigation works.
- Send a real test message, wait for confirmation, and check its record in Firebase Console.
- Change your password, log out, and log back in using the new password.
- Try a wrong password and inspect the inline error.
- Open a second browser/computer and check the same catalog/account.
- Check a narrow mobile screen and keyboard navigation. Check the developer console.
- Validate the deployed HTML and CSS using your course's accepted validators.

## Reproduce local checks

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run validate:css
```

For the optional full integration suite, install a compatible Java runtime for the Firebase emulators, then install the Playwright browser:

```powershell
npx.cmd playwright install chromium
npm.cmd run test:integration
```

The integration test starts its own local Vite server and Firebase Authentication/Realtime Database emulators. Ports 5173, 9099, 9000, 4400, and 4500 must be available. It uses a `demo-` project ID and never writes test users or messages to your live Firebase project. Expected permission-denied warnings come from intentional rule-rejection tests.

Production builds ignore the emulator environment switch. Do not enable `VITE_USE_EMULATORS` for normal development against your live Firebase project.

## Sources and assistance

- Firebase Authentication: https://firebase.google.com/docs/auth/web/password-auth
- Password changes: https://firebase.google.com/docs/auth/web/manage-users
- Realtime Database: https://firebase.google.com/docs/database/web/read-and-write
- Database rules: https://firebase.google.com/docs/database/security
- React Router: https://reactrouter.com/start/declarative/routing
- Vite relative builds: https://vite.dev/guide/build
- Educational text/catalog: retained from the supplied Project 5; NASA sources are linked in Learn and each object's details.

Prepared with ChatGPT assistance. Review the code and follow your course's policy on outside assistance. You reported no instructor-listed issues with Project 5.
