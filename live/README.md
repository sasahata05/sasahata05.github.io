# LIVE public data
Only include shows whose announcements have been cleared for publication. Never put tentative/embargoed events in this public repository.

Edit `data.json` to add a show. Required: `date` (YYYY-MM-DD, JST), `title`, `venue`. Optional: `endDate` (JST, inclusive), `subtitle`, `note`, `open`, `start`, `performance`, `price`, `acts` (array or text), `flyer` ({src,alt}; relative to site root, e.g. assets/flyers/show.jpg), `tickets` (array of {label,url}; https or mailto). Omit unavailable fields. Past shows are automatically grouped by year in reverse date order, beginning the day after date/endDate in JST. Past entries show text only. Upcoming shows are shown oldest first. No draft events are currently in data.json.
