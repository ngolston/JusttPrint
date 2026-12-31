# JusttPrint Guide

JusttPrint is a self-hosted web app for your 3D printing model collection. It runs in Docker, and you use it from any browser on your network: computer, tablet or phone. This guide shows how to use it; [README.md](../README.md) covers installing and setup.

![The library with a model selected](images/library.png)

## Finding your way around

The sidebar on the left lists every page, one click each:

| Heading | Pages |
|---------|-------|
| | **Home** |
| Library | **Models**, **Collections**, **Categories**, **Tags**, **Duplicates**, **History** |
| Printing | **Queue** (with how many wait), **Printers**, **Filament**, **Statistics** |
| At the bottom | **Settings** |

**☰** at the top shrinks the sidebar to its icons and back; the browser remembers which you chose. Point at an icon for its name. **Organize**, **Scan Library**, **AI Tagging**, **Print Roulette** and **View Entire Library** are under **Tools** on the Models page.

The top bar has the search box (**Ctrl/⌘ K** focuses it from anywhere) and the account menu, which shows who is logged in (**My Account**, **Change Password**, **Log Out**, and for admins **Users** and **JusttPrint Backend Access**). Each person sees only the pages their role can use (see [Users and roles](#users-and-roles)). Scan, thumbnail and other background progress shows at the bottom of the sidebar while it runs. **Library Storage** (how much space your models take, and how full their disk is) is under **Settings → Library**, and **Help** is the last Settings group.

On a **laptop** screen the details panel opens as a drawer from the right. On a **tablet** the sidebar always shows its icons. On a **phone** a bottom bar holds Home, Models, Printing, Filament and **Menu** (the full sidebar), cards show two per row, and the details fill the screen. An unfolded **iPhone Duo** shows three per row; on its side it gets the tablet's icons. On a phone on its side the bottom bar goes, to leave room: **☰** at the top has every page. On all of these, **Select** shows a bar at the bottom with how many models you chose: **Edit** changes them, **Done** ends it.

### Install it as an app

**Settings → Help → Install App** adds JusttPrint to your phone's home screen or your computer's apps. It then opens from its own icon, full screen without the address bar. It is still the same JusttPrint in your Docker container; nothing is copied to the device.

- **iPhone and iPad:** in Safari, tap **Share**, then **Add to Home Screen**. Works over plain `http://` too.
- **Android, Windows, Mac, Linux (Chrome or Edge):** click **Install JusttPrint** in the dialog, or choose **Install app** in the browser's menu (⋮). These browsers install apps only over **HTTPS with a trusted certificate**; over plain `http://` you get a shortcut that opens in the browser instead.
- **HTTPS for installing:** the easiest way is a reverse proxy with a certificate (for example Nginx Proxy Manager, Caddy, Traefik or Tailscale HTTPS) in front of JusttPrint, or Let's Encrypt in **Settings → JusttPrint Backend → HTTPS / SSL** when JusttPrint has a public domain name. A self-signed certificate is not enough for Android: the browser does not trust it.
- **Firefox** does not install web apps; add a bookmark.

On a touch screen, buttons that appear on hover with a mouse (a card's heart and **…**, the small buttons beside the details fields) are always shown, and controls are larger so they are easy to tap.

## Getting started

1. Start the container, open `http://<docker-host-ip>:5000` and log in as `admin` with the `JUSTTPRINT_PASSWORD` password (or the one printed in `docker logs`).
2. Choose your models folders: while none is set, JusttPrint asks after you log in (**Choose your model folders**: tick the suggested folders, or **Add another folder…**, then **Scan**). Later, change them under **Settings → Scanning → STL Home** (or upload models, see [Uploading models](#uploading-models)): **Browse…** shows the folders mounted into the container (such as `/mnt/models`), or type the container path. JusttPrint scans it right away, watches it so new and deleted files show up within seconds, and scans it again on a schedule (every 60 minutes unless you change it) for anything watching misses, such as changes on a network share. **Scan Library** in the sidebar scans again at any time.
3. Thumbnails are rendered in the background; you can use the library while they appear.
4. Optional: pick light or dark under **Settings → Appearance → Theme**, set up **AI Tagging**, add your slicers under **Settings → Slicer** and your printers on **Printers**.

**Settings → Help → Quick Start Guide** shows a short tour in the app.

## Home

**What it's for:** a one-page overview of your printing: what is waiting, what needs you, how much filament you have and what you added lately. Open it when you sit down to print.

**How to use it:**

1. Click **Home** in the sidebar (it is also the first page after you log in).
2. Read the tiles from left to right: **Your models** (click a number to open that list), **Needs you** (things to deal with, such as a spool that is nearly empty), **Up next** (the next print in the queue) and **Spools** (the fullest spools; **All** opens the Filament page).
3. Click any tile or line to go where it is handled.
4. **Edit Home** rearranges the tiles for you alone: drag one by its handle, change its size, **Remove** it, or **Add Widget** for one that is not shown.

![Home: your models, what needs you, the next print, your spools, new models, this month and your printers](images/home.png)

Home greets you with tiles, each shown when it has something to say: **Your library** (models, printed, in queue, printers; click one to open it, with a render of the model you printed last), **Needs you** (queued prints short of filament, maintenance due, nearly empty spools; click one to go there), **Spools** (grams on hand and the fullest spools), **Up next** (the next queued print and whether your spools cover it), **Printing now** (with Log Print), **New in your library**, **This month** (prints, how many worked, filament used, prints per week) and **Printers** (what each has loaded, or maintenance due). Then **Recent Activity** (logged prints and newly added models) and the models added most recently.

Below them, when there is something to show:

- **Continue your kits:** kits with some parts printed and some not, with their progress; a click opens the kit. With **Folders as models** on, a folder of two files or more is a kit; otherwise a 3MF with several plates is.
- **Needs attention** (editors and admins): automatic backups that failed or are late, printers with maintenance due, uploads not organized yet (with **Organize**, see [The Upload folder and Organize](#the-upload-folder-and-organize)), identical files, and models without a category, tags, a license or a thumbnail. Click one to go where it is fixed, such as the library showing just those models.
- **Favorites**, your **Collections** (the most recently changed) and **Browse by category** (a click shows that category's models).

## Models

**What it's for:** browsing and finding the models in your library, and opening one to print or change it.

**How to use it:**

1. Click **Models** in the sidebar.
2. Narrow the list: a category at the top (**All**, **Household**…), a tab (**Printed**, **Unprinted**, **Queue**, **Favorites**) or the filter chips (**Designer**, **Category**, **Tags**, **Rating**, **File type**).
3. Click a card: its details open on the right, with **Open in Slicer**, **Edit**, **Log Print** and **Open Page**.
4. Switch the view with the buttons above the cards: **Grid**, **Wall** (big pictures) or **List** (a table you can sort).

![The list view: one row per model, with size, date added, folder, designer, title, print status and tags](images/list-view.png)

The library shows your models as cards: preview, name, designer (or folder), file type, print status and, once you have spools, **Ready to print** or what it needs, with the colors it needs as dots (a ringed one is short). Hover a card for **Favorite**, **More** (the model menu) and the star rating.

- **Categories**: the categories that have models, as tabs; choose one for its models and its subcategories under it, **All** for every model.
- **Banners** (the whole library): **Printable right now** shows only the models your spools cover (click again for all), **New this week** the models added in the last 7 days.
- **Fits my filament** (next to the tabs, once something fits) shows only what you can print with the spools on hand.

The page scrolls as one: the title, categories and banners go up with the cards, and the bar with the tabs, the view buttons, the filters and the filter chips stays under the top bar, so they are always in reach. A new filter, search, sort or tab shows its models from the first one, the bar still in place. Going to another page and back keeps your place.

- **Tabs**: **All Models**, **Printed**, **Unprinted**, **Queue** (queued or printing) and **Favorites**. The count next to them is the number of models shown.
- **Views**: **Grid** (cards), **Wall** (large previews only; the tile size is next to the view buttons) and **List** (one row per model with columns you can show, hide and resize).
- **Folders**: the folder button opens a folder panel beside the grid; click a folder to show only its models.
- **Selecting**: click a card to show it in the details panel. To change several models, click **Select** at the top of the Models page, Ctrl/⌘-click a card, or Shift-click: a Shift-click chooses every card from the one you clicked last to this one. See [Edit mode](#edit-mode). The arrow keys move the selection, Ctrl/⌘ A selects everything shown.
- **The model menu**: the **⋯** button on a card (or the Menu key, Shift+F10, or a long press on a touch screen) for Open in Slicer, 3D preview, move, rename, remove, Generate Tags and more. **Delete from Disk** is for admins and the editors an admin allows.
- **Print status**: **Log Print** in the details panel logs a print; its **Print status** picker changes the status without logging.

### Search and filters

**How to use them:**

1. Type in the search box at the top (or press **Ctrl/⌘ K** first) to find models by name, designer, tag or notes.
2. Click a chip under the tabs (**Designer**, **Tags**…) to pick one or more values, or **All filters** for every filter in one panel.
3. Each active filter shows as a chip; click its **×** to remove it, or **Clear all**.

![The Filter popover](images/filters.png)

Type in the top bar to search names, designers, tags and (optionally) notes. **All filters** opens every filter: folder, designer, title, license, tags, print status, new models, favorites, rating, file type and sort order. Active filters show as chips under the tabs; click a chip's × to remove one, or **Clear all**.

### Folder bundles

When a scan finds two or more model files in the same folder, they show as one **bundle** card.

| Action | Result |
|--------|--------|
| Click the bundle | Expand or collapse its files in the grid, and show the bundle's details |
| Right-click → **Preview** | 3D preview with every part laid out side by side (up to 32 parts) |
| **Send to Slicer** (in the preview) | Sends every part to your slicer |

Single files in a folder are not grouped.

### Merged models

Models that belong together (a set, a kit, a multi-part print) can be **merged** into one: the library shows one card, the main model's, and its page lists every model merged into it, each with its 3D view, **Open** and **Download**. A merged model's own page says what it is merged into, with **Un-merge** to make it a model of its own again. Merge models in [Edit mode](#edit-mode); model files uploaded on a model's page, and the extra files of a model downloaded from a link, are merged into it by themselves. Merging changes no files.

## Model details

**What it's for:** everything about one model in one place: its pictures, details, notes and print history, and the buttons to print it or change it.

**How to use it:**

1. Click a model's card. The details panel opens on the right.
2. **Open in Slicer** sends it to your slicer (the arrow lists your other slicers).
3. **Edit** changes its title, designer, source, license, rating, category and tags (see below); **Log Print** records a print.
4. **Open Page** shows the model's own page, with bigger pictures, the 3D view, the description and the whole print history.

![A model's own page: Open in Slicer, Log Print and Edit at the top, its details and print history on the right](images/model-page.png)

**Changing a model's details:** click **Edit** in the details (or on its page). Change what you need: the **Name** renames the file, the **Title** is what cards show; set the category, add tags (Enter after each), click the stars. **Save** (or **Ctrl/⌘ Enter**) keeps it, and **Undo** in the notice that follows takes it back.

![The Edit dialog: name, title, designer, source, license, rating, category and tags](images/edit-model.png)

![The details panel: the model's picture, Open in Slicer, Edit, Log Print, Upload and Open Page, then its details](images/details.png)

A model's **Title** is the name cards and its page show instead of its file name (hover over a card's name for the file's). A 3MF's own title fills it when the model is added (**Settings → Scanning → File Types → 3MF Metadata**), and you change it in the details, **Edit** or Multi-edit. Search, the **Title** filter and sort, Organize Library's folder levels and the Metadata Manager use it too.

A model's own page (**Open** on its card) also has **Print this model** at the top of the side column, once its filament is known and you have spools: choose all plates or one (with their grams), see which spool gives each color and what is left or short, see which printers already have the colors loaded (or how many spools to swap), and **Add to Queue** with that plate and printer.

Click a model to see it in the details panel, which shows the sections of its page in one column:

- **Name, designer**, and the model it is merged into, if it is.
- **Pictures**: click one for full size (or **3D** for the 3D preview); the strip underneath has the others.
- **Model Details**: **Open in Slicer** (the arrow lists the other slicers), **Edit**, **Log Print** and **Open Page**, then file, format, size, print status, rating, designer, source, license, tags, Category, Subcategory, location and date added.
- **Description**, the site's section (for models from MakerWorld, Printables or Thingiverse), **Videos**, **Documents**, **Notes** (edited in place), the other files in its folder, kit progress and **Print History**.

On a model's own page (**Open Page**) editors and admins change things in place too: the print status from its menu, tags with × to remove and **Add a tag**, and a print removed from **Print History** with its bin button.

### Edit mode

**What it's for:** changing many models at once: tagging a whole set, giving them the same designer or category, logging one print for all of them, merging them into one, or deleting them.

**How to use it:**

1. On the Models page click **Select** (or press **Ctrl/⌘ E**).
2. Click the cards you want; each gets a tick. **Select all** takes every model shown.
3. Make the change in the panel on the right. It applies to every chosen model straight away.
4. Click **Done** (or press Escape) when you are finished.

![Edit mode: three models chosen, the Multi-edit panel on the right with Merge, print status, Log a Print, tags, category and collection](images/edit-mode.png)

Click **Select** at the top of the Models page (or press Ctrl/⌘ E). A click on a card now chooses it instead of opening it:

- **One model**: its details in the sidebar, with **Edit** for the Edit dialog.
- **Two or more**: the **Multi-edit** panel. Changes there apply to every chosen model as soon as you make them: tags, Category, collection and print status, and under **More details** the designer, title, license and source. **Log a Print** records one print for all of them. **Merge into One…** merges them into one of them (pick the main model). **Delete** at the bottom deletes every chosen model, after asking: **Delete from Library** takes them out of the library and keeps their files, moved to a `.JusttPrint Trash` folder at the top of their library folder (for example `/mnt/user/.JusttPrint Trash/…`, the same path inside it), which no scan looks in, so they do not come back (move them out of it by hand to bring one back, then scan); **Delete from Disk** deletes the files for good (admins, and the editors an admin allows). A model folder whose models are all chosen goes as a whole, with its pictures and documents, and a model inside a ZIP takes its whole ZIP.
- **Collections** adds every chosen model to a collection, or to a new one (＋).

**Done** (or Escape) leaves Edit mode.

### Print status and history

**How to log a print:**

1. Select the model and click **Log Print** (in the details panel, or on its page).
2. Set when it was printed, whether it worked (**Printed**, **Failed** or **Cancelled**), how many, and on which printer.
3. Under **Filament used**, pick the spool and the grams per copy (filled in when the file says what it needs). Saving takes the grams off the spool.
4. Add the print time, notes and photos if you like, then **Save**. The print shows in the model's **Print History**, and its status becomes **Printed**.

![Log a print: when, outcome, quantity, printer, print time, filament used, notes and photos](images/log-print.png)

Each model has a status (Unprinted, Want, Queued, Printing, Printed, Failed) and a print log. Logging a print (date, outcome, quantity, printer, parts used, notes) sets the status and adds a dated entry to the history; a successful print counts as a reprint after the first. The **Printed** and **Unprinted** tabs go by the logged prints, not the status alone. For a 3MF with several plates, **Log Print** lists them: a Printed print ticks only the plates you leave ticked in the model's kit, and its notes say which.

## Printing

**What it's for:** planning what to print next (the **Queue**), keeping track of your printers and what is loaded in them (**Printers**), and seeing how your printing went (**Statistics**).

**How to use the queue:**

1. Add a model: set its print status to **Queued** in its details, or use **Add to queue** under **Print this model** on its page.
2. Open **Queue** in the sidebar. **Up next** lists the queue in the order you print; drag the handle (⋮⋮) or use the arrows to reorder, and choose a printer for each.
3. **Start** opens the model in your slicer and moves it to **Printing now**. Logging the print finishes it.

![The Queue: Printing now, Up next with a printer for each, and the Sliced files inbox](images/queue.png)

- **Queue** lists **Printing now**, **Up next** and **Completed** (recent successful prints; ↻ queues one again). Up next is in the order you print: drag an item by its handle (⋮⋮), or use the arrows, and each item can be one plate of a 3MF and one printer. Each row shows the plate, the printer, the print time and the filament (a dot per color and the grams) when the 3MF says, and Up next shows the time and grams of the whole queue. Each says **Ready to print** or what it needs (**Filament** shows which spool gives each color and what is left), counting what the prints before it will use. **Start** opens the model in your slicer (OrcaSlicer when it is set up) and moves it to Printing now; the copy button queues another, × takes it out. Printing now says when each print started and when it should be done. Setting a model's status to Queued anywhere adds it at the end; logging a print finishes one of its items. **Home** shows what is up next.
- **Printed files.** Every print sent from the queue keeps the exact sliced file it used (the newest 10 per model, in the data folder). The model's page lists them under **Printed files**: when, on which printer and plate, how it went, and its settings (process, filament and printer profiles, layer height, walls, infill, supports, temperatures). **Reprint** queues the model and opens Send with that same file first; **Download** saves it.
- **Send to a printer (Bambu Lab).** **Send** on a queued item uploads its sliced project to a Bambu Lab printer on your network and starts it. JusttPrint does not slice: in OrcaSlicer, slice the model and use **Export → Export plate sliced file**, then save the `.gcode.3mf` next to the model (or upload it to the model). The Send window lists the model's sliced files and their plates (with time and grams), the Bambu Lab printers with what each is doing (a busy or offline one cannot be chosen), which AMS tray each filament prints from (picked by color and material; change any), and **Bed leveling**, **Flow calibration** and **Timelapse**. **Send and Start Printing** uploads the file to the printer and starts the plate; the item moves to Printing now on that printer, and live status follows it. The printer needs its address, serial number and access code (as for live status) and, on recent firmware, **LAN Only mode** and **Developer Mode** on (Settings → Network on the printer) to take prints from other apps. A P1 or A1 keeps the file on its microSD card, so one has to be in the printer. Editors and admins can send.
- **Sliced-files inbox.** Instead of saving each sliced file next to its model, export them from OrcaSlicer (**Export plate sliced file**) into one folder: the inbox. An admin chooses it at **Sliced files inbox** on the Queue page; it must be outside your STL Home folders (with Docker, mount it into the container first, such as `- /path/to/sliced:/mnt/sliced`, and enter `/mnt/sliced`). Every new `.gcode.3mf` there is matched to its model by name, moved beside the model and the model is queued (with that plate when the file has one), ready to **Send**. OrcaSlicer's additions to the name (`_plate_1`, the filament, the print time) are ignored, so "Gear_PLA_1h23m.gcode.3mf" goes to the model Gear. A newer export with the same name replaces the older one; a model already in the queue is not added twice. A file no model matches, or that several models match, waits in the list: find its model by name and **File under** it, or **Ignore it** (it stays in the folder). The folder is watched, and also read every minute (network shares do not report changes); **Check Now** reads it at once. The bell says what was filed and what waits.
- **Printers** keeps your printers: make and model, type, firmware, print count and last print, and what is loaded in them (rings on each printer). On a printer's page, **Filament loaded** shows its AMS units and its own holder: click a slot to load a spool from the Filament page (one loaded elsewhere moves) or **Empty it**; **Add AMS** adds a unit with four slots, and **Rename**, **Humidity** and the bin manage one. The printer form also keeps the connection (Bambu Lab, Moonraker, OctoPrint), serial number, address and access code or API key; the code stays on the server. Admins can **Import from Bambu Lab**: the printers on the Bambu Lab account signed in under Settings → Integrations → MakerWorld are added (with an AMS) or brought up to date, with their access codes. Select one for its web page (**Open Web UI**), maintenance reminders and log, and recent prints. **Add Printer**, **Edit** and **Maintenance** open the printer forms; **Parts** opens the Parts Manager (screws, bearings and other stock that logged prints use up).
- **Bambu Lab live status.** Give a Bambu Lab printer its address on your network, serial number and access code (**Edit**; Import from Bambu Lab fills in the serial number and access code, so only the address is left), and the server follows it over the LAN: the printer's tile says **Printing 63%**, **Idle** or **Offline**; its page has a **Live** section with the job (a link to the model when one in your library has its name), the progress, time left and layer, the nozzle and bed temperatures, the tray it is printing from and when it should be done; and **Printing now** on Home shows each printer printing. The AMS slots follow the printer: a slot takes the spool that fits what the printer reports there (a Bambu spool by its RFID, otherwise an unloaded spool of the same material and a close color), and is emptied when the tray is taken out; a tray with no spool that fits says **Which spool?** (click it to choose; the spool is then remembered by its RFID). A spool you load by hand stays until the printer reports different filament in that slot. Slots with a Bambu spool also show what the printer reads is left on it (**Printer: 71%**), and the AMS humidity fills in by itself where the printer gives it in percent. The grams on your spools still come from **Log Print**. Apart from **Send** in the Queue (above), JusttPrint only reads from the printer and never changes a setting. The printer needs LAN mode or Developer mode turned on (on newer Bambu firmware) and has to be on the same network as the server; with Docker on a bridge network, the container must be able to reach the printer's address on port 8883.
- **Printer controls (Bambu Lab).** With live status, the **Live** section has **Pause** (or **Resume**) and **Stop** (it asks first) while a print runs, the print speed (**Silent**, **Standard**, **Sport**, **Ludicrous**) and **Light** for the chamber light; Home's **Printing now** has Pause, Resume and Stop too. Editors and admins can use them.
- **Files on the printer (Bambu Lab).** **Show Files** on a printer's page lists what is on its storage (the microSD card on a P1 or A1), folders first. **Print** starts a sliced project (choose the plate) or a G-code file that is already there, without sending it again; the bin deletes one (not the file printing now). Editors and admins.
- **Camera, logged prints, alerts and errors (Bambu Lab).** With live status, the **Live** section also shows the printer's camera (P1 and A1; turn on **LAN Mode Liveview** on the printer), refreshed every couple of seconds while you look; **Camera off** stops it, and **Printing now** on Home shows a small picture. When a print finishes, fails or is cancelled, JusttPrint logs it by itself on the library model with the print's name: its plate, how long it took, the printer, the spools loaded in that printer with their grams (a failed print counts the part it got through) and a camera picture. Untick **Log finished prints by themselves** in the printer's form to log them yourself. **My alerts** has **A print finished**, **A print failed**, **A print paused** (with what the printer says) and **A print looks like it is failing** (failure detection, below). The printer's errors show in words from Bambu's list, the code linking to Bambu's page about it.
- **Failure detection (Bambu Lab).** While a printer prints, JusttPrint can check its camera every 10 to 60 seconds for spaghetti, with Obico's free failure-detection model running on your own computer. When a print looks like it is failing, everyone gets the **A print looks like it is failing** alert (bell, and email or Discord in **My alerts**) and the printer's page shows the picture that set it off; with **Pause the print when it looks like it is failing** on, JusttPrint also pauses it (Resume or Stop in the Live section). Out of the box it only alerts: turn the pause on once you trust it. One odd picture does not set it off: like Obico, it compares a running average with the print's own usual score, and nothing counts in the first five minutes. **Sensitivity** Low gives fewer false alarms, High catches more. It needs the camera (**LAN Mode Liveview**). Set it up on a printer's page under **Failure detection** → **Set Up** (admins); untick **Watch … prints** for a printer you do not want watched.

  The detector is Obico's ML API, a container of its own (about 2 GB; the CPU is enough). Add it to the Docker Compose file next to JusttPrint (`docker/docker-compose.yml` has the lines to uncomment):

  ```yaml
  obico-ml:
    build: https://github.com/TheSpaghettiDetective/obico-server.git#release:ml_api
    container_name: obico-ml
    restart: unless-stopped
    command: bash -c "gunicorn --bind 0.0.0.0:3333 --workers 1 --timeout 120 wsgi"
  ```

  Then the **Detector address** is `http://obico-ml:3333`, and **JusttPrint's address, as the detector reaches it** is `http://justtprint-server:5000` (the JusttPrint container's name and port). The detector downloads each picture from that address, by a link that works for a minute; it has to be plain `http://` unless JusttPrint's certificate is a real one. Without Compose, use each computer's address on your network. **Test** checks both addresses with a picture from the printer's camera. If you set `ML_API_TOKEN` on the detector, enter it as the **Token**.
- **Maintenance by print hours.** In **Maintenance**, set **Due by** to **Print hours** for a reminder every so many hours of printing (such as lubricating the rods every 200 hours). The hours are the print times of the printer's logged prints; **Done** starts the count again. The printer's details show its print hours.

**How to set up a printer:**

1. Open **Printers** in the sidebar and click **Add Printer**. Give it a name, the make and model, and (for live status) its connection.
2. Select it. Under **Filament loaded**, click **Add AMS** if it has one, then click a slot (or **Holder**) to load a spool.
3. **Maintenance** adds reminders (by date or print hours); they show on Home when they are due.

![Printers: each printer with the spools loaded in it; the selected one shows its holder and AMS, details, maintenance and recent prints](images/printers.png)

### Filament

**What it's for:** knowing what filament you own, how much is left on each spool, where it is, and when to buy more. JusttPrint uses it to say whether a model is **Ready to print** and to take the grams off when you log a print.

**How to use it:**

1. Click **Filament** in the sidebar.
2. Add your spools: **Add from catalogue** (search *bambu pla basic black* and pick one), **Add by hand**, or **Import from Spoolman** / **Import a CSV** to bring a list over.
3. Click a spool to open it: **Weigh** it after a few prints to correct what is left, **Dry** it, **Load into Printer**, or **Move** it to a shelf.
4. Spools running low show under **Reorder**; **Open shopping list** shows where you bought each one.

![Add a spool: filament, brand, material, kind, color, place, grams, empty spool weight, how many, price and shop](images/add-spool.png)

![A spool's window: grams left, place, brand, material, color, price and shop, its weighings, and Weigh, Dry, Load into Printer, Move, Edit, Archive and Delete](images/spool.png)

**Filament** in the sidebar keeps the spools you own and how much is left on each, shared by everyone on the library. **On hand** adds up the grams of every spool that is not archived, with your colors and materials; **Dryer** shows what is drying and how long it has left.

**Tools → Widgets** chooses the tiles at the top of the Filament page and their order, for you alone: On hand, Add a spool, Reorder, Loaded in printers and Dryer, and also **Color wall** (your colors by hue; pick a color to find your closest spools), **Material guide** (typical settings and how each material prints; your filament's own settings come first), **Brand shelf** (click a brand for its spools) and **Spool of the day** (one you have not used for a month; **Another** for the next).

![Filament: what is on hand by material and color, ways to add a spool, spools to reorder, what is loaded in each printer and what is drying](images/filament.png)

- **Add from catalogue** searches the filament catalogue: over 27,000 filaments from [3dfilamentprofiles.com](https://3dfilamentprofiles.com), and SpoolmanDB's when an admin downloaded it (over 31,000 together, duplicates merged), by brand, material and color (*bambu pla basic black*). Each says which list it comes from (**Both lists**, or **Yours** for one added here). Choosing one fills in the spool form, with the spool's empty weight when the catalogue knows it. Editors can **Add to the catalogue** a filament it lacks, and change one that is wrong with its pencil (or delete it); updates of the lists never undo that, and a deleted one does not come back. **Add by hand** starts from an empty spool form.
- **Import from Spoolman** reads a Spoolman export (JSON, or what Spoolman's `/api/v1/spool` returns): vendors become brands, filaments become filaments, locations become places. Importing the same file again skips the spools already here.
- Every spool has a number (#12) on its card, in the table and in its window; write it on the spool, sort by **Number**, or search for `#12` to find it.
- Click a spool to open it in a window: its place (and the printer slot it is loaded in), brand, material, color and price. **Weigh** it on a kitchen scale: on its spool (enter the empty spool's weight under **Edit** first) or the filament alone; JusttPrint works out what is left and keeps every weighing. **Dry** starts a drying session (temperature and time come from the filament when it has them); **Finish drying** ends it, with the humidity after if you measured it. **Move** puts it in a place (a shelf, a dry box), **Archive** keeps a used-up spool for your records and takes it out of every printer, **Delete** removes it.
- **Photos**: a spool's panel has **Add photo** (from your computer, or the camera on a phone), **Link** (a picture on the web) and **Remove**; so does a filament's form under **Filaments**. Spool cards and the Filaments list show the photo. Pictures are shrunk to 1600 px before they are sent and kept in `photos/` next to the database.
- **Export** downloads your spools as a CSV or JSON (with or without archived ones). **Import a CSV** (beside Import from Spoolman) takes a CSV from FilamentHub, a spreadsheet or another app: each column's heading picks a spool field, which you can change; you see the first spools and any rows with a problem (a row needs a material; weights are grams unless they say kg, lb or oz) before importing. Places in the file are made by name; importing the same file again adds nothing.
- **My alerts** (Settings → My Account, everyone for themselves): choose which alerts reach you (a spool runs low, runs out within a week, is used up; drying is done; a print failed) in the bell, by email at your own address and on Discord with your own webhook; quiet hours hold email and Discord until they end (the server's time); a weekly digest by email on Monday mornings. **Send a test** checks that they reach you. Email needs the library's email server, which an admin sets up under Alerts & webhooks.
- **When it runs out**: a spool your logged prints used over the last 30 days says, in its panel, when it runs out at that rate and how much it goes through a day; the shopping list says it too, and Home shows a **Runs out soon** tile for spools that run out within 30 days.
- **The spool list**: **Sort** orders it (grams or percent left, name, material, color, where, price, last used); the two buttons beside it show cards or a **table**, whose headings sort too. **+ Filter** adds a chip for any brand, material, kind, color, place, printer, status or shop (remove it with its ×); every material you have gets a chip by itself. **Start here** makes the page open on the chip you have selected (a pin marks it). **Save view** keeps the filter, search, order and layout under a name: click the ★ chip to come back to it, × to delete it. Your layout and views are your own. **How many** in Add spool adds several of the same spool at once.
- **Tools → Filaments** lists every filament you have (each spool from the catalogue or an import adds its filament): search them, **Add spool** from one, edit one (brand, color, temperatures, drying, product page) or add one with **New filament**. **Brands** renames, adds and deletes brands; renaming one to another's name merges them. Deleting a filament or a brand keeps its spools as they are.
- **Tools → Places** lists your shelves and dry boxes, with how many spools each holds; click a place's name to see the spools in it (a chip with its name shows above the spools; **All** shows every spool again). The chips above the spools show those running low (by your low-stock rules, see **Running low** below), drying, of one material, or archived.

Viewers see the spools; editors and admins change them.

**Running low.** These rules decide it everywhere: the spools' rings, **Running low**, the Reorder tile, Home and the OrcaSlicer plugin. A spool is low, then critical, when its share left falls under a rule's line: 20 % and 10 % until you set your own under **Settings → Filament & Printers → Alerts & webhooks** (a rule can be for one material, and send to Discord or email too). JusttPrint tells each spool once, as a notification (and again if it turns critical); weigh or refill it and it starts over. The **Reorder** tile lists them; **Open shopping list** shows each with its shop, the price you paid and **Buy again**, and **Copy the list** puts it on the clipboard. **Check now** in the settings checks at once instead of within the hour.

**QR Labels.** **Tools → QR Labels** prints a sticker per spool with a QR code: choose the spools, a size (40×30, 50×30 or 40×12 mm) and a layout. The brand layouts show the brand large, the material on a black bar with the hex code, the color, and the filament's nozzle and bed temperatures, flow ratio and TD (set them on the filament); the others put the spool number first. Your layout for each size is remembered. Then click **Print**. Out of the box, **Anyone who scans a label sees the spool or place** is ticked: the code opens a read-only page (photo, grams left, color, where it is; never the price, shop or notes, with **Sign in to edit**) without logging in. An admin can untick it; the code then opens the spool on the Filament page (log in on the phone first). The **Places** tab prints labels for places: the code opens the spools in that place on the Filament page, or, with that box ticked, a read-only page listing them. Untick it to close the pages again; printed labels work again when it is ticked.

**Coming from FilamentHub?** FilamentHub is being retired, so bring your spools over before you turn it off. Admins: **Settings → Integrations → Import from FilamentHub**, then choose `filamenthub.db` from FilamentHub's data volume or one of its backup ZIPs. **See what comes in** lists, per kind, how many are in the file and how many are new. Everything comes in as yours, the account running the import, whoever owned it in FilamentHub; no accounts are made. **Import** brings them over: spools and filaments, places, weighings, drying, printers with their AMS (a spool whose place in FilamentHub is a printer slot is loaded into that slot), logged prints of files in your library, low-stock rules, webhooks, and the email and Discord settings when you have none yet. Projects, print photos and API keys are left out. Importing the same file again adds only what is new. (FilamentHub's JSON export is a Spoolman file: use **Import from Spoolman** for it.)

**Webhooks** (admins, same settings): each address gets a JSON POST when a spool runs low, a print is logged or models are added (tick the events, or none for all). With a secret, the request carries `X-JusttPrint-Signature: sha256=…`, the HMAC-SHA256 of the body with the secret, so the receiver can check it came from JusttPrint. **Send test** posts a test event and shows what the address answered.

**Ready to print.** JusttPrint reads what each 3MF's plates need, in the background (a progress bar shows while it reads): a file sliced in Bambu Studio or OrcaSlicer gives each plate's colors, materials and grams; an unsliced project gives the colors its objects use (all of them when it is painted), without grams; a model saved from MakerWorld whose file says nothing uses its print profile. Each color is matched to a spool of the same material and a close color. Once you have spools, cards say **Ready to print** or **Need black** (the colors you are short of), and **Fits my filament** in the filters shows only the models you can print now.

**Log Print** on one model has **Filament used**: a spool and the grams per copy for each color the ticked plates need, filled in from that check (spools loaded in the printer you choose come first). Change a spool or the grams, remove a row or **Add a spool**; saving takes the grams off the spools, and deleting the logged print puts them back.

**Print time** in Log Print (one model) is how long the print took. For a sliced 3MF it starts at the slicer's estimate for the plates you tick, times the quantity; type the real time over it. The history shows it beside the date, and Statistics adds it up.
**Photos** in Log Print (one model) adds pictures of the print. Later, the camera button on a print in its history (the details panel or the model page) adds more, up to 12; click one to see it full size.

### Statistics

**What it's for:** seeing how much you print, how often prints fail and why, and how much filament (and money) your prints use.

**How to use it:** open **Statistics** in the sidebar and choose the period at the top (**6 months**, **12 months**, **2 years**, **All time**). Point at a bar for its numbers, or **Show table**. Scroll down for the failure analysis, filament used and what prints cost. **Export** downloads it as CSV or Excel.

![Statistics: prints, success rate, failed, cancelled, models added and print time, then prints per month and the failure analysis](images/statistics.png)

**Statistics** (sidebar → Printing) shows what your print log says over the last 6 or 12 months, 2 years or all time: how many prints, the success rate (printed out of printed and failed; cancelled prints are counted on their own), failed and cancelled prints, and the models added. **Prints per month** stacks printed, failed and cancelled prints per month; point at a month for its numbers, or **Show table** for all of them. Below: the designers, models and printers printed most. When prints are logged with how long they took, a **Print time** figure, **Print hours per month** and the hours on each printer show too (failed prints count: the printer was busy). Everyone can open Statistics.

**Failure analysis** on Statistics shows how often prints failed, and what the failures had in common: the printer, the filament's material and brand, the AMS humidity (kept for prints a Bambu Lab printer logs by itself, from 10.17), how long the print ran and the time of day it started. Groups that fail clearly more often than your prints overall (at least 5 prints, 2 failures and half again as often) are listed first, in words, such as "Prints in PETG fail 67% of the time (4 of 6), 2.4 times as often as your prints overall." Cancelled prints are left out.

**Export** on Statistics downloads the print history or the models as CSV, or everything (print history, models, prints per month and failure analysis) as one Excel workbook. The print history and months follow the period chosen.

**Filament used** counts the grams your logged prints took off your spools (prints logged with their spools), per month, and the models, printers and materials that used most. The cost is each print's grams at its spool's price (price over the grams the spool held when new); spools without a price add grams but no cost. Admins choose the currency under **Settings → Filament & Printers → Filament settings**; prices, the shopping list and what your spools are worth show in it (amounts are not converted). The same dialog sets the units for the whole library (weight in grams, kilograms, ounces or pounds; temperature in °C or °F; length in mm or inches) and how dates are written; saving reloads the page in them, and forms take values in them too. Everything is still kept in grams, °C and millimetres. Below it: the last 30 days day by day, a running total, the last 12 weeks by material (the three you use most, the rest as Other; **Show table** for the numbers), and what filament costs per kg for each material, from the spools you gave a price.

**What a print costs.** On a model's page, **Print this model** shows **Cost** for the plates and printer you choose: the filament at your spools' prices (a spool without a price counts at what its material costs on average) plus electricity for the slicer's print time. For electricity, give each printer its **Power while printing (W)** (Printers → edit) and set **Electricity price per kWh** in Settings → Filament & Printers → Filament settings. **What would a print cost?** at the end of Statistics works it out by hand for anything else.

## Uploading models

**What it's for:** adding models from your computer or phone without copying files onto the server yourself.

**How to use it:**

1. Click **Add New Model** in the top bar, then **Upload** (or drop files anywhere on the page).
2. Choose **One model** (all the files, pictures and documents in one folder, named as you type) or **Each file its own model**.
3. Click **Add Files**, pick them, then **Upload**. They go into the Upload folder, show in the library with their thumbnails, and wait as **Not organized** until you run **Organize** (below).

![Add New Model: Upload or Add Links](images/add-menu.png)

![Upload Models: the Upload folder, one model or each file its own model, and the files to add](images/upload.png)

Editors and admins can add models from the browser:

- Drop model files anywhere on the page, or click **Upload** on the Models page.
- **Everything goes to the Upload folder** (below): model files, ZIP, RAR and 7Z files, each upload in a folder of its own. There is no other folder to choose; without an Upload folder, **Upload** opens **Settings → Scanning → Organize** to set it first (or set `JUSTTPRINT_UPLOAD_FOLDER` in Docker). Files added with **Upload** on a model's own page, and **New Version**, still go into that model's folder: **Upload** there takes any file (or drop files on the page) and puts pictures, videos and documents into their folders, model files beside the model's files and anything else into its `other` folder (**Other Files** on the page). A model without a folder of its own is given one first, after asking.
- **An archive is one model**: a ZIP, RAR or 7Z file is added to the library as itself, never unpacked or opened (no 3D preview; download it to see what is inside). The Max File Size does not apply to archives.
- Files of a type the library does not scan are skipped before anything is sent (turn more types on under **Settings → Scanning → File Types**), and so are files over the size limit (2 GB unless `JUSTTPRINT_MAX_UPLOAD_MB` says otherwise).
- Big files are fine: they go in pieces, with how much has arrived under the progress bar. A piece that fails is sent again; if the connection stays lost, the file shows an error, and **Upload** (or adding the same file again, even after reloading the page) continues where it stopped. Unfinished uploads are deleted after a day.
- Scans skip files over the size limit under **Settings → Scanning → File Size** (50 MB unless changed). The dialog warns about such files: they are saved, and appear once an admin raises the limit and scans again.
- Nothing is replaced: when a name is taken, the upload is saved as `Name (2).stl`.
- After the upload, the folder is scanned, so the models appear with thumbnails.

### The Upload folder and Organize

An admin sets up Organize under **Settings → Scanning → Organize**:

- **Scanned directory** (the Upload folder, for example `/upload`; made if it is not there yet): uploads go there first, and its models show in the library right away with a **Not organized** badge. **Not organized** in the Models page's header shows just them; Home's **Needs attention** lists them too.
- **Destination directory** (for example `/mnt/user`; empty means your first STL Home folder).
- **Folder structure**: the folder levels above each model's own folder, **Category / Subcategory** unless you change them (Designer and License are the other choices, up to four levels). The model's own folder is always last and named after its **Title**: `Destination/Category/Subcategory/Title/file`.
- **Steps**, all on unless you turn them off: **Tidy into model folders**, **Generate tags** and **Apply the suggested tags**.

**Tools → Organize** on the Models page (also in the Not organized view, and next to the item on Home) runs at once, without a page, and puts every model in the scanned directory where it belongs:

1. Every folder there is one model, with everything in it; a model file on its own (an archive too) gets a folder named after it. Archives are never unpacked.
2. **Tidy into model folders**: its loose pictures and documents go into its **Pictures** and **Documents**.
3. **Generate tags**: the AI tags its models; with **Apply the suggested tags** they are added straight away (with **AI Tagged**), and the AI's Category comes with them. With it off, the suggested tags open for your review once the models are moved.
4. It gets a Category and Subcategory: the one its site gives it, else the AI's (when an AI service is set up under **Settings → AI Tagging**), else from the words in its names and tags, else **Uncategorized › Other**.
5. It moves to `Destination/Category/Subcategory/Title/`, with its tags, notes, history and pictures, and **its files are named after its Title**, keeping their extension (`Articulated Dragon.3mf`; `Articulated Dragon (2).3mf` when two files share it). A model without a Title keeps its file names and its folder is named after the file. A folder name already taken gets a number: `Dragon Skull (2)`.

A notice shows how far Organize is (**Stop** ends it after the model it is on), and a notification says what moved. A folder with no model files in it, or one that could not be moved, stays in the scanned directory and is listed. Without a scanned directory and destination, **Organize** opens its settings instead.

## Adding models from links

![Add Links: paste Printables, Thingiverse or MakerWorld links, one per line](images/add-links.png)

Keep track of models you have not downloaded yet: editors and admins can add Printables, Thingiverse and MakerWorld models from their links.

1. Click **Add New Model** in the top bar, then **Add Links**.
2. Paste the links, one per line (text around them is fine, up to 600 at a time). The list below shows each model; links already in your library, as an online model or as a file whose source is that link, are marked and skipped.
3. Click **Add**. Each model is added as an online model with its name, designer, license and picture from the site, and the link as its source (the ↗ button beside **Source** in the details opens the page).

If a site does not answer, the model is still added with a name from the link and a note to fill in the rest; a link to a model the site does not have is left out. **Stop** finishes the model being added and leaves the rest.

**Download the files** (on unless you turn it off) downloads each model into a new folder per model inside the **Upload folder**, instead of adding an online model (the same for **Download** in a model's MakerWorld, Printables or Thingiverse section). Without an Upload folder, it asks for one first. Printables and Thingiverse links list their files: model files are ticked, G-code and project files are not. A link already in your library as an online model gets its files too. Thingiverse needs your own API token: make one at thingiverse.com/developers (create an app, copy its App Token) and paste it under **Settings → Integrations → Thingiverse**; without it, Thingiverse links are added as online models.

For MakerWorld links, the same option downloads the model's print profiles, each as a 3MF (its parts, ready for the slicer); a model with several profiles lists them, all ticked, so you can leave some out. The first time, JusttPrint asks you to sign in to MakerWorld. If a model cannot be downloaded, it is added as an online model and the list says why. When MakerWorld or Thingiverse is not set up yet, the dialog says what to do and has a button to the place in Settings.

## MakerWorld, Printables and Thingiverse models

A model added from a link, or any model whose **Source** is a MakerWorld, Printables or Thingiverse link, has a section named after the site in its details. Printables and Thingiverse models show the model's details, its popularity (likes, downloads, makes, collections, comments, remixes and, on Printables, the rating), what it is a remix of, Printables' print settings (with the printer it was printed on), the files (with **Download to Library…** to tick and download them) and the video. Printables also has the model page as a PDF, and says for each G-code file what it was sliced for: printer, material, layer height, nozzle, print time and filament. Thingiverse lists its files, tags, categories and remix sources only with an API token (**Settings → Integrations → Thingiverse**); without one you get the details its model page shows. If Thingiverse refuses requests for a while (a Cloudflare browser check), the section says so and keeps the details it had. MakerWorld models have the most:

- **The model**: title, English title, model number, designer (opens their MakerWorld page), license, categories, tags with their English names, dates and description.
- **Print profile**: the profile's name, printer, the size of the job (plates, grams, hours), whether it needs an AMS, its rating, **Plates** (each plate's time and grams) and the filament by material, color and grams. Models with several profiles get a list to pick from.
- **Files**: each file with its English name and size.
- **Video**: the model's YouTube video, loaded only when you press **Play video**.

**Refresh** (the round arrow) gets the details again; otherwise they are kept for a day.

Many models have several print profiles: the parts of a kit (Foot, Body, Wings…) or versions for other printers. When you add the link (or use **Download to Library…**), JusttPrint lists them with every one ticked: untick the ones you do not want, and only the ticked ones are downloaded, each as its own 3MF in the model's folder. **Downloaded profiles** in the MakerWorld section lists them with their plates, weight and print time; **Open in Slicer** next to a profile sends that one to your slicer.

**Download to Library…** (editors and admins) picks a library folder and a print profile, and saves the profile as a 3MF project: every part on its plates, ready for the slicer. It goes into a new folder named after the model, is named after the model too (its English title, else its title), then shows up in the library with the designer, license and MakerWorld link filled in. The online model becomes the downloaded 3MF (it keeps the tags, notes, rating, collections and print history), so the model is not in the library twice. MakerWorld only lets a browser download the separate files (it asks you to prove you are not a robot), and sometimes asks the same before a 3MF. Then download on MakerWorld in your browser and use **Add Downloaded Files…** in the same dialog: the files go into the model's folder and become this model. After a robot check, JusttPrint waits 30 minutes before asking MakerWorld again. MakerWorld only gives files to signed-in accounts: the first time, JusttPrint asks you to sign in with your Bambu Lab account. Bambu Lab may email a code to enter next. The sign-in is kept on the JusttPrint backend for everyone; your password is not kept.

**Settings → Integrations → MakerWorld** shows who is signed in (**Sign In**, **Sign Out**) and who makes the English file names: a free translation service (MyMemory, the default), the AI service from AI Tagging, or nobody.

## Notifications

**What it's for:** hearing about what happened while you were away, such as a scan that found new models, a spool running low or a failed print, without checking every page.

**How to use it:** a number on the bell at the top right says how many you have not seen. Click the bell to read them; click one to go to its page. **Clear** empties the list.

![The bell open: spools running low and failed prints](images/notifications.png)

The bell at the top right collects what happened in the background while you were not looking, with a number for the ones you have not seen:

- new models found by a scan or by folder watching (once things are quiet for two minutes, so a big copy is one notification)
- **Generate Missing** or **Regenerate All** thumbnails finished, or stopped with an error (editors and admins)
- AI tagging of several models finished (editors and admins)
- the same-geometry search on Duplicates finished (editors and admins)
- printer maintenance that is due or overdue, once per reminder (editors and admins)
- an automatic backup failed, or the thumbnail renderer could not start (admins)

Opening the bell marks them read for your account, in every browser; a notification with a page opens it when clicked. JusttPrint keeps the newest 200 for 30 days. Guests have no notifications.

## Undo

After you change a model's designer, title, license, source, notes or tags, a notice at the bottom of the page says what changed: click **Undo** to put it back. It works for multi-edit too (for example "Added tags to 12 models"). **Ctrl/⌘ Z**, when you are not typing in a field, undoes your last 20 edits one by one, newest first. Rating, favorite and print status are a click to change back, so they are not in the list.

Renaming, merging and deleting a tag (in the Tag Manager or on the Tags page) can be undone the same way; the Tag Manager shows its own **Undo** line, since the notice is behind it. Undoing a delete or a merge puts the tag back on the models that had it. The same goes for the **Metadata Manager** (renaming, merging and clearing designers, titles and licenses): it has its own **Undo** line too, and undoing a merge or a clear puts the old name back on just the models that had it.

**History** (in the sidebar) lists every change to your models' details, newest first, with who made it; search it by model, detail or value, and use the round arrow beside a change to put the old value back.

![History: each model's changes, with the old and new value, when and by whom](images/history.png)

Undo respects other people's work: undoing a tag edit takes back only the tags you added or removed, and if someone changed a field after you, you are asked whose value stays. Undoing a Metadata Manager change leaves models whose value was edited since.

## Several people at once

Everyone who has JusttPrint open sees changes as they happen: when someone edits a model, logs a print or changes its status, its card and the details panel update in every other browser (the details panel waits while you are typing in it).

If two people edit the same field of the same model, nobody's work is lost silently. When you save a designer, title, license, source or notes that someone else changed after you started, JusttPrint shows both versions: **Keep Mine** or **Keep Theirs** (for notes also **Keep Both**, theirs then yours). Tags never clash: what each person added or removed is kept.

## Collections

**How to use it:**

1. Click **…** on a model's card and choose **Add to Collection…**, tick a collection (or type a name and **Create and Add**). In Edit mode, **Collections** adds every chosen model at once.
2. Open **Collections** in the sidebar and click a collection to see its models.
3. **Share** makes a link to it (below); **Rename**, **Description** and the bin change or delete it.

![A collection: its models, with Share, Rename, Description and delete at the top](images/collections.png)

A collection groups models from any folders: a project, a gift list, the spare parts for one printer. A model can be in several collections, and stays where it is on disk.

- **Add to Collection…** in a model's menu (**…** on a card) adds it, or every selected model, to the collections you tick; **Create and Add** makes a new one on the spot. A dash means some of the selected models are in that collection already.
- **Collections** (sidebar → Models) shows them as cards with a picture of the latest model added. Open one to see its models; click a model to show it on the Models page, or **×** to take it out of the collection.
- **Rename**, **Description**, **Share** and the bin (delete) are at the top of a collection. Deleting a collection keeps the models and turns off its share links.

Everyone can look at collections; editors and admins make and change them.

## Sharing

**What it's for:** showing a model or a collection to someone who has no account, such as a friend you print for, with or without letting them download the files.

**How to use it:**

1. Open the collection and click **Share**, or choose **Share…** in a model's **…** menu.
2. Choose whether the files may be downloaded and when the link expires, then **Create Link**.
3. **Copy Link**, or **Save QR Code** to print it. The link works until it expires or you turn it off.

![Share: allow downloading, when the link expires, Create Link, and the links already made](images/share.png)

**Share…** in a model's menu, or **Share** on a collection, makes a read-only link to send to someone without an account:

- Choose whether the files may be downloaded, and when the link expires (never, or after 1 to 90 days). STL and 3MF models get a **3D view** button on the page to turn and zoom them; on a view-only link only if you tick **Show STL and 3MF models in 3D** (the model's shape then reaches the visitor's browser, so a determined visitor could save it). **Create Link** shows the link and its QR code: **Copy Link**, or **Save QR Code** to print it.
- The page shows the name, pictures, designer, license, tags and source link of each model, and the collection's description. It never shows notes, file locations or print history. A shared collection also shows the models added to it later.
- Anyone with the link can open it, as long as they can reach your JusttPrint backend; to share outside your network, JusttPrint must be reachable from the internet (use HTTPS).
- The Share dialog lists the links to that item; **Settings → Sharing** lists every link with how often it was opened. The bin or **Turn Off** ends a link at once.

## Users and roles

**What it's for:** letting family, friends or a makerspace use the same library, each with their own login and only the rights they need.

**How to add someone (admins):**

1. Open **Settings → Users & Access → Users**.
2. Under **Add a user**, type a user name and password, choose a role (**Viewer**, **Editor** or **Admin**) and click **Add User**.
3. Give them the address and their login. They can change their password from the account menu.

![Settings → Users & Access → Users: the roles, the accounts, guest access, two-factor sign-in and Add a user](images/users.png)

After every update, everyone logs in again with their user name and password, and then sees **What's New**: what changed in each version since the one they used last. **Settings → Help → What's New** shows it again. API keys and MCP connections keep working across updates.

An admin adds people under **Settings → Users & Access → Users** with a user name, a password and a role:

| Role | Can |
|------|-----|
| Viewer | Browse, search, preview, download, open in a slicer, see Statistics |
| Editor | Also edit models, tags, notes and the print log, upload and add links, move, trash and delete files, scan, find duplicates |
| Admin | Also every setting, backups and restore, Organize, AI setup, HTTPS, the API token and the user accounts |

Change a role with its menu; **Set Password** gives someone a new password and logs them out everywhere; **Delete** removes the account. There is always at least one admin, and the `JUSTTPRINT_PASSWORD` account stays an admin. Everyone changes their own password from the account menu. Each person keeps their own display preferences: grid or list view, sort order, columns, panel widths, the folder panel, and light or dark (**Color Scheme**: Light, Dark, or Match the system, which follows your computer's setting; **Settings → Appearance → Theme**). New users start with the JusttPrint backend's current ones. Everything else under Settings, including the thumbnail colors, is the same for everyone. Viewers see the details panel without edit controls. MCP clients use the API token, which acts as an admin.

**Guest access** (the switch under the list of users, or `JUSTTPRINT_GUEST_ACCESS=true`) lets people who open JusttPrint without logging in browse, preview and download like a Viewer. Guests keep no settings, cannot edit, and find **Log In** under the account button; the login page offers **Browse as a guest**. Anyone who can reach the JusttPrint backend gets in, so leave it off if it is reachable from the internet.

**Sign-in & security** (**Settings → My Account**, everyone for their own account):

- **Two-factor sign-in**: **Set Up**, scan the QR code with an authenticator app (Google Authenticator, 1Password, Aegis…), enter the code it shows and **Turn On**. Keep the ten recovery codes it gives you: each signs you in once without your phone. From then on, signing in asks for the app's code after your password. Your password turns it off or makes new recovery codes.
- **Where you are signed in**: every browser and device, with its address and when it was last used; **End** signs one out, **End All Others** signs out everything but this browser. Signing out, or a new password, ends sessions too.
- **API keys**: for scripts and apps that use JusttPrint as you (`Authorization: Bearer jpk_…`), each with a name and a role no higher than yours. A key is shown once; **Delete** stops it. A key cannot change how you sign in. To make one, type what uses it (such as *OrcaSlicer on the desk PC*), choose its role and click **New Key**, then copy the key it shows.

![Sign-in & security: two-factor sign-in, where you are signed in, and API keys](images/api-keys.png)

Admins see who has two-factor sign-in under **Users**, and **Turn Off Two-factor** for someone who lost their phone and recovery codes (they are signed out). **Require two-factor sign-in** (under the list of users) makes everyone use it: turn it on for your own account first; accounts without it are signed out and set it up at their next sign-in, before they get in. If the only admin loses both their phone and their recovery codes, restart JusttPrint with `JUSTTPRINT_RESET_TWO_FACTOR=<their user name>` to turn it off for that account, then remove the variable.

## Managing the library

**What it's for:** keeping a growing library tidy: consistent tags, every model in a category, no duplicate files, and new uploads filed into folders.

![Categories: each category with how many models it has; click one to open it, or its tag button to see its tags](images/categories.png)

![Tags: every tag with how many models use it; show its models, rename (onto another tag to merge) or delete](images/tags.png)

- **Tags** lists every tag with how many models use it. Create, rename (renaming onto an existing tag merges the two), delete, or show a tag's models.
- **Duplicates** finds identical files by their contents and shows each group side by side. **Look for: Same geometry** finds the same model saved as different files instead (an STL and its 3MF, a re-export, a copy turned on the plate); JusttPrint reads each STL and 3MF once for it, and mirrored left and right parts are not matched. **Look for: Same shape, any resolution** also finds the same design exported with more or fewer triangles (a smooth and a coarse STL of one part); since a part a few percent bigger, or one that differs only in small details, looks the same to it, check those groups before deleting. **Keep this** marks the other copies for deletion; **Select the extra copies** keeps one copy of each group for you (preferring the folder you choose under **Keep the copies in this folder**). Nothing is deleted until you confirm **Delete Selected**. You can limit the search to the models currently shown.
- **Organize** puts the models in the scanned directory (the Upload folder) into `Destination/Category/Subcategory/Title/`, their files named after the Title, then tags them; see [The Upload folder and Organize](#the-upload-folder-and-organize). The models folder must be mounted without `:ro`.
- **AI Tagging** sets up the AI service; then choose models with **Edit**, open a chosen card's **⋯** menu and choose **Generate Tags**, and tick the tags to keep. See [AI tagging](#ai-tagging).
- **Settings → Library** has the Metadata Manager (rename or remove designers, licenses and titles everywhere), Library Stats, Clear New Flag, thumbnails (make the missing ones, or all of them again) and Purge Models.

## AI tagging

AI tagging looks at a model's thumbnail, name and folder names and suggests tags. You review them before they are saved.

1. On the Models page, click **Tools → AI Tagging**.
2. Pick a service: OpenAI, Claude or Gemini need an API key; **Puter** signs in to your Puter account instead; **custom** works with a local OpenAI-compatible server such as Ollama or LM Studio (no key).
3. Pick a model and the tagging options (number of tags, replace / merge / append, categories, detail level), then save.
4. Choose models with **Edit**, open a chosen card's **⋯** menu and choose **Generate Tags**. **Tag from Folder** copies folder names onto the models as tags without asking the AI.

While it runs, the review fills in model by model. **Stop** skips the models not started yet (the tags already suggested can still be applied). **Run in Background** closes the review and keeps going: the sidebar shows the progress in every open browser, and **Review** there opens it again, also after you reload the page. Once you apply or cancel a finished review, its suggestions are gone. One run at a time; with **Puter** the AI runs in your browser, so keep that tab open.

Tips: start with a few models, use **merge** to keep the tags you already have, and review the suggestions before applying them.

## Settings

![Settings](images/settings.png)

**Settings** is one page with its groups on the left. Not sure where something is? Type it in **Find a setting** above them (for example *discord*, *currency* or *backup*). Every group and setting says in a line what it is for. Viewers and editors see only the few entries their role can use:

| Heading | Group | What is there |
|---------|-------|---------------|
| You | Appearance | Theme: light or dark, and (admins) the background, model color and lighting of thumbnails |
| You | My Account | Sign-in & security (two-factor sign-in, your devices, your API keys), My alerts, Change Password, Log Out |
| Library | Library | Library Storage, Library Stats, Metadata Manager, Clear New Flag, Generate Missing Thumbnails, Regenerate Thumbnails, Purge Models |
| Library | Scanning | STL Home (your model folders), Organize (the scanned directory, the destination, the folder structure and its steps), File Types (extra types, skipped folders), File Size, Scan a Folder |
| Library | AI Tagging | The AI service, its model, and how tags are made |
| Library | Sharing | Every share link, and turning them off |
| Printing | Slicer | Your slicers, the helper for other slicers, and the OrcaSlicer plugin |
| Printing | Filament & Printers | Filament settings (currency, units, dates), Alerts & webhooks, Filament catalogue, Parts Manager, and links to the Printers and Filament pages |
| Server | Integrations | MakerWorld, Thingiverse, Home Assistant, MCP Server, Import from FilamentHub |
| Server | Users & Access | Users, JusttPrint Backend Access (the API token) |
| Server | JusttPrint Backend | HTTPS / SSL and the listen port, Restart JusttPrint Backend |
| Server | Backup | Automatic backups, download a backup, export the library, restore |
| Help | Help | What's New, Quick Start Guide, Install App, Keyboard Shortcuts, System Report, version and updates |

Most forms are shown right on the page: change the values and click **Save**.

### Send to Slicer

**How to set it up for OrcaSlicer:**

1. Open **Settings → Slicer**.
2. Click **Add OrcaSlicer (no helper)**, then **Save**.
3. On any model, **Open in Slicer** now opens it in OrcaSlicer on the computer you are using (allow the browser to open OrcaSlicer the first time).

![Settings → Slicer: Add OrcaSlicer, Add Other Slicer, the helper, and the OrcaSlicer plugin](images/slicer-settings.png)

Slicers run on your computer, not in the JusttPrint backend. **Open in Slicer** (details panel, model menu) and **Send to Slicer** (3D preview) open the model there.

- **OrcaSlicer, no helper:** under **Settings → Slicer**, click **Add OrcaSlicer (no helper)** and **Save**. Open in Slicer then hands OrcaSlicer a link: it downloads the model from JusttPrint (into its download folder, OrcaSlicer → Preferences) and puts it on the plate, in the window that is already open. Works with OrcaSlicer 2.x on Windows and macOS out of the box; on Linux, turn on OrcaSlicer's desktop integration (AppImage) so the link opens it. Up to 1 GB per file and 10 files at a time (they arrive one after another). The browser may ask once whether to open OrcaSlicer: allow it. The computer must reach the JusttPrint backend at the address in the browser, and with HTTPS the certificate must be trusted (OrcaSlicer refuses self-signed ones; use plain HTTP on the home network, or a real certificate). Each download address works for 30 minutes and only for that file.
- **Other slicers (and OrcaSlicer with options of your own):** add each slicer with its path on your computer, then download and run the JusttPrint helper there once. On a Mac the helper opens a new slicer window for each send.

### JusttPrint plugin for OrcaSlicer

A plugin that adds a **JusttPrint** tab to OrcaSlicer, so you can work with your library without going back to the browser. It needs an OrcaSlicer build with plugins (releases newer than 2.4.2, or a nightly build).

1. In JusttPrint, **Settings → Slicer → Download the OrcaSlicer plugin** (the file `justtprint.py`).
2. Make an API key: **Settings → My Account → API keys**. Give it the **Editor** role to send files back; a **Viewer** key can only search, open and check.
3. In OrcaSlicer: **Plugins → Browse plugins → Install local plugin**, choose `justtprint.py`, then tick **Activate**.
4. Open the **JusttPrint** tab, enter JusttPrint's address (such as `http://nas.local:5000`), the key and the folder you export sliced files to under **Settings**, and **Save and connect**.

![The JusttPrint tab in OrcaSlicer: your library with its filters; click a model for its details, double-click to put it on the plate](images/plugin-library.png)

OrcaSlicer asks before the plugin first connects to your server, reads a project file, or opens a link: allow these. The tab has five views (**Library**, **Filament**, **Printers**, **This print** and **Settings**); the dot at the top right shows whether it is connected (click it for Settings):

- **Library**: all your models OrcaSlicer can open, with their pictures, newest first; more load as you scroll. Search by name, title or designer, show only **Not printed**, **Queued** or **Printed** models, your **Favorites**, one tag or one category (with its subcategories), or sort by name or oldest. Click a model to see its details, as on the website: its pictures, file, size, print status, rating, designer, source, license, tags, category, folder, description, notes and print history, with **Open in JusttPrint** for its page in your browser. With an Editor key you can also change its print status, rating, favorite and notes there, and log a print (printed, failed or cancelled, how many, on which printer). Photos of a print show in its print history; click one to see it large. **Open on plate** (on a card or in the details, or double-click the card) puts the model in OrcaSlicer, the same way **Open in Slicer** does from the browser; the model you opened stays outlined.
- **Filament**: all your spools (not archived), each with its color, brand and material, grams left and where it is (loaded in a printer, or its storage place). Spools your low-stock rules find low are marked **Low**. At the top: how many spools, how much filament you have, how many are loaded and how many are low. Search, show one material, or sort by color or grams left; **Refresh** loads them again. **This project** shows only the spools of the materials the open project uses, closest color first; a spool close to a filament's color is marked with its number (**Filament 1**). Click a spool to see its details, as on the website: grams left and when it runs out, where it is, brand, material, colors, the filament's temperatures, empty spool weight, price, shop, lot, notes, photo, weighings and drying. With an Editor key you can weigh it there (with or without the spool), start or finish drying (the filament's own temperature and time are filled in), and load it into a printer's holder or AMS slot.
- **Printers**: each printer with its holder and AMS slots, and the spool in each (with grams left). Click a slot to load a spool into it, or **Empty this slot**; a spool loaded elsewhere moves. Where JusttPrint follows a Bambu Lab printer live, a slot whose spool differs from what the printer sees says so. **When OrcaSlicer does not say, this OrcaSlicer prints on** picks the printer used for the filament check and for taking filament off; a Bambu Lab printer selected in OrcaSlicer's Device tab is used instead when its serial number is in JusttPrint.
![A model's details in the plugin: its picture, details, notes, Log a print and print history, with Open on plate](images/plugin-model.png)

![The plugin's Filament view: your spools with their colors, grams left and where they are](images/plugin-filament.png)

![This project in the plugin: the open project's filaments at the top, and only the spools of those materials, the closest colors marked with their filament's number](images/plugin-project.png)

![A spool's details in the plugin: grams left, where it is, its details, and Weigh, Drying and Load into a printer](images/plugin-spool.png)

![The plugin's Printers view: each printer's holder and AMS slots, with the spool loaded in each](images/plugin-printers.png)

- **This print**, **Filament used**: when OrcaSlicer sends a print to a printer (**Print** on a Bambu Lab printer), the grams of the last slice come off your spools, from the spools the filament check picks (those loaded in that printer first). With a model you opened from the tab, the print is also logged in its print history. **Undo** gives the filament back (and removes the logged print). After **Upload** to OctoPrint or Moonraker, or for a print you start yourself (USB, SD card), use **Take this slice off my spools**. A Bambu Lab printer JusttPrint follows live already logs its prints, with their filament, when they end, so for those prints nothing is taken off at the start. Turn it off in Settings: **Take the filament off my spools when OrcaSlicer sends a print**.
- **This print**, **Filament check**: **Check my spools** compares the project's filaments with your spools; after each slice it checks again by itself, with the grams each filament needs, and says what is short. The spools it picked are outlined in the **Filament** view.
- **This print**, **Sliced file**: after **Export plate sliced file** (a `.gcode.3mf`) into the export folder from Settings, the tab shows it within a few seconds (OrcaSlicer does not tell plugins about exports, so the tab looks in that folder), and **Send to JusttPrint** puts it in the Sliced files inbox, which files it beside its model and queues it. If its name matches no model, the model you last opened from the tab is used; otherwise it waits in the inbox for you to choose. Tick **Send every exported sliced file** to have it sent by itself. This needs the Sliced files inbox folder (Queue page).
- **This print**, **Project**: **Save project to JusttPrint** uploads the last saved project file into the Upload folder, where it shows as **Not organized**.

The tab remembers its view (tab, searches, filters and sorts) for the next time you open OrcaSlicer. With the keyboard: the arrow keys move between models or spools, **Enter** opens the details, **Shift+Enter** puts a model on the plate, **/** jumps to the search, and **Esc** closes a window.

When your server offers a newer plugin than the one installed, the tab says so under its tabs: **Download** saves it to your Downloads folder, and you install it as before. If your server is too old for the plugin, the tab says which JusttPrint version to update to.

The API key stays in OrcaSlicer's plugin settings on your computer. With HTTPS and a self-signed certificate, untick **Check the server's HTTPS certificate**.

### Filament catalogue

**Settings → Filament & Printers → Filament catalogue** (admins) shows what **Add from catalogue** searches: one list, with how many filaments and brands it has and how many duplicates were merged. It is merged from two sources:

- **3dfilamentprofiles.com**, which comes with JusttPrint and is newer with each version (the site has no list meant for downloading).
- **SpoolmanDB**, the open filament database Spoolman uses. **Download** fetches it the first time; after that **Check for updates** downloads it again only when it changed (otherwise it says it is up to date). **Remove** takes it out again: filaments only it had go, and filaments and spools you added from it stay.

Merging works like this. Brands spelled differently (*SUNLU*, *Sunlu*, *Sun-Lu*, *Matter3D Inc*) are one brand, named the way most of its filaments spell it. A filament both lists have (*ABS PolyLite Galaxy Black* and *PolyLite™ ABS Galaxy Black*) is one filament, with the name, temperatures and product link from 3dfilamentprofiles.com and the spool weight and density from SpoolmanDB; SpoolmanDB's 1, 3 and 5 kg spools of a filament are one filament; 1.75 and 2.85 mm stay apart. After each update a line says what came in.

**Brands that may be the same** lists brands whose names match without words like *3D* or *Filaments* (*Fusion*, *Fusion Filaments*): **Merge** them, or **Not the same** to stop suggesting them. Under **Brands**, find any brand to rename it (pencil), or tick two or more and **Merge** them into the one you choose. A merged brand's other spellings stay with it when the lists are updated, and a name you give stays too.

### Home Assistant

**Settings → Integrations → Home Assistant** (admins) sends your spools to Home Assistant. Enter its address (such as `http://homeassistant.local:8123`) and a long-lived access token (in Home Assistant: your profile → Security → Long-lived access tokens), tick **Send the spools to Home Assistant** and **Save**; **Test** checks both. Each spool on hand becomes a sensor, `sensor.justtprint_spool_<id>`, whose state is the grams left; its attributes have the brand, material, color, percent, place, where it is loaded, whether it is drying and when it runs out. They update after spools change and every hour (**Send now** for at once); the sensors of spools you archive or delete are removed. The token stays on the server.

### MCP server

AI apps (Claude Code, Claude Desktop, Cursor, VS Code and others) can connect to JusttPrint at `http://<docker-host-ip>:5000/mcp` to search the library, edit tags and metadata, log prints, set thumbnails, list and set categories (`list_categories`, `set_model_category`, `categorize_library`), rename models (`rename_model`), change a model's site details (`get_site_details`, `update_site_details`), add models from Printables, Thingiverse and MakerWorld links (`import_model_links`, with an optional library folder to download the files into), and work with your filament: list and weigh spools (`list_spools`, `get_spool`, `weigh_spool`), check a model against your spools (`check_model_filament`), list what you can print now or on one printer without swapping spools (`what_can_i_print`), see the reorder list (`get_reorder_list`), see and add to the queue (`get_print_queue`, `add_to_queue`), get filament used and its cost (`get_filament_stats`), and log a print with the spools it used (`log_print_event` with `spools`). **Settings → Integrations → MCP Server** shows the setup for the app you pick, with the address and API token filled in. Anyone with the token can read and change your library.

## Keyboard

**Settings → Help → Keyboard Shortcuts** lists them all. The main ones: **Ctrl/⌘ K** search, **Tab** moves between cards (each card is one stop), **Enter** or **Space** selects, the arrow keys move the selection, **Ctrl/⌘ A** selects all, **Ctrl/⌘ E** Edit mode, **Ctrl/⌘ Z** undoes the last edit, **Escape** closes a dialog, drawer or popover. A **Skip to content** link is the first Tab stop on every page.

## Your data

- The database, thumbnails and settings live in the container's data folder (`/root/.config/justtprint`); mount it as a volume so it survives updates.
- A backup copy (`backup_justtprint.db`) is written every time the JusttPrint backend stops.
- **Settings → Backup → Automatic Backups** copies the database on a schedule (every day unless you change it) and keeps the newest copies (7 unless you change it). They go to `backups` in the data folder, or to a folder you choose with **Browse…**; a folder on another disk also protects against a disk failure. Each backup in the list can be downloaded or restored.
- **Settings → Backup** also downloads a backup by hand or restores one from a file. Keep a backup before removing the container or its data volume.

## Tips

- Use tags, designers and titles consistently; the Metadata Manager and the Tags page clean them up later.
- Generate Missing Thumbnails is much faster than regenerating all of them.
- Check **Duplicates** now and then, limited to the models in view for a large library.
- Print Roulette (**Tools** on the Models page) finds forgotten models worth printing.
