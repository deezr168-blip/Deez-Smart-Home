# Halo room standard

`halo-room-standard.js` builds Lovelace card configs that give Halo (the iPad board, `halo-preview-ipad`)
the same room structure as Atlas PC and Casa v4, while keeping Halo's own look. It holds no entity IDs,
no household data and no live configuration: callers pass entities in.

What it builds:

- `artCard`: "01 / Room" artwork with temperature and humidity at the top right and motion or occupancy at
  the bottom right. A reading with no sensor stays blank.
- `tvBlock` and `tvApps`: one TV layout with power on the right and a YouTube, Netflix and Prime row.
  `tvApps` uses Atlas's rule: pick the app as a source when the TV lists it, launch it by app id when the TV
  supports that, and otherwise show a disabled "Not supported" slot.
- `lightTile` and `ledExtra`: on/off lined up on the right with live brightness. LED strips get a
  "Colour & effects" tile, shown only while the strip is on, with colour and effects only where supported.
- `twin` and `detailsGroup`: an English card and a Traditional Chinese + Pinyin + English card driven by
  `input_boolean.halo_ipad_chinese`, and grouped settings for "03 / Details".
- `heading`: the "01 / Room" and "02 / Room controls" headings.

Use it from the browser console of a signed-in admin session, then save through the normal
read-before-save routine in `AGENTS.md`. Never paste exports or rollback copies into Git.
