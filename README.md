# AWS Club Website

Static site. Open index.html in a browser, or upload the folder to Netlify, GitHub Pages or S3.

## Files
- index.html: page structure and content
- styles.css: styling, colors and fonts (CSS variables at the top)
- script.js: team data, intro, transitions, counters, reveal animations and forms
- team/: member photos

## Editing
- Team: edit the TEAM array in script.js. Photos go in team/.
- Stats: edit the data-count values in index.html.
- Events: edit the event cards in the Events section of index.html.
- Sound: set soundOn = false in script.js to start muted.
- Forms save to browser localStorage only. Connect Formspree, Netlify Forms or Supabase to store submissions.
