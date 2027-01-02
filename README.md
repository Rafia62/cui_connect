# CUI Connect

**One campus. One community.**

CUI Connect is an independent, responsive student community hub inspired by campus life at COMSATS University Islamabad, Abbottabad Campus. It brings campus conversations, events, clubs, lost-and-found reports, and student learning resources into one browser-based workspace.

> Portfolio prototype — not an official university service. All starter records are fictional examples, and changes are stored in the current browser only. There is no central server, login, or real campus-wide publishing.

## Preview

<img src="https://github.com/user-attachments/assets/ec80b721-fd61-4fd4-a9e3-d19847f3b3aa" alt="CUI Connect desktop dashboard" width="100%">

| Campus events | Lost & found |
| --- | --- |
| <img src="https://github.com/user-attachments/assets/10667899-8601-4054-884f-e5243a3e2527" alt="Event listing and RSVP controls" width="100%"> | <img src="https://github.com/user-attachments/assets/7b6e2ce9-0a1c-46ca-b856-b9c596502ad1" alt="Lost and found reporting workflow" width="100%"> |

<details>
<summary>Mobile interface</summary>

<img src="https://github.com/user-attachments/assets/190325fc-dc2a-4530-9891-2055bc907632" alt="CUI Connect mobile dashboard" width="300">

</details>

## Features

- **Dashboard:** live local counts, latest announcements, upcoming events and quick links.
- **Announcements:** browse, filter, open, create and delete your own local posts.
- **Events:** add events with date, time and location; RSVP, cancel and filter your RSVP list.
- **Clubs & societies:** discover interest groups, join or leave locally and create new club listings.
- **Lost & found:** report lost or found items, filter reports, and resolve your own reports.
- **Study resources:** read sample notes and guides, add learning resources with optional external links, and save items to revisit.
- **Search and favorites:** instant cross-section search; a persistent saved-items collection.
- **Responsive layout:** desktop sidebar and mobile drawer, keyboard shortcuts, focus indicators, accessible form labels and dialogs.

## Run locally

The application is built with plain HTML, CSS and JavaScript; no package installation or API key is required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser, or run a local server from the repository root:

   ```bash
   python3 -m http.server 8000
   ```

3. Visit `http://localhost:8000`.

A local HTTP server is recommended because browser storage behavior for local files differs between browsers.

## Project structure

```text
index.html      Main document, navigation and dialog shell
styles.css      Responsive visual design
app.js          Data model, page rendering, interactions and storage
test_ui.py      Playwright browser smoke tests
```

## Testing

The browser smoke test covers the dashboard, global search, favorites, local persistence, resource details, event RSVP and filters, club membership, form validation, announcement creation and deletion, lost-property reporting and resolution, escaping user input, and mobile navigation.

```bash
python3 -m pip install playwright
python3 -m playwright install chromium
python3 test_ui.py
```

The test starts its own local server and captures screenshots locally. Set `CHROME_BIN` if using an existing Chromium executable.

## Data and limitations

The demo stores its state under a dedicated `localStorage` key. It uses a sample dataset, accepts new records locally, and does not collect student IDs, personal contact information or credentials. Clear the site's browser storage to restore the initial example data. RSVP and membership are local demonstrations, not actual event registrations or club enrollments.

Possible next steps include secure student authentication, a shared database, moderation and verification of official announcements, file uploads, and notifications. These are not implemented in the current prototype.
