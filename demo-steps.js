/* Jardines de Alcántara: what each part of the page does when demo mode is on. Uses demo.js. */
(() => {
  "use strict";
  if (!window.Demo) return;
  const $ = (id) => document.getElementById(id);
  const all = (sel) => [...document.querySelectorAll(sel)];
  const Z = () => window.__jardines;

  Demo.add("hero", "The house is the menu: move over a floor to see what is on it.", async (d) => {
    const z = Z();
    z.go("house"); z.setVilla(0);
    await d.wait(700);
    const tags = () => all("#heroTags .tag");
    await d.move(tags()[0], 900); await d.wait(1100);
    await d.move(tags()[1], 700); await d.wait(1100);
    d.say("Click a floor: the whole screen becomes its 3D plan.");
    await d.click(tags()[2], 2000);
    const dots = () => all("#dots .fp-dot");
    d.say("Every room has a dot. Move over one to see its name and size.");
    await d.move(dots()[1], 900); await d.wait(1300);
    await d.move(dots()[3], 800); await d.wait(1300);
    d.say("Click a dot to step inside the room.");
    await d.click(dots()[0], 2600);
    await d.click($("rvNext"), 2000);
    await d.click($("rvNext"), 2000);
    d.say("Back takes you one step up: room, floor, house.");
    await d.click($("rvBack"), 1500);
    await d.click($("floorBack"), 1500);
  }, { stop() { const z = Z(); z.go("house"); z.setVilla(0); } });

  Demo.add("choose", "All villas: move over a house to see which villa it is. A click opens that villa, full screen.", async (d) => {
    const pins = all("#aerialPins .pin"), rows = all("#chooseList button");
    await d.wait(600);
    for (const k of [0, 1, 2]) { await d.move(pins[k], 900); await d.wait(1100); }
    d.say("All villas: the list beside the picture does the same.");
    await d.move(rows[3], 900); await d.wait(1000);
    await d.move(rows[4], 600); await d.wait(1000);
    d.say("Click a villa: its house opens right here. Pick a floor, then a room.");
    await d.click(pins[2], 2000);
    await d.click(all("#heroFloors button")[2], 2200);
    await d.click(all("#dots .fp-dot")[0], 2600);
    await d.click($("rvBack"), 1300);
    await d.click($("floorBack"), 1300);
    d.say("Back closes it again, and you are still at the picture of all villas.");
    await d.click($("houseBack"), 1400);
  }, { stop() { const z = Z(); z.closeOver(); z.setVilla(0); } });

  Demo.add("welcome", "Welcome: the story of the project, its key numbers and the brochure download.", async (d) => {
    await d.wait(1400);
    await d.click($("welButton"), 2400);
    await d.click(document.querySelector("#gate [data-close]"), 600);
  }, { stop() { Z().closeAll(); } });

  Demo.add("location", "Location: tap a subject to see what is close by.", async (d) => {
    const tabs = all("#locTabs button");
    for (const k of [1, 2, 3, 4]) await d.click(tabs[k], 2100);
    await d.click(tabs[0], 900);
  }, { stop() { Z().setLoc(0); } });

  Demo.add("villas", "Villas: tap a villa to see its numbers, orientation and price.", async (d) => {
    const tabs = all("#vilTabs button");
    for (const k of [1, 2, 3, 4]) await d.click(tabs[k], 2200);
    await d.click(tabs[0], 1200);
  }, { stop() { Z().setVilla(0); } });

  Demo.add("ext", "Exteriors and interiors: pick a part of the house, then use the arrows.", async (d) => {
    const tabs = all("#extTabs button");
    await d.click($("extNext"), 1700);
    await d.click(tabs[1], 1800);
    await d.click($("extNext"), 1700);
    await d.click(tabs[3], 1800);
    await d.click(tabs[5], 1800);
    await d.click($("extNext"), 1700);
    await d.click(tabs[6], 2000);
  }, { stop() { Z().setExt(0); } });

  Demo.add("gallery", "Gallery: filter by villa or interiors, and tap a picture to see it large.", async (d) => {
    const tabs = all("#galTabs button");
    await d.click(tabs[3], 1700);
    await d.click(tabs[6], 1700);
    await d.click(all("#galGrid button")[1], 1900);
    await d.click($("lightNext"), 1600);
    await d.click($("lightNext"), 1600);
    await d.click(document.querySelector("#light [data-close]"), 700);
    await d.click(tabs[0], 900);
  }, { stop() { Z().closeAll(); Z().setFilter(0); } });

  Demo.add("map", "Map: where the villas are on the coast, with a link to Google Maps.");

  Demo.add("contact", "Contact: the buyer leaves their details and chooses a villa.", async (d) => {
    const f = $("form");
    f.reset(); $("formMsg").textContent = "";
    await d.type(f.first, "Anna");
    await d.type(f.last, "Lindqvist");
    await d.type(f.email, "anna@example.com", 40);
    await d.type(f.phone, "+46 70 000 00 00", 40);
    await d.click(f.villa, 300);
    f.villa.selectedIndex = 3; await d.wait(500);
    await d.click(f.gdpr, 500);
    await d.click($("fButton"), 2600);
  }, { stop() { $("form").reset(); $("formMsg").textContent = ""; $("fVillaSel").selectedIndex = Z().S.v + 1; } });
})();
