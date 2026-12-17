# kf0fha-website

KF0FHA hobby log, live at https://kf0fha.com (GitHub Pages).

## Ideas for later
- **Schedule aligner (tabled Dec 17):** a tool to line up the group's schedules, e.g. who lands when, availability for group calls, or who's doing which activity each day. Decide which version before building.
- **Vietnam trip cost-splitting page:** list who's going, log shared costs (villas, vans, guides, tours), and show each person's share and who owes whom.

## Votes (Adventure + Food cards)
- Votes are logged in the Google Sheet "Vietnam Trip Votes" (tab "Votes") by the Apps Script "Vietnam Trip Votes".
- Each card's vote ID is `page:slug-of-title`. Keep titles stable. If a card is renamed and it's the same activity,
  add `data-vote-id="<old id>"` to its `<div class="tile">` so the votes carry over.
