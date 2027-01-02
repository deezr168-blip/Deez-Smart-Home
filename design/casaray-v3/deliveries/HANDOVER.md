# Deliveries: handover

**State, 03/01/2027: nothing is live.** Home Assistant has not been changed, and the live boards have not been read for this work.

## Before installing

1. Owner gives a separate yes for the live install.
2. Read live: both boards, each board's language helper, the front door camera page, the phone alert target, the Home Assistant version, and whether 17TRACK is set up. Do not use `input_boolean.chinese_dashboard`; it was unavailable on 03/01/2027.
3. If 17TRACK is missing, the owner adds it and types the login. The docs say the password must be 16 characters or fewer.
4. Run `seventeentrack.get_packages` once. Open reports say it can fail (home-assistant/core issue 144801) and that its sensors can drop out (98478).
5. Owner picks one real parcel for the test.

## Install

1. Log the change in the coordination tool and back up both boards outside GitHub.
2. Add `casaray-deliveries-setup.js` as a JavaScript module from jsDelivr, pinned to a commit. Put `type: custom:casaray-deliveries-setup` on a spare dashboard with the real values under `boards:`.
3. CasaRay PC: Check, then Install. Test the page, menu, both languages, adding a parcel, and Undo.
4. Alert: test the template in Home Assistant's template tool, create the text helper, fill in the three values, then send one agreed test message.
5. **CasaRay iPad only after the owner confirms the real iPad loads CasaRay normally.** A blank page with red cards was reported on 01/01/2027, and no cause or fix is recorded.
6. Home page tile: the installer does not add it. Read each live Home page first, show the owner where it would go, then add it by hand with a backup.
7. Remove the installer card and its resource. Update the changelog here, and the navigation file and worklog in the private repository.

## Not yet proven

- The installer has never saved anything live. On 03/01/2027 its planning step was tried in memory on both live boards: menu 15 drew correctly in every copy, and undo gave back each board exactly. If Check refuses later, adapt it and do not force it.
- On 03/01/2027 both boards already had rollback copies from that day made by other work that was not in the coordination log. Confirm that work is finished before installing.
- 17TRACK was not set up in Home Assistant on 03/01/2027.
- The card has not run inside Home Assistant.
- Jyutping was written by an agent and needs a reader's check.

## Rollback

Undo in the installer, or restore the backup. Turn off the alert and delete its helper. Parcels stay in the 17track.net account.
