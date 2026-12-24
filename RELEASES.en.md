# WorkDraw release notes

Desktop (Windows `.exe`, Electron) + browser edition. Project file: `.wdf` (old `.cbs` and `.json` files still open; saving writes a `.wdf` with the same name).
Turkish version of these notes: [RELEASES.md](RELEASES.md)

## 2.13.0 (24 December 2026)
- **Resize a whole group from one corner.** Selecting a group shows a handle at the bottom right corner of its frame; dragging it scales everything in the group by the same ratio and shows the percentage.
  - Boxes, symbols, device blocks, tables, pictures, **text**, line widths, arrows, elbows and corner radii scale together; line breaks and connections stay as they are.
  - The handle is not shown for a group that contains a locked item. For groups with more than 800 items only the frame is shown while dragging and the change is applied on release.
- **Text also scales when you resize a single item.** Dragging the corner makes the text larger or smaller with the box. Making it only wider or only taller leaves the text as it is.
  - **Shift**: keep the aspect ratio. **Alt**: keep the text size.
- **Free lines can now be part of a group.** Before, they were left out and stayed behind when the group moved. The first click on a line in a group selects the group, the second one selects the line.
- On crowded boards connection points are not drawn while more than 60 items are selected.
- Test: `tests/t350/resize.js`.

## 2.12.0 (22 December 2026)
- **89 new symbols.** Devices, parts and marks that appear in a real broadcast facility Visio drawing but were missing in WorkDraw, plus matching ones (all our own drawings, no brand names).
  - **Broadcast (8 → 67):** 40 device blocks (CCU, camera, playout, CG, vision mixer, master control, SDI router 12 / 32 / 96, video patch, multiviewers, frame synchronizer, up/down/cross and HDMI / SDI converters, scan converter, audio embedder / de-embedder, distribution amplifiers, modular frame, encoder, decoder, IRD, IP decoder, bonding receiver, software mixer, ingest, videowall server, LED processor, WFM, audio monitor, audio mixer, sync generator, generic device) and 19 small symbols (jimmy jib, studio and PTZ camera, prompter, LED wall, SMPTE fiber, signal tags…).
  - **IT (20 → 34):** workstation, keyboard, mouse, CPU, RAM, SSD, HDD, graphics card, DisplayPort, HDMI, RJ45, USB, SFP, network connection.
  - **New category: Flowchart, marks (16):** delay, document, manual input, off-page connector, cross, check, question, warning, centre line, tree branches, checkered area…
- **Every input and output of a device block is a real connection point.** **Double-click** the block (or right-click → *Edit device*) to change its name, brand / location, IP / note and port names; up to 200 ports per side. When the ports change, connected cables stay on their own port.
  - Resize the block from its corner; *Fill* changes the body colour. It comes out the same in PNG, PDF and SVG; it goes to Visio as a picture and stays editable when brought back into WorkDraw.
- Test: `tests/t340/device.js`.

## 2.11.0 (22 December 2026)
- **Crowded projects no longer stutter.** Measured with a real Visio drawing (about 6,700 items, 2,500 lines) in a test environment without a graphics card:
  - Clicking to select a box is 9–15× faster, hovering 2–6×, dragging 2–3.5×, scrolling 1.5–3.5×.
  - **Why it was slow:** every box was drawn together with four connection points, a resize handle and a link icon even when none of them was visible; off-screen boxes were processed in every frame, and dragging recalculated the whole drawing.
  - On boards with more than 400 items, off-screen items are now skipped, connection points are drawn only on hover, and dragging recalculates only the moved items and the lines they touch. The drawing looks the same.
- **Shift + mouse wheel** scrolls the page left / right.
- **Autosave** (Windows edition): projects that have a file are saved to their `.wdf` about 10 seconds after a change and when you leave the window.
  - On by default; turn it off with *File → Autosave*, the choice is remembered. The status is shown at the right end of the tab strip (“Saved 14:32”).
  - It never opens a dialog for a project that has not been saved yet: press Ctrl+S once first. Old `.cbs` / `.json` projects are covered after their first manual save.
  - If the file was changed elsewhere or is missing, it does not overwrite it; it stops and tells you.
- Changes on the patch panel label page now also count as unsaved.
- Tests: `tests/t330/perf.js`, `tests/t330/autosave.js`.

## 2.10.0 (22 December 2026)
- **Large Visio drawings now open with their Visio layout instead of a tangle.**
  - **Why it happened:** the import enlarged every box smaller than 20 px to 20 px, and text that did not fit stretched the box. In dense drawings the boxes ended up on top of each other. Boxes now keep their real Visio size; if text does not fit, the text shrinks slightly instead of the box growing.
  - **Line ends stay in place.** They used to be pulled to the middle of the nearest box side. Ends that touch a box edge are attached to that box and move with it.
  - **Text inside groups is imported.** Groups that contain text open as editable, grouped parts. Drawings without text stay a single image.
  - Rotated text, images that come from masters (such as camera icons), dot line ends, line labels, Visio's numbered colours and line/fill settings inherited from styles are imported too. Guides and hidden layers are skipped.
  - Lines that pass over shapes and lines with dot ends go to a “Top lines” layer.
- **Speed in large drawings**: redrawing is about 10 times faster with thousands of items.
- Calibri added to the font list (used if installed on the computer).
- Known limits: projects imported earlier are not repaired automatically; import the .vsdx file again. Visio gradients and semi-transparent pattern fills are simplified.
- Test: `tests/t320/visio.js`.

## 2.9.2 (1 December 2026)
- **Placing a bend no longer connects the line to a surrounding frame.** In 2.9.1 a click *inside* a shape also counted as a connection, so clicking inside a large frame (container box) to place a bend connected the line to that frame. A shape's interior is no longer a target: a line connects only when you click a **point / connection point** or the shape's **edge** (within 8 screen pixels, inside or outside). Clicking anywhere else places a bend (corner point).
- Test: `tests/t310/line.js` (bend-inside-a-frame case added).

## 2.9.1 (1 December 2026)
- **Drawing lines by hand no longer connects automatically.** Previously, when the cursor came within about 40 px of a box, the line jumped to that box's connection point and a click connected it there. Now:
  - The line preview always follows the cursor (with the chosen angle rule: 90° / 45°, Shift switches).
  - When the cursor is over a place it can connect to, only a small **ring** marks that point; the line is not pulled there.
  - A connection is made only on **click** (or on release when dragging) and only when the cursor is **on a point / connection point, on the shape's edge** (within 8 screen pixels) or **inside the shape**. Clicking a little further away adds a corner point instead.
  - The same rule applies when starting a line: a line started near a box (but not on its edge) starts where you clicked, not from the box.
  - The same rule applies when dragging line ends onto another box.
- Test: `tests/t310/line.js`.

## 2.9.0 (26 November 2026)
- **Opacity for imported images.** Select an image (JPG, PNG, etc.) and an **Opacity** slider appears in the format bar (5–100 %, in steps of 5). It updates live while dragging and undoes in one step. With several images selected it applies to all of them. It shows on screen, in PNG / PDF / print, SVG export and the published page, and is saved in the `.wdf` file. Images already go to Visio as pictures, so the opacity is baked into the picture.
- The same slider works for **table cell images**: select cells that have an image and Opacity appears.
- Locked images keep their opacity (a warning appears and the slider snaps back).
- Test: `tests/t300/opacity.js`.

## 2.8.0 (24 November 2026)
- **Table cells can be formatted one by one.**
  - **Cell selection**: select the table, then click a cell (as in Word / PowerPoint). **Shift+click** selects a range; arrow keys move the selected cell (Shift+arrow extends the range), Tab moves to the next cell, **Esc** drops the cell selection (the table stays selected). Typing, Enter or F2 edits the selected cell; **Delete** clears only the selected cells' text (not the table).
  - **The format bar applies to the selected cells**: Fill, Text colour, Bold (B) and **Hatch** (pattern, colour, spacing, line width). With no cell selected it applies to the whole table.
  - **Image in a cell**: the **Cell image** button in the format bar, or right-click → **Cell → Add image…**. Choose “fit in cell” (whole image visible) or “fill cell (crop)”; the image sits under the text. It is saved in the project file and travels with copy-paste (to other projects too).
  - Right-click → **Cell** menu: fill colour, text colour, bold, hatch, add / replace / remove image, clear cell formatting, select row / column / all cells.
  - **The header row colour can now be changed**: select the header cells and use Fill. Filling the whole table (no cells selected) also colours the header row (previously the header was always light blue and could only be changed from a hidden menu item).
  - Cell formatting moves with its cells when rows / columns are added or deleted. Undo works in one step.
- **Fix: tables were blank in PNG, PDF and print.** Only the outer frame was drawn; cell lines, text and the header colour were missing. They now export completely, including cell fills, hatch and images. SVG export was already correct and includes cell formatting too. Visio gets cell fill, text colour and bold; hatch and cell images are not exported to Visio.
- In black-and-white print, cell fills become white and hatch and cell text become black.
- Test: `tests/t290/cells.js`.

## 2.7.1 (23 November 2026)
- **Layer fixes.**
  - **Lines now follow the layer order.** Previously every line was drawn on a single plane whatever its layer, so a line on an upper layer was hidden under shapes on lower layers. Each layer now carries its own lines: a line on an upper layer is drawn over shapes on lower layers, and a line on a lower layer stays under shapes on upper layers. Within one layer, lines still sit under that layer's shapes. Single-layer drawings are unchanged. Screen, PNG/PDF/print and SVG export use the same order.
  - **Bring forward / send backward (Ctrl+] / Ctrl+[) works in one press.** Previously a step could swap places with items on other layers, so nothing changed on screen and several presses were needed. It now moves only among overlapping items on the same layer, and says “Already at the front / back” when nothing overlaps. It also works correctly on “behind the cables” layers such as an underlay.
  - **Moving a free line to another layer moves its end points too.** Previously only the line moved and its end points stayed on the old layer, so hiding the old layer made the line disappear. Connected multi-segment free lines move as a whole.
  - **“Select items on this layer” now includes free lines**, so a layer's content can be moved to another layer completely. The item count in the Layers panel counts free lines too.
  - **Paste / duplicate**: if the copied item's layer has since been hidden or locked, or the item comes from another project, the pasted item now goes to the active layer instead of an invisible or locked one.
- Test: `tests/t280/layers.js`.

## 2.7.0 (18 November 2026)
- **Hatch fill inside shapes.** With a shape selected, the new **Hatch** menu in the format bar offers: diagonal (/), reverse diagonal (\), cross-hatch (×), square grid (+), horizontal, vertical and dotted. The hatch is drawn over the fill colour (the fill stays as the background). Hatch colour, spacing (very dense → very sparse) and line width are chosen separately. It shows on screen, in PNG/PDF/print and in SVG export, is stored in the `.wdf` file and works with undo and copy-paste. In black-and-white print the hatch turns black. Hatch is not carried over to newly drawn shapes. Symbols and images have no hatch. (In Visio .vsdx export the hatch comes out as a plain fill.)
- **Fine movement: shapes, lines and points no longer jump in 10 px steps.** Dragging, moving lines/segments, resizing and placing new items work at mouse precision (0.1 px); if the mouse moves 3 px the shape moves 3 px. The drag threshold dropped from 4 px to 2 px. The old 10 px behaviour comes back with the **“Snap to grid”** checkbox in the Background menu (remembered). Smart guides (the alignment magnet to other items) are unchanged; hold Alt while dragging to turn them off temporarily.
- Tests: `tests/t270/hatch.js`, `tests/t270/move.js`.

## 2.6.1 (18 November 2026)
- **Bug fix: the drawing scale now survives save and reopen.** A board's scale (right-click the ruler → 1:25, 1:50…) was written to the `.wdf` file but ignored when the file was opened, so the board fell back to 1:1. Scale-dependent architecture items (doors, windows, wall thickness, dimension lines, room areas) therefore looked the wrong size. The scale is now kept and restored.
- In English mode the screen-reader label of grid / jack cells (“Jak 28”) is now “Jack 28”.
- Test: `tests/t260/scale.js` (save scale → open → same scale).

## 2.6.0 (10 November 2026)
- **English interface** alongside Turkish. *View → Türkçe / English* (or the TR / EN buttons at the top right of the start screen) switches the whole app on the fly: no restart, the choice is remembered. On first launch the system language decides (Turkish → Turkish, anything else → English). The desktop app's own dialogs (save / open / export, “save your changes?”, error boxes, window title) follow the same language.
  - **Translated**: menus, buttons, tooltips, dialogs, notifications and error messages, all start-screen templates and example projects, the names and descriptions of all 688 symbols, the symbol dictionary, technical tables, calculators, QR presets, work-area / overlap-check texts.
  - **Never translated**: what you draw or name: box text, table cells, board / layer / project / work-area names, link texts. Only *defaults that the app creates for you* follow the current language: template and symbol texts at the moment you add them, and default names such as “Board 2”, “Layer 1”, “Untitled project” (a default name created in Turkish is shown in English in English mode; the stored value is unchanged).
  - **Outputs follow the language at creation time**: the Excel load table (sheet names, headers, kind labels), print / PDF page footers, default file names, QR presets (Device / IP / Location / Serial no.), the symbol names that go into exports. Numbers use a decimal point in English mode.
  - **Publishing server** (Cloudflare Worker / Fly.io): server messages and the phone page are Turkish or English according to the browser's `Accept-Language`. Existing deployments keep working unchanged; updating the server is optional (only needed to get English phone pages).
  - The file format did not change: `.wdf` files move freely between the two languages.
- **Repository for the public**: English-first `README.md`, `RELEASES.en.md`, English setup guide for the Fly.io server (`server/fly/README.md`). Language layer: `src/i18n/en.tsv` (Turkish → English dictionary) + `src/patches/i18n_patch.py` + `i18n_runtime.js`.
- Tests: static coverage of 3,489 extracted Turkish strings; dynamic English-mode audit (start screen, every template, every menu item, every symbol drop, reference windows, context menus, dialogs); a “canary” test proving user content that equals a dictionary entry is never translated (tabs, layers, areas, links, toasts); the existing suites in Turkish mode, compared against a build without the language layer.
- Known limits (language): the Windows installer wizard follows the system language (Turkish / English) and the installer file is now named `WorkDraw-Setup-<version>.exe`; in English mode symbol and template search matches both Turkish and English names; a few table values in the technical tables (e.g. decimal commas inside DIN excerpts) keep their original notation.

## 2.5.0 (5 November 2026)
- **Project tabs (top)**: a tab strip at the very top of the window; every tab is a separate **open project**. (The “Boards” tabs at the bottom are still the boards inside one project.) Each project has its own undo history, file path, “unsaved” dot and work areas; switching tabs restores the drawing where you left it (zoom included).
  - **+ button / File → New project**: pick the project name, **work area** (None, A0–A6, B4, B5, Letter, Legal, Tabloid, Full HD, 4:3 or **Custom** in cm / mm / inch / px), orientation, “keep inside the area” and “limit export to this area”. E.g. choosing A3 landscape gives a ready A3 frame in the new tab. The last choice is remembered. “Start from a template…” opens the template screen in a new tab.
  - **Open file / template / example / new project from Visio** never overwrite a non-empty project; they open in a **new tab** (an empty current tab is reused). An already open file just switches to its tab. Double-clicking a file (desktop) opens it in a new tab; the old “changes may be lost” warning is gone.
  - **Tab**: click = switch; × (or middle click, Ctrl+W) = close (asks if unsaved); right click = Rename, Duplicate project, Close, Close others. Ctrl+Tab / Ctrl+Shift+Tab cycle through tabs. An orange dot means unsaved changes. Closing the last tab shows the start screen.
  - **Closing the window**: if any tab has unsaved changes you get a single question; “Save” saves all of them in turn (a save dialog appears for those without a file).
  - **Autosave**: all open tabs come back after a restart (undo history does not). In the browser edition, if the storage limit (~5 MB) is hit only the current project is backed up.
- **Copy–paste between projects**: select shapes in one project, Ctrl+C, switch tab, Ctrl+V. Images, tables, QR codes, links, groups and child boxes come along; image data is transferred too; links to boards of the old project (and label sources) are cleaned up. Pasted items land in the middle of the screen and, if the target project has a work area, the **“Fit to area” dialog** opens by itself (selected items, proportional fit; “Cancel” leaves them as they are). So a drawing made on A4 can be moved to an A3 project and fitted in one move, with tables scaled intact.
- Tests: 3 new suites (tab switching, new project + A3, paste + fit, separate undo, tabs restored after restart, same file twice, close prompts, batch save on window close, image / link transfer, template in a new tab) and the 25 old suites passed.
- Known limits (tabs): tabs cannot be reordered by dragging; every project keeps its own drawing scale (e.g. 1:50), so architectural items pasted between two projects with different scales carry pixel size, not real size; there is no cross-tab undo (each project is separate).

## 2.4.0 (5 November 2026)
- **Work area**: new **Area** menu on the top bar (also “Work area…” in the Insert menu). It draws a framed area on the board that represents a sheet or a screen. A board can have several areas; they are saved in the project file.
  - **Sizes**: A0–A6, B4, B5, Letter, Legal, Tabloid, Full HD (1920×1080), 4:3 (1024×768) or **Custom**. Portrait / landscape. Width and height in **cm, mm, inch or px**; values convert when the unit changes (1 inch = 96 px). The px equivalent is shown below. A **margin** can be set; fitting happens inside it.
  - **Frame**: blue frame, dashed margin line and a title at the top left (name + size). **Drag the title** = the area and its drawing move together (waypoints of connectors too); **Alt + drag** = only the area. Click the title = settings window (change size, delete, select contents). The bottom-right handle resizes the area (Shift keeps the ratio).
  - **Limit**: with “Shapes stay inside the area while dragging” on, boxes stay within the margin. With **Limit export to this area** on, PNG / SVG / PDF and printing output only this area (as one page).
- **Fit / stretch / move drawing to area** (Area menu): choose target area, source (whole drawing or selected items) and operation; scale and smallest font size are previewed.
  - **Fit proportionally**: everything scales by the same factor and is centred (or placed top-left). Small drawings are not enlarged unless “Enlarge if smaller” is on.
  - **Stretch**: width and height scale separately to fill the area. Images, QR codes and symbols keep their ratio.
  - **Scale by percent**; **Move only** (sizes unchanged).
  - **Structure is kept**: tables keep their rows / columns / cell texts / cell ratios; connectors still join the same boxes and hand-drawn waypoints scale with them; QR / images stay square / proportional; rotated boxes and hidden text are preserved. Font size, line width and padding follow the scale; text that does not fit shrinks automatically. In scaled (architectural) drawings the drawing scale (e.g. 1:50) is adjusted so real lengths stay correct. One step to **undo** (Ctrl+Z).
  - When changing an area's size you can tick “fit the drawing inside to the new size”. “Move selected items to area…” centres the selection in the area. Locked items scale too (so structure doesn't break); if the whole board is locked nothing happens.
- **Overlap check** (Area → Overlap check…): a panel on the left. Finds three kinds of problems and marks them on the canvas: **shapes on top of each other** (red; nested container frames, the same group and underlays do not count), **line passes through a shape** (orange), **outside the area** (blue; you choose the area). Clicking a row selects and shows the item. There is a “Ignore slight overlaps (up to 30%)” option.
  - **Fixing**: drag by hand, or **Separate overlapping** (moves shapes apart with minimal movement, child boxes and groups go along, 12 px gap; undoable) or **Pull into area** (brings items outside the area in). Line-vs-shape overlaps are not fixed automatically; move the shape or the line's bend point yourself.
  - If fitting produces **new** overlaps the panel opens by itself; pre-existing ones are only reported.
- **Table fix**: after shrinking a table (e.g. via undo) rows could swell back to their old height; fixed.
- Tests: 12 templates and a hard drawing (tables / QR / images / rotated boxes / hand-drawn lines) fitted to A0–A6 (position error ≤ 0.01 px, connectors and table structure identical, no new overlaps), stretch, undo, a 1,500-box drawing (scan 0.2 s, fit 2.6 s) and the 19 old suites passed.

## 2.3.0 (5 November 2026)
- **Publish page (open on a phone via QR)**: File → “Publish page…”. The open drawing page is uploaded to your own server (Cloudflare Worker or Fly.io); a phone that scans the QR code opens it (zoom −/+ buttons, pinch zoom). If you press **Update** later the link stays the same and the printed QR shows the current content. The window has: server address, publishing password, PIN, “Test connection”, copy link, “Add as QR code to the board”, “Unpublish”. The QR window has a ready “Published page” button.
- **Hidden text**: right click a text → Hide text. Hidden text no longer **disappears from the screen**; as many `*` as there are characters are shown (spaces kept). “Hide in print”: visible on screen, `*` in print / export / published page. “Hide completely”: `*` in the app too; double click shows the real text for editing. Exports (PNG, PDF, SVG, Visio, print) use the same number of `*`.
- **Unlock with PIN**: the published page shows `*`; the “🔒 Hidden information” button asks for the PIN. The real texts are **not in the page source at all**; they arrive in a separate request once the PIN is right. 5 wrong attempts lock for 15 minutes. It re-hides automatically after 2 minutes. The page is closed to search engines (noindex) and the address is unguessable (16 random characters).
- **WD logo in the middle of the QR**: the Wd letters of the app emblem (without the yellow background) are placed in the centre. Colour: **Black**, **Code colour** or **None**. With “Clear area around the logo” on, the square dots under the logo are removed (it stays readable); off, the letters overlap the dots. With the logo on, error correction is forced to Highest. 24 different trials (content length, colour, clearing on / off) were decoded by a separate decoder.
- Server options: **Cloudflare Worker** (`workdraw-worker.js`; KV binding `PAGES`, secret `PUBLISH_TOKEN`) or **Fly.io** (`workdraw-fly.zip`: Node server + Dockerfile + `fly.toml` + guide; data on the `/data` volume; secret `PUBLISH_TOKEN`; region fra). Short setup: `fly launch --no-deploy --copy-config --name workdraw --region fra` → `fly volumes create workdraw_data --size 1 --region fra` → `fly secrets set PUBLISH_TOKEN="…"` → `fly deploy --ha=false`; address `https://workdraw.fly.dev`. Choose a long random publishing password. The publication info (address, PIN) is written to the project file; the publishing password stays only in the app settings on the computer.
- Limit: hiding works on box texts only; table cells cannot be hidden.

## 2.2.0 (5 November 2026)
- **QR code**: **Insert → QR code** on the toolbar and **Insert → QR code…** in the top menu. Type the content in the window; a live preview is shown. Presets: **Web link** (https://), **Device label** (Device / IP / Location / Serial no. lines), **Free text**.
- Settings: error-correction level (Low 7%, Medium 15%, High 25%, Highest 30%), code colour, background colour. A warning appears if the code colour is lighter than the background (inverted). If the content is too long “Add to board” is disabled with a warning.
- **Placing**: after “Add to board”, click on the board (140 px) or drag to set the size; a preview follows while dragging. It stays square.
- **Editing**: double click the QR or right click → “Edit QR content…”. One undo step. Resizing is by the corner handle, ratio kept.
- Turkish characters (ç, ğ, ş, ı, ö, ü) are encoded correctly; no internet needed (the generator is inside the app).
- A QR behaves like an image item: copy / paste, move, lock, rotate, layers. It is crisp in **SVG, PNG, PDF** output and goes to **Visio (.vsdx)** as a picture.
- Tests: codes generated at all four error-correction levels with 28–900 characters of content were read with a separate QR decoder and the content verified exactly.

## 2.1.0 (4 November 2026)
- **Table (draw.io style)**: new **Table** menu on the toolbar (also “Table…” in the Insert menu). Hover over a 10×10 grid to pick rows × columns (e.g. 3 × 4); **Header row** and **Container** checkboxes. After choosing, click on the board (default size) or drag to set the size; a preview follows.
- **Resizing**: with the table selected, handles on the cell lines drag **column width / row height** (Shift: keep the total size, neighbouring cell compensates). The corner handle scales the whole table proportionally. A row whose text does not fit grows automatically.
- **Cell editing**: double click a cell; **Tab / Shift+Tab** move between cells (Tab in the last cell adds a row), Ctrl+Enter or Esc finishes. Font, size, bold / italic, alignment, text / fill / border colour and border width apply to the whole table from the top format bar.
- **Right click → Table**: edit cell, add row above / below, column left / right, delete row / column, header row on / off, header colour, equalise row / column sizes.
- **Container**: when ticked the table stays behind; items placed on it move with it.
- Copy / paste / duplicate, undo, locking, rotation and layers work; copies are independent. Cell lines and texts appear in **SVG, PNG, PDF** output; in **Visio (.vsdx)** every cell is a separate rectangle.

## Earlier versions (summary)
- **2.0.1** (3 Nov 2026): version number alignment; new logo / icon, align / distribute, smart guides and custom colour history shipped here.
- **1.10.x**: new logo, icon and emblem (yellow WORKDRAW wordmark, Wd emblem for the desktop / taskbar icon); **align / distribute** (left / centre / right / top / middle / bottom, equal spacing); **smart guides** while dragging; automatic straightening of slight offsets when two boxes are joined with a line.
- **1.9.x**: **custom colour history** (up to 16); fixed line hop-overs at short bends; **285 new symbols** (own drawings), 688 in total: logic gates and digital, switchgear / MV, rectifier and transformer variants, DC machines, plumbing details, gas, lightning protection and earthing, DIN consumers, floor-plan furniture, extra electronics.
- **1.8.0**: **architectural sketching** (rooms, walls, columns, doors, windows, stairs, dimension line, north arrow; real scale 1:20–1:200); **underlay** (faded, locked room under electrical / plumbing drawings); **layer system**; **fuse board** with adjustable breaker count; **electrical load table** exported to Excel (load table, device list, summary); new start screen with 16 templates.
- **1.7.0**: **Symbols menu** (354 symbols, 9 categories, search), symbol dictionary, technical tables and calculators; **cm rulers** and drawing scale (also in print / export).
- **1.5.0 – 1.6.x**: Electric menu and the electrical schematic template (27 symbols); more IT symbols; new toolbar; **rotate**; dragging lines; grouping (Ctrl+G); hide text.
- **1.4.x**: “Change shape”; network switch with 4–52 ports, 1–42U racks (19″ / 10″) with magnetic snapping; Visio vector device drawings (incl. EMF) and `.vssx` stencils; Visio export made compatible with Visio's own file layout.
- **1.3.0**: IT menu (switch, server, PC, rack cabinet) and templates; Visio `.vsdx` import and export (each board is a page).

## Known limits
- The old binary `.vsd` / `.vss` format cannot be opened → in Visio use “Save As → .vsdx / .vssx”.
- Lines going to Visio are not glued connectors, they stay as drawn. Symbols and QR codes go to Visio as pictures.
- Rotation is in 90° steps (no free angle).
- Tables have no cell merging; the row / column border has one colour and width for the whole table; table cells cannot be hidden.
- A QR code holds about 2,000–2,900 characters at most (fewer with the logo on and higher error correction); there is no QR reading (decoding from an image) feature.
- A published page is a read-only snapshot (SVG); after changing the drawing you need “Update”. Cloudflare's free plan allows 100,000 views per day and 1,000 publishes / updates; Fly.io is billed monthly by usage.
- Work area: a board has no size limit but very large areas (over 8,000 px) get slow when exporting. When shrinking, text goes down to 4 px at the smallest; fitting a large drawing into a very small area makes text unreadable.
