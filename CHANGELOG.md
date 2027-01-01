# Changelog

All notable changes contributed via pull request are documented in this file.

## [10.23.2] - 2026-12-31

Big imports no longer use up the server's memory. Found and fixed by a JusttPrint user, Lupolima (pull request #20). Thank you!

**Fixes:**
- **Making large pictures smaller no longer uses more and more memory.** On a small server (a Raspberry Pi, a NAS) a big import could use it all up and freeze the whole machine.
- **JusttPrint no longer waits for ever for a picture** when its hidden browser runs out of memory. It starts again by itself. A picture that stops it three times is left as it is, and the others go on.

**Upgrading:** nothing to do.

## [10.23.1] - 2026-12-31

JusttPrint added to the home screen of an iPhone Duo now fits: nothing sits under the clock, and no text is cut off.

**Fixes:**
- **Pop-ups stay clear of the phone's clock**, so the × can be tapped.
- **Home uses two columns on medium screens** (an unfolded phone, a small tablet) instead of four narrow ones. The big empty areas and cut-off names are gone.
- **The spool window has its buttons in one row at the bottom**, always in view. On phones they are right under the weight.
- On phones, model cards show **Ready to print** in full, and the number of models is under the title instead of behind the buttons.
- An unfolded iPhone Duo shows three model cards per row in the installed app too.
- Tidy up's lines on Home start at the left, like everything else.
- Notifications no longer run off the left edge of a phone's screen, and Log a print fills it.
- The library no longer shows through under a model's page.

**Upgrading:** nothing to do.

## [10.23.0] - 2026-12-30

A tidier JusttPrint: every page is in the sidebar, Settings is sorted and searchable, and the forms ask for the important things first.

**Changes:**
- **Every page is in the sidebar, one click away.** The menus that popped out of Models, Printing and Settings are gone: their pages are listed under the headings Library and Printing. History is under Library. ☰ still shrinks the sidebar to icons, now one for each page.
- **Simpler forms.** The things that matter come first; the optional ones are under **More details**.
  - **Add spool** asks what it is and how much, and offers the catalogue, which fills most of it in. **Add spool** on the Filament page is now a menu: from the catalogue, by hand, from Spoolman or from a CSV.
  - **Add Printer** opens just that form. Only a name is needed. Choosing a Bambu Lab or Klipper connection fills in the maker and firmware.
  - **Edit Model** starts with the title, rating, category and tags. The file's name is at the end.
- **A tidier model page.** Your notes are above the print history, each print shows its printer, an empty description takes no room, and **Add to Queue** is in **More** for every model.
- **The Filament page's Filaments, Places, QR Labels, Export and Widgets** are together under **Tools**.
- **Settings say it shorter.** The long technical texts in the settings forms are a sentence or two now, in plain words.
- **Changing several models at once is simpler.** Tags, Category and collection come first; designer, title, license and source are under **More details**; merge and delete are at the end.
- **More models on smaller screens.** On laptops, tablets and phones the Models page's categories and highlights take one or two slim rows, so the models show without scrolling.
- **Made for the iPhone Duo.** JusttPrint fits its front and inner screens, upright, on their side and side by side with another app: three cards in a row on the inner screen, a lower top bar on the front one on its side, and room kept for the phone's own controls when it is added to the home screen.
- **Pop-ups all work the same way:** a × in the corner, the main button last, and the first field ready to type in.
- **Settings is easier to find your way in.** The groups are under four headings: You, Library, Printing and Server. **Find a setting** above them takes you straight to one: type *discord*, *currency* or *backup*. Every group and every setting now says in a line what it is for.
- **Some settings moved to where you would look for them:**
  - Your own sign-in, API keys, alerts and password are under **My Account** (was Authentication). It is in the account menu at the top right too.
  - The people who can log in and the API token are under **Users & Access** (was Authentication).
  - Spool prices and units, low-stock alerts and the filament catalogue are together under **Filament & Printers** (was Printers and Integrations).
  - Library Storage and the thumbnail tools are under **Library** (were above the tabs, and Advanced).
  - **Print Roulette** and **View Entire Library** are under **Tools** on the Models page.
  - Install App, System Report and About are under **Help**.
- **Every page starts the same way:** its name, how many there are, a line on what the page is for, and its buttons at the top right with the main one last.
- **The Tools and Add New Model menus say what each choice does.**
- **OrcaSlicer plugin 1.3.1** names the new place of the API keys. The tab offers the update by itself.

**Fixes:**
- **"Running low" means the same everywhere.** The Filament page counted spools under 300 g, Home those under 50 g, the OrcaSlicer plugin those under 150 g or 15 %, and Reorder used your rules, so the numbers did not agree. They all follow your low-stock rules now (20 % is low and 10 % critical until you set your own, under Settings → Filament & Printers → Alerts & webhooks).
- Directions such as "Settings → Users" in messages and hints now name the place where the setting really is.
- The Add Printer form said JusttPrint does not talk to printers. It now says what each connection does.
- In Home Assistant's settings, **Save** is the highlighted button (it was Test).
- A settings form that is slow to load says "Loading…" instead of showing an empty box.
- History, the queue's Completed list, a printer's recent prints and failed-print notifications show a model's title instead of its file name. Searching History finds titles too.
- The Quick Start Guide has new pictures and describes the app as it is now.
- **Select works on phones and tablets.** The panel used to cover the models after the first one, so you could not choose a second. A bar at the bottom now counts what you choose; **Edit** opens the panel. Tapping a card's stars while choosing no longer changes its rating.
- On phones, the last models no longer hide behind the bottom bar.
- Smaller things: "Last last month" on printers, print hours with three decimals, squashed icons on Home and Statistics, an empty box on Categories.

**FilamentHub is being retired.** JusttPrint does what it did. If you still use it, bring your spools over with Settings → Integrations → Import from FilamentHub.

**Upgrading:** nothing to do. Old links and bookmarks into Settings still open the right place.

## [10.22.0] - 2026-11-30

Faster starts and backups on large libraries, bigger collections from Add Links, and quicker collection pages. Fixes and speed-ups sent in by a JusttPrint user, Lupolima (pull requests #12, #14, #15, #17 and #18). Thank you!

**Changes:**
- **Add Links takes up to 600 links at a time** (was 200). A MakerWorld collection or designer link now brings up to 600 models, so most large collections come in whole.
- **Collection pages open faster.** A collection loads the pictures of the models you can see, and the rest as you scroll, instead of every picture at once.

**Fixes:**
- **No more long wait after a restart.** On a large library, JusttPrint did not answer for many minutes after every start (13 minutes on a 20 GB library on a Raspberry Pi) while it checked the whole database. That full check now runs only after the server stopped because the database was damaged, and the log says whether it found damage.
- **The server keeps answering during backups.** Checking a new automatic backup, or a file you restore, no longer freezes JusttPrint for minutes on a large library.
- **Add Downloaded Files after a stopped upload.** If an upload stopped partway and you tried again, the files went into a new "Name (2)" folder. They now go into the same folder.

## [10.21.1] - 2026-11-30

Collections show your models' titles, and the guide explains each feature step by step, with new screenshots.

**Fixes:**
- **Collections show titles.** A collection's page showed each model's file name (*spiral-vase*) instead of its title (*Spiral vase*), unlike the rest of the library. It shows the title now.

**Changes:**
- **A fuller guide.** The guide and the documentation website explain what each feature is for and how to use it, step by step, with new screenshots of every main screen and of the OrcaSlicer plugin.

## [10.21.0] - 2026-11-22

The OrcaSlicer plugin can now change things, filter your library, and tells you when a newer version of it is out.

**Changes:**
- **Change things from the OrcaSlicer plugin.** In a model's details: set its print status, rating and favorite, edit its notes, and log a print. In a spool's details: weigh it, start or finish drying, and load it into a printer. These need an API key with the Editor role; with a Viewer key the details stay read-only.
- **Filter the plugin's Library** by your favorites, a tag or a category (a category includes its subcategories), next to the print status.
- **The plugin's Library loads as you scroll**, a page at a time, instead of every model at once. It starts faster with a large library.
- **Spools for this project.** **This project** in the plugin's Filament view shows only spools of the materials the open project uses, closest color first, and marks the ones close to a filament's color (**Filament 1**).
- **Print photos in the plugin.** A model's print history shows the photos of each print; click one to see it large.
- **The plugin remembers where you were**: its tab, searches, filters and sorts come back the next time you open OrcaSlicer.
- **Keyboard in the plugin**: arrow keys move between models or spools, Enter opens the details, Shift+Enter puts a model on the plate, / jumps to the search, Esc closes.
- **Plugin updates in OrcaSlicer.** When your JusttPrint server offers a newer plugin than the one installed, the JusttPrint tab says so under its tabs. **Download** saves it to your Downloads folder and opens that folder; install it as before (Plugins, Browse plugins, Install local plugin). When your server is too old for the plugin, the tab says which JusttPrint version to update to.

**Upgrade notes:**
- Update the server first, then install the plugin once more from **Settings → Slicer** (plugin 1.3.0). Later updates are then offered in the tab itself.

## [10.20.0] - 2026-11-22

The OrcaSlicer plugin shows your whole library, and the details of any model or spool you click.

**Changes:**
- **Details in the OrcaSlicer plugin.** Click a model in the **Library** view to see what the website shows about it: its pictures, file, size, print status, rating, designer, source, license, tags, category, folder, description, notes and print history. Click a spool in the **Filament** view for grams left and when it runs out, where it is, brand, colors, temperatures, price, shop, notes, photo, weighings and drying. **Open in JusttPrint** opens the page on the website in your browser. Double-click a model to put it on the plate, as before.

**Fixes:**
- **OrcaSlicer plugin: the Library view shows all your models.** It no longer stops after 30 with a **Show more** button; it keeps loading until every model is there.

**Upgrade notes:**
- To get these, download the plugin again from **Settings → Slicer** and reinstall it in OrcaSlicer (**Plugins → Install local plugin**).

## [10.19.0] - 2026-11-22

JusttPrint now has a plugin for OrcaSlicer: your library, your spools and your printers in a tab inside the slicer.

**Changes:**
- **JusttPrint plugin for OrcaSlicer.** Download it from **Settings → Slicer**, install it in OrcaSlicer (**Plugins → Install local plugin**), then enter your JusttPrint address and an API key (**Settings → Authentication → API keys**) in the tab's Settings. A **JusttPrint** tab then shows your whole library (search, filter by printed or not, sort) and opens any model on the plate, lists all your spools with their colors, grams left and where they are, checks the project's filament (and, after slicing, the grams) against your spools, sends each sliced file to the Sliced files inbox to be filed and queued, and saves the project to the Upload folder. When OrcaSlicer sends a print, its filament comes off your spools (with **Undo**), and the **Printers** view lets you load spools into each printer's AMS slots and holder.

**Upgrade notes:**
- Nothing to do unless you want the plugin. It needs an OrcaSlicer build with plugins (newer than 2.4.2, or a nightly). To send files back and take filament off your spools, the API key needs the Editor role; sending sliced files also needs the Sliced files inbox folder (Queue page).
- For a Bambu Lab printer to be recognised when you print from OrcaSlicer, give it its serial number on JusttPrint's Printers page; otherwise pick the printer in the tab's **Printers** view.

## [10.18.0] - 2026-11-08

Fixes and speed-ups sent in by a JusttPrint user, Lupolima. Thank you!

**Changes:**
- **Add Downloaded Files no longer leaves duplicate models.** In the MakerWorld download dialog, a file the library refuses (such as a README) used to stop the rest, and the files added before it became separate models next to the online one. Now JusttPrint skips the refused file, adds the others to the model, and tells you which files were left out and why.
- **Faster with big libraries.** After each thumbnail job, JusttPrint no longer rewrites every model in folders that have a cover. On large libraries, especially on a Raspberry Pi, this used to slow the whole site down while downloads ran.
- **The "Organize finished" notice shows once.** It no longer comes back every time you open a page after a run ends. How the run ended is still in your notifications.
- **More file types: OpenSCAD, FreeCAD, SketchUp and SolidWorks** (.scad, .fcstd, .skp, .sldprt, .sldasm). Like the other extra types, turn them on in **Settings → Scanning → File Types**.

## [10.17.0] - 2026-11-05

Control your Bambu Lab printer from JusttPrint, have sliced files filed and queued by themselves, and let JusttPrint watch prints for failures.

**Upgrade notes:**
- **Sliced-files inbox.** To use it, an admin chooses a folder on the Print Queue page (outside your STL Home folders). With Docker, mount that folder into the container first; `docker/docker-compose.yml` has a line for it. Then export sliced files from OrcaSlicer into it.
- **Failure detection** needs Obico's detector running next to JusttPrint (the Guide and `docker/docker-compose.yml` have the lines). It is off until an admin sets it up on a printer's page, and it only alerts until you turn on the pause.

**Changes:**
- **Control your Bambu Lab printer.** A printer's Live section has **Pause**, **Resume** and **Stop** (after asking), the print speed (Silent, Standard, Sport, Ludicrous) and the chamber light. Home's Printing now has Pause, Resume and Stop too.
- **Files on the printer.** **Show Files** on a printer's page lists what is on its microSD card. **Print** starts a sliced project (choose the plate) or G-code already there, without sending it again, and the bin deletes old ones.
- **Every print keeps its exact file.** A print sent from the queue keeps the sliced file it used, with its settings (profiles, layer height, walls, infill, supports, temperatures). The model page lists them under **Printed files**, with how each print went. **Reprint** sends that same file again; **Download** saves it.
- **Failure analysis.** Statistics shows what failed prints had in common (printer, material, brand, AMS humidity, print length, time of day), and says in words which ones fail clearly more often. JusttPrint now keeps the AMS humidity of prints a Bambu printer logs by itself.
- **Export to CSV and Excel.** **Export** on Statistics downloads the print history or models as CSV, or everything in one Excel workbook.
- **Sliced-files inbox.** Export sliced files from OrcaSlicer into one folder, and JusttPrint files each one beside its model and adds the model to the queue, ready to Send. It matches them by name (OrcaSlicer's plate, filament and time endings are ignored); a file it cannot match waits on the Queue page for you to choose its model. An admin chooses the folder at **Sliced files inbox** on the Queue page.
- **Failure detection.** While a Bambu Lab printer prints, JusttPrint can check its camera for spaghetti with Obico's free detection model, running in a container next to JusttPrint, and alert everyone when a print looks like it is failing (**A print looks like it is failing** in My alerts). It only alerts until you turn on **Pause the print**. Set it up on a printer's page under **Failure detection**; the Guide has the Docker Compose lines.

## [10.16.0] - 2026-11-05

A better Print Queue: send prints to a Bambu Lab printer, Start opens OrcaSlicer, more on each print, and drag to reorder.

**Upgrade notes:**
- **Send to a Bambu Lab printer.** To send prints from the Queue, the printer needs its address, serial number and access code in Printers (as for live status) and, on recent firmware, **LAN Only mode** and **Developer Mode** on (the printer's Settings → Network). A P1 or A1 also needs a microSD card in it (the file goes there). JusttPrint sends sliced files only: export them from OrcaSlicer with **Export plate sliced file** and save the `.gcode.3mf` next to the model.

**Changes:**
- **Send prints to a Bambu Lab printer.** **Send** on a queued model uploads its sliced project to the printer and starts the plate you choose, each filament from the AMS tray you pick (matched by color and material to start with). Printers that are busy or offline cannot be chosen. The model moves to Printing now on that printer.
- **Start opens the model in OrcaSlicer.** Start on a queued model opens it in your slicer (OrcaSlicer when set up) and moves it to Printing now.
- **More on each print.** Queue rows show the plate, printer, print time and filament (a dot per color and the grams), and Up next shows the time and grams of the whole queue. Printing now says when each print started and when it should be done.
- **Drag to reorder the queue.** Drag a row by its handle; the arrows still work from the keyboard.
- **Sliced files read well.** A model named "Robot Arm.gcode.3mf" shows as "Robot Arm".
- **The folders of a model's path are buttons**, so the keyboard and screen readers reach them.

## [10.15.0] - 2026-11-05

Every page loads faster, most of all over the internet.

**Changes:**
- **Every page loads faster.** Pages now ask the JusttPrint backend for their widgets, settings and pictures together, in a few requests instead of dozens (Home: about 15 instead of about 100). Each answer still arrives as soon as it is ready. Over the internet (through Cloudflare or another proxy), Home's widgets show in under half the time they took.
- **Other pages no longer wait for the Models grid.** Opened on any other page, JusttPrint loads your whole library in the background only after that page has loaded, or as soon as you open Models.
- **Duplicates shows its pictures sooner.** Stored pictures load together; only the missing ones are still drawn a few at a time.

## [10.14.0] - 2026-11-05

Models, Printing and Settings in the sidebar now open their menu, and you pick the page from it.

**Changes:**
- **Models, Printing and Settings open their menu.** A click on one of them in the sidebar opens only its menu, not a page: choose **All Models**, **Printers** or **All Settings** there to open the page itself. Home and Filament still open their page. This works the same with the sidebar shrunk to icons.

## [10.13.0] - 2026-11-04

A new sidebar with menus, a What's New window after every update, and everyone logs in again after an update.

**Upgrade notes:**
- **Everyone logs in again after this update**, and after every update from now on. API keys, the API token and MCP connections keep working.
- **The sidebar is new.** It has five entries: Home, Models, Filament, Printing and Settings. The other pages are in their fly-out menus (**›**): Collections, Categories, Tags and Duplicates under Models; Queue, Printers and Statistics under Printing; History under Settings. Organize, Scan Library and AI Tagging moved to **Tools** on the Models page, Library Storage to the top of Settings, and Help to the last Settings tab. `#/help` links open that tab.

**Changes:**
- **A dark rail with fly-out menus.** Click a name to open its page, or **›** for a menu of the pages under it, each with a line on what it is. On a page from a menu, its name shows under the entry (Models / Tags). The Queue count shows on Printing. Escape or a click outside closes a menu.
- **☰ shrinks the sidebar to icons.** The browser remembers the choice from page to page. With icons only, an icon opens its page and its menu. Tablets always show the icons.
- **Tools on the Models page.** **Tools** holds Organize, Scan Library and AI Tagging, for the roles that can run them.
- **Settings has Library Storage and Help.** Library Storage (the models' size and how full their disk is) is at the top of Settings. Help is the last tab, for everyone.
- **Phones:** the bottom bar is now Home, Models, Printing, Filament and Menu.
- **What's New after every update.** The first time each person opens JusttPrint after an update, a window shows what changed in every version since the one they saw last. **Settings → Help → What's New** shows it again.
- **Log in again after an update.** The first start of a new version ends every browser's login, so everyone signs in again with their user name and password.

## [10.12.0] - 2026-11-04

The Library page is now called Models.

**Upgrade notes:**
- **New address.** The page is at `#/models`. Old `#/library` links and bookmarks still open it.

**Changes:**
- **Library is now Models.** The sidebar, the phone's bottom bar, the page title, breadcrumbs, Home's **Your Models** and buttons such as **Show in Models** call the models page Models. Its address is `#/models`; old `#/library` links and bookmarks still open it. Collection-wide actions keep their names (Scan Library, Library Storage, Categorize Library, Settings → Library).

## [10.11.0] - 2026-11-04

Load spools into printers from the spool, Categorize Library puts organized models in their folders, and a click outside a pop-up closes it.

**Upgrade notes:**
- **Categorize Library now moves files.** After it gives models their places, the model folders Organize made in the Organize destination move, whole, into `<Category>/<Subcategory>/` for their place (the ones in `Uncategorized/Other` too, once placed). Folders elsewhere, loose model files, the Upload folder and models still without a place are not moved.

**Changes:**
- **Load a spool into a printer from the spool.** The spool window has **Load into Printer**: your printers with their AMS slots and own holder, what is in each, and a click to load it there (it leaves any other slot). **Take Out of Printer** when it is loaded.
- **Click outside a pop-up to close it.** Every pop-up window closes when you click anywhere outside it, as Escape closes it. A question counts it as Cancel, so nothing is changed by a stray click; a click inside, or a drag that ends outside, leaves it open.
- **Categorize Library puts organized models in their folders.** After placing models it moves Organize's model folders whose Category or Subcategory changed to the matching folders, and removes the folders left empty. Uncategorized models Organize could not place move out of `Uncategorized/Other` once they have a place. The run says how many folders moved.

## [10.10.0] - 2026-11-03

Home your way: choose its widgets, their size and their place, with new widgets for the camera, maintenance, reordering and more, and a print calendar on Statistics.

**Changes:**
- **Edit Home.** Click **Edit Home** to choose which widgets show, drag them into the order you like (or select one and use the arrow keys), give each a size (Small, Wide, Tall, Large, Full width), remove them, and **Add Widget** for the rest. **Reset Layout** puts Home back as it started. Each person's layout is their own and follows them to any browser; on a phone the widgets stack in the same order. Everything on Home is a widget now, Recently added, Favorites, Collections and Browse by category included.
- **New Home widgets.** **Camera** (a Bambu printer's camera, with a menu to pick the printer), **Maintenance due** (reminders due soonest, by date or print hours, with Done), **Reorder list**, **Forgotten model** (one of your oldest models never printed, with Queue It and Another), **Quick actions** (Add Links, Upload, Scan Library, Log a Print), **Upload inbox** (models waiting, with Organize), **Tidy up** (models without tags, a category, a license or a picture) and **Duplicates found**. **Spool of the day**, **Color wall** and **Material guide** from the Filament page can be added too. A widget with nothing to show is left out until it has something.
- **Print calendar.** Statistics shows the last year of days shaded by how many prints finished on each, days with a failed print outlined, with your longest streak.

**Fixes:**
- **The Quick Start Guide is no longer see-through.** On a first sign-in, the guide after the welcome let the page behind it show through its text and pictures. It is solid now, in light and dark, with a clearer Close button.

## [10.9.1] - 2026-11-03

**Fixes:**
- **Statistics keeps up.** With Statistics open, prints logged in another browser, on your phone or by a Bambu printer itself now show without reloading the page. Home, Printers, Filament and the other pages that follow the library keep up the same way.

## [10.9.0] - 2026-11-03

Several MakerWorld accounts: switch between them without signing in again, with nicknames, expired sign-ins shown, and the account in use shown where you download.

**Changes:**
- **Several MakerWorld accounts.** Settings → MakerWorld keeps every Bambu Lab account you sign in with, and **Use** switches between them without the password or the emailed code (from Lupolima, pull request #8). Downloads use one account at a time, for the whole server. **Sign Out** forgets the account in use and keeps the others; **Forget** removes a saved one.
- **Account nicknames.** **Rename…** gives an account a short name, such as Personal or Home, used in the list and in the download dialogs.
- **Expired sign-ins are shown.** When Bambu Lab turns a sign-in down and a refresh does not help, the account is marked **Sign-in expired**, with **Sign In Again…** (the email filled in).
- **Which account downloads.** With more than one account, Download from MakerWorld and Add Links show **Downloads with** and a menu to switch; an expired account there offers **Sign In Again…**. With one account that works, nothing changes.

## [10.8.1] - 2026-11-03

Five fixes from Lupolima (pull requests #3 to #7): no crash on painted 3MFs, faster starts on large libraries, Blender files found, and large galleries kept instead of cleared.

**Fixes:**
- **A painted 3MF no longer crashes the server.** Reading the filaments of an unsliced, painted 3MF could take the whole server down (EBADF), more often on a slow disk, and over and over with Docker's restart.
- **Scans no longer rewrite models that did not change.** Every scan wrote every model again, pictures included: on a large library that was most of the startup time. Now only changed models are written.
- **Finding the models that need a grid picture no longer reads every picture.** On a large library that held the whole server up for about a minute at each start.
- **Blender files are found.** The Blender file type now finds `.blend`, the extension Blender saves (`.blender` still works).
- **Large galleries are kept.** A model whose pictures were over the size limit lost all of them at the next start (a big MakerWorld gallery could get there). Now its largest pictures are reduced, gently and only as much as needed, until it fits; none are removed and animations are left alone. Only values far over the limit (runaway, not galleries) are still cleared, in the same single pass over the pictures at startup.

## [10.8.0] - 2026-11-03

Watch your Bambu printers: the camera, prints logged by themselves when they finish, alerts, errors in plain words, and maintenance by print hours.

**Upgrade notes:**
- For the camera, turn on **LAN Mode Liveview** on the printer (its network settings). The camera works on P1 and A1 printers; the X1 and H2 stream video another way, which JusttPrint does not read yet.
- Finished prints are logged by themselves from now on, for Bambu printers followed live, when a model in the library has the print's name. Untick **Log finished prints by themselves** in a printer's form to keep logging them yourself.

**Changes:**
- **Watch your Bambu printer.** A printer's **Live** section shows its camera (a new picture every couple of seconds, about what the P1 sends), with **Camera off** to stop it; **Printing now** on Home shows a small picture of each printer printing. The picture goes through JusttPrint: the printer's address and access code never reach the browser.
- **Finished prints logged by themselves.** When a Bambu printer finishes, fails or cancels a print, it is logged on the library model with the print's name, with the plate, how long it took, the printer, the spools it used (the ones loaded in that printer first) and their grams (a failed print counts the part it got through), and a camera picture of the end. Each print is logged once, also after a restart.
- **Print alerts.** **A print finished** and **A print paused** join **A print failed** in **My alerts**, for the bell, email or Discord. A pause says what the printer says (filament ran out, a clog…).
- **Printer errors in plain words.** The printer's error codes show on its page and on Home in words, from Bambu's own list (downloaded once a day), with the code linking to Bambu's page about it.
- **Maintenance by print hours.** A reminder can be due every so many print hours instead of on a date ("Lubricate rods every 200 print hours"), counted from the print times of the printer's logged prints; Done starts the count again. A printer's details show its print hours.

**Fixes:**
- **Home Assistant settings no longer lose what you typed.** On a slow server, the address or token typed right after opening Settings → Integrations → Home Assistant could be wiped when the saved settings arrived. The fields now wait for them.
- **Bambu live status with a serial number typed in lowercase.** The printer hung up right after signing in and never showed live, because Bambu serial numbers are capitals and the printer refuses any other spelling. Serial numbers of Bambu Lab printers are now kept in capitals, ones saved before are followed in capitals too, and a printer that hangs up right after signing in now says to check the serial number.

## [10.7.0] - 2026-11-03

The Filament page made yours: widgets you choose (with a color wall, material guide, brand shelf and spool of the day), filter chips for anything, and new QR labels in brand looks for spools and places.

**Upgrade notes:**
- QR labels are public by default now: on a library where no admin ever changed **Anyone who scans a label sees the spool or place**, it turns on. Labels printed before go on opening the spool in the app until you print them again. To keep labels private, untick it in **QR Labels**.

**Changes:**
- **Choose your Filament widgets.** **Widgets** on the Filament page lists every widget: tick the ones to show and move them into your order. The choice is yours alone.
- **Four new widgets.** **Color wall**: every color you have, by hue; click one to open its spool, or pick a color to find your three closest. **Material guide**: typical nozzle and bed temperatures, enclosure, moisture, how hard it prints and how to dry it, for PLA, PETG, ABS, ASA, TPU, PA, PC, PVA and HIPS, with your materials first. **Brand shelf**: your brands with their colors, spools and grams; click one for its spools. **Spool of the day**: a spool you have not used for a month, the same all day, with **Another** for the next.
- **Filter spools by anything.** On the Filament page, **+ Filter** adds a chip for any brand, material, kind (Matte, Silk, 95A…), color, place, printer, status or shop. The chip stays, for you, until you remove it with its ×.
- **Choose the chip the Filament page opens on.** Select a chip and click **Start here**; the page then opens on it (a pin marks it). Click Start here on All to go back.
- **Every material gets its chip.** A material none of your spools had before (the first PA-CF) shows up as a chip next to PLA and ABS by itself; before, only the six with the most grams had one.
- **QR label layouts.** **QR Labels** (renamed from Labels) has layouts for each size, and remembers the one you choose. New brand layouts put the brand name large, the material on a black bar with the color's hex code, the color name, and the filament's settings (nozzle and bed temperatures, flow ratio, TD) beside the QR code: Badge and Wide card with settings, Wide card with the QR on the left, and Strip. Also: Split and Big number (Badge), Biggest QR, Brand header and Giant number (Wide card), Two lines and Material tab (Strip). Long names shrink to fit.
- **QR labels open without signing in, by default.** **Anyone who scans a label sees the spool or place** is now on until an admin turns it off, for spools and places. The page a label opens shows the spool's name, brand, material, color, grams left and place, never its price, shop or notes.
- **Place labels in the new look.** Places have layouts of their own in QR Labels: **Name** (the place name large, Dry box or Place on a black bar, its description) and **Big QR** for Badge and Wide card, **Name** and **Two lines** for Strip.
- **Place labels without public labels.** A place's QR label now has a code even when labels are not open to anyone: it opens the Filament page showing the spools in that place (sign in first, as with spool labels). Before, the Places tab showed no labels until an admin made labels public.
- **Flow ratio and TD on filaments.** A filament keeps its slicer flow ratio and its HueForge TD (transmission distance), for the labels.

 - 2026-11-01

Bambu Lab printers followed live over your network: what they print, how far along, and their AMS slots filled in by themselves.

**Changes:**
- **Bambu Lab live status.** A Bambu Lab printer with its address, serial number and access code (printer form) is followed over your network, the way Bambu Studio does in LAN mode: its tile and page say what it is doing (**Printing 63%**, **Paused**, **Idle**, **Offline**), the page's new **Live** section shows the job, progress, time left, layer, temperatures and the tray it prints from, and **Printing now** on Home lists the printers printing. Its AMS slots fill in by themselves: the spool that fits each tray is loaded (a Bambu spool found again by its RFID), a tray taken out empties its slot, and one with no spool that fits asks **Which spool?**; a spool you load by hand stays until the printer reports something else there. AMS humidity comes from the printer where it gives a percentage, and Bambu spools show what the printer reads is left on them. JusttPrint only reads: the one request it sends is for the printer's current state, never a print or a setting.
- **Import from Bambu Lab keeps the access code.** Printers imported from your Bambu Lab account get their LAN access code, so only their address is left to type in for live status. A code you typed yourself is kept.

**Upgrade notes:**
- Live status needs LAN mode or Developer mode turned on on the printer (newer Bambu firmware), and the server must reach the printer on port 8883. In Docker on the default bridge network that usually works for printers on your LAN; if not, check your firewall or use host networking.

## [10.5.1] - 2026-11-01

Two fixes from Lupolima (pull requests #1 and #2).

**Fixes:**
- **No stuck "Scanning the library" bar.** When a scan started and finished while the page was connecting (the scan on start often does), the background jobs bar could bring the finished scan back and keep showing it until the next job. Now a newer update always wins. The server's hidden thumbnail page no longer follows background jobs, so its animation no longer keeps the CPU busy (about 300% on a Raspberry Pi without a GPU).
- **Add Downloaded Files puts a second batch in the same folder.** For a MakerWorld model without a print profile, adding its files in two batches made a second folder (`Name (2)`). Now the second batch joins the folder of the files added before. A model folder left empty by a refused upload is used again instead of making `Name (2)` next to it.

## [10.5.0] - 2026-11-01

The library scrolls as one page, its tabs and filters pinned under the top bar.

**Changes:**
- **The library's cards get the whole window.** The page scrolls as one: the title, categories and banners go up with the cards, and the bar with the tabs, view buttons, filters and chips stays pinned under the top bar. Before, the whole header stayed put and the cards scrolled in the space left under it (on a phone, one row of half-cut cards). A new filter, search, sort or tab starts at its first models, opening the details sidebar keeps the card you clicked where it was, and other pages keep the library's place.

## [10.4.0] - 2026-10-31

One filament catalogue with duplicates merged, your own filaments in it, and spools that are easier to find: numbered, opened in a window, with their place.

**Upgrade notes:**
- The filament catalogue is now kept in the database. The first time someone opens **Add from catalogue** (or the catalogue settings) after upgrading, JusttPrint reads the bundled list into it, which takes a second or two; a SpoolmanDB downloaded before comes in too, and its old file (`catalog/spoolmandb.json` next to the database) is deleted. The database grows by about 15 MB.
- Filaments already added from the catalogue keep working: adding the same filament again finds the profile made before.

**Changes:**
- **One filament catalogue, duplicates merged.** 3dfilamentprofiles.com and SpoolmanDB are merged into one list: brands spelled differently (SUNLU, Sunlu) are one brand, and a filament both lists have is one filament with the details of each (SpoolmanDB's spool sizes are one filament too). With SpoolmanDB, about 31,200 filaments from 932 brands instead of 37,000 entries from 962 spellings.
- **Check for updates.** Settings → Integrations → Filament catalogue checks SpoolmanDB for a newer list and downloads it only when it changed, then says what came in (new, merged, changed, gone).
- **Add your own filaments to the catalogue.** Add from catalogue has **Add to the catalogue** for a filament it lacks, and a pencil to change or delete one (editors). Updates never undo those changes, and a deleted filament does not come back. Results say which list each filament comes from, or **Yours**.
- **Merge and rename brands.** The catalogue settings suggest brands that may be the same (Fusion and Fusion Filaments) to merge, or mark as not the same, and list every brand to rename or merge. Updates keep merged brands together and keep the names you give.
- **See what is in a place.** In **Filament → Places**, a place's name is now a link: it closes Places and shows only the spools in that place, with a chip of its name above them (**All** shows every spool again).
- **Every spool has a number.** Each spool shows its number (#12) on its card, in the first column of the table and in its window's title, so you can write it on the spool and count them. Sort by **Number**, or type `#12` in the search to find that spool.
- **A spool opens in a window.** Clicking a spool opens it in a window in the middle of the page instead of a panel on the right: the ring, photo and buttons on the left, its details and history on the right (one column on a phone).
- **A spool shows its place.** Clicking a spool now lists its **Place** at the top of its details, and **In printer** when it is loaded, also while it dries; before, only the small line under the grams said where it was, and it showed the printer or Drying instead of the place.

## [10.3.1] - 2026-10-31

Import from FilamentHub puts every spool where it is.

**Fixes:**
- **Spools in a printer's AMS came in with no place.** FilamentHub keeps where a spool is twice: its place (a printer slot is a place there) and its AMS slot list, which can lag behind. The import read only the list, so spools in an AMS slot it had missed came in with no place and not loaded, and a spool the list still had in a slot was loaded there although it was on a shelf. Now a spool whose place is a printer slot is loaded into that AMS slot (or onto the printer's own holder for Ext), the list fills in only spools with no place, and the result says how many spools were loaded in printers.

**Upgrading:**
- Spools an earlier import left with no place: delete them and import the file again (only what is missing comes back, and loaded), or load each one from its printer's page.

## [10.3.0] - 2026-10-31

Import from FilamentHub brings everything in as yours.

**Changes:**
- **Import from FilamentHub makes no accounts.** Everything in the file (spools, places, low-stock rules, webhooks) comes in as the account running the import, whoever owned it in FilamentHub. Before, each FilamentHub user was matched to an account by name or a new account was made with a random password. The preview says whose it becomes.

**Upgrading:**
- Accounts an earlier FilamentHub import made stay as they are. Delete any you do not use under **Settings → Authentication → Users**.

## [10.2.1] - 2026-10-31

Cut-off letters fixed, and new screenshots.

**Changes:**
- **New screenshots.** The README and the guide show 10.2 in the Bento look: Home, the library, the details panel, filters, the queue, printers, settings and Home on a phone, and new pictures of the Filament page and Statistics.

**Fixes:**
- **Letters cut off at the bottom.** The tails of g, j, p, q and y were clipped in the sidebar (Categories, Tags, AI Tagging) and on button labels across the app (Export, Add spool, Log Print, Show in Library…): their lines were exactly as tall as the font. They have room now; buttons and sidebar rows keep their size.

## [10.2.0] - 2026-10-31

The rest of FilamentHub, part two (docs/plan-10.1.md, phases 6 to 13): what 10.0 never had.

**Changes:**
- **Units and date format.** Settings → Printers → Filament settings now chooses how weights (grams, kilograms, ounces or pounds), temperatures (°C or °F) and lengths (mm or inches) are shown and typed, and how dates are written (this browser's way, 2026-10-30, 30/10/2026 or 10/30/2026). The Filament page, spool and filament forms, drying, Log Print, Home, the print history, labels anyone can scan and low-stock alerts follow it. Everything is still kept in grams, °C and mm.
- **When each spool runs out.** From what your logged prints took off a spool over the last 30 days, its panel says when it runs out and how fast it goes; the shopping list says it too, MCP `list_spools` gives it, and Home has a **Runs out soon** tile. Statistics adds the last 30 days day by day, a running total over the period, the last 12 weeks by material, and what filament costs per kg for each material.
- **What a print costs.** A model's page shows the cost of printing it under **Print this model**: the filament its plates need at the matched spools' prices (a material's average price for a spool without one) plus electricity for the slicer's print time, for the plates and printer you choose. Give each printer its power (Printers → Power while printing) and set the electricity price in Filament settings. Statistics has a calculator for prints not in the library, and MCP `estimate_print_cost` does the same.
- **My alerts: more alerts, each person's own way.** Besides spools running low: a spool runs out within a week, a spool is used up, drying is done, a print failed. Under Settings → Authentication → **My alerts**, each person picks which reach them in the bell, by email (their own address) and on Discord (their own webhook), sets quiet hours (email and Discord wait until they end), and can get a weekly digest by email on Monday mornings. Email goes through the library's email server set up under Alerts & webhooks.
- **Spools out and in.** **Export** on the Filament page downloads your spools as a CSV (for a spreadsheet, or to import elsewhere) or JSON. **Import a CSV** brings spools in from FilamentHub's CSV, a spreadsheet or another app: it matches each column to a spool field from its heading (change any that are wrong), shows the first spools and any rows with a problem, makes the places it names, and skips rows imported before.
- **Home Assistant.** Settings → Integrations → **Home Assistant** (admins): with its address and a long-lived access token, JusttPrint keeps one sensor per spool in Home Assistant, `sensor.justtprint_spool_<id>`: grams left, with the material, color, percent, place and when it runs out as attributes, updated after spools change and every hour. Sensors of archived or deleted spools are removed.
- **Sign-in & security** (Settings → Authentication, everyone): turn on **two-factor sign-in** with an authenticator app (with ten recovery codes, each good once), see **where you are signed in** and end any of those sessions or all the others, and make **API keys** for scripts that act as you with a role no higher than yours. Admins see who has two-factor sign-in under Users, can turn it off for someone who lost their phone, and can **require** it for everyone (off unless turned on). `JUSTTPRINT_RESET_TWO_FACTOR=<user name>` turns it off for an account at start, for an admin locked out without phone or recovery codes.
- **SpoolmanDB in the filament catalogue.** Settings → Integrations → **Filament catalogue** (admins) downloads SpoolmanDB, the open filament database Spoolman uses (about 9,000 filaments with spool weights, densities and temperatures), so **Add from catalogue** searches it beside the bundled 3dfilamentprofiles.com catalogue; **Refresh** downloads it again, **Remove** takes it out. Nothing is downloaded unless you ask.

**Fixes:**
- Log Print now fills in the print time for a sliced 3MF with a single plate too; before, only files with several plates got the slicer's estimate.
- The spool table on the Filament page (10.1.0) now has its card background; it was drawn with a color that does not exist.

**Upgrading:** nothing to do. The first start adds the new tables and columns (sessions, API keys, two-factor sign-in, alert choices, a printer's power). Everyone stays signed in: sign-ins from before 10.2 keep working and are ended by **End All Others** or a new password. Two-factor sign-in is off until each person turns it on, and is required only if an admin turns that on (Settings → Authentication → Users); `JUSTTPRINT_RESET_TWO_FACTOR=<user name>` turns it off for an account at start, should an admin be locked out. Units, Home Assistant and SpoolmanDB do nothing until set up.

## [10.1.0] - 2026-10-30

The rest of FilamentHub, part one (docs/plan-10.1.md): what 10.0 started and left half done.

**Changes:**
- **Filaments and brands** (Filament page → Filaments): every filament you have, from the catalogue, Spoolman, FilamentHub or added by hand, with search. Add a spool from one, edit its details (brand, color, temperatures, drying, product page) or delete it; its spools keep their material and color. Add, rename and delete brands; renaming a brand to the name of another merges them. Everyone can look; editors change them.
- **Photos of spools, filaments and prints.** Add a photo to a spool (its panel) or a filament (its form), from the computer or phone or as a link; spool cards and the Filaments list show it. Add photos when you log a print, or later on the print in its history; the model page shows them. Pictures are shrunk before they are sent and kept in `photos/` next to the database.
- **Print time.** Log Print asks how long the print took, filled in from the slicer's estimate for the plates and quantity (change it to the real time). The print history shows it, and Statistics adds the print time, print hours per month and the hours on each printer. MCP `log_print_event` takes `durationMinutes`.
- **The spool list sorts, shows as a table, and keeps views.** Sort spools by grams or percent left, name, material, color, where they are, price or last use; switch between cards and a table whose headings sort; save a filter, search, order and layout as a view to come back to (each person has their own). **How many** in Add spool adds several of the same spool at once.
- **QR labels anyone can scan, and labels for places.** An admin can let anyone who scans a spool label see the spool without signing in (Labels → the checkbox; off unless turned on): its photo, what is left, its color and where it is, never its price, shop or notes, with **Sign in to edit**. Places get labels too: scanning one lists the spools in it. Each label has its own random address, not the spool's number.

**Fixes:**
- Editing a spool no longer clears its photo link, or the second to fourth colors of a multi-color spool brought from FilamentHub or Spoolman.

**Upgrading:** nothing to do. The first start adds the new columns (spool and filament photos, label tokens). Photos are kept in `photos/` next to the database, on the data volume like `versions/`; the database backups do not include them, so back up the data folder to keep them. Labels anyone can scan stay off until an admin ticks the box under Labels.

## [10.0.0] - 2026-10-30

JusttPrint 10 merges FilamentHub into JusttPrint (docs/merge-10.md) and brings the Bento look.

**Changes:**
- **The Bento look.** Light slate and coral instead of graphite and cyan, Plus Jakarta Sans instead of Inter, rounder cards with a soft shadow, and heavier headings (docs/design-bento.md). Light is the default; Settings → Theme still offers Light, Dark (a Bento dark in slate) or Match the system.
- **Filament is back, as a page of spools** (Filament in the sidebar). Add spools from a catalogue of about 27,000 filaments (3dfilamentprofiles.com), by hand, or from a Spoolman export; weigh them on a scale to know what is left, dry them, keep them in places (shelves, dry boxes), archive the used-up ones. On hand shows your grams by color and material, Dryer what is drying. Everyone on the library shares the spools; viewers see them, editors change them.
- **Ready to print.** JusttPrint reads what each 3MF's plates need (colors, materials and grams from a sliced file; colors from an unsliced Bambu Studio or OrcaSlicer project; a MakerWorld print profile when the file says nothing) and checks it against your spools: cards say **Ready to print** or **Need black**, and **Fits my filament** in the filters shows only what you can print now. It reads new and changed files in the background, with a progress bar.
- **Log Print takes filament off your spools.** For one model, Log Print fills in a spool and the grams for each color the ticked plates need (spools loaded in the printer you pick come first); change or add spools as you like. Deleting the logged print puts the grams back. The print history lists the spools used.
- **Filament on Statistics, a currency, and MCP tools for spools.** Statistics shows the filament your logged prints used and what it cost (at each spool's price): per month, and the models, printers and materials that used most. Choose the currency your prices are in under Settings → Printers → Filament settings (admins); prices, the shopping list and what your spools are worth (on the Filament page) show in it. AI apps connected over MCP can list and weigh spools, check whether a model's colors are on hand (`check_model_filament`), ask what can be printed now or on one printer without swapping spools (`what_can_i_print`), see the reorder list and the queue, add to the queue, get the filament statistics, and log a print with the spools it used.
- **Import from FilamentHub** (Settings → Integrations, admins): choose FilamentHub's `filamenthub.db` or one of its backups, see what comes in, and import its spools, filaments, brands, places, weighings, drying, printers with their AMS, logged prints of library models, low-stock rules, webhooks and email and Discord settings. FilamentHub users are matched to accounts or get new ones (with a password an admin sets). Importing again only adds what is new. Projects are not imported yet.
- **Low-stock alerts, a shopping list, webhooks and spool labels.** When a spool falls under a rule (20 % low and 10 % critical out of the box, or your own rules per material under Settings → Printers → Alerts & webhooks), JusttPrint tells you once: a notification, and Discord or email if you set them up. The Filament page's Reorder tile opens a shopping list with where you bought each spool. Webhooks get a signed JSON POST when a spool runs low, a print is logged or models are added. Labels prints QR stickers for your spools (40×30, 50×30 or 40×12 mm); scanning one opens the spool.
- **Home, the library and the model page in the Bento look.** Home is a grid of tiles: your library's figures, what needs you (prints short of filament, maintenance due, nearly empty spools), spools, up next, printing now, new models, this month (prints, how many worked, filament used) and your printers. The library has category tabs with their subcategories, banners for what your spools can print right now and what is new this week, underlined tabs, a Fits my filament switch, and cards with the colors each model needs. A model's page has **Print this model**: pick all plates or one, see the filament check for it and which printers have the colors loaded, and add it to the queue.
- **A real print queue.** Up next keeps the order you set (move items up and down), and each item can be one plate and one printer. Every item says Ready to print or what it needs, counting the filament the prints before it will use; those grams are set aside, so a model's Ready to print in the library counts them too. Start moves an item to Printing now; logging a print finishes one item, and a model with more items stays queued. Home shows what is up next and whether your spools cover it. Queued models are moved into the queue in the order they were added.
- **What is loaded in each printer.** Printers can have AMS units: four slots each (A1–A4, B1–B4…), with the spool loaded in each and the unit's humidity, and a spool on the printer's own holder. Load a slot from the printer's page; a spool loaded somewhere else moves. The Filament page shows what is loaded where, and Ready to print prefers spools in the printer you pick when you log a print.
- **Printers keep their connection details:** connection (Bambu Lab, Moonraker, OctoPrint), serial number, address and access code or API key. The code or key stays on the server; no browser ever gets it back. JusttPrint does not talk to printers yet.
- **Import from Bambu Lab** (admins, on Printers) adds the printers on the Bambu Lab account JusttPrint is signed in with for MakerWorld, each with an AMS, and keeps their names up to date.
- **The database gets JusttPrint 10's tables** for spools, filament brands and profiles, storage locations, weighings, drying, AMS units and slots, low-stock alerts, webhooks, print photos, the spools each print used, what each plate needs, and a print queue with an order; printers and logged prints gain their new details. Models that are Queued go into the new queue, oldest added first.
- The design system's components are shown at `#/design-system`: bento grid and tiles, spool rings, filament color dots, placeholder art for models without a picture, the "Ready to print" badge, the per-color filament check, the browse card, category and sort tabs, a switch, print profile buttons and a picture gallery.

**Removed:**
- The accent colors (Modern Cyan, Purple, Green, Orange, Pink, Dark Minimal) under Settings → Theme. Everyone gets coral.

**Upgrading:** the first start keeps a copy of the library as `justtprint-before-10.0-<date>-<time>.db` in the backups folder (Settings → Backup), which automatic backups never delete; to go back, restore that file under Settings → Backup (as an uploaded backup file). Anyone who never chose a color scheme now sees the light one; Dark is one setting away under Settings → Theme. A saved accent color is ignored. Queued models go into the new print queue, oldest added first. Coming from FilamentHub: run JusttPrint 10, then Settings → Integrations → Import from FilamentHub with FilamentHub's `filamenthub.db` (from its data volume) or a backup ZIP; FilamentHub projects are not imported yet. MCP clients get new filament tools (`list_spools`, `check_model_filament`, `what_can_i_print` and others); nothing to change in their setup.

## [9.7.3] - 2026-10-26

**Fixes:**
- **Generate Tags and Organize no longer fail silently when the AI gives no answer.** Reasoning models such as Puter's default gpt-5-nano can use their whole reply limit thinking and send back no text, most often for models still without a Category (their request also lists every Category to choose from). JusttPrint then returned no tags and no Category without saying why, and Organize left those models in Uncategorized › Other.
  - An empty or cut-off answer is now an error: the Generate Tags review shows it on that model ("The AI ran out of room before it answered…", with the advice to choose a model that answers at once, such as gpt-4o-mini), and Organize's finished notice says how many models the AI could not tag and why. The MCP's `generate_tags` returns the error too.
  - Such an answer is tried once more instead of five times (each try could take a minute, so one model took over two minutes).
  - The whole Puter reply is no longer read as the answer when it has no text: its words became tags (one model was tagged "length" and "max_tokens").
  - Other AI errors (a refused request, a bad answer) also show in the review instead of "No tags generated for this model".

**Upgrading:** a model that got junk tags this way (such as `length`, `max_tokens`) also got "AI Tagged", so Generate Tags skips it: remove those tags and "AI Tagged" (or turn on Allow Re-tagging in Settings → AI Tagging) and generate again.

## [9.7.2] - 2026-10-25

**Fixes:**
- On a card that is both New and Not organized, the file type (3MF) was cut off at the right. The file type now comes first in the badge row, Not organized is a small icon (its meaning in the tooltip), and the Subcategory comes last and ends in "…" when the row is full.

## [9.7.1] - 2026-10-25

**Fixes:**
- **Large multi-part 3MF files open in the 3D preview** instead of "Preview ran out of memory while processing this model". Kits with many parts (placed by their build items) were read into a full XML tree, a JavaScript object for every vertex and triangle, which took more than the preview's 2 GB. Their meshes are now read straight into compact number arrays, and only the small structure (objects, components, placement) is parsed as XML: a 40-part, 6-million-triangle test kit (52 MB) that ran out of memory opens in about 6 seconds.
- The preview's triangle budget (1 million unless `JUSTTPRINT_PREVIEW_3MF_TARGET_TRIANGLES` says otherwise) is for the whole model, shared by its parts: a kit of many parts each just under it was sent whole (that test kit: all 6 million triangles to the browser, now 462,000).

## [9.7.0] - 2026-10-25

**Changes:**
- **Much faster lists, searches and sorts on a large library.** A model's pictures are stored with its other details, and SQLite read through them to reach the title, size, license, date added or rating. On a 2,000-model test library (2.4 GB): a Library page went from 103 ms to under 1 ms, a search across every title from 121 ms to 0.3 ms, a sort by name from 119 ms to 0.3 ms; a bigger library, or one read from a slower disk, gains more.
  - The pictures are now the last column of the models table, so nothing has to be read past them.
  - Whether a model has a picture, and several, is kept in two small columns (updated by the database itself), so the Library, Home's "models without a thumbnail" and Generate Missing Thumbnails no longer read the pictures to find out.
  - An index that held a second copy of every picture is gone: it doubled the space the pictures took and slowed every picture saved.

**Upgrading:** on the first start the JusttPrint backend reorganizes the models table once (about 3 seconds for 2.4 GB on an SSD; a few minutes for a very large library on a slow disk), and logs when it starts and ends. It needs free disk space about the size of the database; without it, it logs so and keeps the old layout (slower, nothing lost), and tries again on the next start. The space the old index used stays inside the database file and is reused by new pictures (the file does not grow until it is used up). Older versions can still open the database.

## [9.6.1] - 2026-10-24

**Fixes:**
- A card showing several models of one folder drew its picture even while the server's bulk thumbnail job had paused the page's renders; it waits for the job now.

**Changes:**
- **Less crowded cards.** **New**, **Not organized** and **Archive** moved off the picture into the badge row under the title, beside the file type, so they no longer slide under Open, ♡ and ⋯ on hover. A card with several pictures shows its count (2/17) once its arrows were used; before that the arrows alone say there are more ("1/…" is gone).

## [9.6.0] - 2026-10-24

**Changes:**
- **The Library loads much faster.** Opening it on a small test library went from 27 MB and 195 requests to under 1 MB and 80 requests; a large library saves far more.
  - A card's other pictures load when you first click its arrows (it shows "1/…" until then), instead of every card downloading all its full-size photos as soon as it appeared.
  - Each model's tags come with the model list, instead of one request per card.
  - The filters, details and shell share the lists they all ask for at once (categories, designers, titles, licenses, tags, settings) instead of asking six to twenty times; a change you make, or one the backend reports, makes them ask again.
- **Smaller downloads:** the JusttPrint backend compresses what it sends (the app's code and styles with Brotli or gzip, answers over 1 KB with gzip), about 70% smaller; this helps most on your own network and on phones (Cloudflare already compressed for visitors through it).
- **The app's code is kept between visits:** its files carry the build in their names, so browsers and Cloudflare keep them for a year and do not ask again on every load; a new release has new names.

## [9.5.3] - 2026-10-24

**Fixes:**
- A long folder name in a model's (or folder's) **Details** ran past the edge of the column and made the whole page scroll sideways; it is cut short with "…" now (the whole path is its tooltip, and the copy button copies it).
- A folder page's **Kit progress** still repeated the model's name before each part ("Freedom Gundam · Plate 2"); it is left out there too, as on model pages.

## [9.5.2] - 2026-10-24

**Changes:**
- **Wide screens are used.** A model's page (and a folder's) grows with the window up to 2000 pixels: on a wide monitor the picture is bigger and the details column wider, instead of everything sitting on the left with an empty strip on the right. Every other page (Home, Queue, Settings, …) sits in the middle of a wide window rather than against the sidebar.

## [9.5.1] - 2026-10-24

**Changes:**
- **History** shows the changes made to a model at once (Edit saving its rating and tags together, for example) as one entry with a line for each, each with its own Put back.
- **Notifications** have **Clear**: it empties your list (for your account, in every browser); newer notifications still come in.
- **Kit progress** lists each part on one line: the name cut short with "…" (the whole name on hover), who printed it on the right; the model's name the parts all start with ("Orbiter - ") is left out.
- On phones, the Library's view buttons (grid, wall, list, folders, details) open under one **View** button beside the tabs, instead of taking a row of their own.

**Fixes:**
- Collection cards were not all the same size when a picture was tall or a description long.
- Statistics called prints logged without a printer "No printer", like a printer's name; it says "Printer not chosen".

## [9.5.0] - 2026-10-24

**Changes:**
- **Simpler settings forms: the usual choices first, the rest under Advanced.**
  - **Settings → AI:** the service, its sign-in or key, and the model (with a shorter introduction). A local server's address shows with them; the endpoint of a cloud service, how many tags, detail, folder levels, merging, categories, re-tagging, concurrent requests and the prompt are under **Advanced**.
  - **Settings → Backup:** automatic backups (on or off, how often, how many to keep, Back Up Now and the backups made). The backup folder is under **Backup folder**; earlier versions of files, downloading or restoring the database and exporting or importing the library are under **Advanced**.
  - **Settings → Scanning → STL Home:** your library folders and watching them; the full-scan schedule, excluded folders and Designer and Title from folder names are under **Advanced**. The warning banner is gone.
- Labels lost their last trailing colons (API Key).

## [9.4.0] - 2026-10-24

**Changes:**
- **AI Tagging starts tagging.** The sidebar's **AI Tagging** (and the Tags page's button) opens a short dialog: tag the models without tags, the models the Library shows, or the chosen models, with how many each is, then **Tag**. The run and its review work as **Generate Tags** in a model's menu. **AI settings** is a button in it; without an AI service set up, the settings open as before.
- **Categories:** Categorize Library is one line with its button ("13 models without a Subcategory yet"); its choices (use the AI, sort every model again) are under **Options**. Categories and Subcategories without models are hidden; **Show empty ones** lists them all.
- **Duplicates:** the choices are pills (Look for: Identical files, Same geometry, Same shape; In: the whole library or the Library's current filter), the folder to keep copies in sits beside them, and **Easy** and **Clear** are now **Select the extra copies** and **Unselect all**. A shorter introduction, no icon in the title.
- **Folder pages** look like model pages: the header with the folder's name, designer, category, files and size, and **Open All in Slicer**, **Assembly View**, **Add to Collection** and **Show in Library** beside it; the files as rows; **Details** with empty fields hidden and the folder shortened, with a button to copy its full path. The breadcrumb shows the folders above it.
- **Log Print** puts When and Outcome, and Quantity and Printer, side by side, shows a kit's plates as chips with **All** and **None**, and folds **Spare parts used** away until opened.
- Upload and Add Links label their fields in plain words instead of small capitals.

**Fixes:**
- Home's "Last printed" line ran over the counters on tablets; it is cut short with "…" now.
- The Library's filter bar (9.3) counted a Category's models twice.

## [9.3.0] - 2026-10-24

**Changes:**
- **A filter bar in the Library.** Under the tabs: **Sort**, **Designer**, **Category**, **Tags**, **Rating** and **File type**, each a button that opens a short list with how many models each choice has (and a search box when the list is long). A set filter shows its value on its button (Designer: M Armory) with × to take it off; Tags takes several, with Any of them / All of them. **All filters** opens the full panel as before (search logic, license, title, invert).
- **Choosing models without Edit mode.** Each card has a checkbox on hover: tick it to choose the model, tick more for Multi-edit. The header's **Edit** is now **Select** (for touch screens, where there is no hover), and while choosing it shows how many are chosen, **Select all** and **Done**. The details' × also stops choosing.
- **The details column only when something is open in it.** With nothing chosen the grid uses the whole width (no "No model selected" column); clicking a model opens its details on the right, and × closes them.
- **A tidier Library on phones.** The title, count and the Upload, Add Links and Select buttons (as icons) share one row, the filter bar is one line that scrolls sideways, and cards show only "…" (and the heart of a favorite) over their picture.

**Fixes:**
- **Save Search** in the filter strip was a full-width bar; it is a link like **Clear All Filters**. The strip says "Showing 1 model" (not "1 models").

## [9.2.0] - 2026-10-24

**Changes:**
- **Upload works without setting anything up.** With no Upload folder chosen, uploads and downloads from links go to an `Uploads` folder inside your first library (STL Home) folder, made when first needed, and **Organize** sorts them from there. Before, Upload and Organize stopped with "Choose the Upload folder first". Choosing a folder in **Settings → Scanning → Organize** (or `JUSTTPRINT_UPLOAD_FOLDER`) works as before; the field shows the default when empty.
- **Automatic backups are on by default:** daily, keeping the newest 7, in `backups/` on the data volume. Switch them off in **Settings → Backup** (or `JUSTTPRINT_AUTO_BACKUP=false`).
- **A tidier sidebar.** Pages come first (Home, Library, Collections, Categories; Printing; Manage, now with History), then **Tools** (Organize, Scan Library, AI Tagging), which run something instead of opening a page. **Settings** and **Help** are pinned at the bottom, always in view, above a slimmer Library Storage line; the rows are a little shorter, so everything fits on a laptop screen.
- **Settings → General is gone:** its one setting, the largest file a scan adds, is now **Settings → Scanning → File Size**, without the warning banner.
- The model page's breadcrumb shows the folders the model is in below the library folder (Library / Toys / Robots), each one a link that shows that folder.

**Fixes:**
- Settings → Appearance still had colons after its labels; the thumbnail colors are now under a **Thumbnails** heading.
- Log Print showed an empty box under Parts used before any part was added.

**Upgrading:** automatic backups start on their own unless you switched them off before; they need a little space on the data volume (each one is the size of the database). If your library folder already has a folder named `Uploads` and no Upload folder is chosen, its models now show as Not organized: choose another Upload folder in **Settings → Scanning → Organize** if that is not what you want.

## [9.1.0] - 2026-10-23

**Changes:**
- **A tidier model page.** The header holds the name, the designer, Category › Subcategory, format and size, and the actions in one row: **Open in Slicer**, **Log Print**, **Edit**, ♡ and **More** (Upload Files, Upload New Version, Download, Add to Collection, and All Actions for the rest of the model's menu). The model's **Files** are compact rows (3D, Open, Download) instead of large cards, and the second file list on the right is gone. The right column is **Details** (empty fields hidden; the folder shortened, with a button to copy its full path), kit progress, **Print History** and **Notes**. The breadcrumb no longer repeats the name. The details sidebar is unchanged.
- **A modern Edit dialog.** Wider, in three sections (Basics, Organize, About) with the fields in two columns (one on a phone). Tags are chips: type and press Enter or a comma, with suggestions from your library's tags; × or Backspace takes one off. The rating is five stars. A changed field gets a dot, and the footer (always in view) counts the changes; Save is off until something changes, and Ctrl/⌘ Enter saves. Closing with unsaved changes asks first. A model from MakerWorld, Printables or Thingiverse has its site's details on a tab of their own, and a link in Source opens from the dialog.
- **A tidier Library.** The header is two rows: **Library** with the model count, then **Filter** and **Edit** on the right; under it the tabs (All, Printed, Unprinted, Queue, Favorites) with the view buttons on the right, so nothing wraps onto a third line. Upload and Add Links left the Library's toolbar on computers (they are in the top bar's **Add New Model**); phones keep them there. Pictures fill the cards instead of sitting between dark bars, a card's picture count (1/16) shows on hover, and the picture wall shows "Not printed" only on hover (Printed, Queued and Printing still show). The list view's folder column shows the folder's name (the whole path on hover). The Filter panel's labels are plain ("Designer", not "Select Designer:") and its fields all as wide as the panel.
- **A cleaner Settings page.** Each group in the list has an icon, and the group's panel says once what it holds (no group name, form name and description stacked on top of each other); a group with several forms has its tabs with a line under them. Short values (sizes, counts, minutes) have short boxes, the forms keep a readable width, Save is the highlighted button, labels have no trailing colons, and cautions are a calm amber note instead of a red bar. A form only lights up when a link elsewhere opens it (such as Open MakerWorld Settings), not on every tab click.

**Fixes:**
- Settings → Scanning → File Types still described "models inside ZIP files" (gone since 8.6), and Settings → AI said the Puter sign-in is kept in this browser (it is kept for your account since 8.8).
- Two hints in the Library (the empty sidebar and Edit mode) still spoke of making groups, which 9.0 removed; they speak of merging now.

## [9.0.0] - 2026-10-23

**Changes:**
- **Groups are gone; Merge takes their place.** Create Group, Add to group, the group editor, group cards and group pages are removed. **Merge…** at the top of Multi-edit merges the chosen models into one of them (pick the main model): the library shows one card, the main model's page lists every merged model (3D view, Open, Download), and deleting it deletes them too. A merged model's page says what it is merged into, with **Un-merge**. This is the 8.9 **Make Parts of One Model**, renamed (its Parts section is gone from Multi-edit).
- **Collections in Multi-edit:** a new **Collections** section adds every chosen model (the chosen groups' models too) to a collection: pick one from the list, or click ＋ to make a new collection, named as you type, with them in it. A line says how many were added. **Manage Collections…** opens the full dialog, where you can also take them out of collections. Smart collections are not listed (their search fills them).

**Upgrading:** take a backup first (**Settings → Backup**). On the first start each group becomes one merged model: its first model by name is the main one, every other model of the group (and of the groups inside it) is merged into it, and the main model takes the group's name as its Title and the group's description when it has none. A model already merged into another stays there. Then the groups are deleted and the models' Parent Model is cleared (8.x can still open the database, without the groups). No files change. Un-merge any model you want back on its own. Reload open browser tabs.

## [8.10.0] - 2026-10-23

**Changes:**
- **A downloaded model is one model in the library:** when Add Links, **Download to Library…** or a MakerWorld download saves several files for one model (STL parts, a 3MF per print profile, G-code), the main file (the print profile's 3MF, else the only 3MF, else the first file) is the model and the other files are its parts: listed on its page, with no card of their own. Downloading more of the same model later adds to its parts.

**Upgrading:** nothing to do. Models downloaded before this version keep a card per file: to make them one, choose a model's files in Multi-edit and use **Make Parts of One Model**.

## [8.9.0] - 2026-10-22

**Changes:**
- **Files uploaded on a model's page are part of that model:** a model file (STL, 3MF, …) added with **Upload** on a model's page, or dropped on it, no longer becomes a model of its own with its own card in the library. It is listed with the model's files on its page (3D view, Open, Download), search, filters, Home and the counts leave it out, and deleting the model takes it along. If the model is deleted some other way, its parts become models of their own again.
- **Make Parts of One Model** (Multi-edit, under **Parts**): choose two or more models, pick the one they belong to, and the others become its parts, also when they are in another folder (its page lists them). A part's page says it is one and has **Make It a Model of Its Own**.

**Upgrading:** nothing to do. Files uploaded on a model's page before this version stay models of their own: to make them parts, choose them and their model in Multi-edit and use **Make Parts of One Model**.

## [8.8.0] - 2026-10-22

**Changes:**
- **The Puter sign-in follows your account:** signing in to Puter under **Settings → AI Tagging** is kept for your JusttPrint account on the server, not only in that browser, so your phone and other computers are signed in too once their page loads. **Sign Out** signs out everywhere. Guests keep theirs in their browser, as before.

**Upgrading:** nothing to do. A browser that was already signed in to Puter hands its sign-in to your account the next time it opens JusttPrint; then reload JusttPrint on your other devices.

## [8.7.0] - 2026-10-22

**Changes:**
- **Undo for the Edit dialog:** a save in the Edit dialog can be undone as one edit, from the Undo notice or with Ctrl/Cmd+Z: the name (the file is renamed back), designer, source, title, license, notes, description and rating go back, tags lose only what that save changed, the Category and Subcategory go back to the place it had (an AI or site place stays one, so later sorts still treat it as before), and the MakerWorld, Printables or Thingiverse details go back to what they were. If someone else changed a field since, you are asked whose value stays.

**Fixes:**
- **Puter with Claude models:** an answer that came in parts (as Claude models answer through Puter) was passed on as raw JSON, so AI Tagging and Categories found no tags or category in it. Its text is now read.

## [8.6.1] - 2026-10-22

**Fixes:**
- **End-to-end tests:** the details panel, phone and 3D preview Studio checks now pick a model file, not an archive (the library's card order can put `pack.zip` first, and archives have no Open in Slicer or 3D preview).

**Upgrading:** no changes needed.

## [8.6.0] - 2026-10-22

**Changes:**
- **Every archive is one model.** A ZIP, RAR or 7Z file, uploaded or found by a scan, is added to the library as one model, the archive itself: it is never opened, so nothing is listed from inside it, and the Max File Size does not apply to it. Its card shows a ZIP, RAR or 7Z tile (or its folder's cover); double-clicking it says it has no 3D preview, Open in Slicer is left out, and it can be renamed like any model file. The file type filter has **Archive (ZIP, RAR, 7Z)**.
- **The ZIP setting is gone:** **Enable ZIP Archive Support** (Settings → Scanning → File Types), `JUSTTPRINT_ENABLE_ZIP` and the Unraid template's **Scan ZIP Files** are removed, and so is **Include Zipped Models** on the Duplicates page. Archives are always scanned.

**Upgrading:** models listed from inside ZIP files (`pack.zip::part.stl`) are removed by the next scan of their folder, and each ZIP becomes one model in their place; tags, notes and print history on those inside models are not carried over. Remove `JUSTTPRINT_ENABLE_ZIP` from your container settings if you set it (it is ignored). Reload open browser tabs.

## [8.5.0] - 2026-10-21

**Changes:**
- **Add New Model in the top bar:** the top bar's **Add Links** button is now **Add New Model**, a menu with **Upload** and **Add Links** (editors and admins; left out on phones, where both are in the library's toolbar).

## [8.4.0] - 2026-10-21

**Changes:**
- **Every upload and every download goes to the Upload folder.** The Upload dialog, Add Links and a model's MakerWorld, Printables and Thingiverse downloads have no folder to choose any more: their files go to the Upload folder (each upload or model in a folder of its own), ready for **Organize**. Without an Upload folder they open **Settings → Scanning → Organize** to set it first. MCP's `import_model_links` downloads there too (`download: true`; a `downloadFolder` still means download). Pictures and documents added on a model's page, and **New Version**, still go into that model's folder.
- **ZIP, RAR and 7Z files are uploaded**, kept as they are (never unpacked): a ZIP's models are listed from inside it when ZIP scanning is on; the upload summary counts the rest as "kept". **Organize** moves an archive lying alone in the Upload folder like a model, in a folder of its own.
- **Upload on every model.** A model's page and the details sidebar have an **Upload** button (drop files on the page too) that adds any files to the model, sorted into its folder: pictures, videos and documents into their folders, model files beside the model's files (more files of this model), anything else into a new `other` folder, listed under **Other Files** (download only; scans skip it). A model without a folder of its own gets one first, after asking (as Tidy Into Model Folders does for that one model).
- **Docker:** `JUSTTPRINT_UPLOAD_FOLDER` (the Upload folder, made if missing) and `JUSTTPRINT_ORGANIZE_DESTINATION` set them from Docker Compose or the Unraid template, on every start; Settings → Organize then shows them as set by Docker.

**Upgrading:** an `other` folder inside a model folder is now that model's other files: scans skip it, so model files kept in one stop being listed as models. Set the Upload folder if you have not (Settings → Scanning → Organize, or `JUSTTPRINT_UPLOAD_FOLDER`): until then Upload and Add Links ask for it. Reload open browser tabs.

## [8.3.0] - 2026-10-20

**Changes:**
- **Delete the chosen models in Multi-edit.** In Edit mode, choose models (or groups) and use **Delete** at the bottom of the Multi-edit panel, after a confirmation that lists them:
  - **Delete from Library**: the models leave the library (their tags, notes and history with them) and their files are kept, moved to a `.JusttPrint Trash` folder at the top of their library folder, keeping their path inside it. No scan looks in it, so they do not come back; move one out by hand and scan to bring it back.
  - **Delete from Disk**: the files are deleted for good (admins, and the editors an admin allows).
  - A model folder whose models are all chosen goes as a whole, with its pictures and documents; a model inside a ZIP takes its whole ZIP; a link-only model just leaves the library.

## [8.2.0] - 2026-10-19

**Changes:**
- **Unpacking archives is removed.** Uploaded ZIP, RAR and 7Z files are no longer unpacked; the folder page's **Unpack Archives**, the **Unpack uploaded ZIP, RAR and 7Z files** setting (Settings → Scanning → File Types) and Organize's **Include ZIP files** step are gone. A ZIP is kept as it is: uploads take it when ZIP scanning is on (its models are listed from inside it, as before 7.28), and Organize moves it with its model folder, or gives a ZIP lying alone in the scanned directory a folder of its own. RAR and 7Z files are no longer accepted as uploads, and Organize leaves them where they are. **Tidy into model folders** still puts loose pictures and documents in place.
- **Docker image:** `bsdtar` (libarchive-tools) is no longer installed.

**Upgrading:** no changes needed. Folders unpacked by 7.28–8.1 stay as they are, and their `archives/` folders are still left out of scans.

## [8.1.0] - 2026-10-19

**Changes:**
- **One Organize, in one click.** **Organize** in the sidebar runs at once (no page): it takes every model in the scanned directory (the Upload folder) to `Destination/Category/Subcategory/Title/`, **names its files after its Title** (keeping the extension: `Articulated Dragon.3mf`, `… (2).3mf` when two share it), in this order: unpacks its archives and puts its pictures and documents in place, AI-tags it (applying the tags; the AI's category comes with them), chooses its category (the site's, the AI's, else the words in its names and tags), then moves it and renames its files. Editors can run it. It replaces the Organize Library page and Tidy Into Model Folders, and is what **Organize** in the Not organized view and on Home does too.
- **Its settings are in Settings → Scanning → Organize** (was Upload Folder): the scanned directory, the destination (empty: the first STL Home folder), the folder levels above each model's Title folder (Category / Subcategory unless changed; Designer and License too), and its steps, each on unless turned off: Include ZIP files, Tidy into model folders, Generate tags, Apply the suggested tags (off: they open for review). Without its folders, Organize opens these settings.
- **A Title is a name, not a file:** a 3MF's title ending in `.3mf` (or `.stl`, …) is read without it, and the Titles already in the library lose it once.

**Fixes:**
- A model folder for a name with nothing usable in it (`???`) is called "Model", not "MakerWorld model"; a missing folder level is named after the level ("No License").

**Upgrading:** no changes needed. Open **Settings → Scanning → Organize** once to check the scanned directory (`/upload`) and the destination (`/mnt/user`). The Organize Library page and its saved folder levels are gone.

## [8.0.0] - 2026-10-19

**Breaking changes:**
- **Title replaces Parent Model.** A model has a **Title**: the name its card, its page, Home and the Queue show instead of the file's name (hover over a card's name for the file's). A 3MF's `Title` fills it when the model is added or with Pull 3MF Metadata (**Settings → Scanning → File Types → 3MF Metadata → Title**); you change it in the details, Edit and Multi-edit. Search, the **Title** filter and sort (and `title:` in the search box; `parent:` still works), the list view's **Title** column, Organize Library's **Title** folder level, the Metadata Manager, Library Stats, History and the STL Home option that fills a field from a folder name all use the Title now. **Parent Model is gone**: it is no longer shown, filtered on or edited anywhere.
- **Groups have their own names.** A group is made with **Create Group** (Multi-edit) and keeps its name and models as before, but models are no longer grouped because they share a name, and a Title never puts a model in a group.
- **MCP:** `update_model` and `update_models_batch` take `title`, `list_titles` replaces `list_parent_models`, and `rename_metadata`/`delete_metadata` take the type `title`. The old names (`parentModel`, `list_parent_models`) still work and mean the Title.

**Upgrading:** take a backup first (**Settings → Backup**). On the first start every model's Parent Model is copied to its Title (once), and the settings that named Parent Model (the 3MF checkbox, Organize Library's folder levels) name Title. Saved searches and smart collections that filter on Parent Model now filter on the Title. Your groups stay as they are. The database keeps the old column, so 7.x can still open it, but Titles set in 8.0 do not show there. Reload open browser tabs, and reconnect MCP clients.

## [7.30.0] - 2026-10-18

**Changes:**
- **MCP: categories, renaming and site details.** New tools: `list_categories` (the Categories and Subcategories with their model counts), `set_model_category` (one model or several; a Subcategory, a Category, or empty to clear), `categorize_library` and `get_categorize_status` (Categorize Library, optionally waiting for it; the AI step works with every AI service except Puter.com, which needs a browser), `rename_model` (the model and its file, and its own model folder), `get_site_details` and `update_site_details` (what a model shows of its MakerWorld, Printables or Thingiverse details, or `reset`). Changes made through them show on the History page, by MCP.
- **The list pages have one width:** History, Tags, Categories, Queue and Printers are as wide as Home, Collections, Statistics and Duplicates (they were 960–1280 pixels, leaving much of a wide screen empty). Organize, Settings and Help keep their narrower reading width.

**Upgrading:** no changes needed. MCP clients see the new tools once they reconnect.

## [7.29.4] - 2026-10-18

**Fixes:**
- **Settings forms had buttons that did nothing:** inside the Settings page, the forms' **Close** and **Cancel** only reopened them (Sharing, Integrations and Authentication showed a Close that seemed dead). They are gone there; the same forms opened as pop-ups keep them. A form left without buttons (Share Links) shows none.
- **Phones:** the search box says **Search…** (the long text showed as "Search moc"); on the Organize page a folder layer's choice, and on Duplicates the preferred directory, get the full width, their buttons below them (they were cut to "Parent Mo…" and "Folder whos…").

## [7.29.3] - 2026-10-18

**Fixes:**
- **Old files after an update behind Cloudflare (or another caching proxy):** Cloudflare's Browser Cache TTL tells browsers to keep files for hours, overriding JusttPrint's "check for a new copy", so after an update a browser could go on using the previous app.css and app.js (the Organize page still looked squeezed after 7.29.2). The app's script and the files it loads now have a fingerprint in their names (`app-<fingerprint>.js`), and the page links app.css with the version (`app.css?v=7.29.3-…`), so every update loads its own files.

**Upgrading:** reload open browser tabs after the update. Once is enough: from then on updates load their own files.

## [7.29.2] - 2026-10-18

**Fixes:**
- **Organize page squeezed (7.29.0):** the Organize Library page was laid out in a narrow row, its title, form and Tidy Into Model Folders side by side. The Organize Uploads panel added in 7.29.0 used the same style name as the page. The page is one column again.

## [7.29.1] - 2026-10-18

**Fixes:**
- **Tests on GitHub:** the check that a model's page shows the groups it is in waits for that line (it loads after the page, and GitHub's slower test machines read it too early). The app is not affected.

## [7.29.0] - 2026-10-18

**Changes:**
- **Upload folder and Organize:** an admin chooses an **Upload folder** under **Settings â Scanning â Upload Folder**. Uploads go there first (the Upload dialog starts there; another folder can still be chosen), and its models show in the library at once with a **Not organized** badge. **Not organized** in the Library's header shows just them, and Home's **Needs attention** lists them. **Organize** (there and on Home) puts each one where it belongs: every folder in the Upload folder is one model, and a model file or archive on its own gets a folder; its archives are unpacked and its pictures and documents put in place; it gets a Category and Subcategory (the site's, else the AI's when an AI service is set up, else from the words in its names, else Uncategorized âº Other); it moves to `Organize into/Category/Subcategory/Model name/` (`Name (2)` when taken) with its tags, notes, history and pictures; and the AI tags its models, applied at once. **Organize into** is set on the same page (empty: the first STL Home folder). The Upload folder is scanned and watched with STL Home. A notice shows the progress (with **Stop**) and a notification what moved; what could not be organized stays and is listed.
- A model folder moved or renamed now takes the model folders inside it along (their pictures, cover and links).

**Upgrading:** no changes needed. Nothing changes until an admin chooses an Upload folder.

## [7.28.1] - 2026-10-15

**Fixes:**
- **Tests on GitHub:** the test machines install `bsdtar`, which the archive-unpacking checks need (7.28.0 failed them there; the app and the Docker image were not affected). The README says that running without Docker needs `bsdtar` for unpacking.

## [7.28.0] - 2026-10-15

**Changes:**
- **Archives are unpacked and kept together:** an uploaded ZIP, RAR or 7Z is unpacked into the model's folder, each archive into a folder of its own named after it (`arm.zip` â `arm/`, `back+pack.zip` â `back pack/`), archives inside archives too (up to 4 levels); the originals are kept in `archives/`, which scans skip. Loose pictures and PDFs become the model's Pictures (the first is the cover) and Documents. A folder's page lists the archives in it with **Unpack Archives**, for archives already in the library. Models found inside a ZIP before keep their tags, notes and history at their unpacked paths. On by default; **Settings â Scanning â File Types â Unpack uploaded ZIP, RAR and 7Z files** turns it off. Uploads take `.rar` and `.7z` files while it is on.
- Safety: nothing is unpacked outside the folder (no absolute paths, no `..`, links removed), an archive that would take more than the free space or 20 GB (or more than 50,000 files) is refused, password-protected and damaged archives are listed and left as they are, and a whole STL Home folder is never turned into one model.
- **Docker image:** `bsdtar` (libarchive-tools), which reads ZIP, 7Z and RAR 4 and 5.

**Upgrading:** no changes needed. Docker: pull the new image (it brings `bsdtar`); running from source, install libarchive (`bsdtar`; built into macOS) for unpacking. Reload open browser tabs after the update.

## [7.27.2] - 2026-10-15

**Fixes:**
- **ZIP files larger than the Max File Size were skipped whole:** a 115 MB ZIP of small parts never reached the library (the limit, 50 MB unless changed in Settings â General â Performance, was applied to the archive). The limit now applies to each model inside a ZIP. ZIPs skipped before are added at the next scan (Scan Library, or the hourly one).
- **Earlier file versions** saved in the same millisecond got the same file name, so one replaced the other (and keeping only the last few could delete a file another version still used). Each kept file has a name of its own now.
- **Manage Thumbnails** in Firefox drew each row of pictures over the one above (only a strip of each showed): the rows now take their pictures' height in every browser.
- **Upload's summary** names the files that did not become models and why (larger than the Max File Size; a ZIP with no model files inside), and counts a ZIP as in the library when its models are. It no longer warns that a large ZIP is over the scan limit.

## [7.27.1] - 2026-10-14

**Fixes:**
- **Opening a model is faster:** the model page and the details panel show the details first and load the model's pictures after (a model from MakerWorld can carry megabytes of plate previews, and a model in a folder of its own sent them twice). The gallery shows the small picture it already has until the full ones come. With 1.4 MB of pictures the page appeared in 0.17 s instead of 0.47 s on a slow network and CPU.

## [7.27.0] - 2026-10-14

**Changes:**
- **MCP: a model folder's media.** New tools `get_model_media`, `add_model_media` (from an https link, or the file's contents as base64 with a name; into `image/`, `video/` or `document/` by extension), `set_model_cover`, `remove_model_media` (to the Trash) and `add_model_youtube`.
- **Upload New Version** asks whether to make a new picture from the new file (a 3MF's own previews, else a render); the earlier pictures stay as extra pictures. **Settings â Backup** shows the space earlier versions take, and **Keep â¦ of each model** (all, or the last 1, 3, 5 or 10) deletes older ones, now and after each new version.
- **History** also lists changes to a folder's notes and to the site details changed in the Edit dialog (title, description, designer, license, categories, tags, print profile names), each with **Put back**.
- **Log Print** for a 3MF with several plates lists them: a Printed print ticks only the plates chosen in the model's kit, and the print's notes say which ("Plates: Legs, Head").
- **Folders as models** shows a folder's kit progress ("3 of 12 printed") in the list view and the picture view too, not only on the grid's cards.
- **The model page** edits in place: the print status is a menu, tags can be removed (Ã) and added (with the library's tags offered, and Undo), and each print in Print History can be deleted.
- MakerWorld guides, parts lists, other files and video files checked with real models: they are saved into the model's folder by kind (PDFs into `document/`, MP4s into `video/`, guide pictures into `image/`), also with non-Latin names.

**Fixes:**
- A title changed in the Edit dialog named downloaded print profiles, but the next start renamed them back after the site's title; they keep the edited title now.
- The **Undo** notice showed only a stretched **Undo** button: an old site-wide button style hid its text.
- 7.26.0 was released while its end-to-end tests stopped partway (the Scan Library check was blocked by a "Thumbnail generation finished" message) and was not pushed to Docker Hub. The check now answers such messages, scans an STL Home outside the app and waits for the new model's picture; 7.27.0 brings the 7.26 changes to Docker Hub.

## [7.26.0] - 2026-10-14

**Changes:**
- **Scan Library says what it is doing:** the Scan Library buttons (sidebar and Home) spin and say **Scanningâ¦** while a scan runs (and cannot start a second one), and a notice at the bottom shows the progress, then **Scan finished: 3 new models** with **Show Them**, or **no new models**. It replaces the pop-up that only came when models were new.
- **Puter no longer keeps the AI waiting:** the Categories page asks you to sign in to Puter in this browser before it offers the AI step; a Puter request whose sign-in is not finished within 2 minutes ends with "Not signed in to Puter", and one whose JusttPrint page was closed ends at once. Those are not retried, and Categorize Library and AI Tagging stop at the first with the reason, instead of waiting minutes for every model.

**Fixes:**
- **MakerWorld collection links** in Add Links listed nothing: MakerWorld's collection list is at another address than the one used. Checked with a public collection (63 models); the list is named after the collection and its maker ("Collection "Parametric" by SemiAmateur"), and a collection that is not there says so.

## [7.25.0] - 2026-10-14

**Changes:**
- **No Terms of Service to accept:** the license dialog that had to be accepted before JusttPrint would open is gone; a first visit goes straight to the welcome. JusttPrint is still MIT-licensed (`LICENSE.txt`), and **About** shows the license under **License** (it said Terms of Service). The saved acceptance (`tosAcceptedDate`) is no longer used.

## [7.24.3] - 2026-10-14

**Fixes:**
- **Terms of Service in Firefox:** **I Decline** and **I Accept** were still out of view, so there was no way in. The dialog's own layout now wins over the general dialog frame (whose padding and height limit pushed the button row out), the license scrolls between the header and the buttons, and should a browser still not shrink it, the dialog scrolls with the button row stuck to its bottom edge.
- **Terms of Service** title is plain text in the accent color (it could show as a blank colored box).

## [7.24.2] - 2026-10-14

**Changes:**
- **Terms of Service:** "By using this software, you agree to abide by the terms of this license." is now in the button row, just before **I Decline** and **I Accept** (above them on a narrow window), so it is always in view next to them while the license scrolls.

## [7.24.1] - 2026-10-13

**Fixes:**
- **Terms of Service:** on a window shorter than the dialog, **I Accept** and **I Decline** were cut off below the license, so there was no way to accept it and get in. The license now scrolls and the buttons always stay in view.
- **Choose your model folders** also lists `/mnt/user` itself, not only the folders in it. When one share is mounted at `/mnt/user` (host `/mnt/user/models`, container `/mnt/user`), it was offered only folder by folder; now the share can be ticked as a whole.
- **Unraid template:** the **Unraid Shares** path says to change both the host and the container path to use one share only (for example `/mnt/user/models` for both), so files keep their real paths.

## [7.24.0] - 2026-10-13

**Changes:**
- **Moved files keep their details:** a file moved outside JusttPrint, to another folder or share, or with its folder renamed, keeps its model: tags, notes, print history, collections, groups, kits and versions. A scan that finds a file not in the library first looks for a model whose file is gone with the same name and size (the one whose path ends the same way, when there are several) and moves it to the new path. Models whose files are gone are now dropped after the scan has added its files, and the folder watcher adds the files of every changed folder before dropping any, so a move from one folder to another is caught whichever is scanned first. A renamed file (another name) is still a new model.
- **A missing STL Home folder keeps its models:** when a whole STL Home folder is not there (a share not mounted, a container path changed), its models are kept and the log says so, instead of being dropped; they are relinked when their files turn up in another folder. Files gone from a folder that is there are dropped as before. Scan Library, the scheduled scan and the folder watcher add every folder's files before dropping any.
- **Docker image:** the Unraid WebUI link and icon as labels (`net.unraid.docker.webui`, `net.unraid.docker.icon`) and the usual image labels; the data folder `/root/.config/justtprint` is a declared volume; Chromium's path and `NODE_ENV` are set by the entrypoint instead of the image's environment. Unraid's Docker Hub search under Apps now shows the data folder and fewer internal settings.
- **Community Applications:** `ca_profile.xml` for submitting the template to Unraid's Community Applications.

**Upgrade notes:**
- An Unraid container still on the old **Models** mapping (`/mnt/models`) can now move to **Unraid Shares** without losing anything. 1. In Unraid, edit the container: remove the **Models** path and add the path `/mnt/user` â `/mnt/user` (or update from the template), then **Apply**. JusttPrint keeps the models of the STL Home folder that is no longer there. 2. In JusttPrint, **Settings â Scanning â STL Home**: remove `/mnt/models`, add the same folder under its new path (for example `/mnt/user/models`) and **Save**. The scan moves each model to its new path with its details. This replaces the 7.23.0 advice to keep the old mapping.

**Fixes:**
- **Needs attention** is left out while the library has no models (it said "All caught up").

## [7.23.0] - 2026-10-13

**Changes:**
- **Choose your model folders:** while no STL Home folder is set, an admin is asked after logging in (after the welcome on a first run) which folders hold the models. It suggests the folders mounted into the container (on Unraid, the shares in `/mnt/user`), adds others with Choose Folder, and scans them right away. **Not now** puts it off; **Scan Library** (sidebar, or Home's empty library) opens it again.
- **`STL_HOME` follows changes:** the first start still fills the STL Home list; after that, folders added to `STL_HOME` are added and folders taken out of it are removed on the next start, while folders chosen in the web UI stay. Before, `STL_HOME` was only read while the list was empty.
- **Unraid template:** **Unraid Shares** maps `/mnt/user` at the same path, read and write, instead of one models folder at `/mnt/models`; the folders are chosen in the web UI. **STL Home** moved under Show more settings and is empty. README: how to add the template, a warning against installing from the Docker Hub search under Apps, and a `wget` fallback.
- Unraid's own shares (`appdata`, `system`, `domains`, `isos`) are never offered in Choose Folder or scanned, and neither is JusttPrint's data folder when it is reached through another path (`/mnt/user/appdata/justtprint`).

**Fixes:**
- **Choose Folder** chooses the path typed into it, also when Go was not pressed or the first folder was still loading (it chose the folder shown instead), and says why when that path cannot be used.

**Upgrade notes:**
- Existing Unraid containers keep their **Models** path and nothing changes. Keep it for the folders already in the library: moving them to `/mnt/user/...` paths would add every model again under its new path, without its tags, notes and print history. To add more folders, add the path `/mnt/user` â `/mnt/user` next to it and choose them under **Settings â Scanning â STL Home**.
- With `STL_HOME` set, the first start of 7.23.0 only records its value; changes to it apply from the next start on.

## [7.22.1] - 2026-10-12

**Changes:**
- **Unraid template** ([unraid/justtprint.xml](unraid/justtprint.xml)): add `https://github.com/ngolston/JusttPrint` under Docker â Template Repositories, then Add Container â JusttPrint. App Data in `/mnt/user/appdata/justtprint`, the models share read-only at `/mnt/models`, PUID 99 and PGID 100, the WebUI link, and the other settings under Show more settings. README: a new **Unraid** section.

## [7.22.0] - 2026-10-12

**Changes:**
- **Home** has four new sections:
  - **Continue your kits:** kits with some parts printed and some not, the last ticked first, each with its progress bar; a click opens its page. With **Folders as models** on, a folder of two files or more is one kit; otherwise 3MF projects with several plates are.
  - **Needs attention** (editors and admins): automatic backups that failed or are late (admins), printers with maintenance due, sets of identical files, and models without a category, tags, a license or a thumbnail. Each opens where it is fixed: the library showing just those models, the Duplicates page, Printers, Backup settings, or Generate Missing Thumbnails. "All caught up" when nothing is left.
  - **Favorites** and **Collections** (the most recently changed), as cards with **View all**.
  - **Browse by category:** the Categories your models are in, the fullest first, with how many models each has.
  - Each is left out when it has nothing to show.

**Fixes:**
- The tag filter's **None** finds the models without tags (it found nothing), and its chip says "No tags".

## [7.21.0] - 2026-10-12

**Changes:**
- **Groups:**
  - Models kept together under a name show as one **stacked card**, with its Subcategory and how many of its models are printed. It no longer opens up in the grid; a click opens the **group's page**.
  - **Group page**, laid out like a model page: the pictures of all its models, its **Description** (editors write it in place), the **groups inside it**, and its models with their print status. On the right: **Open All in Slicer**, **Log Print** for all of them, **Rename**, **Ungroup**, and the group's totals, tags, Category and Subcategory.
  - **Groups inside groups:** **Choose** models on a group's page to **Create Group Inside**, move them into a group inside it, or take them out.
  - **Breadcrumbs:** a group's page and its models' pages show where they are (Library / Robot / Arms / Gear).
  - A group's name is its models' **Parent Model**: models that share one are a group, and changing a model's Parent Model (in Edit, or from a 3MF) moves it. **Ungroup** makes them single models again and changes no files.
- **Edit mode:**
  - **Edit**, next to **Filter** above the grid, replaces Multi-Edit Mode.
  - While it is on, a click on a card chooses it. One model shows its details; a second (or a group) opens **Multi-edit**, whose changes apply to every chosen model and the chosen groups' models.
  - **Create Group** in Multi-edit: name the group, or click one of the suggested names (what the models' names, folder, site or designer share). Chosen groups go inside it.
  - **Shift-click** chooses every card from the one you clicked last to the one you Shift-click, in the grid's order (groups as groups), and turns Edit mode on.
  - **Add to** a group already in the library: pick any group (groups inside groups too, shown as Robot âº Arms) and the chosen models, and chosen groups, go into it. With a group and models chosen, **Add to** that group does the same for it.
  - One group chosen shows its editor: rename it, write its description, take models out, open its page, or **Ungroup** it.
- **Details sidebar:** shows the model page's sections in one column (pictures, Model Details with its buttons, Description, the site's section, Videos, Documents, Notes, files, kit progress and Print History), with **Open Page**. Download to Library stays in its site section.
- **Model menu:**
  - The **â¯** button opens it. Right-clicking a model card no longer does; a long press on a touch screen still does.
  - The menu has no **x** button any more; Escape or a click elsewhere closes it.
- **Deleting files from disk:**
  - **Delete from Disk**, and Delete Selected on the Duplicates page, are now for admins only.
  - Editors remove models from the library instead, unless an admin ticks **Can delete files from disk** for them under **Settings â Authentication â Users**.
- **Pointer:** the normal arrow over model and group cards, also in Edit mode (no pointing hand).
- **Cards:** only the file type and Subcategory badges, the same height and on one line; a long Subcategory ends in "â¦". Print status shows on the tabs, in the list view and on the model's page.

**Upgrading:** models that already share a Parent Model become groups on the first look at them; nothing on disk changes. Editors can no longer delete files from disk until an admin allows them. Reload open browser tabs after the update.

## [7.20.0] - 2026-10-12

**Changes:**
- **The model page, rearranged:**
  - **Title:** a model from MakerWorld, Printables or Thingiverse shows the site's title (English when there is one); a model in a model folder its folder's name.
  - **Gallery:** every photo in the model folder's image folder (the cover first), then the file's 3D renders. Click the large picture to see it full size and step through them; editors add photos with the **+** tile at the end of the strip (a model alone in its folder gets a model folder for them), remove them and choose the cover right there.
  - **Description** (under the gallery): what the model is: its own description (from its 3MF, or written in Edit), else what its site says, in English with the original folded away.
  - **Notes** moved to the sidebar: what you write about the model, edited in place.
  - **Print Profile** (the site's section): only what the page does not show elsewhere: the site's rating, what the model is a remix of, the print profile's job (plates, time, grams), plates and filament, and print settings (no site name or refresh button; Download to Library stays in the details panel).
  - **Model Details:** Open in Slicer on its own row, then Edit, Log Print and **New Version** (Upload New Version) together; Category and Subcategory are rows of their own.
  - **Videos** and **Documents** are sections of their own: the model folder's files plus the site's videos (YouTube) and its PDF, also for models not downloaded.
  - **Files:** each file shows its own 3D render, never the cover photo; Generate Missing Thumbnails now renders files whose only picture was their folder's cover. **Load 3D** no longer jumps away when you point at it.
- **History** (sidebar): every model's history in one list, newest first, by day: the changes to their details (put a value back) and the earlier files kept by New Version (download, put back, delete), each with a link to its model, and a search. It takes the place of the Version history panel on model pages.
- **Description and Notes are separate:** every model has a Description (what the model is) apart from its Notes (what you write). A 3MF's description goes into Description; Edit has both; searching notes also searches descriptions; descriptions in another language are translated as notes were.
- **Site tags become the model's tags:** a model from MakerWorld, Printables or Thingiverse gets the site's tags (English) as its own tags, once (a tag you remove does not come back).

**Upgrading:** every model's current notes become its Description (they were mostly site and 3MF descriptions) and Notes start empty, once, when the update starts. Reload open browser tabs after the update.

## [7.19.0] - 2026-10-12

**Changes:**
- **Kits get one place:** Categorize Library asks the AI once about a folder (or ZIP file) with three or more models to sort, with its name, its file names and a picture, and every file in it gets that Category and Subcategory; the parts of a kit no longer scatter (a car kit's tire in Fashion âº Rings, its logo in Art). A folder of different models is asked about one model at a time, as before. It is also far cheaper: one AI request for a kit instead of one per part.
- **What runs in the background:** above Library Storage, a progress bar for each job while it runs, with how far it is ("117 of 130 models", "3.2 MB of 10 MB") and how long it should still take ("about 3 min left", from its pace so far): library scans (also the timed and folder-watching ones that take more than a moment), AI Tagging, Categorize Library, thumbnails, duplicate checks (fingerprints and shapes), downloads from MakerWorld, Printables and Thingiverse, uploads, backups (automatic and Create Backup), Organize Library and Tidy Into Model Folders. Every browser sees every job; the panel is gone when nothing runs. AI Tagging and thumbnails keep their Stop (and Review) buttons there.
- **Category in Multi-edit:** select models and choose one Category âº Subcategory for all of them (it stays, like a place chosen in the Edit dialog).
- **Category filter:** the Filter popover has a Category choice: a Subcategory, all of a Category, or **No Subcategory yet** (the models Categorize Library has not placed; `category:none` in the search box).
- **Cards show the Subcategory:** a small badge next to the file type, with the Category when you point at it; a click shows its models.
- **Model folders follow renames and moves:** renaming the only model in a model folder (Edit) renames its folder too, with its pictures, videos and documents; a model folder moved or renamed outside JusttPrint is found again at the next scan (by its name, or its pictures and documents), and its cover and YouTube links follow it.
- **The cover stays:** after a thumbnail job (Generate or Regenerate Thumbnails), each model folder's chosen cover is the picture the library shows again.
- **Pictures, videos and documents in the details panel:** a model folder's media show in the sidebar too (view, play, add, remove, choose the cover), not only on the model's page.
- **AI Tagging follows the kit:** a model whose folder's other models share a place gets that place without asking the AI.

**Upgrading:** no changes needed. Reload open browser tabs after the update. Kits sorted part by part with 7.18 keep their places; to give each kit one place, run **Categorize Library** with the AI and **Sort every model again**.

## [7.18.0] - 2026-10-11

**Changes:**
- **Categories and Subcategories:** the categories are now a fixed list of 11 Categories, each with its Subcategories (MakerWorld's own list: Art âº 2D Art, Coin & Badges, Signs & Logos, Sculpturesâ¦; Toys & Games âº Board Games, Characters, Puzzlesâ¦; 3D Printer âº Accessories, Parts, Test Models; Generative 3D Model âº Hueforge & Lithophane, Make My Sign, Statue Makerâ¦). Every model has exactly one place, a Category and a Subcategory, shown as "Toys & Games âº Puzzles" in its details and on its page; searching `category:` finds either.
- **The AI places models:** Categorize Library asks the AI service to pick each remaining model's Category and Subcategory from its picture and saves it straight away (the run lists what the AI placed, to check it); every AI Tagging run (Generate Tags) also places the models it tags, in the same request at no extra cost. MakerWorld models get MakerWorld's own place for free first. Places chosen in the Edit dialog, and the site's, are never changed; words in folder names, tags and names are used only without the AI, and the next AI run looks at those models again. **Sort every model again** redoes every place except the ones you chose.
- **Edit dialog:** one Category âº Subcategory choice instead of the category tick boxes.
- The Categories page shows each Category with its Subcategories folded under it; editors can change the words each one is recognized by. Categories can no longer be created, renamed or deleted (the list is fixed).

**Upgrading:** the old categories are replaced by the new list. Places you chose by hand are kept when their category is on the list (a Category alone gets its Subcategory at the next sort); every other place is cleared and, a little after the update starts, every model is sorted again for free (site categories and words). Run **Categorize Library** with the AI on the Categories page to place the rest. Categories of your own that are not on the list are removed. Reload open browser tabs after the update.

## [7.17.0] - 2026-10-11

**Changes:**
- **A folder for every model:** uploads and downloads from MakerWorld, Printables and Thingiverse go into a folder named after the model, holding its model files (the main file and print profiles, with their own names) and `image/`, `video/` and `document/` folders for its pictures (.avif .bmp .gif .jpg .jpeg .jpe .pjpeg .png .svg .tif .tiff .webp), videos (.mp4 .m4v .mpeg .mpg .mpe .webm) and documents (.html .md .doc .docx .pdf .txt .text). They are part of the model, not models of their own: scans skip those three folders inside a model folder.
- **Upload:** a choice between **One model** (all the files in one model folder, named as you type or after the first model file) and **Each file its own model**; pictures, videos and documents go along into their folders, and the first picture is the cover. Uploading into a model's folder adds to that model.
- **Pictures, videos and documents on a model's page** (and a folder's page): add and remove them (removed files go to the Trash), choose the cover (the picture the library shows), play videos in the page (YouTube videos are kept as links and play with YouTube's player), and read documents in the page: PDFs in the browser's viewer, Word .docx, Markdown and text, and HTML pages with their scripts off. TIFF pictures show in every browser. Old Word .doc files and MPEG videos download only (browsers cannot show them).
- **Site downloads bring the model's pictures and documents:** MakerWorld's gallery pictures (with the designer's file names), Printables' pictures and its PDF of the model, Thingiverse's pictures (with an API token), and the guides, parts lists and files a site lists for the model; YouTube videos as links. Only the site's own servers are downloaded from; its logos and other graphics are not saved. Downloaded files keep the site's names (the main file is no longer renamed after the model; the folder has its name).
- **Tidy Into Model Folders** (Organize): a preview of each model that moves into a folder of its own next to where it is (a site model's profiles and files with one parent model together, with pictures and documents named like it), and folders that hold one model already and become its folder; untick any, and optionally save each model's library picture as its cover. Details, tags and history go with the files.

**Upgrading:** no changes needed. Reload open browser tabs after the update. Models already in the library stay where they are until you use Tidy Into Model Folders. Pictures, documents and .html files can no longer be uploaded into a plain library folder: upload them with a model (One model) or into a model's folder.

## [7.16.0] - 2026-10-11

**Changes:**
- **Settings in tabs:** Settings shows one group at a time (General, Appearance, Library, Scanning, Integrations, Backupâ¦), picked on the left, or across the top on phones, where the chosen tab scrolls into view. A group with several settings has a tab for each (Integrations: Thingiverse, MakerWorld, MCP Server); its tools stay listed under them. Links to a group or a setting (#/settings/backup, #/settings/makerworld) open its tab, and changing tabs does not add steps for Back.
- **Google Cloud Translation:** a third translator for file names and notes, with an API key from a Google Cloud project (Settings â MakerWorld â Google Cloud Translation; the key is checked with Google before it is kept, and never shown again). Settings â MakerWorld now lists the translators in the order they are tried: tick the ones to use and move them up or down; when one fails, is not set up or has used up its free characters, the next is used. Adding a Google key puts Google first. The section has step-by-step instructions for getting a key (a Google Cloud project, billing, the Cloud Translation API, a restricted API key, and optional budget and quota limits on Google's side).
- **Google's free characters:** JusttPrint counts every character it sends to Google, by Google's month (Pacific time). Settings shows how many of the 500,000 free characters are used and how many days are left until the month resets; the notifications warn at 80% and 95% and when they are used up, each with the days left. When they are used up JusttPrint either stops using Google until the month resets (the next translator takes over; the default) or keeps using it and Google charges, as you choose there.

**Upgrading:** no changes needed. Reload open browser tabs after the update. The translator chosen before (the free service, the AI service or off) is kept as the list's order.

## [7.15.0] - 2026-10-11

**Upgrading:** no changes needed. Reload open browser tabs after the update. Earlier versions of model files (Upload New Version) are kept in `versions/` next to the database, so in the data volume.

**Changes:**
- **Notes in English:** notes in another language (a MakerWorld designer's description in Chinese, say) show an English translation under them on the model's page and in the details panel. A new model's notes are translated when they arrive and saved in English, with the original kept under it ("Original", folded away on the model's page). The translator is the one under Settings â MakerWorld (the free MyMemory service, the AI service, or off); each text is translated once.
- **Typed search:** the search box understands a query: `tag:robot creator:"M Armory" -tag:broken (category:Toys OR category:Art) is:unprinted rating:4+ type:3mf`. Fields: tag, creator (or designer, by), category, name, notes, folder, source, license, parent; filters: is:printed / unprinted / want / queued / printing / failed / favorite / new, rating:N (N+ for at least N), type:<extension>. AND, OR and NOT in capitals, `-` before a term for NOT, brackets to group, and terms side by side must all match. The query shows as chips you can change, as before; plain words still search every field.
- **Assembly view:** a folder's model files in one 3D scene (Assembly View on a folder's page, or "Assembly view" next to a model's files): As designed keeps every part where its file puts it, so parts exported from one design line up; Laid out spreads them on a grid. Show or hide parts, pick one in the list or the scene to move or turn it, and Save Layout keeps it for everyone (Reset forgets it).
- **Version history:** on a model's page, Upload New Version puts a new file in the model's place (same name and folder, so collections, kits, print history and links stay) and keeps the one it replaces; earlier versions can be downloaded, put back (the current one is kept) or deleted. Every change to a model's details (name, designer, source, parent model, license, notes, tags, rating, categories) is listed with who made it and when, and its old value can be put back. Versions are kept in versions/ next to the database.
- The pictures under a model page's large picture no longer slide under its edge.
- **Folders as models:** a folder button in the library's toolbar shows each folder of model files as one card (its pictures, how many files, its kit progress); click it for the folder's page: its pictures, notes of its own, kit progress, every file with Load 3D, Open and Download, what the files share (designers, licenses, tags, categories, sources), Open All in Slicer, Add to Collection and Show in Library. The card's arrow still opens the folder in the grid. Kept per account; nothing on disk changes. A model's page links to its folder's page ("The folder as one model").
- **Kit progress:** a 3MF project with several plates (Bambu Studio, OrcaSlicer) is a kit of its plates, with their names and, when sliced, their print time and grams; a folder is a kit of its files and their plates. Tick parts as they are printed on the model's or folder's page (logging a print as Printed ticks every part of that file); pages show "3 of 12 printed" and what is left to print, folder cards their progress.
- **Smart collections:** Save Search, next to Clear All Filters, keeps the library's current search as a collection that always shows the models it finds (a new model that matches shows up by itself). On its page, Show in Library opens the search again and Use Current Search changes it. Share links of a smart collection show what it finds when they are opened.
- **Search by meaning:** â¨ next to the search box: the AI service (Settings â AI Tagging) turns what you typed into related words ("phone stand" also finds holders, docks and cradles) and the library shows models matching any of them, as chips you can change.
- **Search with a photo:** the camera next to the search box: drop, paste, choose or (on a phone) take a photo of the part or thing you need; the AI service says what it shows and the library is searched for that. The photo is made small, sent to that service and not kept. Guests cannot use the AI searches.
- **More like this:** on a model's page, models with a similar shape at any size (from the measurements the Duplicates page uses; sharing tags or categories brings them closer). Measure Them Now measures models that have not been measured yet.
- **Add a designer's or a collection's models:** paste a designer's page or a collection in Add Links and choose Get Their Models: its model links (up to 200) take its place, to add like any others. MakerWorld designers (once one of their models is in the library, or from "Other models" next to the designer in a model's MakerWorld section) and collections; Printables designers (Printables does not let other programs list a collection's models); Thingiverse designers and collections with a Thingiverse API token.
- **Phones:** the top bar's Add Links is left out on phones (it is in the library's toolbar) to give the search box room next to the two AI search buttons.

## [7.14.0] - 2026-10-10

**Upgrading:** no changes needed. Reload open browser tabs after the update. The categories (MakerWorld's main ones) are added on the first start; no model is put in one until you run **Categorize Library** or pick categories in **Edit**.

**Changes:**
- **A page for every model:** an Open button on each model (on the card next to Favorite and More, on picture tiles, at the end of list rows, and first in the model's menu) shows the model on a page of its own, like a model page on a model site: its pictures large, its notes, the MakerWorld, Printables or Thingiverse details, and the other files in its folder (or zip), each with its picture, Load 3D right on the page, Open and Download. On the right: Open in Slicer, Log Print, Edit, favorite, the rating, every detail the sidebar shows (tags, categories and folder link to the library), the folder's file list and the print history. The page has its own address (`#/model/â¦`), so it can be bookmarked or reloaded; Back returns to the library as you left it.
- **Turn the details sidebar off:** the sidebar button in the library toolbar hides it (kept per account). The grid then takes its room, and a click on a model opens its page; multi-edit (Ctrl/Cmd-click) and zip bundles still open the sidebar. Click the button again to bring it back.
- **Categories:** a new Categories page (in the sidebar under Collections) holds shelves for your models, starting with MakerWorld's main categories (3D Printer, Art, Education, Fashion, Hobby & DIY, Household, Miniatures, Props & Cosplays, Tools, Toys & Games). A model can be in several. Editors create, rename and delete categories and change the words each one is recognized by; everyone can click a category to see its models in the library. A model's categories show in the details panel (click one to see the others in it) and are changed in the Edit dialog. The search box finds models by their category names too.
- **Categorize Library:** on the Categories page, puts every model that is in no category into categories. First what the models say about themselves, which is free: the category MakerWorld, Printables or Thingiverse gives them (other sites' names are matched to MakerWorld's), else a category's words in their folder names, tags or name. Those are saved right away. Then, if you tick it, the AI service set up for AI Tagging looks at the picture of each model still left and picks from your categories; you review its picks (and can leave any out) before they are saved. Running it again only looks at models still in no category.
- **Library export and import** include the categories and which models are in them.
- **MakerWorld downloads work again:** makerworld.com started putting its download links behind a Cloudflare browser check, so every print profile download failed with "MakerWorld asked for a browser check and did not answer" and the model was added as an online model. JusttPrint now asks Bambu Lab's API (`api.bambulab.com`, as Bambu Studio does) with the same sign-in.
- **Edit a model's details in one place:** the details panel has an Edit button (editors and admins) that opens one dialog with everything about the model. In your library: the name, designer, source, parent model, license, tags, rating and notes. A new name renames the file in its folder; it keeps its extension, online models just change their name, and files inside a zip file and zip files keep their names. For a model from MakerWorld, Printables or Thingiverse you can also change the site's title, designer, license, categories, tags, description and (MakerWorld) print profile names. Those changes are kept in JusttPrint and shown instead of what the site says, also after Refresh, and "Use MakerWorld's Details" undoes them. A downloaded print profile you renamed yourself keeps its name (JusttPrint no longer renames it after the profile).
- **Add Links in the top bar:** an Add Links button sits right of the search box on every page (editors and admins; only its icon on phones). The one in the library's toolbar stays.
- **No empty strip or extra scrollbar:** the page was 64 px (the top bar's height) taller than the window, so it had its own scrollbar at the far right, next to those of the grid and the details panel, and scrolling it left an empty strip at the bottom. The page now fits the window exactly. The search box also gets narrower instead of running under the bell and account menu on smaller windows.
- **Only your print profiles in the details panel:** once you have downloaded print profiles of a MakerWorld model, the Print profile picker lists just those instead of every profile on MakerWorld. Download to Libraryâ¦ still lists them all, and a model with nothing downloaded yet still shows every profile.

## [7.13.2] - 2026-10-09

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- **Development:** the older stylesheets (`src/web/styles/legacy/`, about 7,800 lines) are retired. Their rules moved into named files by area (`base-elements.css`, `jobs.css`, `library-cards.css`, `side-panels.css`, `startup-screens.css`, `dialog-content.css`, `utilities.css`) at the same place in the cascade, and the old variable aliases (`--surface`, `--border`, `--primary-accent`â¦) became the tokens they stood for. Nothing looks different: 190 screenshots across both color schemes, desktop, tablet and phone match the previous version.

## [7.13.1] - 2026-10-09

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- **Every dialog in the JusttPrint 5 style:** one look for the frame, title, description, labelled fields, help text, checkboxes and the button row (right-aligned, buttons at their natural size instead of full width, the main action highlighted). The Tag Manager (tags as chips with counts) and the Metadata Editor (tabs, one row per name with Rename and Delete) are redrawn; the 3D preview has a single frame and icon buttons. The Slicer Settings and AI Configuration layouts are tidied.
- **Development:** about 1,200 more lines of the older CSS are gone (9.1k â 7.8k; 10.7k before 7.13); dialogs use `styles/dialogs.css` and the preview `styles/preview.css`.

## [7.13.0] - 2026-10-09

**Upgrading:** no changes needed. Reload open browser tabs after the update. Everyone starts on the Dark color scheme, as before. The first search for **Same shape, any resolution** reads your STL and 3MF files once more (new measurements are kept). The database gets two small tables for notifications.

**Changes:**
- **Duplicates: Same shape, any resolution.** A third **Find** mode groups the same design exported with more or fewer triangles (a smooth and a coarse STL), which **Same geometry** misses. It compares volume, the spread along the model's own axes, its handedness and a histogram of the surface's distance from its centre, all within small margins tested on spheres, tori, cylinders, cones and a bracket meshed from very coarse to very fine; a part 5% taller, a mirrored part or a different shape of the same volume are not matched. A part only a few percent bigger can still look the same, so the page says to check before deleting. Models compared before this version are read once more the next time you search.
- **Notifications:** a bell in the top bar with an unread count. It collects what finished or went wrong in the background: new models from scans and folder watching (one notification per batch), thumbnail jobs someone started, AI tagging of several models, the same-geometry search, printer maintenance that is due or overdue, failed automatic backups and a thumbnail renderer that will not start. Each person sees what their role may (maintenance and jobs for editors, backups for admins, none for guests) and has their own read state across browsers. The newest 200 are kept for 30 days.
- **Light theme:** **Settings â Appearance â Theme â Color Scheme** offers Dark, Light, or Match the system (follows your computer, and switches when it does). Each person picks their own. Every page and dialog follows it, the accent colors have darker shades on light so text stays readable (checked against WCAG AA), and the page opens in the chosen scheme without a dark flash.
- **Printer Manager and Parts Manager redrawn** in the JusttPrint 5 style: tabs with counts, labelled fields in two columns, rows with clear actions and icons instead of emoji, status badges for due reminders and low stock. Nothing changed in what they do. Their old stylesheets (about 1,600 lines) are gone.
- **Undo in the Metadata Editor:** renaming, merging and clearing a designer, parent model or license can be undone, from the dialog's own **Undo** line (the page's notice is behind the dialog), the notice, or Ctrl/â Z. Undoing a merge or a clear puts the old name back on just the models that had it, and leaves models someone edited since.
- **Undo button waits for the previous undo:** in the Metadata Editor and the Tag Manager, Undo is greyed out while the previous undo is still finishing; a click then used to be ignored.
- **Fixed:** a file-type filter for a type added under **Settings â Scanning â File Types** (not one of the built-in ones) made the library list fail; it now shows the files with that extension, as the search box already did.
- **Development:** the server's type check (`npm run typecheck:server`) is strict: values that may be missing (null) must be checked before use. Two parts stay off, since they would only ask for annotations on older code: parameters without a type, and `catch` variables. Also fixed on the way: a broadcast to browsers right after the server stopped could throw.

## [7.11.0] - 2026-10-09

**Upgrading:** no changes needed. Reload open browser tabs after the update. Details already kept for a model show the new parts after their daily refresh, or right away with the section's refresh button.

**Changes:**
- **More Printables details:** the details panel now shows the rating (â out of 5 and how many rated), comments, collections and remixes next to likes, downloads and makes; **Remixed from** with links to the models it is based on (on Printables or elsewhere); the printer it was printed on; a link to Printables' PDF of the model page; and, for each G-code file, what it was sliced for: printer, material, layer height, nozzle, print time and filament.
- **More Thingiverse details:** without an API token, the like and comment counts from the model page; with a token, also comments, remixes and views, and **Remixed from** with the things it is based on.
- **Thingiverse behind Cloudflare:** when Thingiverse puts requests behind its Cloudflare browser check, the section says so (and keeps the details it had) instead of saying the API token was not accepted. When only the model page is blocked, the details still come from the API if you have a token.

## [7.10.2] - 2026-10-09

**Upgrading:** no changes needed. Let's Encrypt certificates and the Let's Encrypt account you already have keep working; the next renewal uses the new client.

**Changes:**
- **Security:** `proxy-addr` (used by Express) is updated to 2.0.8 for a critical advisory ([GHSA-jqcg-44mw-7w3h](https://github.com/advisories/GHSA-jqcg-44mw-7w3h)): an IPv4-mapped IPv6 address could pass as a trusted proxy. It mattered only with `JUSTTPRINT_TRUST_PROXY` set to a subnet, where a client could fake the address the login rate limit sees.
- **Security:** `node-forge` is gone. It came with `acme-client` (Let's Encrypt) and had a high advisory with no fixed release ([GHSA-86w9-cpqp-85rv](https://github.com/advisories/GHSA-86w9-cpqp-85rv)); JusttPrint never used the affected signature check. Let's Encrypt now goes through JusttPrint's own small ACME client ([src/server/acme.js](src/server/acme.js)), built on Node's crypto, and was tested against Let's Encrypt's test server (Pebble) with the HTTP-01 challenge, existing RSA account keys and EC keys. `npm audit` now reports no vulnerabilities.

## [7.10.1] - 2026-10-09

**Upgrading:** no changes for anyone who runs the published image. If you build the image from a clone of the repository, the Dockerfile and compose files are now in `docker/`: build with `docker build -f docker/Dockerfile .`, or run `docker compose -f docker/docker-compose.yml up -d --build` from the project folder (its `data` and `models` folders stay where they were).

**Changes:**
- **Project layout:** the files that sat loose at the top of the project moved into the planned layout: the page, service worker, app manifest, Puter sign-in page and Quick Start images into `src/web/public/`; the scripts the browser and the server both use (`slicer-protocol.js`, `step-assembly.js`, `stl-sanity.js`, `parse-lys-geometry.js`, `threemf-mesh-extract.js`) into `src/shared/`; the Dockerfile, entrypoint and compose files into `docker/`; and `GUIDE.md` into `docs/`. Their web addresses are unchanged.
- **Security:** the server now serves files only from its web folders (`src/web/public`, `src/shared`, `assets`, `vendor`, `web-build`), instead of from the whole app folder minus a list of exceptions, so a file added to the project later can never be served by mistake.

## [7.10.0] - 2026-10-09

**Upgrading:** no changes needed. Reload open browser tabs after the update. Guest access is off until an admin turns it on.

**Changes:**
- **Guest access:** an admin can let people browse JusttPrint without logging in (**Settings â Authentication â Users â Guest access**, or `JUSTTPRINT_GUEST_ACCESS=true`). Guests look, preview and download like a Viewer; they cannot edit, keep no settings, and see **Log In** under the account button. It is off by default: anyone who can reach the server gets in, so leave it off if the server is reachable from the internet. API tokens and MCP never fall back to a guest.
- **3D view on share pages:** a shared STL or 3MF model can be turned and zoomed in 3D, right on the share page. Links that allow downloads always have it; a view-only link gets it when you tick **Show STL and 3MF models in 3D** in the Share dialog (the model's shape then reaches the visitor's browser, so a determined visitor could save it).
- **Undo for tags:** renaming, merging and deleting a tag in the Tag Manager or on the Tags page can be undone (the Undo notice, Ctrl/â Z, or the Tag Manager's own Undo line). Undoing a delete or a merge puts the tag back on the models that had it.
- **MCP: Add Links:** two new tools let AI apps add Printables, Thingiverse and MakerWorld models from their links: `check_model_links` (which links are new) and `import_model_links` (adds them, and downloads the files into a library folder when you name one).
- **Faster grid for large libraries:** the grid no longer regroups the whole library each time a picture arrives. Scrolling 3,000 models went from 81 slow frames (over 100 ms) to none.
- **Speed checks:** `npm run test:perf` times the scan, the API, the grid's pictures and scrolling, the grid copies and repeated 3D previews on a generated library of 3,000 models (`PERF_MODELS` for more), against budgets and the previous run.
- **Development:** the last browser scripts moved to TypeScript (the server connection and in-page dialogs, the Quick Start Guide as a React component, the page wiring); `slicer-protocol.js`, `step-assembly.js` and `stl-sanity.js` stay plain JavaScript because the Send to Slicer helper and the parse worker load them too. The server's JavaScript is type-checked (`npm run typecheck:server`), there are no ESLint warnings left, and `npm test` fails on new ones. Removed: the unused SVG extruder, a static-file handler that never served anything, and the scan worker's Electron-era module loader.

## [7.9.0] - 2026-10-09

**Upgrading:** no changes needed. Reload open browser tabs after the update. After the first start, small grid copies of large thumbnails are made in the background; the database grows a little by their size.

**Changes:**
- **Faster grid with large thumbnails:** a model whose picture is large (a photo or a big image taken from a 3MF file, often several MB) now shows a small copy in the grid: at most 512 px on its longest side, about twice a grid card, so it stays sharp on high-resolution screens. The original stays stored as it was: the details panel, **Manage Thumbnails**, AI tagging and MCP still get it. Copies are made in the background by the thumbnail renderer, kept in the database and made again when you change the model's pictures; until a copy is ready, the grid shows the original as before.
- Removed the thumbnail re-compression that did nothing since 4.0 (it needed Electron) and would have replaced the originals. The startup safeguard that clears unreadable thumbnails (over 8 million characters) stays.

## [7.8.0] - 2026-10-09

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- **Same geometry finds models inside ZIP files:** **Find: Same geometry** on the Duplicates page now also reads the STL and 3MF files inside ZIP files (when ZIP archives are turned on in Settings), so a model you have both loose and zipped shows up as one group.
- **The System Report names the server's GPU:** **JusttPrint Backend GPU** now shows the GPU the thumbnail renderer actually uses (for example SwiftShader, or the NVIDIA card), with its vendor, WebGL version and largest texture size.
- **Development:** ESLint (`npm run lint`) and Prettier (`npm run format`, `npm run format:check`) are set up, and `npm test` runs both: ESLint errors and unformatted files fail the tests. The code was formatted once in its own commit, which `.git-blame-ignore-revs` skips (`git config blame.ignoreRevsFile .git-blame-ignore-revs`).
- **Development:** the largest server files are split: port 80, the Puter AI proxy and the library file routes moved out of `src/server/http.js`; Generate Tags and Pull Metadata out of `ipc/context-menu.js`; saving models out of `ipc/models.js` (into `ipc/model-save.js`); the LYS, F3D, Chitubox and VOXL pictures out of `ipc/previews.js`.

**Fixes:**
- The System Report can be scrolled with the keyboard.

## [7.7.1] - 2026-10-08

**Fixes:**
- An AI tagging review reopened from the sidebar (**Review**) could miss a result that came in while it was opening, then wait forever with **Apply** greyed out. It now catches up once it is open.
- When the last model of an AI tagging run finished, the review could briefly mark it "stopped before this model finished" with **Apply** ready but without that model's tags (they showed up a moment later). A result is now shown at once for a model the review lists. The end-to-end checks in the Docker image found it, where the slower start made the gap wider; they now pass in full there too.
- The release checklist runs `npm run test:e2e:docker` as well.

## [7.7.0] - 2026-10-08

**Upgrading:** no changes needed. Reload open browser tabs after the update. On the first start, downloads from MakerWorld made before 7.6.0 are renamed once to the model's English title (see below).

**Changes:**
- **Printables and Thingiverse in the details panel:** models whose link or source is on Printables or Thingiverse get the same section as MakerWorld models: **The model** (title, model number, designer with a link to their page, license, categories, tags, dates, popularity, description), **Print settings** from Printables (print time, filament, pieces, material, nozzle, layer height, when the designer gave them), **Files** (which ones are downloaded, G-code marked), **Download to Libraryâ¦** (tick the files; they go into the model's folder and the online model becomes them) and the **Video**. Thingiverse shows its page's details without an API token, and its tags, categories and files with one; without it, the section says so, with a button to **Settings â Integrations â Thingiverse** for admins.
- **Same geometry on the Duplicates page:** **Find: Same geometry** finds the same model saved as different files, which file hashes cannot: an STL and its 3MF, a re-export, a copy moved or turned on the plate. Each STL and 3MF is read once (in the background, with progress; you can leave the page) and remembered until the file changes. The comparison uses the shape's surface area, volume, triangle count, its extents along its own axes and its handedness, so mirrored left and right parts of a kit are not matched, and a scaled copy is a different model. The same design meshed at another resolution is not matched either, and models inside ZIP files are not compared. **Keep this**, **Easy** and **Delete Selected** work as for identical files.
- **Older MakerWorld downloads get the English title:** files downloaded before JusttPrint kept track of downloads (for example `Optimus Prime.3mf`, named after its print profile) are renamed once to the model's English title (`Articulated Optimus Prime.3mf`). Only folders holding nothing but that model's files are touched, and only their single main file (the only file, or the only 3MF); the library's model keeps its tags, notes and print history.
- Removed the Thangs page scraper (`fetch-thangs-page`): nothing in JusttPrint used it any more, and it ran a headless browser for each call. The thumbnail renderer is the only user of headless Chromium now.
- **Tests:** `npm run test:e2e:docker` builds the Docker image and runs the end-to-end checks against it, with the test folders mounted at the same paths.

**Fixes:**
- Leaving **Settings** while a form was still loading its values (AI Tagging, MakerWorld, Thingiverse) could pop that form up as a dialog over the next page. Running the end-to-end checks in the container, which is a little slower, found it.

## [7.6.0] - 2026-10-08

**Upgrading:** no changes needed. Reload open browser tabs after the update. The library folder you download into must be writable: remove `:ro` from its volume in Docker. If your network limits outgoing traffic, the JusttPrint backend now also needs HTTPS to `api.bambulab.com` (MakerWorld sign-in), `api.mymemory.translated.net` (free translation of file names), `files.printables.com` (Printables downloads) and `api.thingiverse.com` and `cdn.thingiverse.com` (Thingiverse downloads); browsers load the video player from `www.youtube-nocookie.com` when you press Play.

**Changes:**
- **MakerWorld in the details panel:** a model whose link or source is a MakerWorld model gets a **MakerWorld** section: **The model** (title, English title, model number, designer with a link to their page, license, categories, tags with their English names, created and updated dates, description), **Print profile** (name and English name, printer, size of the job in plates, grams and hours, whether an AMS is needed, rating, every plate with its time and grams, and the filament by material, color and grams; a list when there are several profiles), **Files** (file, English name, size), **File downloads** and the **Video** (YouTube, loaded only when you press Play). Details are kept for a day; **Refresh** gets them again, and when MakerWorld cannot be reached the last ones are shown with a note. Downloaded files share the section with the online model, because they have the same source link.
- **Download from MakerWorld:** **Download to Libraryâ¦** in the section saves the print profiles you tick, each as a 3MF project (its parts on their plates, with colors and settings, ready for the slicer), into a new folder named after the model inside a library folder you pick, then scans it, so they appear as models with the designer, license and MakerWorld link filled in (fields that already have a value are kept). MakerWorld only lets a browser download the separate model files (STL and others): it asks you to prove you are not a robot, which JusttPrint does not try to get around, so the dialog links to the model page for them. Editors and admins.
- **Add Links downloads the models:** with **Download the files** on (it is, unless you turn it off) and a library folder chosen, **Add** downloads each model into a new folder named after it, with the progress on each link: MakerWorld print profiles as 3MF files (after the MakerWorld sign-in, asked for first when there is none), Printables and Thingiverse files (below). A model that cannot be downloaded is added as an online model, with the reason.
- **One model, not two:** downloading a model that is already in the library as an online model turns the online model into the downloaded files: each gets its tags, notes, rating, favorite and collections, and the main file (the 3MF of the profile in the link, else of the default profile) also its print history, print status and share links. Then the online model is removed, and the details panel shows the main file.
- **Every print profile, or the ones you pick:** when a MakerWorld model has several print profiles, **Add Links** lists them under its link (name, plates, weight, print time, AMS) with every one ticked, and downloads only the ticked ones on **Add**; with none ticked, the model is added as an online model. **Download to Libraryâ¦** has the same list, with the profiles already downloaded shown as such. Each profile is its own 3MF in the model's folder, named `<profile> - <title>.3mf` (a model with one profile: `<title>.3mf`), so the cards of a model's profiles can be told apart (`Foot - Rising Freedomâ¦`). The profile in the link, else the default one, is the main file that gets the online model's print history. JusttPrint remembers which file holds which profile: downloading again adds only the missing ones to the same folder, and when MakerWorld's robot check stops a download partway, the profiles already saved are kept and the message lists the rest. Downloads are spaced a few seconds apart, so MakerWorld is less likely to ask for its robot check.
- **Choose the profile to print:** the MakerWorld section lists the downloaded profiles (**Downloaded profiles (3 of 7)**) with their plates, weight, print time and AMS need, each with **Open in Slicer** (and a list of your slicers when you have several); the profile of the model you are looking at is highlighted, and its name opens that profile's model. The profile list at the top marks the downloaded ones.
- **Downloaded models are named after the model:** the 3MF is saved as the model's English title (or its title when MakerWorld has no English one), so it shows in the library as `Articulated Optimus Prime`, where before it came out as `æå¤©æ± 3mf`. Files you add with **Add Downloaded Filesâ¦** get the same name when there is one main file (the only file, or the only 3MF); part files keep theirs. Long titles are cut at a word. Online models added from MakerWorld links also take the English title.
- **Printables and Thingiverse downloads:** with downloading on, **Add Links** also downloads Printables and Thingiverse files into a folder per model. Each link lists the model's files (name, size): model files (STL, 3MF, STEPâ¦) are ticked to start, G-code and project files (such as `.shapr`) are not. The online model becomes the files, and a single file is named after the model. Printables needs no account. Thingiverse needs an API token you make with your Thingiverse account (thingiverse.com/developers â create an app â App Token) and paste under **Settings â Integrations â Thingiverse**; JusttPrint checks it with Thingiverse and never shows it again. Without a token, Thingiverse links are added as online models, as before. Files of a type the library does not scan are saved and named in the result (turn the type on under **Settings â Scanning â File Types**).
- **Online models can still get their files:** a link already in the library as an online model is no longer skipped when downloading is on: **Add** downloads its files and the online model becomes them.
- **How to set up downloads:** when you paste MakerWorld or Thingiverse links and that site is not set up yet, **Add Links** says that downloading needs a sign-in first, lists what to do for each site with links to the pages you need (makerworld.com; thingiverse.com, thingiverse.com/apps/create and thingiverse.com/developers), and offers **Open MakerWorld Settings** and **Open Thingiverse Settings** (for admins), which open that form under **Settings â Integrations**, scrolled to and highlighted. The same steps are in both forms. `#/settings/<form>` opens any settings form this way.
- **MakerWorld's robot check:** MakerWorld sometimes wants to confirm that you are not a robot (a CAPTCHA only a browser can answer) before a download, more so after many downloads in a short time. JusttPrint then says so plainly, stops asking MakerWorld for 30 minutes (each refused request makes the check last longer), and adds the model as an online model. **Add Downloaded Filesâ¦** in **Download from MakerWorld** takes the files you downloaded on MakerWorld in your browser (the 3MF or the separate STL files): they go into the model's folder and become that model, with its details, like an automatic download.
- **MakerWorld sign-in:** MakerWorld only gives files to signed-in accounts, so the first download asks you to sign in with your Bambu Lab account (email and password, then the code Bambu Lab emails when it asks for one). The JusttPrint backend keeps the sign-in for everyone who downloads and renews it when it expires; your password is not kept, and the sign-in can never be read through the settings. **Settings â Integrations â MakerWorld** shows who is signed in, with **Sign In** and **Sign Out**.
- **English file names:** MakerWorld does not translate file names, so **Settings â Integrations â MakerWorld** chooses who does: a free translation service (MyMemory, no account, about 5,000 characters a day; the default), the AI service set up for AI Tagging, or nobody. Only names that are not already in Latin script are sent, and only the names.

**Fixes:**
- Newer Printables models were added without a picture ("The picture could not be loaded (400)"): their pictures have no resized versions, so the original is used.
- Online models (added from links) no longer open an empty 3D preview with "Error loading model": the details panel has no **3D** button for them, and a preview from elsewhere says there is no file yet and how to download it.
- Saving into a folder that is mounted read-only (`:ro` in Docker) or that JusttPrint may not write to now says so, and what to change, when you pick the folder in **Download from MakerWorld** and when an upload starts. Before, downloads failed with `EROFS: read-only file system`.

**Known limits:** accounts that sign in with an authenticator app (two-factor) may be refused by Bambu Lab; use sign-in with an emailed code. China-region Bambu Lab accounts (bambulab.cn) are not supported yet.

## [7.5.0] - 2026-10-07

**Upgrading:** no changes needed. Reload open browser tabs after the update. The JusttPrint backend now contacts Printables, Thingiverse and MakerWorld when someone uses **Add Links**: allow outgoing HTTPS to `api.printables.com`, `media.printables.com`, `www.thingiverse.com`, `resize.thingiverse.com`, `cdn.thingiverse.com`, `makerworld.com` and `makerworld.bblmw.com` if your network limits it.

**Changes:**
- **Add Links:** **Add Links** in the Library (next to **Upload**) takes a list of Printables, Thingiverse and MakerWorld links, pasted one per line or mixed with other text, up to 200 at a time. Each model is added as an online model with its name, designer, license and picture from the site, and the link as its source. While you paste, the dialog lists each model and marks the ones already in your library (as an online model, or as a file whose source is that link); those are skipped, and so is the same model pasted twice in another form (`/files`, a language prefix, with or without the name). Then it adds them one by one with a status per link; **Stop** finishes the current one. When a site cannot be reached the model is still added, named from the link, with a note to fill in the details; a model the site does not have is left out. Editors and admins only.
- The JusttPrint backend asks each site for one model number at fixed addresses (Printables' and MakerWorld's public APIs, the Thingiverse model page) and loads pictures only from those sites' image servers, so pasted text cannot make it load anything else.

**Fixes:**
- Online models (added from links, or by the old browser extension) no longer show an **Archive** badge on their cards.

## [7.4.0] - 2026-10-07

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- **Install App:** **Settings â Install App** (and **Help**) adds JusttPrint to the home screen or the desktop, with the steps for your browser: one **Install** button in Chrome and Edge, **Share â Add to Home Screen** on iPhone and iPad, and a note when the browser needs HTTPS first. A minimal service worker is registered so browsers offer to install; it handles no requests, so pages load exactly as before. The Guide explains the HTTPS part (a reverse proxy with a certificate is the easiest).
- **Touch screens:** buttons that appeared only on mouse hover are always shown on phones and tablets: a card's heart and **â¦**, the search and **+** buttons beside the details fields, and print history's delete. Small controls are finger-sized: card buttons, the view switch, tabs and chips, the details and multi-edit fields and buttons, the rating stars. A mouse keeps the compact sizes.
- **Phone menu:** the Menu drawer scrolls as a whole, so Help is no longer hidden under Library Storage.

**Fixes:**
- The arrow beside **Open in Slicer** (choose a slicer) was squeezed to half its width on every screen size.

## [7.3.3] - 2026-10-07

**Changes:**
- Removed `assets/sidebar-bg.jpg`, an old background texture nothing used.

## [7.3.2] - 2026-10-07

**Upgrading:** no changes needed. Browsers keep old icons for a while: reload the page, and on a phone remove and add the home-screen icon again.

**Changes:**
- **Sharper logo and icons:** the printer-in-a-hexagon is redrawn as a vector ([assets/icon-mark.svg](assets/icon-mark.svg)) with more detail (lit hexagon with depth, rails, print head, a layered print and a glowing bed), and every icon is rendered from it, so it is crisp from the 16 px browser tab to the 512 px home-screen icon. The README logo and the "3D" placeholder for models without a thumbnail are redrawn too. `npm run build:icons` rebuilds them all after an edit.
- **Images moved to `assets/`:** the logo, icons and placeholder are no longer at the top of the project. `/favicon.ico` and `/3d.png` (the placeholder name stored for models without a thumbnail) still work.

## [7.3.1] - 2026-10-07

**Upgrading:** no changes needed. Browsers keep old icons for a while: reload the page, and on a phone remove and add the home-screen icon again to see the new one.

**Changes:**
- **New logo and icons:** the JusttPrint printer-in-a-hexagon replaces the old Printventory artwork in the browser tab, the home-screen icon (with versions Android can crop to a circle or rounded square), the sidebar, the login page, About, the Terms of Service and shared-link pages, and the README. The installed app's background color matches the app.

## [7.3.0] - 2026-10-07

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- **AI tagging keeps going when you leave:** the JusttPrint backend keeps a Generate Tags run's progress and suggestions. The sidebar shows the run in every open browser (who started it, and how far it is). Close the review with **Run in Background**, or reload the page, and **Review** in the sidebar opens it again with every suggestion so far. **Stop** (in the review or the sidebar) skips the models not started yet. One run at a time: a second Generate Tags while one runs says so. With Puter, the AI runs in the browser that started the run, so that tab must stay open.

## [7.2.0] - 2026-10-07

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- **Undo:** after you change a model's designer, parent model, license, source, notes or tags (one model, or the selected models in multi-edit), a notice at the bottom says what changed, with an **Undo** button. **Ctrl/â Z** (when you are not typing in a field) undoes your last 20 edits one by one, newest first. Undo checks for other people's changes like any edit: tags take back only what your edit added or removed, and a field someone else changed since asks whose value stays (in multi-edit, those models keep theirs and you are told how many).

## [7.1.0] - 2026-10-07

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- **Edits from two browsers at once:** when someone changes a model (its fields, tags, rating, print status or a logged print), every other open browser updates that card and its details panel right away; the details panel waits while you are typing in it. When you save a designer, parent model, license, source or notes that someone else changed after you started editing, JusttPrint no longer overwrites theirs: it shows both versions and you choose **Keep Mine** or **Keep Theirs** (notes also **Keep Both**). Tags merge: what each of you added or removed is kept. For scripts, `save-model` takes `_base` (the values you started from) to get this check; without it, saves work as before.
- **Wording:** the app and the docs say "JusttPrint backend" for the part of JusttPrint that runs in the Docker container (Settings â **JusttPrint Backend**, **Restart JusttPrint Backend**, **JusttPrint Backend Access** for the API token), and example addresses use `<docker-host-ip>`. Nothing else changed: the container name `justtprint-server` and the environment variables stay.

## [7.0.0] - 2026-10-07

**Upgrading:** filament is gone from JusttPrint. **Before updating, take a backup** (**Settings â Backup**) if you might want your filament data back: on the first start of 7.0 the filament catalog, the filaments on your models and the filaments in your print history are deleted from the database. Prints themselves (dates, outcomes, quantities, printers, parts, notes) stay. MCP clients lose the `list_filaments`, `save_filament`, `delete_filament` and `set_model_filaments` tools, and `get_model`, `update_model` and `log_print_event` no longer take or return filaments. Library exports no longer contain filaments, and filaments in older exports are ignored on import. Reload open browser tabs after the update.

**Changes:**
- **Removed:** the Filament page and its sidebar and Settings entries, Add Filament, the Filament section of a model's details panel and of Multi-Edit, the filament picker in Log Print and filaments in the print history, the Filament filter and the filament search field, the material badge on model cards (and on Home and the Queue), the filament and material lists on the Statistics page, the filament actions of the HTTP API and the MCP filament tools.
- The database drops its `filaments`, `model_filaments` and `print_event_filaments` tables on the first start, and the leftover Spoolman settings.
- Removed the "cost and time estimates from filament prices" idea from the to-do list.
- **Fixed:** screen readers could not announce the months of the Statistics chart properly (each month column now has an image role with its numbers).

## [6.6.0] - 2026-10-07

**Upgrading:** no changes needed; slicers set up with the helper keep working. To open models in OrcaSlicer without the helper, add it under **Settings â Slicer â Add OrcaSlicer (no helper)**. Reload open browser tabs after the update.

**Changes:**
- **Open in OrcaSlicer without the helper:** an OrcaSlicer entry added with **Add OrcaSlicer (no helper)** opens models through OrcaSlicer's own `orcaslicer://` links. OrcaSlicer downloads each model straight from JusttPrint and puts it on the plate of the window already open; nothing else needs installing. Each file gets its own download address that ends in its name and works for 30 minutes; up to 10 files at a time, 1 GB each (OrcaSlicer's limit). Tested with OrcaSlicer 2.4.2. It needs OrcaSlicer to reach the server's address, and with HTTPS a trusted certificate.
- Other slicers still use the helper, and so can OrcaSlicer when added with its path.
- Removed the "Send to printer" plan from the to-do list, and the printer form no longer promises a Moonraker integration that does not exist (the Klipper box only shows a badge).

## [6.5.0] - 2026-10-07

**Upgrading:** no changes needed. To open share links from outside your home network, JusttPrint must be reachable from there (a reverse proxy with HTTPS); the links use the address you opened JusttPrint with. Reload open browser tabs after the update.

**Changes:**
- **Collections** (sidebar): group models from any folders. **Add to Collectionâ¦** in the model menu adds one model or a whole selection (tick the collections, or make a new one in the dialog); a collection's page shows its models with **Ã** to take one out, plus **Rename**, **Description**, **Share** and delete (the models stay). Everyone can view collections; editors and admins change them.
- **Share links and QR codes:** **Shareâ¦** in a model's menu, or **Share** on a collection, makes a read-only link that opens without an account, with a QR code to copy, scan or save. Choose whether files may be downloaded and when the link expires (never, or after 1 to 90 days). The page shows names, pictures, designer, license, tags and source links, never notes, file locations or print history, and a shared collection includes models added later. **Settings â Sharing** lists every link with its views, and turns links off. Deleting a collection turns off its links. Editors and admins make links.
- The shared pages have no scripts, are not indexed by search engines, and a link only reaches its own models.

## [6.4.0] - 2026-10-07

**Upgrading:** no changes needed. Every user starts with the layout and color scheme the server had; from now on, changing them changes them for that user only. Reload open browser tabs after the update.

**Changes:**
- **Your own display preferences:** grid or list view, sort order, list columns, panel widths, the folder panel and recent folders, tile size, the De-Dup preferred folder and the color scheme are now kept per user. Until someone changes one, they get the server's value, which stays as the default for new users. The thumbnail colors and lighting stay the same for everyone (admins change them), and the API token and MCP use the server's values.
- **Settings â Appearance â Theme** is open to every user for their own color scheme; only admins can change the thumbnail colors and lighting there.
- **Viewers see no edit controls:** the details panel shows designer, parent model, license, source, tags, filament, notes, rating and print status without ways to change them, and without Log Print or the favorite button; the Queue, Printers, Filament, Home and archive details hide their edit buttons, and Multi-Edit Mode is hidden. The server already refused these edits; now they are not offered.
- Each new user sees the welcome and the Quick Start Guide once, on their first login.
- A deleted user's preferences are deleted with the account.

## [6.3.0] - 2026-10-07

**Upgrading:** no changes needed. To upload files of 5 or 10 GB, set `JUSTTPRINT_MAX_UPLOAD_MB` (for example `10240`) and raise the scan limit under **Settings â General â Performance** (50 MB unless changed), or big models are saved but not added to the library. Behind nginx, `client_max_body_size 32m;` is now enough for any file size. Reload open browser tabs after the update.

**Changes:**
- **Large uploads:** the browser now uploads in 16 MB pieces (`JUSTTPRINT_UPLOAD_CHUNK_MB`), so files of many gigabytes get through reverse proxies with a body size limit and Cloudflare (100 MB per request), and no upload runs into the server's 5-minute request limit. A piece that fails is sent again (for about two minutes); after that, or after a reload, uploading the same file again continues where it stopped, also after a server restart. The progress shows how much has arrived. Cancel deletes what was sent; unfinished uploads are deleted after a day. The server checks the free disk space before an upload starts.
- The upload dialog warns about files larger than the scan limit (Settings â General â Performance), which are saved but not added to the library, and says afterwards how many of the uploaded files are in the library (folder watching may add them first, so "new models" undercounted).
- For scripts: `POST /api/upload` (one request) still works; the pieces API is described in `src/server/uploads.js`.

## [6.2.0] - 2026-10-07

**Upgrading:** JusttPrint now has user accounts. The first start turns your password into the **admin** account (or the name in the new `JUSTTPRINT_USERNAME`): browsers are logged out once, so log in again with the user name `admin` and your usual password. `JUSTTPRINT_PASSWORD` keeps setting that account's password on every start. Scripts that log in with only a password still work, and the MCP API token is unchanged (it acts as an admin). Behind a reverse proxy, raise its upload size limit to use uploads (nginx: `client_max_body_size`). Reload open browser tabs after the update.

**Changes:**
- **User accounts and roles** (Settings â Authentication â Users): admins add people with a user name, password and role. **Viewers** browse, search, preview, download and see Statistics; **Editors** also edit models, tags and the print log, upload, move, trash and delete files, and scan; **Admins** also change settings, backups, Organize, AI setup, HTTPS, the API token and the accounts. The server checks the role on every action (a refused one says why), viewers' model menus only offer Preview, Download, Copy Path and Open in Slicer, and each person sees only the pages and settings their role can use. An admin can change a role, set a new password (which logs that person out everywhere) or delete an account; the last admin and the `JUSTTPRINT_PASSWORD` account stay admins. The login page asks for a user name, and the account menu shows who is logged in.
- **Change Password** (account menu): each user changes their own password, which logs them out in every browser. Server Access now only holds the API token.
- **Upload models from the browser:** drop model files anywhere on the page, or click **Upload** in the Library, choose a library folder and upload. Files stream to disk with a progress bar, never replace a file (a taken name becomes `Name (2).stl`), must be a type the library scans, and may be up to 2 GB (`JUSTTPRINT_MAX_UPLOAD_MB`). The folder is scanned afterwards, so the models show up with thumbnails. Editors and admins only.
- **Statistics page** (sidebar): prints, success rate, failed and cancelled prints and models added for the last 6 or 12 months, 2 years or all time; prints per month by outcome (hover a month, or show the table); and the designers, models, filaments and printers printed most. All from your print log and library.
- Settings are shared by every user: viewers and editors may only save display preferences (view, sort, column layout), and cannot read API keys or tokens.

## [6.1.0] - 2026-10-07

**Upgrading:** no changes needed. `docker logs` now shows less; set `JUSTTPRINT_LOG_LEVEL=debug` when you need the old detail to track down a problem. Reload open browser tabs after the update.

**Changes:**
- **Readable logs:** every line in `docker logs` now starts with the time and its level (`INFO`, `WARN`, `ERROR`). Detail that only helps when tracking down a problem (each database query, each saved model, each hashed file, each menu click) is hidden unless you set `JUSTTPRINT_LOG_LEVEL=debug`; `warn` or `error` show even less.
- **Fixed:** in the Wall view, a ZIP entry's **Archive** label covered the start of its file name. It now sits in front of the name.
- Security review: no HTML is built from library data except model notes, whose Markdown renderer escapes everything and only links to http, https and mailto; new tests try the usual injection tricks against it. Links built from data (a model's source, a printer's web page) only open http and https.

## [6.0.1] - 2026-10-07

**Upgrading:** no changes needed. To free space, delete the old backup and export files under **Settings â Backup** (the page shows how many and how big). Reload open browser tabs after the update.

**Changes:**
- **Fixed:** every **Create Backup** and **Export Library** left a copy in the data folder for good (a copy of the whole database for each backup). They now go into `downloads/` next to the database and are deleted an hour later, once the download has had time to finish.
- **Fixed:** with JusttPrint open in more than one browser, messages meant for one of them reached all: a scan's progress, "Removed N non-existent files", the progress dialog of Import Library and Organize, and the 3MF preview status. They now go only to the browser that started the action; changes to the library still refresh every browser.
- **Fixed:** the scheduled STL Home scan no longer pops up "Removed N non-existent files" in every open browser (the server log still has it).
- **Settings â Backup** lists the backup and export files earlier versions left in the data folder, with their total size and a **Delete Them** button. They are not deleted on their own, because the MCP `backup_database` and `export_library` tools save there too.

## [6.0.0] - 2026-10-07

**Upgrading:** the Filament Manager dialog and Spoolman support are removed.
- Your filaments stay: the catalog, the filaments on your models and in your print history are unchanged. Filaments that came from Spoolman stay as ordinary filaments and can no longer be synced.
- On the first start, the Spoolman settings (server address and API token) and each filament's link to Spoolman are deleted. Keep a backup if you may go back to 5.x.
- If you ran Spoolman with `docker-compose.spoolman.yml`, that file is gone; your Spoolman container is not affected.
- MCP: the `sync_spoolman_filaments` tool is gone.

**Changes:**
- **Removed:** the Filament Manager dialog (Settings menu, the **+** and **âº** in a model's Filament section, Multi-Edit's Manage Filament) and Spoolman: the sync, its settings, the `test-spoolman-connection` and `sync-spoolman-filaments` actions, the MCP tool and the Compose file.
- **Add Filament** is a small dialog of its own, opened from the **Filament** page or the **+** beside a model's filament picker, which also puts the new filament on that model. The color has a picker and a full-width hex field (the old dialog squeezed it to nothing), and a typed color must be a hex code.
- **âº** on a model's filament and Multi-Edit's **Manage Filament** open the Filament page.
- Library exports no longer include Spoolman fields; importing an older export matches filaments by name, vendor, material and color.

## [5.3.1] - 2026-10-07

**Upgrading:** no changes needed. If the server log showed "Could not start Chromium" before, thumbnails are now rendered by the server again. Reload open browser tabs after the update.

**Changes:**
- CI now builds the Docker image on every push and smoke-tests it the way it is run: it must report healthy, run as `PUID`/`PGID`, accept the password, scan the mounted library, serve the web UI, render thumbnails in its own Chromium with no browser open, and close the database on `docker stop`. Run it locally with `npm run test:docker` (needs Docker).
- **Fixed:** on some Linux hosts the container's Chromium could not start ("chrome_crashpad_handler: --database is required"), so the server rendered no thumbnails and only open browsers did. Chromium now gets its own writable folders and no crash reporter, and the server tries again a few times if it still fails to start. Found by the new smoke test.
- **Fixed:** for a library inside a folder whose name starts with a dot (for example `/home/me/.local/models`), every scan removed all its models and added them back as new, losing their tags, notes, ratings and print history. Only folders inside the library count as hidden now.
- **Fixed:** scanning a folder also checked the models of a sibling folder whose name starts the same (`Designer B` and `Designer Bx`).

## [5.3.0] - 2026-10-07

**Upgrading:** no changes needed. Folder watching starts on its own for your STL Home folders; turn it off under **Settings â Scanning â STL Home** or with `JUSTTPRINT_WATCH_FOLDERS=false`. A very large library on an older Linux host can run out of folder watches: the STL Home page then says so, and raising `fs.inotify.max_user_watches` on the host fixes it. Reload open browser tabs after the update.

**Changes:**
- **Folder watching:** JusttPrint now watches the STL Home folders. Models you copy in show up within seconds (with thumbnails), and deleted ones leave the library, without waiting for the next scan or pressing **Scan Library**. It waits until a copy has finished, rescans only the folders that changed, and skips hidden and excluded folders. On by default; switch it off under **Settings â Scanning â STL Home** or with `JUSTTPRINT_WATCH_FOLDERS=false`. Network shares (SMB/NFS) and Docker Desktop on Mac or Windows may not report changes; the timed STL Home scan still covers them. The STL Home page shows how many folders are watched, or why watching failed.

## [5.2.0] - 2026-10-07

**Upgrading:** no changes needed; automatic backups stay off until you switch them on under **Settings â Backup**. To keep backups on another disk, mount a folder there (for example `- /mnt/usb/justtprint-backups:/backups`) and choose `/backups`. Reload open browser tabs after the update.

**Changes:**
- **Automatic Backups** (Settings â Backup): the server backs up the database every 6 hours, 12 hours, day or week and keeps the newest copies (7 unless you change it). Off until you switch it on; the first backup is written right away. Backups go to `backups` in the data folder, or to a folder you choose (**Browseâ¦**), for example a volume on another disk. Each copy is checked before it is kept, and only files named `justtprint-auto-â¦.db` are ever deleted. The page shows the last and next backup and any error, has **Back Up Now**, and lists the backups with **Download** and **Restore** (restoring from the server needs no upload).
- New environment variables `JUSTTPRINT_AUTO_BACKUP`, `JUSTTPRINT_BACKUP_INTERVAL_HOURS`, `JUSTTPRINT_BACKUP_KEEP` and `JUSTTPRINT_BACKUP_DIR` (they win over the page, which shows them locked).
- **Fixed:** in Choose Folder, typing a path while the first folder was still loading could be overwritten, so Enter opened the wrong folder.

## [5.1.0] - 2026-10-06

**Upgrading:** no changes needed. Reload open browser tabs after the update. **Choose Folder** shows the volumes you mount into the container, so mount your models folders as before (see Volumes in the README).

**Changes:**
- **Choose Folder:** Scan a Folder, the STL Home lists (**Browseâ¦**), the Duplicates preferred directory and Organize's folders open a folder browser instead of asking you to type a path. It starts from the volumes mounted into the container and your library folders, lists subfolders, and still takes a typed or pasted path. System, app and data folders cannot be browsed, the same rule as scanning.
- The model menu has **Copy Path** (**Copy Paths** for several models).
- **Fixed:** with JusttPrint open in more than one browser, the model menu acted on all of them: **Download** downloaded the file in every open tab, and **Preview**, **Add Image**, **Manage Thumbnails** and **Generate Tags** opened there too. They now happen only in the browser you clicked in.
- **Fixed:** the Copy buttons for the API token (Server Access) and the MCP address did nothing over plain `http://` on a LAN address; they now copy there too.
- Removed the unused typed-path folder and file dialogs from the server.

## [5.0.4] - 2026-10-06

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- The Multi-Edit panel is redrawn in the JusttPrint 5 style, like the single-model details panel: the selection count as its title, **Select All** and **Clear Selection** side by side, then **Printing**, **Details**, **Tags** and **Filament** sections with labels beside each field, and **Exit Multi-Edit Mode** at the bottom. Its old styles are removed.
- The Remove pickers for tags and filament say "None to remove" and are disabled when no selected model has one.
- Button icons no longer shrink when a label is long.

## [5.0.3] - 2026-10-06

**Upgrading:** no changes needed. Reload open browser tabs after the update.

**Changes:**
- The Multi-Edit and bundle panels on the right now use the same background as the rest of the details column. They had kept an old navy tint and a strip above their heading from before JusttPrint 5.
- The library grid and the details column have thin scrollbars in the theme's colours, and the details column no longer keeps an empty scrollbar strip when it has nothing to scroll.

## [5.0.2] - 2026-10-06

**Upgrading:** no changes needed. The app is unchanged from 5.0.0 (only a test changed).

**Changes:**
- The end-to-end checks of Purge Models first answer a "Thumbnail generation finished" message that the scan check before them can leave behind. On GitHub's slower machines it opened over the Purge Models dialog and blocked its buttons; the test now notes such a message in its output.

## [5.0.1] - 2026-10-06

**Upgrading:** no changes needed. The app is unchanged from 5.0.0 (only a test changed).

**Changes:**
- The end-to-end check "below 1200 px the details open as a drawer over the grid" waits for the drawer's close button and backdrop to appear instead of looking straight after the drawer opens. It failed on GitHub's slower machines (the drawer worked: the next check closed it), and it now reports what it saw if it fails.

## [5.0.0] - 2026-10-06

JusttPrint 5 is a new interface: a sidebar of pages, a redesigned library and details panel, a Home dashboard, pages for the queue, printers, filament, tags, duplicates, organizing and settings, and layouts for laptops, tablets and phones. The library, database and server are unchanged.

**Upgrading:**
- Docker: pull the new image (`docker compose pull && docker compose up -d`). Your data folder, settings and environment variables carry over; nothing to migrate. Reload open browser tabs after the update.
- The menu bar is gone. Everything it had is on a page in the sidebar, under **Settings** (one page, grouped: General, Appearance, Library, Scanning, Slicer, Printers, Filament, Integrations, AI, Server, Authentication, Backup, Advanced, About) or under **Help**. For example: **Tools â Server Access** is **Settings â Authentication â Server Access**, **Tools â MCP Server** is **Settings â Integrations** and **Settings â Server â HTTPS / SSL**, **Tools â Backup/Restore** is **Settings â Backup**, **De-Dup** is **Duplicates**, **Tag/Filament/Printer Manager** are the **Tags**, **Filament** and **Printers** pages.
- The app opens on **Home**; **Library** is the model grid.
- The **Theme** accent color now colors the whole interface. The purple theme is a little lighter (`#b47cfa`) so text on it stays readable.
- If you serve the files yourself instead of using the Docker image, run `npm run build:web`: every style is now in `web-build/app.css`, and `styles.css`, `theme.css`, `mobile-ui.css`, `parts-stock.css`, `printer-management.css`, `notes-markdown.css`, `preview-wall.css`, `thumbnail-progress.css` and `organize-library.css` are removed, as are `bg.png`, `dup.png`, `filament.png`, `file-icon.png`, `roulette.png` and `tag.png`.

**New:**
- **Shell**: a sidebar with every page (Home, Library; Printing: Queue, Printers, Filament; Manage: Tags, Duplicates, Organize, Scan Library, AI Tagging; System: Settings, Help), a Queue badge, **Library Storage** (how full the models disk is) and scan and thumbnail progress. The top bar has the search box (Ctrl/â K) and the account menu. Pages have addresses (`#/home`, `#/library`, `#/queue`, `#/printers/<id>`, `#/settings/<group>`, â¦), so back, forward and reload work.
- **Home**: a greeting with a summary, four figures (models, printed, in queue, printers) that open the matching view, a render of the model printed last (else the newest) in the accent color, Recent Activity (logged prints with outcome, printer and filament, and models added), Your Printers (with maintenance due) and the models added most recently.
- **Library**: "Your Library" with tabs (All Models, Printed, Unprinted, Queue, Favorites), the model count, Grid / Wall / List, the folder panel and a **Filter** popover with every filter; active filters show as removable chips. New model cards: preview with Favorite, More and the rating; title, designer (or folder), file type and filament material badges and the print status.
- **Details panel**: large preview with a thumbnail strip, name and designer, tags as pills, **Open in Slicer** (with a list of your slicers) and **Log Print**, then Details (file, format, size, print status, source, designer, parent model, license, a clickable location, date added, rating), Filament, Notes and Print History. It is a column on wide screens and a drawer below 1200 px.
- **Queue** page: Printing now, Up next (Start, remove) and Completed (queue again).
- **Printers** page: a card per printer with type, firmware, print count, last print and maintenance due; the selected printer shows its web page link, reminders (mark done), maintenance log and recent prints. Add, Edit and Maintenance open the printer forms; Parts opens the Parts Manager.
- **Filament** page: each filament as a spool in its color, with material, diameter, source (manual or Spoolman), how many models use it, its logged prints and when it was last used; search, material chips, Show models and Remove.
- **Tags** page: every tag with its usage, sorted by use or name, search and an Unused filter; create, rename (onto an existing tag merges), delete and show models.
- **Duplicates** page: each group of identical files side by side with preview, folder and size, **Keep this** and **Keep all**, plus Easy, the preferred folder and the scope as before. **Organize** is a page too.
- **Settings** is one page with an index; most settings forms are shown right on it.
- **Responsive**: laptops get the details drawer; tablets an icon rail; phones a bottom bar (Home, Library, Queue, Printers, Menu), the sidebar as a drawer, two cards per row and full-screen details and filters.
- **Accessibility**: every card is one Tab stop with a spoken summary; Enter or Space selects, the arrow keys move, the Menu key or Shift+F10 opens the model menu. A Skip to content link, landmarks, focus handling in drawers, reduced motion, and colors checked for contrast (WCAG AA). The browser tests run an accessibility audit (axe-core) on the main pages and every dialog.
- New read-only server actions for these pages: `get-library-storage`, `get-library-counts`, `get-recent-activity`, `get-recent-prints`; `get-all-filaments` returns each filament's print count and last use, model lists include the first filament's material, and the print filter `in-queue` matches queued and printing models.

**Changes:**
- The design uses the Inter font and Lucide icons, bundled with the app (nothing is loaded from the internet).
- The older dialogs (Printer Manager, Filament Manager, Parts Manager, Metadata Manager, Tag Manager, Stats, System Report and the rest) and the message and prompt boxes use the new colors, type, buttons and inputs.
- Only dropdowns show a dropdown arrow; text fields no longer do.
- The Quick Start Guide, README and GUIDE describe the new interface, with new screenshots (`docs/images/`).
- Fixed: the top bar search and the Queue link did not run a search; card ratings and favorites showed through the Filter popover; the folder tree popover could cover its own button on short screens; on a phone the Menu button took the keyboard focus when the page loaded.
- Removed with the old interface: the menu bar, the old phone layout, the old sidebar's logo, counts and tool buttons, the sidebar resize handle, and two dialogs nothing opened (the old guide and the server mode information; **Help â Installing and Setup** opens the README).

## [4.6.2] - 2026-10-06

**Upgrading:** no changes needed.

**Changes:**
- No part of JusttPrint may run code built from strings any more. The STEP/IGES importer (occt-import-js 0.0.23) is rebuilt with Emscripten's `-sDYNAMIC_EXECUTION=0`, so its JavaScript calls into WebAssembly through plain closures instead of `new Function`, and the model parse worker loses the `'unsafe-eval'` it was the only exception for. Meshes are identical to the npm build on upstream's 56 STEP and IGES test files. `scripts/build-occt-import-js.sh` repeats the build and `vendor/occt-import-js/BUILD.md` records the versions. A test parses STEP and IGES in Node with code generation from strings turned off.
- The `occt-import-js` npm package is no longer installed (only a test used it; the browser always loaded the copy in `vendor/`).

## [4.6.1] - 2026-10-05

**Upgrading:** no changes needed. The Docker image is unchanged from 4.6.0 (only a test changed).

**Changes:**
- The end-to-end check "details add a new designer" waits for the details panel and the card to redraw after the save instead of reading them straight away. It failed now and then on GitHub's slower machines (the app was fine), and it now reports what the panel and card showed if it fails.

## [4.6.0] - 2026-10-05

**Upgrading:** the browser extension no longer works with JusttPrint; uninstall it from your browser. Inbox folders (`JusttPrintInbox`) are no longer read and can be deleted.

**Changes:**
- **Tools â MCP Server â Settings** shows the setup for the AI app you pick: a `claude mcp add` command for Claude Code, a `mcp-remote` config for Claude Desktop, and the config formats Cursor and VS Code expect, each with this server's address and the API token filled in and a line saying where it goes. The single config it showed before only worked as-is in Cursor. The README's MCP section walks through it.
- Removed TestDriver.ai, left over from the original project: its only test logged in to the vendor's demo shop, not JusttPrint, and its GitHub workflow failed on every push without an API key. Gone with it: the `testdriverai` package, `vitest.config.js`, `tests/example.test.js`, `tests/login.js`, and the TestDriver Copilot agent and skill files under `.github/`. The unit tests and the browser suite (`npm run test:e2e`) are unchanged.
- Removed the browser (Chrome) extension: the `chrome-extension/` folder, **Tools â Browser Extension**, the inbox folder JusttPrint checked every few minutes for `*.pvimport.json` files, and the path mapping and copy-to-folder settings that `save-model` applied for it. Models the extension already added, including link-only models, stay in the library and work as before. The listen port setting keeps its old internal name (`browserExtensionPort`) so saved ports still apply.
- Four database tests no longer say to run them through Electron with `ELECTRON_RUN_AS_NODE`; they run with plain Node like the rest (`npm test`).

## [4.5.2] - 2026-10-05

**Upgrading:** no changes needed. Browsers that block popups need to allow them for JusttPrint to sign in to Puter.

**Changes:**
- Puter.com AI tagging works again. Puter.js no longer runs on the library page, where the Content Security Policy blocked it; it runs only on a small sign-in page (`puter-signin.html`) opened in a popup, which hands the Puter login back to the page. **Settings â AI Config** shows the Puter account with Sign In and Sign Out. When tagging needs a login and the browser blocks the popup, a dialog asks for the click. The login is kept in the browser, and a login Puter refuses is replaced by a new sign-in. Puter requests from the server now wait up to 3 minutes, so the first one can wait for the sign-in.
- OpenAI's newer models (gpt-5 family, o1/o3/o4) work for AI tagging and Test. They refused `max_tokens` and a custom `temperature`; OpenAI requests now send `max_completion_tokens`, leave the temperature out for those models, and give them a larger reply limit, since their hidden reasoning counts against it. Claude, Gemini and local servers send what they did before.

## [4.5.1] - 2026-10-05

**Upgrading:** no changes needed.

**Changes:**
- The README is now a short Docker install guide: a four-step Quick Start with the published `ace2123/justtprint` image, Docker Run, the Compose options and environment variables explained, the web app, AI tagging, network shares, GPU, updating and troubleshooting. Development, build and code structure notes are removed.
- The README's menu names match the app (HTTPS is under **Tools â MCP Server â HTTPS / SSL**, backups under **Tools â Backup/Restore**), and **Help â Server Mode Info** lands on the install steps.

## [4.5.0] - 2026-10-05

**Upgrading:** no changes needed for Docker. If you serve the files yourself, rebuild with `npm run build:web`; `search.js`, `query-builder.js`, `renderer.js`, `filament.js`, `grid-refresh.js`, `folder-tree.js`, `sidebar-layout.js`, `mobile-ui.js`, `thumbnail-progress.js` and `vendor/fuse.min.js` are removed.

**Changes:**
- The sidebar's search, sort and filters, and the filter strip above them (chips, AND / OR / NOT, Clear All), are React (`src/web/filters/`). The filters live in one store with a tested query model (`query.ts`) that builds the server request, the chips and the AND / OR / NOT editing. `search.js` and `query-builder.js` (about 2,000 lines) and about 550 lines of `renderer.js` are gone, including filter listeners that were attached twice.
- The sidebar's Folders control, the folder tree popover and the folder rail beside the grid are React (`src/web/folders/`), as are **More filters** and the drag handles that resize the sidebar and the folder panels. `folder-tree.js` and `sidebar-layout.js` are gone. The Folders select now also follows folder changes made elsewhere (a path click in the details panel, a removed chip), and folder names are no longer inserted as HTML.
- The top of the sidebar is React (`src/web/filters/SidebarActions.tsx`): the model counts, the De-Dup, Tag, Filament and Roulette buttons, **Scan Directory**, **Scan STL Home** and **View Entire Library**. **Scan Directory** asks for the folder in the app's own prompt (it used the browser's prompt and asked for a UNC path). Removed: the "Server Mode / UNC paths required" box at the top of the sidebar, and an empty banner under View Entire Library that was never shown.
- The menu bar (Tools, Settings, Help) and the phone layout are React (`src/web/shell/`). Both read one menu definition, so the phone's More sheet no longer copies the menu bar's markup. The phone's app bar, bottom nav, Filters and More sheets, and the details panels' phone buttons (3D, Favorite, Log print) replace `mobile-ui.js`. **Restart Server** asks and reports in the app's own dialogs instead of the browser's.
- The model menu (right-click, long-press, and the card's â¯ button) is React (`src/web/menus/ContextMenu.tsx`). Errors show in the app's own dialog instead of the browser's alert, and menu labels are no longer built as HTML.
- Keyboard shortcuts are React (`src/web/shortcuts.ts`), with one table for the keys and the Keyboard Shortcuts dialog. â / â with Ctrl or â no longer move between models.
- The Terms of Service and welcome dialogs are React (`src/web/startup/FirstRun.tsx`). Escape no longer closes the terms without an answer, which left the app waiting.
- Review Generated Tags is React (`src/web/tags/`), about 1,100 lines of `renderer.js` less. Each model shows once however often the server reports it, so the old duplicate-removal workarounds are gone. Applying shows its progress on the Apply button; it used the shared progress dialog, whose bar had the same id as the scan progress bar in the sidebar and moved that one instead.
- Scanning and thumbnails are TypeScript (`src/web/scan/`, `src/web/thumbnails/`): the render queue (tested), the model loader, the server's bulk thumbnail job and its dialog, and the sidebar progress. About 3,400 lines of `renderer.js` are gone.
- After a scan, the server's thumbnail worker renders every model still without a thumbnail, in the background (it used to be the browser, and only for up to 80 models). Every open page follows a running thumbnail job in the sidebar, also one started by another page, by the server after an STL Home scan, or before the page was reloaded.
- Pages refresh after the server's own STL Home scans. The browser no longer runs its own periodic STL Home scan next to the server's, and a changed STL Home update interval applies from the next scan without a restart.
- A model that fails to render shows its failure image instead of being retried over and over while on screen, and placeholder images are drawn once instead of for every check.
- The grid's toolbar (Detailed / Preview / List, the tile size, Show/Hide columns) and the list view's column header are React (`src/web/grid/`), with the column layout in a tested module (`columns.ts`). About 900 lines of `renderer.js` are gone. Columns are ordered with CSS instead of moving the rows' elements, which React owns.
- The searchable list behind the â° buttons (designers, parent models, licenses, tags, filaments) is React (`src/web/components/ListPicker.tsx`), about 330 lines of `renderer.js` less.
- The grid's model list, the bundle and parent-model groups, selection, the details and bundle panels, multi-edit mode and saving are TypeScript (`src/web/library/`), with the filter check after an edit and the path labels tested. About 2,300 lines of `renderer.js` are gone, along with code nothing called (group tag prompts, a per-card element index, field statistics nobody read).
- `renderer.js` is gone. Its last part (startup, the theme, the update check, Print Roulette, Clear New Flag, Add Image, downloads, the server's thumbnail events, Puter.com AI and the progress dialog for backups and organizing) is TypeScript in `src/web/startup/`, `src/web/ai/` and `src/web/library/actions.ts`. Event forwarders for the old desktop menus, and handlers registered too late to ever run, are removed. Server events that arrive before the page has a listener for them now wait in `server-bridge.js` instead of being dropped.
- Fixed: answering Yes to "Update Available" did nothing; it now opens the release page.
- Fixed: the "Database Cleanup" message after a cleanup never showed (its handler read the message from the wrong argument).
- Fixed: rendering a thumbnail for a ZIP entry left a temporary copy of the file on the server each time.
- Fixed: the backup, restore and organize progress dialogs moved the sidebar's scan progress bar (both used the id `progress-bar`).
- Fixed: a left-click on a card right after right-clicking it was ignored for about half a second (that guard is now only for touch long-press).
- Fixed: **Reveal in folders** on a model at the top level of a ZIP looked for a folder named after the model instead of the archive.
- Fixed: changing a filter while a search was still loading could be ignored. Designer, tag and other names in the filter chips are no longer inserted as HTML.
- Fixed: **Invert Filters** on a query, and NOT in a query, left out every model whose field in the query was empty (for example a model with no designer when the query named a designer).

## [4.4.0] - 2026-10-05

**Upgrading:** no changes needed for Docker. If you build from source, run `npm run build:web` (it now also builds the parse worker, `web-build/parse-worker.js`). Removed files: `preview.js`, `parse-worker.js`, and the bundled three.js r128 copies in `vendor/` (`three.min.js`, its loaders, `OrbitControls.js`, `fflate.min.js`). Behind a strict proxy or CSP of your own, allow `'unsafe-eval'` for `/web-build/parse-worker.js` instead of `/parse-worker.js` (the STEP importer needs it).

**Changes:**
- The details panel's path row is React (`src/web/details/DetailsPath.tsx`). Clicking a folder in it now shows that folder in the library; it used to try to open the folder on the server, which the server refuses. Folder names are no longer inserted as HTML.
- The ZIP bundle panel is React (`src/web/details/BundleDetails.tsx`). Its â button shows the archive's folder in the library (it used to ask the server to open a folder, which the server refuses), and its + button asks for the new tag in the app's own prompt.
- The multi-edit panel is React (`src/web/details/MultiEditPanel.tsx`), and about 2,000 lines of multi-edit and dialog code are gone from `renderer.js`. The + buttons ask for the new designer, parent model, license or tag in the app's own prompt; the separate Add Designer / Parent / License / Tag dialogs and an unreachable bulk-edit dialog are removed.
- Fixed in multi-edit: changing the designer, parent model or license saved once more each time the panel had been opened, and adding a new tag or designer could save twice. **Remove Filament** removed every filament from the selected models instead of only the chosen one.
- Fixed: when the server refreshed the grid (after a scan finished, an MCP edit or an import), the multi-edit selection was silently dropped while the panel still showed the old count, so the next change applied to nothing. The selection now stays, and selected cards stay highlighted.
- **Manage Thumbnails** is React (`src/web/ManageThumbnailsDialog.tsx`). Deleting an image asks in the app's own dialog, the card is redrawn after a delete too (not only after changing the active image), and the buttons can't be pressed again while a change is saving. An unreachable group version of the dialog is removed.
- The **3D preview** is React (`src/web/preview/`) on current three.js (0.181, from npm) instead of the bundled 2021 copy (r128). It looks the same: colors are not color-managed and light intensities are scaled to match the old renderer. three.js is loaded only when a preview first opens (`web-build/engine.js`). `preview.js` is gone.
- Thumbnails and the model parse worker also use three.js 0.181: the thumbnail renderer is `src/web/thumbnails/` and the worker is `src/web/parse/worker.ts`, built to `web-build/parse-worker.js` (the server's relaxed script policy for the STEP library now applies to that path). Thumbnails look the same. The bundled three.js r128 files (`vendor/three.min.js` and its loaders, `OrbitControls.js`, `fflate.min.js`) and `parse-worker.js` are removed, and the page no longer loads three.js at startup: it is fetched with the first preview or thumbnail.
- Fixed in the 3D preview: the 3D preview of a ZIP or folder bundle failed with an error. The canvas was sized once when the preview opened and could end up taller than its area (cut off at the bottom, slightly stretched); it now follows the dialog's size, including full screen and the Studio panel. Esc in "Sit on face" mode leaves that mode instead of closing the preview. Rotate speed is hidden while Auto rotate is off. Error messages are no longer inserted as HTML.
- The grid selection is a TypeScript store (`src/web/selection.ts`) that the cards and the multi-edit panel follow, instead of a set in `renderer.js` kept in step with the cards' classes by hand.
- Fixed: after moving through models with the arrow keys (or J/K) in the details panel, the next grid redraw highlighted the first model again. Print Roulette leaves the chosen model selected.
- Fixed: removing the last tag from a ZIP bundle, or from selected models in multi-edit, did not save. A batch update with an empty tag list now removes the tags.

## [4.3.0] - 2026-10-04

**Upgrading:** no changes needed. `notes-markdown.js` and `print-history.js` are removed; if you serve the files yourself, rebuild with `npm run build:web`.

**Changes:**
- The library grid is React (`src/web/grid/`): its layout (views, columns, ZIP and parent-model groups, the rows near the viewport) is tested TypeScript, and the model cards and group cards (ZIP bundles, parent-model groups) in all three views are React components that redraw from their models. Editing a model updates its card without rebuilding it.
- The details panel's name, source URL, designer, parent model, license and tags are React (`src/web/details/DetailsFields.tsx`). Each change saves once (picking from the â° list used to save twice). The + buttons ask for the new name in the app's own prompt.
- The details panel's notes and the **Edit Notes** dialog are React (`src/web/details/DetailsNotes.tsx`); the Markdown code is TypeScript (`src/web/notes/markdown.ts`) and `notes-markdown.js` is gone. The link button asks for the URL in the app's own prompt instead of the browser's.
- The details panel's filaments are React (`src/web/details/DetailsFilaments.tsx`) and come with the model instead of a second request. The multi-edit filament controls and the sidebar filament filter are unchanged.
- Print status, print history and the **Log a print** dialog are React (`src/web/print/`), and `print-history.js` is gone. Deleting a history entry asks in the app's own dialog instead of the browser's, and Save can't be pressed twice while a log is saving.
- About 5,300 lines of grid code are gone from `renderer.js`, including the 700-line routine that patched each card's DOM after an edit.

## [4.2.0] - 2026-10-04

**Upgrading:** no changes needed for Docker. Building from source now needs `npm run build:web` before `npm start` (the Docker image does this itself). Puter.com AI does not work in the browser yet (the page's security policy blocks Puter.js); use another AI service for now.

**Changes:**
- Every dialog except Manage Thumbnails and the print log is rebuilt in React + TypeScript; the model grid, details panel and 3D preview are next.
- First React + TypeScript screen: **Tools â Server Access** is rebuilt in React (`src/web/`), built with Vite into `web-build/app.js` and mounted into the existing page. It calls the HTTP API directly. Same behavior: change the password (when it is not set by `JUSTTPRINT_PASSWORD`), copy or regenerate the API token.
- The Docker image builds the React screens in a separate stage; the runtime image has no build tools.
- **Tag Manager** is rebuilt in React: create, rename inline (renaming onto an existing name merges the two after asking), search, delete, full screen.
- **Parts Manager** is rebuilt in React: add, edit, step or type quantities, low-stock flags, search, remove. Removing a part now asks in the app's own dialog, and "Part saved." is no longer hidden when the form collapses.
- **Filament Manager** is rebuilt in React: add filaments (with a color picker), Spoolman setup, test and sync, search, remove (asked in the app's own dialog). Assigning filaments to models is unchanged.
- **Printer Manager** is rebuilt in React: onboard and edit printers, open their web interfaces, schedule and complete maintenance reminders, and keep a maintenance log. Confirmations and the notes prompt use the app's own dialogs instead of the browser's, and "Printer added" is no longer hidden when the form collapses.
- **Library Stats** is rebuilt in React. Its two charts are drawn by the page itself, so the bundled Chart.js library (~200 KB) is removed.
- **System Report** is rebuilt in React. Each section shows its result as soon as its check finishes, instead of waiting for both benchmarks.
- **Backup/Restore** is rebuilt in React. Backups and library exports download directly without an extra "download should start" message, buttons show progress and can't be pressed twice, and the grid refreshes before the import result is shown.
- **Keyboard Shortcuts** and **About** are rebuilt in React. The About links are ordinary links that open in a new tab.
- **Performance Settings** is rebuilt in React. Enter saves, and a value like `2.5` is refused instead of being cut to `2`.
- **MCP Server** settings are rebuilt in React and show only what applies to the container: this server's MCP URL, the other addresses, the tool list and the client config. Fixed: the client config shown there had no API token, so clients set up from it were refused; it now includes the `Authorization` header. The unused enable/port controls and the `sync-local-http-server` action are removed.
- **Browser Extension** settings are rebuilt in React. The **Choose folder** button is removed: it opened a native picker that the server always answered with Cancel. Type the inbox path instead (a path on the server). Import now shows progress and says when an import is already running.
- **File Type** settings are rebuilt in React; the file type list comes from the server. Fixed: after saving, the sidebar's file type filter now updates right away instead of after a reload.
- **HTTPS / SSL** settings are rebuilt in React, without the desktop-mode text. Buttons are disabled while a certificate request or save runs, so Let's Encrypt can't be asked twice.
- **AI Configuration** and its prompt editor are rebuilt in React. Changes are now saved only by **Save**; before, typing in the endpoint, model or key fields, or changing the service, saved right away, so Cancel did not undo them.
- The React screens send the page's id with their requests, so the server can show dialogs in, and send progress to, the page that asked (needed for AI tests that run in the browser).
- **Purge Models** is rebuilt in React. Fixed: purging failed with "FOREIGN KEY constraint failed" once any print had been logged. It now also removes print history (as removing a single model does), in one transaction.
- **Theme** settings are rebuilt in React. The dialog now shows the saved model color and lighting when it opens (it could show stale values before).
- **Slicer** settings are rebuilt in React (`slicer.js` is removed). The Browse button is gone: browsers only reveal a file's name, never its path, so it could not fill in the path. Type the slicer's full path on your computer; an empty name is suggested from it.
- **Metadata Manager** is rebuilt in React: rename (or merge) and clear designers, parent models and licenses. Search filters as you type, and the delete prompt names the value it removes.
- **STL Home** settings are rebuilt in React. Fixed: Save ran twice per click, which could start two STL Home scans. The Add Directory buttons (native folder pickers, which never opened in the browser) are removed; type server paths instead.
- **Organize Library** is rebuilt in React (`organize-library-ui.js` is removed). The two Browse buttons (native folder pickers, which never opened in the browser) are removed; type the folder inside the scanned directory and the destination. The grid refreshes after a run.
- **De-Dup** is rebuilt in React (`dedup-preferred.js` moves to `src/web/dedup-keeper.mjs`). Hash generation progress shows inside the De-Dup window instead of a second dialog, and a failed delete is reported once for all files instead of one message per file. The preferred-directory Browse button (a native folder picker, which never opened in the browser) is removed. Fixed: each time De-Dup opened it added another set of hash-progress listeners that were never removed.
- Fixed: a database restore could break requests that arrived while the database was being swapped (on CI it stopped the thumbnail job), and could have created a new session secret, logging everyone out. Login checks now keep the session secret and API token in memory.
- Restoring a backup keeps the server's current password, API token and sessions; they are no longer replaced by the ones stored in the backup.
- Backups use SQLite's online backup, so the database stays open while a backup is written.
- Fixed: opening a dialog or running a menu action (Tag Manager, Clear New, Regenerate Thumbnails, ...) in one browser also did it in every other open browser. Those events now stay in the page that sent them, and the server no longer relays browser events to other browsers.

## [4.1.1] - 2026-10-04

**Upgrading:** no changes needed.

**Changes:**
- Removed server handlers that nothing called (`check-files-exist`, `extract-zip-archive`, `get-duplicate-files`, `calculate-missing-hashes`, `get-models-by-designer`, `get-models-by-directory`, `get-models-page`, `is-server-mode`, `start-extension-server`, `stop-extension-server`, `get-tag-model-count`; `generate-tags` remains an MCP tool only).
- Zip and 3MF files are read with `fflate` only; `jszip` is gone. Entries are listed without decompressing and read on demand. The Send to Slicer helper download is built with `fflate` and keeps its executable installers.
- Removed the empty `fs` package.
- GitHub Actions runs the unit and end-to-end tests on every push (Node 22); the TestDriver workflow moves to Node 22.

## [4.1.0] - 2026-10-04

**Upgrading:** no changes needed. Reload open browser tabs after updating. Behind a reverse proxy, the browser now also sends `POST /api/actions/...` requests; they need the same host or `JUSTTPRINT_ALLOWED_ORIGINS` setup as before.

**Changes:**
- The web UI calls the server over an HTTP API instead of sending calls through the WebSocket. Each action is a defined endpoint (`POST /api/actions/<name>`, listed in `src/server/api-actions.js`) with login, same-origin, argument and library-path checks, and clear status codes (400 bad arguments, 403 path outside the library, 404 unknown action, 500 failed).
- Only the 130 actions the web UI uses can be called. Handlers it never calls (for example `is-server-mode`, `generate-tags`, `get-models-page`) are no longer reachable from browsers.
- Files and previews come back as raw bytes instead of base64 inside JSON.
- Long actions send keep-alive spaces every 15 seconds, so reverse proxies do not time them out.
- The WebSocket now only carries events, server dialogs and Puter AI requests, and reconnects indefinitely (it used to give up after 5 tries).
- `docker-compose.local.yml` names its compose project `justtprint`, whatever the checkout folder is called.

## [4.0.0] - 2026-10-04

**Printventory is now JusttPrint.** This is a clean break: the old names are no longer read, so existing installs need the steps below.

**Before upgrading (existing Printventory installs):**
1. Stop the container cleanly (`docker compose down`), so the database is fully written.
2. In your data folder, rename `data/printventory.db` to `data/justtprint.db`. If `printventory.db-wal` or `printventory.db-shm` files are still there, rename them the same way.
3. In your compose file or `docker run` command:
   - change the volume target from `/root/.config/printventory` to `/root/.config/justtprint` (the host folder stays the same);
   - rename every `PRINTVENTORY_*` environment variable to `JUSTTPRINT_*` (for example `PRINTVENTORY_PASSWORD` â `JUSTTPRINT_PASSWORD`);
   - use the image `justtprint:latest` (build it from this release) and, if you like, rename the service and container.
4. Start it and log in. The 3D preview's studio settings (kept in each browser) start fresh; all other settings are in the database and carry over. An installed web app (PWA) should be reinstalled.
5. **Send to Slicer helper:** download the helper again from **Settings â Slicer** and run its installer; it now registers `justtprint://`. To remove the old helper, run `node printventory-helper.js uninstall` in its folder (Windows `%APPDATA%\Printventory`, macOS `~/Library/Application Support/Printventory`, Linux `~/.config/printventory`).
6. **Browser extension:** reload it from the new `chrome-extension` folder and choose your data folder again. It now writes to `JusttPrintInbox`; move anything still waiting in `PrintventoryInbox` across.

**Changes:**
- New name everywhere: web UI, login page, PWA manifest, docs, package and Docker image (`justtprint`), data folder (`/root/.config/justtprint`), database (`justtprint.db`), environment variables (`JUSTTPRINT_*`), slicer helper (`justtprint-helper.js`, `justtprint://`), MCP server name, backup and export file names, and the browser extension
- The GitHub repository is now `ngolston/JusttPrint`; the update check uses it
- The original MIT copyright notice is kept in `LICENSE.txt`

## [3.1.2] - 2026-10-04

**Upgrading:** no changes needed. If you put Printventory behind a reverse proxy that sets its own `Content-Security-Policy`, make sure it does not replace Printventory's.

**Security:**
- The Content Security Policy now allows scripts only from Printventory's own files (`script-src 'self'`), so injected `<script>` tags and inline event handlers cannot run. Inline scripts and `onclick=` handlers in the page moved to `page-init.js`, and the server no longer inlines `server-bridge.js`. The 3D model parse worker also allows eval, which the STEP library needs.

**Changes:**
- Removed the non-working refresh button and "field not editable" hint from Add New Tag (an old desktop workaround)

## [3.1.1] - 2026-10-04

**Upgrading:** no changes needed. Send to Slicer keeps working through the helper; if you used it from the 3D preview and it failed to download, it works now.

**Security:**
- The server never starts a program for Send to Slicer. A logged-in browser could ask it to run any program in the container (the old `execute-client-command` channel); that channel and all server-side slicer launching are removed. The helper on your computer opens the slicer, as before.

**Fixes:**
- Send to Slicer from the 3D preview now includes a download token, so the helper can fetch the files on a server with a password

**Changes:**
- The slicer path in **Settings â Slicer** is the path on your computer (the placeholder says so). `slicer-launch.js` now lives in `helper/`

## [3.1.0] - 2026-10-04

**Upgrading:** no changes needed for Docker installs. The image's health check now runs `src/server/healthcheck.js`; if you override `HEALTHCHECK` in your own compose file, update the path.

**Security:**
- Removed the old `getSetting`, `saveSetting`, `quitApp` and `get-db` server channels. The first two skipped the protection on secret settings, so any logged-in browser could read the password hash and API token. `quitApp` let any logged-in browser stop the server.
- The Thangs page lookup only loads https links on thangs.com; before, the server would load any address a browser sent (internal services, `file://`). The unused MakerWorld page fetch is removed.
- Server source files that sat next to the web UI (Spoolman sync, print history, ZIP handling and others) could be downloaded from the web server. They now live under `src/`, which is never served.

**Changes:**
- Declining the Terms of Service logs that browser out instead of shutting down the server
- **Restore Database** checks the uploaded file first (it must be a readable Printventory database) and keeps the current database as `printventory.db.before-restore`; before, any file overwrote the library
- `main.js` is gone: the server is split into modules under `src/core/` and `src/server/` (`src/server/app.js` starts it), and server-only files moved out of the web root. No behavior change; Docker setups need no changes

## [3.0.0] - 2026-10-03

**Printventory is now a Docker-only web app.** The Electron desktop app and the Windows, macOS and Linux installers are gone.

**Before upgrading:**
- Desktop users: run Printventory in Docker instead (see the README). To keep your library, stop the desktop app and copy its `data/printventory.db` (Windows: `%LOCALAPPDATA%\Printventory\data`, macOS: `~/Library/Application Support/printventory/data`) into the container's data volume as `data/printventory.db`. Paths in that database must match the folders as mounted in the container.
- Send Support Logs, the Discord and Patreon menu items, slicer Auto Detect and the old website links are removed.
- Docker installs from 2.3.0 need no changes.

**Changes:**
- Confirmations and errors from the server (Pull Metadata, Purge Models, Tag from Folder, Send to Slicer errors and more) show in your browser and wait for your answer; before, they were answered Cancel or never shown
- Text prompts (Metadata Manager rename, group tags) open an in-page dialog; in Docker they opened an invisible native window and never returned
- Folder pickers (Organize Library Browse, Scan Directory) ask for a folder path inside the container
- Slicer **Browse** opens the browser's file chooser again (it did nothing on the Node-based image); **Auto Detect** is removed because it searched the container, not your computer
- The update check reads GitHub Releases of ngolston/Printventory (beta users include pre-releases), and the Update button opens the release page in your browser. The old project website is no longer used
- Removed the FAQ and Support Printventory menu items, which opened pages on the old website; the About link points to the GitHub repository
- Removed everything tied to the upstream project and its services: the beta release and community-chat announcement scripts and workflow, the push scripts for its GitHub repository, the community-chat and Patreon menu items, and Send Support Logs (it uploaded to that chat). GitHub links point to ngolston/Printventory
- `src/` is no longer served as static files (server code was downloadable)
- The release zip (`printventory-docker-<version>.zip`) contains every file the image needs (it was missing `.npmrc`, so `npm ci` failed) and unzips into its own folder
- `docker-compose.yml` mounts `./models` as the library by default instead of a leftover `C:/test_files` test path
- `npm start` runs the server on plain Node; the code no longer depends on Electron (`main.js` is about 2,000 lines shorter)
- `npm test` runs every unit test; `npm run test:e2e` starts the server with a fixture library and checks the API, security rules and the web UI in a browser (58 checks)

## [2.3.0] - 2026-10-03

**Before upgrading a Docker install:**
- Set `PRINTVENTORY_PASSWORD`, or read the generated password with `docker logs` after the first start.
- The container now runs as user 1000:1000. Set `PUID`/`PGID` to the owner of your library files if that differs.
- Reinstall the Send to Slicer helper from Settings â Slicer.
- Behind a reverse proxy that rewrites the host name, set `PRINTVENTORY_ALLOWED_ORIGINS`.

- Server Mode requires a login. Set the password with `PRINTVENTORY_PASSWORD`, or use the one printed in the server log on first start, and change it under Tools â Server Access
- MCP clients authenticate with an API token; the MCP client config includes it
- The file and download endpoints only serve files inside the library folders, plus backups and exports. The live database and certificates can no longer be downloaded
- The server no longer serves server code, `node_modules` or `package.json`
- WebSocket connections and state-changing requests from other websites are refused
- Send to Slicer links carry a short-lived download token. Reinstall the helper from Settings â Slicer
- Browser and MCP requests can only read, delete or move files inside the library folders. Scans and Organize Library cannot target system or app folders, and MCP backups and exports only write to the library or data folder
- Security headers on every response, and `X-Powered-By` removed
- Replaced the abandoned `xmldom` with `@xmldom/xmldom`, updated Puppeteer to 25, and applied the other dependency security fixes
- The Docker image builds from a clean clone of the repository
- Symlinks inside the library cannot be used to read or write files outside it
- `PRINTVENTORY_TRUST_PROXY` lets the login rate limit see real client addresses behind a reverse proxy
- Removed the legacy `/api/extension-upload` route and its upload-directory setting (`EXTENSION_UPLOAD_DIR`). The extension uses the inbox folder
- The Docker container runs as a regular user. Set `PUID`/`PGID` to the owner of your library files (default 1000:1000; `PUID=0` keeps root). The data folder is re-owned on first start
- The Docker image includes Electron instead of downloading it on every new container's first start
- Docker reports the container as healthy or unhealthy (`HEALTHCHECK`)
- New Docker settings: `PRINTVENTORY_ENABLE_ZIP`, `PRINTVENTORY_FILE_TYPES`, `PRINTVENTORY_SCAN_EXCLUDE` and `PRINTVENTORY_AI_*` (applied on every start)
- Setting values, including API keys, are no longer written to the log
- `docker stop` closes the database cleanly before exiting, and the quit backup is taken after a checkpoint
- `npm run docker:hub:multiarch` publishes one image for Intel/AMD and ARM (Raspberry Pi, Apple Silicon, many NAS boxes)
- The Docker image runs the server on plain Node.js instead of Electron (2.46 GB â 1.11 GB). Thumbnails render in headless Chromium inside the container; STL Home scans run in the server. Existing data volumes keep working
- Server mode on Linux and macOS hosts (outside Docker) accepts normal absolute paths; only Windows requires UNC paths
- Usage tracking (GoatCounter) is removed, and old tracking settings are deleted from the database
- The startup update check waits for the terms to be accepted, follows the beta channel for beta users, and can be turned off under About â Updates

## [2.2.16] - 2026-10-02

- Organize Library copies models from a scanned folder into a folder structure you choose, checks free space, and removes each original only after the copy is verified. Zip archives can move packed when zip support is on
- De-duplication can keep the copy that lives under a preferred directory, including files in subfolders

## [2.2.15] - 2026-10-02

- Startup repairs tag links that still point at a removed models table, and retries a tag save that failed for that reason
- Tag names are inserted as text, so a tag cannot inject markup into the page
- Tag rename and other text prompts open in a sandboxed window
- The details name no longer snaps back to the previous model when the filter or selection changes
- The grid keeps the selected model selected when it repaints
- Exporting the library and loading print history read each related table once
- Send Logs in installed builds reads a bundled support webhook. The webhook URL stays out of the repository

## [2.2.14] - 2026-10-02

- Tag from Folder can run on files a scan newly adds, using the folder levels from AI Configuration, without calling AI
- Scans say how many files were skipped because they are larger than the max file size
- Selecting a folder inside a zip matches entries stored with mixed slashes, and does not include a sibling folder with a similar name
- Thumbnail updates keep your place in the library
- The path tree shows distinct folder, file, and zip icons
- Server mode scan and database progress events reach the page
- Stopping the Docker container exits cleanly
- Switching between detailed and preview keeps the selected model selected and in view

## [2.2.13] - 2026-10-01

- Saving slicer settings says which name or path is already used when two entries match
- Server and Docker mode can Send to Slicer through a local helper. Slicer Settings downloads a package already set to this server. The installer registers a printventory:// protocol on Windows, macOS, and Linux, and downloads the official Node.js LTS release when Node is not already installed.
- STL Home accepts a list of directories, using the same add and remove controls as excluded directories
- Startup scans every STL Home directory, on the desktop and in Docker
- STL_HOME accepts one path or several, separated the same way as STL_HOME_EXCLUDE

## [2.2.12] - 2026-10-01

- Library scans skip folders that start with a dot, extra folder names you list, and directories excluded from STL Home
- Search can leave notes out of all-fields search
- AI tagging sends parent folder names and the model description, waits out rate limits, and Tag from Folder applies those folder names without calling the AI
- Open in Slicer starts another instance when that slicer is already running
- STL preview rejects files that are not a real STL
- Help menu can send a redacted support log
- Linux AppImage starts without the setuid sandbox helper

## [2.2.11] - 2026-09-29

- Printer Management: save printers, maintenance logs, and scheduled reminders
- Parts Stock inventory, deducted when a print is logged
- Markdown model notes
- Detect installed slicers from Settings
- Filament manager shows how many models use each spool, with a collapsible add form

## [2.2.10] - 2026-09-20

- ChiTuBox (`.chitubox`) and VOXL (`.voxl`) thumbnails/previews from embedded images when present
- Preview wall: open button labeled **Preview** and centered; `...` menu no longer sits under the selection check
- Studio disabled for image-only formats (F3D, ChiTuBox, VOXL)
- Stop infinite thumbnail retry hang when image-only files have no embedded preview

## [2.2.9] - 2026-09-19

- F3D thumbnails and 3D preview from Fusionâs embedded `Previews/small.png`
- File Type settings save no longer fails in Docker/server when unchecking a type (`getAdditionalFileTypesCatalog` missing)

## [2.2.8] - 2026-09-18

- STEP/STP thumbnails and 3D preview, including assemblies that only reference sibling part files
- LYS thumbnails from embedded `preview.png`, or by rendering the stored mesh when no preview image exists
- OBJ 3D preview (library thumbs already rendered OBJ)
- PLY and IGES thumbnails and 3D preview

## [2.2.7] - 2026-09-17

- 3D Preview Studio: lighting, materials, backdrops, reflections, shadows, and save image
- Multi-part 3MF part picker and click-to-focus in preview

## [2.2.6] - 2026-09-15

### Added

- **Tag Manager rename** â Click a tag to rename it across the library (for example a typo). Clear the name and press Enter to delete it.
- Multi-Edit **Edit Tags** opens Tag Manager. Untag from selected models stays on that panel.

### Changed

- Preview tiles show filenames without hovering.
- Click an expanded folder or ZIP group to collapse it. Click empty grid space to deselect the selected model.
- **AI Tagging** â Local OpenAI-compatible servers (Custom, Ollama, LM Studio, and similar) no longer require an API key.

### Fixed

- Tag Manager Full Screen resizes the dialog and keeps existing tags visible.
- The library grid no longer stays empty on launch until you switch views.

## [2.2.5] - 2026-09-11

### Added

- **List view columns** â Show/hide columns, drag header edges to resize, and drag headers to reorder. The layout is saved.
- Zip/group list rows use the same columns, with aggregated size, date added, parent directory, designer, parent model, print status, and tags.
- **AI Tagging: Claude** â Settings â AI Tagging includes Claude alongside OpenAI, Gemini, and Puter (default model `claude-haiku-4-5`).
- **MCP** â Additional library tools for tags, filaments, print events, parent models, metadata rename/delete, thumbnails, duplicates, and hash status.

### Changed

- List view **Printed** column is now **Print Status**.
- List sort headers show an arrow only (no background highlight).

## [2.2.4] - 2026-09-07

### Added

- **HTTPS / SSL settings** â Settings â HTTPS / SSL for server, Docker, and the desktop Browser Extension / MCP listener. Custom PEM paths, Let's Encrypt (HTTP-01), or a self-signed cert (defaults to localhost). Env `PRINTVENTORY_TLS_*` still overrides the UI.
- Server/Docker **HTTPS / SSL** settings include a listen port (default 5000) so the app can bind something other than DSM's port 5000. Map the same port on the host (`PRINTVENTORY_PORT` seeds the setting when empty).
- **PWA / mobile UI** â Server and Docker can be installed as a PWA; phones get a compact layout.
- **Browser Extension inbox** â Printventory Watcher can queue model pages/downloads without the app running; Settings imports from the inbox folder.

## [2.2.3] - 2026-09-05

### Added

- **Print lifecycle and history** â Status is no longer a Printed checkbox. Each model has Unprinted / Want / Queued / Printing / Printed / Failed, plus an append-only print log (date, Printed/Failed/Cancelled, quantity, notes, filaments used). Click a card badge to log a print (reprints increment `Printed ÃN`); Shift-click changes status only. Details panel has a status dropdown, Log a print, and a deletable history list. Filters include each status plus Ever printed / Never printed (from successful logs). Sort by last printed, print count, or status. Existing `printed = 1` rows keep Printed with âNo logged prints yetâ â no fake history is invented. Send to Slicer does not auto-log a print.
- **Folder-tree library explorer** â A Folders filter (roots + recent) with a â° popover tree of scanned directories (counts, ZIP bundles highlighted). Click a folder to set the existing Directory chip. Optional Folders rail next to the grid for hopping between folders. The tree is a picker for a filter you already have; it does not replace the grid.
- **Sidebar layout** â Search and sort stay pinned. The long filter stack auto-collapses when model details open so the details panel can use the remaining height. Sidebar and Folders panel (popover and rail) are drag-resizable; last widths are remembered.
- **De-Dup on the current view** â De-Dup can hash/compare the current library filters (designer, tags, query builder, search, and other chips) instead of always scanning the entire collection.
- **Filament catalog and Spoolman** â Assign filaments to models (vendor, material, color). Filter the library by filament. Optional pull-only Spoolman sync of the filament catalog (URL + API token; Test Connection / Sync Now). Filament chips pre-fill on Log a print.
- **MCP Server (experimental)** â Connect a local AI agent (Cursor, Claude Desktop, VS Code, and similar) to the library over Streamable HTTP at `/mcp` while Printventory is running. Desktop: Tools â MCP Server enables a localhost listener (same port as the Browser Extension, default 5000); copy URL or client `mcpServers` JSON from the dialog. Docker/server mode: `/mcp` is always available on the host â no toggle. Tools: `search_models`, `get_model`, `update_model`, `get_library_stats`, `get_folder_tree`, `list_tags`, `add_tag`, `list_designers`, `list_licenses`, `get_models_missing_thumbnails`, `get_thumbnails`, `set_thumbnail`, `add_thumbnail`. Agents can list models missing thumbnails, render images locally, and write PNG/JPEG back with `set_thumbnail`. Any client that can reach the endpoint can read and change library data; use on trusted networks only.

### Fixed

- Invert Filters is no longer clipped at the bottom of the sidebar when More filters is expanded.
- The sidebar scrolls again so extra filters and model details are reachable instead of being clipped with no scrollbar.
- Nested `.3mf` models inside ZIP archives no longer fail hash generation with `Invalid local header` / `unexpected end of file`. Zip extraction is serialized per archive and falls back to fflate/JSZip when `node-stream-zip` cannot read an entry.
- Docker/server Dedup no longer reports that every file hash failed when models already have SHA256 hashes, when hash generation takes longer than the WebSocket timeout, or when Windows library paths need to be resolved to the container mount.

### Database

- New on `models`: `print_status`, `print_count`, `last_printed_at`. `printed` remains a derived flag so existing filters keep working.
- New tables: `print_events`, `print_event_filaments`, `filaments`, `model_filaments`.

## [2.2.2] - 2026-08-31

### Fixed

- MeshyAI and other Bambu Studio / Orca 3MF files now render thumbnails and 3D previews when the mesh is stored in a separate Production Extension part (`3D/Objects/*.model`) instead of failing with `Cannot read properties of undefined (reading 'mesh')`.

## [2.2.1] - 2026-08-21

### Fixed

- Fixed error in Slicer parameter â Open in Slicer no longer passes `--single-instance=0` to Bambu Studio / Orca / Snapmaker Orca (that flag is PrusaSlicer-only and caused "Invalid option --single-instance").
- Slicer Settings name field is editable before choosing a path; browsing for an executable also suggests a name when the name is empty.

## [2.2.0] - 2026-08-16

### Added

- Folder and ZIP bundle grouping â models that share a parent folder or ZIP archive appear as a single card with a details panel
- Bundle 3D preview â open every STL/3MF part in a folder or ZIP in one grid layout with per-part colors
- Send to Slicer from preview â send the current model or entire bundle to your configured slicer (new instance on macOS)
- Query Builder, new Preview view, and customizable list columns
- New models tagged "New" until edited, parent-model grouping, LYS/LTY file support, and library disk-usage stats
- Docker/server NVIDIA GPU support, in-container thumbnail generation, and thumbnail progress UI

### Fixed

- Bug fixes and performance optimization

## [2.1.21] - 2026-08-07

### Changed

- Replaced Google Analytics (GA4) with GoatCounter for usage reporting. Still gated by **Enable Usage Reporting** in About.

### Fixed

- First launch after install could leave Electron processes running with no visible window (kill in Task Manager, then relaunch worked). Main window now force-shows after a short timeout, second-instance focuses call `show()`, Chart.js/Fuse.js are vendored locally instead of blocking on a CDN, and UI load has a timeout with `file://` fallback.

## [2.1.20] - 2026-08-07

### Added

- Stats panel shows total library disk usage and per-type byte sizes (3MF / STL / Other) alongside counts.
- Grid multi-thumbnail carousel upgrades from list metadata (`hasMultipleThumbnails`) without loading full thumbnail blobs up front; default-thumbnail changes broadcast live so carousels stay in sync.

### Changed

- Bundle/archive details modal lists models instead of a contents table, with simpler layout and actions.

## [2.1.19] - 2026-08-03

### Fixed

- Directory labels in Detailed/List/details now show the full parent path (including drive letter) instead of only the leaf folder name, so thumbdrive/USB scans are not confused with similarly named folders on other drives. Files in the root of a drive show as `E:\` (not a bare `E:`). Zip entries include the zip's on-disk location.
- Grid thumbnail hydrate no longer logs `Failed to generate thumbnail` / `Render task pruned` when virtual-grid rebuilds or scroll drops off-screen queue jobs (expected). Also prevents a prune from clearing the pending slot while the same file is still mid-render, which could start duplicate concurrent loads.
- On-screen models without thumbnails are re-queued after scroll prune / queue soft-cap. Virtual-grid was keeping recycled DOM cells and never calling `createModelItem` again, so visible placeholders could stay stuck on `3d.png` even though priority favors the viewport.
- ZIP/folder group cards and Generate Missing Thumbnails no longer stay stuck on `3d.png`: detached `renderModelToPNG` callers now pass `retainDetached` so the post-load scroll-prune check does not abort after a successful load (regression from 2.1.17/2.1.18).

## [2.1.18] - 2026-08-03

### Fixed

- Desktop Scan Directory hung at `0 / N models` after 2.1.17: scroll-queue pruning treated scan dummy thumbnail containers as off-screen and discarded them (promises never resolved). Scan/batch jobs now keep detached tasks (`retainDetached`).
- Docker NVIDIA: stop calling `forceContextLoss` during thumbnail recycle/cleanup (it restarted Chromiumâs GPU process and flooded logs with Skia OOM / `CreateSharedImage` errors). Soft-dispose instead, disable GPU compositing in the entrypoint, cap NVIDIA WebGL concurrency to 1, and filter residual Chromium GPU-recovery stderr.

## [2.1.17] - 2026-08-02

### Fixed

- Server mode: 3MF preview rendered blank (0Ã0Ã0 mm) because WebSocket JSON mangled Float32Array/Uint32Array geometry buffers (#72).
- Docker/server mode: scrolling the grid into models without thumbnails no longer floods `get3MFImages` / WebGL work â prune off-screen queue jobs, cap queue size, fetch only top-scoring compressed 3MF images, and quiet verbose extract logs.
- Docker: suppress Chromium `ERROR:dbus` / âFailed to connect to the busâ log spam (start system bus when possible; filter remaining noise).
- Docker: Generate Missing Thumbnails OOM (V8) â stream path chunks, concurrency 1, pause grid WebGL while bulk job runs, expose GC / cap heap under 4g container limit.
- Docker NVIDIA passthrough was ignored because the entrypoint always forced SwiftShader; hardware path now used when a device is detected (requires `NVIDIA_DRIVER_CAPABILITIES` including `graphics`).
- Server mode reported a hardcoded app version `1.22.5` (log/About); now uses `package.json` via `get-app-version`.
- Docker: V8 heap no longer hard-capped at 3072MB â auto-scales from the container cgroup limit (or 8192 when unlimited); override with `PRINTVENTORY_MAX_OLD_SPACE_MB`.

### Added

- System Report: show Client GPU (browser WebGL) and Server/App GPU (nvidia-smi + Electron renderer / GL backend).
- Docker: auto-select NVIDIA WebGL when a GPU is present (`PRINTVENTORY_GPU=auto|nvidia|swiftshader`); otherwise SwiftShader.

### Changed

- Preparing for 2.2 Public

## [2.1.16] - 2026-07-27

### Changed

- Docker/server mode: Generate Missing and Regenerate Thumbnails now run in the container (hidden Electron + SwiftShader WebGL) so progress continues when the browser tab is unfocused.

## [2.1.15] - 2026-07-25

### Added

- Show a modal progress bar for Regenerate Thumbnails and Generate Missing Thumbnails (including purge/load phases).

### Fixed

- Docker Fixes

### Changed

- Prepare for 2.2 Public Release

## [2.1.14] - 2026-07-25

### Fixed

- Fixed failed thumbnail regeneration

### Changed

- Prepare for 2.2 Public Release

## [2.1.13] - 2026-07-22

### Fixed

- Faster cold start: bundle column migration no longer rewrites every non-ZIP model on each launch (one-shot zip-only backfill), and extract-temp cleanup no longer blocks window creation or readdirâs the full OS TEMP folder at startup.

## [2.1.12] - 2026-07-21

### Fixed

- Fixed thumbnail generation for models inside ZIP archives: `get-file-stats` now reads entry size from the archive instead of `fs.stat` on the virtual `zip::` path (which caused ENOENT and left archive STLs on the default `3d.png` placeholder).

## [2.1.11] - 2026-07-21

### Fixed

- Fixed issue where directories were being grouped. Bundle grouping is limited to ZIP archives (and `parentModel` metadata groups); plain folder siblings stay as individual models. Legacy `folder:` bundle keys are cleared on startup.

## [2.1.10] - 2026-07-21

### Fixed

- Folder/ZIP group cards no longer aggregate every child thumbnail into a runaway `1/539`-style carousel; carousel is capped (12), uses one primary image per part, and hydrates without per-child badge updates or `getAllThumbnails` storms (also speeds up startup on large libraries).
- Bundle group card meta text no longer appends the long âright-click Previewâ hint inline; overflow is clipped cleanly in list/detailed/preview layouts.
- Bundle details sidebar spacing no longer inherits the blanket `.model-details div` margin on every nested element.
- Folder/ZIP group **icons** no longer stay stuck on the generic `3d.png` placeholder: grid rows omit thumbnail blobs, so groups now prioritize `hasThumbnail` children, fetch the first wave in parallel, and cache results across virtual-grid recycles (fixes blank zip/folder icons and reduces long startup churn).
- Large flat STLs (e.g. ~400mm plates) no longer save blank/transparent grid thumbnails: thumbnail camera far plane now matches preview, framing centers after orientation, and clipped empty thumbs are detected and regenerated.
- Docker image now includes `bundle-keys.js` (required for folder/ZIP bundle grouping in server mode).

## [2.1.9] - 2026-07-19

### Fixed

- ZIP model extracts now always land under the OS temp folder (`printventory-extracts/`), never beside library files, and are cleaned up after preview/read, slicer launch, open, download, app quit, and on startup.

## [2.1.8] - 2026-07-19

### Added

- **Folder and ZIP bundle grouping** â When scanning, models that share the same parent folder or the same ZIP archive (2+ files) are grouped into a single row in List, Preview, and Detailed views. Single-file folders stay as individual entries.
- **Bundle 3D preview** â Click a folder or ZIP bundle to open one preview dialog showing every STL/3MF part laid out on a grid, with per-part colors for clarity. Up to 32 previewable parts per bundle.
- **Bundle details panel** â Double-click a bundle (or use **Open 3D preview** from the panel) to see path, combined size, print status, and a sortable file list. Chevron still expands/collapses the bundle in the grid.
- **Send to Slicer in preview** â The 3D preview dialog includes a **Send to Slicer** button. Works for single models and full bundles (all STL/3MF paths). If multiple slicers are configured, a picker is shown.
- **New slicer instance on send** â macOS launches slicers with `open -n` so a new window opens even when the slicer is already running. Prusa-family binaries also receive `--single-instance=0` when launched directly.
- **`bundle-keys.js`** â Shared logic to derive `bundleKey`, `bundleLabel`, and `bundleKind` from file paths (including `zipPath::entry` paths).
- **`npm run test:bundle`** â Unit tests for bundle key derivation.

### Changed

- Scan insert/update and `saveModel` persist bundle metadata (`bundleKey`, `bundleLabel`, `bundleKind`) with automatic migration on startup.
- Context menu **Open in Slicer** and preview **Send to Slicer** share the same launch helper (`buildSlicerLaunchCommand` / `open-file-in-slicer` IPC).
- `window.openSlicerSettings` is exposed from `slicer.js` for use from the preview flow.

### Database

- New optional columns on `models`: `bundleKey`, `bundleLabel`, `bundleKind` (backfilled on existing databases).
