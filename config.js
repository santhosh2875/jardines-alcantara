/* Jardines de Alcántara: every word, number and picture on the page.
 * The facts come from the client's own files: price list, info sheet, brochure, floor plans and renders.
 * Rooms and their places on the plans are in rooms.js.
 * A private demo made for Ponus Mgmt. Not published. */
window.JARDINES = {
  name: "Jardines de Alcántara",
  place: "San Pedro de Alcántara · Marbella",
  agent: "Ponus Mgmt",
  agentUrl: "https://ponusmgmt.com/",
  email: "sales@ponusmgmt.com",
  phone: "+34 722 53 53 54",
  office: "Urb. Aloha Gardens, 1ª planta, Oficina 5 · 29660 Nueva Andalucía",
  maps: "https://www.google.com/maps/search/?api=1&query=San+Pedro+de+Alc%C3%A1ntara+Marbella",
  from: "FROM: 2.300.000€",

  nav: [["All villas", "choose"], ["Location", "location"], ["Villas", "villas"], ["Exteriors & Interiors", "ext"], ["Gallery", "gallery"], ["Map", "map"], ["Contact", "contact"]],
  visit: "Schedule a visit",

  hero: {
    pics: ["c-13", "a-17", "b-04"],
    text: "Five brand-new villas in the heart of San Pedro de Alcántara — private, beautifully designed, and ready to call home.",
    cta: "Book a viewing",
    // the picture at the top is the house itself: move over a floor and click it
    pick: "Explore the villa",
    villa: "Villa",
    hint: ["Move over a floor of the house and click it", "Tap a floor to open its plan"],          // with a mouse, on a touch screen
  },

  welcome: {
    eyebrow: "An exclusive collection of 5 villas",
    title: "Welcome To Jardines De Alcántara",
    text: [
      "Jardines de Alcántara is a small and exclusive collection of five brand-new villas, set on one of San Pedro de Alcántara’s most peaceful residential streets. With only five homes in the development, privacy and a real sense of individuality come as standard.",
      "Each villa has its own private garden, pool, and generous terrace space, all finished to a very high standard. The project is the work of Juan Antonio Fernández, the architect behind San Pedro de Alcántara’s iconic Boulevard.",
    ],
    facts: [["5", "Villas"], ["4–5", "Bedrooms"], ["560–621 m²", "Plots"], ["Private", "Pool and garden"]],
    button: "Download brochure",
    pics: ["a-08", "i-14"],
  },

  location: {
    eyebrow: "Unparalleled location",
    title: "Everything You Could Want, Right On Your Doorstep",
    button: "Google Maps location",
    pic: "a-14",
    tabs: [
      { name: "Restaurants", text: "From local tapas bars to beachside chiringuitos and international dining, San Pedro has a table for every mood, most of them a short stroll from home.", places: ["Tapas bars", "Chiringuitos", "International dining"] },
      { name: "Beaches", text: "The wide, sandy Playa de San Pedro and its promenade are just a short walk away, with some of the coast’s best-known beach clubs along it.", places: ["Playa de San Pedro", "El Ancla", "Ammo Beach", "Macaao", "Barbillón"] },
      { name: "Amenities", text: "Daily life is easy here: shopping centres, boutiques and the popular Saturday market in San Pedro are all close by.", places: ["La Colonia", "Guadalmina", "La Cañada", "Saturday market"] },
      { name: "Golf", text: "Some of the best courses on the Costa del Sol are just minutes away.", places: ["Real Club de Golf Guadalmina", "Los Arqueros", "Atalaya Golf & Country Club"] },
      { name: "Schools", text: "Good international and local schools are close by for families.", places: ["Laude San Pedro International College", "Calpe School", "Colegio Saint George", "Colegio San José"] },
    ],
  },

  // Numbers as the price list and the plan sheets give them. `pics` is the letter of the villa's own exterior renders.
  // `poly` and `at` are the plot outline and the pin on assets/masterplan.webp, 0 to 1.
  villasHead: { eyebrow: "Each of the five villas features", title: "Five Villas, Five Distinct Identities", plans: "Download plans", brochure: "Download brochure", explore: "Open the floor plans" },
  rows: [["Bedrooms", "beds"], ["Bathrooms", "baths"], ["Plot", "plot"], ["Total Built", "built"], ["Useful Area", "useful"], ["Covered Terrace", "covered"], ["Uncovered Terrace", "uncovered"], ["Garden", "garden"], ["Orientation", "facing"], ["Price", "price"]],
  villas: [
    { key: "v1", name: "Villa 1", beds: "4", baths: "4+2", plot: "560 m²", built: "706 m²", useful: "354 m²", covered: "94,70 m²", uncovered: "257,30 m²", garden: "193,40 m²", facing: "West", price: "2.300.000€", open: true,
      pics: "a", hero: "a-17", poly: [[0.012, 0.112], [0.418, 0.011], [0.465, 0.296], [0.086, 0.383]], at: [0.262, 0.2] },
    { key: "v2", name: "Villa 2", beds: "4", baths: "3+2", plot: "561,95 m²", built: "717,10 m²", useful: "353,30 m²", covered: "97,65 m²", uncovered: "266,15 m²", garden: "197,70 m²", facing: "West", price: "2.300.000€", open: true,
      pics: "a", hero: "a-12", poly: [[0.086, 0.39], [0.465, 0.3], [0.528, 0.399], [0.458, 0.595], [0.165, 0.696]], at: [0.33, 0.49] },
    { key: "v3", name: "Villa 3", beds: "5", baths: "4", plot: "621,95 m²", built: "759,55 m²", useful: "365,60 m²", covered: "91,35 m²", uncovered: "302,60 m²", garden: "217,60 m²", facing: "South", price: "2.500.000€", open: true,
      pics: "b", hero: "b-04", poly: [[0.165, 0.7], [0.461, 0.599], [0.524, 0.724], [0.506, 0.981], [0.208, 0.969]], at: [0.36, 0.8] },
    { key: "v4", name: "Villa 4", beds: "4", baths: "3+2", plot: "560,10 m²", built: "712,50 m²", useful: "353,30 m²", covered: "97,65 m²", uncovered: "261,55 m²", garden: "196,90 m²", facing: "South", price: "Price on request", open: false,
      pics: "c", hero: "c-13", poly: [[0.596, 0.4505], [0.762, 0.461], [0.73, 0.991], [0.509, 0.983], [0.54, 0.585]], at: [0.635, 0.72] },
    { key: "v5", name: "Villa 5", beds: "4", baths: "3+2", plot: "569 m²", built: "717,90 m²", useful: "356,40 m²", covered: "102,90 m²", uncovered: "258,60 m²", garden: "198,15 m²", facing: "South", price: "Price on request", open: false,
      pics: "c", hero: "c-01", poly: [[0.767, 0.464], [0.987, 0.47], [0.953, 0.993], [0.733, 0.991]], at: [0.86, 0.72] },
  ],

  // The new part, four steps: pick a villa from above, pick a floor on the house, open the plan, step into a room.
  // The outlines for steps 1 and 2 are in stage.js.
  explore: {
    eyebrow: "Interactive floor plans",
    title: "Choose Your Villa, Walk Every Floor",
    text: "Pick a villa from above, pick a floor on the house, then tap a room to step inside.",
    modes: [["aerial", "Aerial view"], ["plan", "Site plan"]],
    siteHint: ["Move over a villa and click it", "Tap a villa"],          // with a mouse, on a touch screen
    shotHint: ["Move over a floor and click it", "Tap a floor"],
    floorNo: ["R", "1", "0", "−1"],
    all: "All villas",
    aerialTitle: "Choose Your Villa",
    chooseText: "Five villas on one quiet street, seen from above. Move over a villa to see which one it is, and click it to open the house and its floors.",
    bed: "bed",
    backHouse: "Back",
    floorHint: ["Move over a dot to see the room. Click one to step inside.", "Tap a dot to step inside the room."],
    see: "See pictures",
    openVilla: "Open this villa",
    whole: "Whole plan",
    backPlan: "Back to plan",
    rooms: "Rooms on this level",
    floorRooms: "rooms",
    under: "Below ground",
    status: ["Available", "On request"],
    levels: [["roof", "Rooftop"], ["first", "First floor"], ["ground", "Ground floor"], ["basement", "Basement"]],
    start: "ground",
    // which villas each villa picture shows; the client's folder has one set of renders for villas 1 and 2, and one for 4 and 5
    shotNote: { a: "Render of villas 1 and 2", b: "Render of villa 3", c: "Render of villas 4 and 5" },
    picNote: "Render for illustration",
    illus: "3D illustration of this floor. Furniture is indicative; the drawing is the reference.",
    illusOf: "Model of {villa}, the same house type.",
    note: "Plans are for guidance and may change during the build. Furniture is shown for decoration only.",
    // the pictures a room opens with: [the room name starts with, pictures]. Pictures given as {a, b, c} follow the villa's own renders.
    roomPics: [
      ["Living", ["i-14", "i-07", "i-03"]], ["Kitchen porch", { a: ["a-18", "a-19"], b: ["b-04"], c: ["c-03"] }], ["Kitchen", ["i-11", "i-08"]],
      ["Master bedroom", ["i-04", "i-05"]], ["Master bathroom", ["i-16", "i-15"]], ["Bedroom", ["i-01", "i-05"]],
      ["Bathroom", ["i-13", "i-02", "i-09"]], ["Guest toilet", ["i-09"]], ["Dressing", ["i-12"]], ["Leisure", ["i-10", "i-06"]],
      ["Chill-out", { a: ["a-22"], b: ["b-01", "b-02"], c: ["a-22"] }], ["Jacuzzi and", ["b-02", "b-01"]], ["Solarium", { a: ["a-22"], c: ["a-22"] }],
      ["Pool porch", { a: ["a-19", "a-18"], b: ["b-05"], c: ["c-14"] }], ["Pool terrace", { a: ["a-12", "a-15", "a-16"], b: ["b-06", "b-04"], c: ["c-13", "c-01"] }],
      ["Entrance terrace", { a: ["a-07", "a-13"], c: ["c-02"] }],
    ],
  },

  ext: {
    eyebrow: "Exteriors & Interiors",
    title: "Designed For The Life You Actually Want To Live Here",
    text: "Living areas open directly onto gardens and terraces, large windows fill every room with light, and the quality of materials gives each home a warmth that goes well beyond the first impression.",
    tabs: [
      { name: "Living", text: "Open living, dining and kitchen areas connect directly to the terraces and gardens outside, so the flow between indoors and outdoors feels completely natural.", pics: ["i-14", "i-07", "i-03"] },
      { name: "Bedrooms", text: "Bedrooms are calm and spacious, with plenty of natural light, fitted wardrobes and a dressing room in the master suite.", pics: ["i-04", "i-01", "i-05", "i-12"] },
      { name: "Bathrooms", text: "Bathrooms are well finished and cleanly designed: Villeroy & Boch sanitary ware, Dornbracht taps, backlit mirrors and frameless glass.", pics: ["i-16", "i-13", "i-09", "i-02", "i-15"] },
      { name: "Kitchen", text: "A refined, modern kitchen with an island and breakfast bar, fitted with Siemens appliances and filled with daylight.", pics: ["i-11", "i-08"] },
      { name: "Basement", text: "A whole lower level to relax in, lit by planted patios: a generous leisure room, a gym and a quiet private office.", pics: ["i-10", "i-06"] },
      { name: "Garden & Pool", text: "Each villa has its own private garden and pool, with covered porches for long lunches outside in every season.", pics: ["a-12", "b-04", "c-13", "a-18", "a-08"] },
      { name: "Rooftop", text: "The rooftop adds a level of outdoor living that is hard to find elsewhere: a chill-out area, a solarium and a jacuzzi under the open sky.", pics: ["a-22", "b-01", "b-02"] },
    ],
  },

  gallery: {
    eyebrow: "Discover our five villas",
    title: "Gallery",
    filters: [["All", "*"], ["Villa 1", "v1"], ["Villa 2", "v2"], ["Villa 3", "v3"], ["Villa 4", "v4"], ["Villa 5", "v5"], ["Interior", "i"]],
    // how many pictures each letter has: a = villas 1 and 2, b = villa 3, c = villas 4 and 5, i = interiors
    count: { a: 22, b: 6, c: 14, i: 16 },
    more: "Show more",
  },

  map: {
    eyebrow: "Unparalleled location",
    title: "San Pedro De Alcántara — Quiet Street, Unbeatable Position.",
    text: "San Pedro de Alcántara sits right on the Costa del Sol motorway. Marbella and Puerto Banús are just minutes away, Estepona is in the other direction, and Málaga International Airport is around 40 minutes by car.",
    button: "Open in Google Maps",
  },

  contact: {
    eyebrow: "Get in touch",
    title: "Contact Us",
    text: "With only five villas available, this is not a development where you have time to wait and see. Leave your details and the sales team will call you back.",
    fields: { first: "First name", last: "Last name", email: "Email", phone: "Phone", who: "What best describes you?", villa: "Interested villa" },
    who: ["I am a buyer", "I am an agent", "I am an investor"],
    any: "Not sure yet",
    gdpr: "I agree to be contacted about Jardines de Alcántara and accept the privacy policy.",
    button: "Send message",
    ok: "Thank you. (Demo: nothing was sent.)",
    bad: "Please give a first name, a full email address and tick the box.",
    facts: [["Developer", "Edelburg Development"], ["Architect", "Juan Antonio Fernández"], ["Building licence", "Approved"], ["Status", "Under construction"]],
  },

  gate: {
    title: "Download",
    text: "Leave your details and we will send it to you.",
    button: "Send me the file",
    ok: "Thank you. (Demo: nothing was sent and no file is attached yet.)",
    bad: "Please give your name and a full email address.",
  },

  footer: { rights: "All Rights Reserved 2026", demo: "Private demo built from the client’s own files. Not published." },
};
