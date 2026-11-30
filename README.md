# CDP prototype

Interactive prototype of the content details page (CDP) for an OTT aggregator: title page, Discuss, reviews, upcoming titles, reminders and the entry points into Discuss.

- `team/index.html` is the whole prototype (one self-contained page); `team/assets/` holds its images and clips.
- Hosted on GitHub Pages from `main` (the root `index.html` forwards to `team/`). `netlify.toml` also lets it deploy on Netlify with no build step.
- To run it locally: `python3 -m http.server` in this folder, then open http://localhost:8000/team/

Ratings, counts, comments and scores are sample data.
