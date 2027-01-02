# Deliveries: design record

Owner request and approval: 03/01/2027. Boards: CasaRay PC (`casa-v4`) and CasaRay iPad (`casaray-ipad`). Menu number 15; 14 stays reserved for The Lotto.

## Approach

One custom card per board inside that board's own header and menu. Built-in cards were the alternative, but they need extra sensors that would store full tracking numbers in Home Assistant.

## What 17TRACK gives, and what the page does about it

Read from Home Assistant core and `pyseventeentrack` on 03/01/2027. Re-check against the installed version.

- It returns number, name, status, location, latest message and time. There is no courier, recipient, delivery estimate or history of events.
- Recipient, courier and item are therefore saved in the parcel's name as `Who · Courier · Item`. **That name is stored in the 17track.net account**, and the Add form says so. Use short recipient labels.
- 17TRACK picks the courier itself. The courier chosen on the page is only a badge.
- Adding is two steps (add, then name). The page reads the list again and reports added, added without a name, failed, or not confirmed.
- It lists either active or archived parcels. History is therefore delivered parcels not yet archived. With "show archived" turned on in the integration, the page would show only archived parcels, so leave it off.
- Times have no time zone by the time they reach Home Assistant. The page shows the clock as published and does not convert it.
- A missing time arrives as 1970 and is shown as not recorded.
- Unknown statuses count as "No tracking yet" with the raw word beside them, never as on the way or delivered.

## Visual upgrades, approved 03/01/2027

- **Progress line:** three steps from the status alone. A problem replaces the middle step, because how far the parcel got is not known.
- **Needs you:** failed deliveries, problems and parcels to collect are shown large, above the rest.
- **No update for N days:** from five full days since the last update. It can be out by part of a day, because courier times carry no time zone.
- **Home page tile:** the same card with `compact: true` and `navigation_path`. It shows counts only.
- No HACS add-ons. Parcel (`jmdevita/parcel-ha`) is the suggested backup if 17TRACK proves unreliable; it needs a paid account.

## Privacy

Only the last four characters of a number are shown. Nothing is saved in the browser. The alert's memory holds scrambled codes, and its run records are off because they would contain full numbers.

## Couriers

Names are on 17TRACK's public carrier list, checked 03/01/2027. **Listed, not tested**: no courier is confirmed until a real parcel updates. Badges are names on a colour, not logos.

## Not included

Email import, delivery estimates, event history, courier logos, and any door or lock control.
