# WorkDraw publishing server — Fly.io setup

This folder is the server side of WorkDraw's **File → Publish page** feature (it does the same job as the Cloudflare Worker in `../cloudflare-worker/`).
A phone that scans the QR code opens the page from here; hidden text is never sent to the phone until the PIN is entered.
Messages and the phone page are shown in Turkish when the browser's language is Turkish and in English otherwise.
(Türkçe kurulum: [OKU-BENI.md](OKU-BENI.md))

## Preparation (once)
1. Create an account at https://fly.io (a card may be requested at sign-up).
2. Open Windows PowerShell and install flyctl:
   `iwr https://fly.io/install.ps1 -useb | iex`
   Then close and reopen PowerShell.
3. Log in: `fly auth login` (a browser window opens).

## Setup
Extract this folder somewhere and `cd` into it in PowerShell: `cd C:\...\workdraw-fly`

1. Create the app (the name must be unique; replace "yourname"):
   `fly launch --no-deploy --copy-config --name workdraw-yourname --region fra`
   (If asked about databases etc., answer "No" to everything.)
2. Create the data volume (1 GB is plenty):
   `fly volumes create workdraw_data --size 1 --region fra`
3. Set the publishing password (long and random; you will enter the same one in WorkDraw):
   `fly secrets set PUBLISH_TOKEN="A-LONG-RANDOM-PASSWORD"`
4. Deploy (a single machine, because the volume is attached to one machine):
   `fly deploy --ha=false`
5. Check the address: open `https://workdraw-yourname.fly.dev` in a browser.
   You should see “WorkDraw publishing server is running.”

## In WorkDraw
File → Publish page… → Server address: `https://workdraw-yourname.fly.dev`,
Publishing password: the one from step 3 → “Test connection” → enter a PIN → Publish.

## Good to know
- The machine stops when idle (to keep costs down). The first QR scan after a long time may wait 2–5 seconds; later ones are fast.
  If you don't want the wait, set `min_machines_running = 1` in `fly.toml` and run `fly deploy --ha=false`.
- Updating (if the code changes): run `fly deploy --ha=false` in the folder.
- Changing the publishing password: `fly secrets set PUBLISH_TOKEN="new"` and enter the new password in WorkDraw.
  (PINs are stored bound to the password, so old publications' PINs stop working after a change; publish the pages again.)
- Removing: `fly apps destroy workdraw-yourname`
