/* eslint-disable max-len */
// Opt-in demo content for the community. Every item created from this file is
// marked isDemo: true and can be removed again with `npm run unseed:community-demo`.
// Content is deliberately general, evergreen travel advice: no prices, opening
// times, transport numbers, phone numbers or safety guarantees.

const DEMO_USERS = [
  { username: 'demo_traveller_1', name: 'Demo Traveller 1' },
  { username: 'demo_traveller_2', name: 'Demo Traveller 2' },
  { username: 'demo_traveller_3', name: 'Demo Traveller 3' },
  { username: 'demo_traveller_4', name: 'Demo Traveller 4' },
  { username: 'demo_traveller_5', name: 'Demo Traveller 5' },
  { username: 'demo_traveller_6', name: 'Demo Traveller 6' },
  { username: 'demo_traveller_7', name: 'Demo Traveller 7' },
  { username: 'demo_traveller_8', name: 'Demo Traveller 8' },
];

// Real, free-to-use photographs from Pexels (Pexels License). Each entry keeps
// the source page, photographer and licence so docs/DEMO_CONTENT_CREDITS.md and
// the post image credit stay truthful. Images are downloaded, re-encoded and
// EXIF-stripped through the same storage adapter as user uploads.
const IMAGES = {
  17423832: {
    photographer: 'Sanket Sawale',
    page: 'https://www.pexels.com/photo/taj-mahal-in-india-17423832',
    alt: 'The Taj Mahal reflected in a long garden pool under a pale sky',
  },
  11635371: {
    photographer: 'Rahul Sapra',
    page: 'https://www.pexels.com/photo/the-taj-mahal-in-india-11635371',
    alt: 'A close view of the Taj Mahal’s marble dome and arches',
  },
  28801422: {
    photographer: 'Jayanth Muppaneni',
    page: 'https://www.pexels.com/photo/hawa-mahal-jaipur-facade-with-ornate-windows-28801422',
    alt: 'The pink sandstone lattice windows of Hawa Mahal in Jaipur',
  },
  15395061: {
    photographer: 'Jayesh Singh',
    page: 'https://www.pexels.com/photo/hawa-mahal-palace-in-jaipur-india-15395061',
    alt: 'A front view of Hawa Mahal’s honeycombed facade',
  },
  30171014: {
    photographer: 'Aditya Oberai',
    page: 'https://www.pexels.com/photo/hawa-mahal-palace-facade-in-jaipur-india-30171014',
    alt: 'A close-up of Hawa Mahal’s carved pink stone windows',
  },
  17911339: {
    photographer: 'Ashwani Babbar',
    page: 'https://www.pexels.com/photo/the-hawa-mahal-palace-facade-in-jaipur-india-17911339',
    alt: 'Hawa Mahal seen against a deep blue sky',
  },
  31393863: {
    photographer: 'Manish Dhodi',
    page: 'https://www.pexels.com/photo/mughal-architecture-heritage-building-in-india-31393863',
    alt: 'Weathered Mughal stonework with carved arches and a pale facade',
  },
  33779661: {
    photographer: 'Manish Dhodi',
    page: 'https://www.pexels.com/photo/ornate-indian-palace-with-intricate-architecture-33779661',
    alt: 'Balconies and windows on an ornate Indian palace facade',
  },
  36470540: {
    photographer: 'Manish Jangid',
    page: 'https://www.pexels.com/photo/elegant-architecture-of-jaipur-palace-36470540',
    alt: 'A domed palace roof against a clear sky in Jaipur',
  },
  35266936: {
    photographer: 'Hemant Singh Chauhan',
    page: 'https://www.pexels.com/photo/historic-indian-palace-with-intricate-architecture-35266936',
    alt: 'A historic palace with carved stone details and greenery at its edge',
  },
  31773646: {
    photographer: 'Kamakshi',
    page: 'https://www.pexels.com/photo/aerial-view-of-indian-temple-complex-in-scenic-landscape-31773646',
    alt: 'An aerial view of a temple complex surrounded by fields',
  },
  6667282: {
    photographer: 'VARAN NM',
    page: 'https://www.pexels.com/photo/temple-behind-street-in-chennai-in-india-6667282',
    alt: 'A tall temple tower rising above a busy Chennai street',
  },
  36718000: {
    photographer: 'Mohit Khare',
    page: 'https://www.pexels.com/photo/scenic-houseboat-on-kerala-s-backwaters-36718000',
    alt: 'A traditional houseboat on a palm-lined Kerala backwater',
  },
  34022242: {
    photographer: 'Sijo Varghese',
    page: 'https://www.pexels.com/photo/traditional-houseboat-on-kerala-backwaters-34022242',
    alt: 'A houseboat crossing open water under a blue sky',
  },
  36647370: {
    photographer: 'Mohit Khare',
    page: 'https://www.pexels.com/photo/traditional-houseboat-on-kerala-backwaters-with-water-lilies-36647370',
    alt: 'A houseboat beside flowering water lilies',
  },
  32950103: {
    photographer: 'Aravind P.S',
    page: 'https://www.pexels.com/photo/scenic-view-of-houseboats-on-kerala-backwaters-32950103',
    alt: 'Houseboats moored along a quiet backwater channel',
  },
  36998153: {
    photographer: 'Frank van Dijk',
    page: 'https://www.pexels.com/photo/serene-houseboats-on-kerala-s-backwaters-36998153',
    alt: 'Several houseboats floating among green palms near Alappuzha',
  },
  33249971: {
    photographer: 'Mohit Khare',
    page: 'https://www.pexels.com/photo/scenic-houseboat-on-kerala-s-backwaters-33249971',
    alt: 'A single houseboat on still water at Kumarakom',
  },
  28890056: {
    photographer: 'Alex Jaison',
    page: 'https://www.pexels.com/photo/scenic-houseboats-on-kerala-s-backwaters-28890056',
    alt: 'Houseboats lined up on a broad backwater under a bright sky',
  },
  36998156: {
    photographer: 'Frank van Dijk',
    page: 'https://www.pexels.com/photo/traditional-houseboat-on-kerala-backwaters-36998156',
    alt: 'A traditional houseboat seen from the bank in Alappuzha',
  },
  28700142: {
    photographer: 'Mohit Khare',
    page: 'https://www.pexels.com/photo/houseboat-on-kerala-s-serene-backwaters-with-lotus-28700142',
    alt: 'A houseboat framed by pink lotus flowers on the backwaters',
  },
  30570738: {
    photographer: 'Rahul Sonawane',
    page: 'https://www.pexels.com/photo/assorted-indian-street-food-in-mumbai-30570738',
    alt: 'A tray of pakora and fried snacks at a Mumbai street stall',
  },
  40047410: {
    photographer: 'Ranjit Pradhan',
    page: 'https://www.pexels.com/photo/spicy-indian-street-food-in-badrinath-market-40047410',
    alt: 'A steaming plate of street food in a mountain market',
  },
  35197216: {
    photographer: 'Akash Bhadange',
    page: 'https://www.pexels.com/photo/authentic-street-food-scene-in-jaipur-india-35197216',
    alt: 'The counter of a small street food shop in Jaipur',
  },
  32667046: {
    photographer: 'Prashant pacific',
    page: 'https://www.pexels.com/photo/bustling-indian-street-food-market-scene-32667046',
    alt: 'A busy food stall under a wide umbrella at a night market',
  },
  30604820: {
    photographer: 'Anil Sharma',
    page: 'https://www.pexels.com/photo/colorful-indian-street-food-display-in-bengaluru-30604820',
    alt: 'Small plates of Indian snacks arranged on a table',
  },
  30849248: {
    photographer: 'Monojit Dutta',
    page: 'https://www.pexels.com/photo/street-food-delight-in-kolkata-30849248',
    alt: 'Flatbreads and curry served at a Kolkata street stall',
  },
  30854355: {
    photographer: 'Yash Choudhary',
    page: 'https://www.pexels.com/photo/sunset-view-of-varanasi-ghats-on-the-ganges-30854355',
    alt: 'Boats on the Ganges below the Varanasi ghats at sunset',
  },
  31105902: {
    photographer: 'Avinash Guruvayoor',
    page: 'https://www.pexels.com/photo/varanasi-ghats-with-colorful-boats-at-dawn-31105902',
    alt: 'Colourful boats tied along the ghats in the early morning',
  },
  31498387: {
    photographer: 'Deepak Singh',
    page: 'https://www.pexels.com/photo/scenic-view-of-varanasi-ghats-and-temples-31498387',
    alt: 'Temple buildings and steps along the river at Varanasi',
  },
  32592677: {
    photographer: 'Himanshu Singh',
    page: 'https://www.pexels.com/photo/serene-view-of-ghats-along-the-ganges-in-varanasi-32592677',
    alt: 'A quiet stretch of ghat steps beside the Ganges',
  },
  31984535: {
    photographer: 'Shraddha Sarkar',
    page: 'https://www.pexels.com/photo/colorful-boats-on-the-ganges-river-in-varanasi-31984535',
    alt: 'Wooden boats moored along the riverbank under a clear sky',
  },
  36565412: {
    photographer: 'INDU BIKASH SARKER',
    page: 'https://www.pexels.com/photo/colorful-ghats-of-varanasi-along-the-ganges-river-36565412',
    alt: 'Colourful buildings and boats along the Varanasi riverfront',
  },
  31105903: {
    photographer: 'Avinash Guruvayoor',
    page: 'https://www.pexels.com/photo/busy-scene-at-varanasi-ghats-on-the-ganges-river-31105903',
    alt: 'A crowded ghat with boats and people beside the river',
  },
  6576275: {
    photographer: 'Julia Volk',
    page: 'https://www.pexels.com/photo/beautiful-monasteries-in-ladakh-india-6576275',
    alt: 'Thiksey Monastery built into a bare mountain slope',
  },
  12900282: {
    photographer: 'Syed Qaarif Andrabi',
    page: 'https://www.pexels.com/photo/pillars-in-thikse-monastery-and-the-view-on-mountains-12900282',
    alt: 'Snow-covered peaks seen between monastery pillars',
  },
  34484892: {
    photographer: 'Souhityo Das',
    page: 'https://www.pexels.com/photo/stunning-aerial-view-of-leh-ladakh-with-mountains-34484892',
    alt: 'An aerial view of Leh’s dry mountains and valley',
  },
  39850105: {
    photographer: 'Saakshi Yadav',
    page: 'https://www.pexels.com/photo/stunning-view-of-pangong-tso-lake-in-ladakh-39850105',
    alt: 'Deep blue water of Pangong Tso against brown mountains',
  },
  38416859: {
    photographer: 'Saakshi Yadav',
    page: 'https://www.pexels.com/photo/dramatic-mountain-landscape-in-ladakh-india-38416859',
    alt: 'Rugged Ladakh mountains under layers of cloud',
  },
  38433310: {
    photographer: 'Saakshi Yadav',
    page: 'https://www.pexels.com/photo/stunning-mountainous-landscape-in-ladakh-india-38433310',
    alt: 'A river winding through a wide mountain valley in Nubra',
  },
  38467253: {
    photographer: 'Saakshi Yadav',
    page: 'https://www.pexels.com/photo/spectacular-view-of-ladakh-s-stony-mountains-38467253',
    alt: 'Snow-capped peaks above a stony Ladakh slope',
  },
  38416876: {
    photographer: 'Saakshi Yadav',
    page: 'https://www.pexels.com/photo/dramatic-mountain-landscape-in-ladakh-india-38416876',
    alt: 'A wide panorama of grey mountains and a cloudy sky',
  },
  39850104: {
    photographer: 'Saakshi Yadav',
    page: 'https://www.pexels.com/photo/scenic-view-of-pangong-lake-in-ladakh-39850104',
    alt: 'Pangong Lake reflecting the mountains under cloud',
  },
  35916766: {
    photographer: 'Ritesh Mitha',
    page: 'https://www.pexels.com/photo/scenic-palm-lined-coastline-in-goa-india-35916766',
    alt: 'Palm trees leaning over a quiet Goa shoreline',
  },
  29023465: {
    photographer: 'Jebakumar Samuel',
    page: 'https://www.pexels.com/photo/scenic-view-of-anjuna-beach-in-goa-29023465',
    alt: 'Waves breaking on Anjuna Beach under a clear sky',
  },
  23630487: {
    photographer: 'Kiran Patel',
    page: 'https://www.pexels.com/photo/goa-beach-23630487',
    alt: 'An aerial view of a Goan beach village between palms and sea',
  },
  32262464: {
    photographer: 'urtimud.89',
    page: 'https://www.pexels.com/photo/sunset-over-palolem-beach-with-palm-trees-in-goa-32262464',
    alt: 'Palolem Beach at sunset seen from above',
  },
  28368721: {
    photographer: 'Mohit Hambiria',
    page: 'https://www.pexels.com/photo/scenic-coastal-view-of-mandrem-beach-india-28368721',
    alt: 'Green palms meeting the sand at Mandrem Beach',
  },
  28550377: {
    photographer: 'Mohit Hambiria',
    page: 'https://www.pexels.com/photo/scenic-view-of-chapora-beach-in-goa-india-28550377',
    alt: 'The curved coastline at Chapora with palms on the headland',
  },
  38068052: {
    photographer: 'Sanjiv Kumar Singh',
    page: 'https://www.pexels.com/photo/hawa-mahal-facade-in-jaipur-india-38068052',
    alt: 'Hawa Mahal’s frontage lit by late afternoon sun',
  },
};

function imagesFor(ids) {
  return ids.map((id) => ({ id: String(id), ...IMAGES[id] }));
}

// daysAgo/hoursAgo values are fixed offsets from the seed day, so sorting by
// New/Hot is stable across reruns on the same day.
const POSTS = [
  {
    seedKey: 'demo:post:bundi',
    boardSlug: 'rajasthan',
    type: 'story',
    title: 'Four slow days in Bundi: what I would do differently',
    language: 'en',
    hoursAgo: 6,
    voters: [0, 2, 5, 7],
    images: imagesFor([35266936, 33779661]),
    body: `Bundi was the stop I nearly skipped. I had planned it as a night between bigger places, then stayed four days because the town rewards walking rather than ticking things off.

**What worked**
- Staying inside the old town, so the blue havelis were the first thing I saw each morning.
- Keeping one day completely unplanned. That was the day I found the stepwells.
- Asking at my guesthouse which lanes were easiest after dark instead of guessing.

**What I would change**
I would arrive with fewer plans for the evenings. The town is quiet, and the best part was sitting on a rooftop with tea, not rushing to another viewpoint.

If you are building a Rajasthan route, Bundi is worth more than a transit stop.`,
    comments: [
      {
        user: 3,
        body: 'This is the reminder I needed. Did you find the stepwells easy to reach on foot?',
        votes: [0, 2],
        replies: [
          {
            user: 0,
            body: 'Yes, from the old town they were a short walk. The lanes climb a little, so I went in the morning rather than midday.',
            votes: [3],
          },
        ],
      },
      {
        user: 6,
        body: 'Four days sounds right. I did two and felt I was constantly looking at my watch.',
        votes: [0],
      },
    ],
  },
  {
    seedKey: 'demo:post:kerala-houseboat',
    boardSlug: 'kerala',
    type: 'question',
    title: 'How do you choose a houseboat without seeing it first?',
    language: 'en',
    hoursAgo: 10,
    voters: [1, 4, 6],
    images: imagesFor([36718000, 34022242, 28700142, 36998153]),
    body: `I am planning a first trip to the backwaters and every booking page looks the same: nice photos, vague descriptions, no floor plan.

What do you ask before paying? I care more about a quiet stretch of water and a clean cabin than about the number of bedrooms. Should I book ahead at all, or is it better to arrive and talk to operators in person?`,
    comments: [
      {
        user: 4,
        body: 'I ask three things: whether the route avoids the busiest channel, how many cabins are actually occupied, and whether the crew cooks on board or stops somewhere.',
        votes: [0, 1, 2],
        replies: [
          {
            user: 1,
            body: 'The occupied-cabin question changed my last booking. A half-empty boat was much calmer.',
            votes: [4],
          },
          {
            user: 6,
            body: 'And ask for the name of the boat, not just the operator. It is easier to compare reviews.',
            votes: [0],
          },
        ],
      },
      {
        user: 7,
        body: 'I booked one night ahead and chose the rest in person. That worked because it was not peak season.',
        votes: [1],
      },
    ],
  },
  {
    seedKey: 'demo:post:daily-budget',
    boardSlug: 'budget-travel',
    type: 'tip',
    title: 'The four numbers I write down every travel day',
    language: 'en',
    hoursAgo: 20,
    voters: [2, 3, 5],
    images: imagesFor([35197216]),
    body: `I do not keep a perfect spreadsheet, but four numbers at the end of each day keep a trip honest:

1. **Sleep** — what I paid for the bed.
2. **Food** — everything including tea and water.
3. **Movement** — local transport, not the long journey I booked months ago.
4. **Everything else** — entries, laundry, a book.

Writing them down takes a minute and shows which day quietly went off track. It also makes splitting costs with a friend much easier, because nobody has to remember who paid for what.

The point is not to spend less. It is to notice earlier when the trip stops feeling like the one you planned.`,
    comments: [
      {
        user: 5,
        body: 'I add a fifth: “surprise”. It is the small unplanned thing I would have skipped to stay on budget. Seeing it written down stops me feeling guilty about it.',
        votes: [2, 3],
      },
      {
        user: 0,
        body: 'Do you use an app or paper?',
        votes: [0],
        replies: [
          {
            user: 2,
            body: 'Notes on my phone, one line per day. Paper works too, as long as it is somewhere you will actually look.',
            votes: [0],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:eating-alone',
    boardSlug: 'solo-travel',
    type: 'story',
    title: 'Eating alone in small towns: what made it easier',
    language: 'en',
    hoursAgo: 30,
    voters: [0, 4, 7],
    images: imagesFor([30849248]),
    body: `The first time I ate alone in a place where everyone seemed to know each other, I almost ordered room service. What helped was not a trick; it was lowering the size of the meal.

I started with breakfast at the busiest stall I could find, when being anonymous is normal. Then a late lunch, when the room is half empty. Dinner became the meal I planned around a view or a book rather than a crowd.

Two things I learned:
- Sitting at a counter is easier than taking a table for two.
- Asking what is fresh is a better conversation opener than apologising for eating alone.

By the end of the week I preferred it. Nobody rushed me, and I noticed far more of the room.`,
    comments: [
      {
        user: 2,
        body: 'The counter tip is good. I also carry a small notebook, which makes waiting feel intentional rather than awkward.',
        votes: [0, 4],
      },
      {
        user: 6,
        body: 'Did you ever feel pressured to leave quickly?',
        votes: [1],
        replies: [
          {
            user: 0,
            body: 'Only once, at a very busy lunch place. I asked if I could sit at the counter instead and that solved it.',
            votes: [6],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:family-train',
    boardSlug: 'family-trips',
    type: 'question',
    title: 'পরিবারের সঙ্গে লম্বা ট্রেন যাত্রা: কী কী সঙ্গে নেবেন?',
    language: 'bn',
    hoursAgo: 40,
    voters: [1, 5, 6],
    images: imagesFor([23630487]),
    body: `আমরা দুই বয়সী সন্তানকে নিয়ে প্রথমবার লম্বা ট্রেনে যাচ্ছি। সিট, খাবার আর ঘুমের ব্যবস্থা নিয়ে চিন্তা আছে।

আপনারা কী কী সঙ্গে নেন যা সত্যিই কাজে লেগেছে? আমি বেশি জিনিস না নিয়ে কাজ চালাতে চাই।`,
    comments: [
      {
        user: 1,
        body: 'একটি ছোট ভাঁজ করা চাদর আর খালি বোতল — দুটোই বারবার কাজে লেগেছে। খাবার আলাদা ব্যাগে রাখলে খুঁজতে হয় না।',
        votes: [2, 5],
        replies: [
          {
            user: 5,
            body: 'ভালো কথা। আমরা প্রত্যেকের জন্য আলাদা ছোট ব্যাগ করেছি, তাতে নিজের জিনিস নিজে খুঁজে পায়।',
            votes: [1],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:thali',
    boardSlug: 'maharashtra',
    type: 'photo',
    title: 'A thali, plate by plate',
    language: 'en',
    hoursAgo: 52,
    voters: [0, 2, 3, 6],
    images: imagesFor([30604820, 30570738]),
    body: `A thali is a lesson in balance: something sour, something sweet, something crisp, something soft. I like photographing it before mixing anything, because the arrangement is half the story.

What I look for:
- The small bowl I do not recognise, and the one I will ask about.
- Whether the bread is made to order.
- The chutney that disappears first; that is usually the one worth asking for more of.

If you are new to a regional thali, start with the mildest thing and work outward. Nobody at the table will judge you for asking what is what.`,
    comments: [
      {
        user: 3,
        body: 'The “ask about the bowl you do not recognise” rule has given me the best meals of my trips.',
        votes: [0, 2],
      },
      {
        user: 7,
        body: 'Which region has your favourite thali?',
        votes: [0],
        replies: [
          {
            user: 0,
            body: 'I keep coming back to the ones with a simple dal and a sharp pickle. Hard to pick one region; the best was a home-style place with no menu.',
            votes: [7],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:daypack',
    boardSlug: 'trekking-adventure',
    type: 'tip',
    title: 'What actually earns a place in my daypack',
    language: 'en',
    hoursAgo: 70,
    voters: [1, 4, 5, 7],
    images: imagesFor([38433310, 6576275, 12900282, 39850104]),
    body: `After carrying too much on three short treks, this is the list that survived:

**Always**
- Water, more than feels necessary, and a way to carry it comfortably.
- A warm layer even when the morning is hot.
- A small first-aid kit with what you actually know how to use.
- A headlamp, because plans slip.

**Usually**
- A lightweight rain shell.
- One snack that does not melt or crush.
- A paper copy of the route and the emergency contact you arranged before leaving.

**Left behind**
- The second camera lens.
- The “just in case” shoes.
- Anything I was only bringing because it looked useful online.

The best pack is the one you forget you are wearing.`,
    comments: [
      {
        user: 4,
        body: 'The paper copy is underrated. My phone died on a cold morning and the printed route was the only thing that worked.',
        votes: [1, 5],
      },
      {
        user: 2,
        body: 'How much water do you carry for a half-day walk?',
        votes: [0],
        replies: [
          {
            user: 1,
            body: 'It depends on the heat and whether there is a refill point, but I plan for more than I expect to drink and treat refills as a bonus, not a plan.',
            votes: [2],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:trail-grade',
    boardSlug: 'trekking-adventure',
    type: 'question',
    title: 'ट्रेल की कठिनाई का ग्रेड कैसे समझें?',
    language: 'hi',
    hoursAgo: 90,
    voters: [0, 3],
    images: imagesFor([38416859]),
    body: `हर वेबसाइट पर ट्रेल के लिए अलग शब्द लिखे होते हैं — “आसान”, “मध्यम”, “कठिन”। मुझे समझ नहीं आता कि इनका असल मतलब क्या है।

आप किन बातों से अंदाज़ा लगाते हैं कि कोई ट्रेल आपके लिए ठीक है? ऊँचाई, दूरी, चढ़ाई, या मौसम?`,
    comments: [
      {
        user: 2,
        body: 'मैं सबसे पहले कुल चढ़ाई और ऊँचाई देखता हूँ। दूरी कम होने पर भी लगातार चढ़ाई थका देती है।',
        votes: [0, 3],
        replies: [
          {
            user: 0,
            body: 'सही। मैं यह भी देखता हूँ कि ट्रेल किस मौसम में बताया गया है — बारिश में वही रास्ता कहीं कठिन हो सकता है।',
            votes: [2],
          },
        ],
      },
      {
        user: 7,
        body: 'किसी ऐसे व्यक्ति से पूछें जो हाल में गया हो। वेबसाइट का ग्रेड अक्सर पुराना होता है।',
        votes: [0],
      },
    ],
  },
  {
    seedKey: 'demo:post:monument-questions',
    boardSlug: 'heritage',
    type: 'story',
    title: 'The three questions I ask before visiting a monument',
    language: 'en',
    hoursAgo: 110,
    voters: [2, 5, 6],
    images: imagesFor([31393863]),
    body: `A monument is easier to read when you know what you are looking at. Before I go, I ask:

1. **Who built it, and for what?** Even a rough answer changes how the spaces feel.
2. **What changed later?** Most sites have additions, repairs and removals that are not obvious from the main photo.
3. **What is still in use?** A courtyard that is part of daily life is a different place from a preserved shell.

I do not try to learn everything. One good question makes the visit slower and more memorable.

If the site has an interpretation centre, I visit it first rather than last. It is usually quieter in the morning and gives the walk a frame.`,
    comments: [
      {
        user: 5,
        body: 'Visiting the interpretation centre first is a great tip. I always did it at the end, when I was already tired.',
        votes: [2, 6],
      },
      {
        user: 1,
        body: 'Do you take a guide?',
        votes: [0],
        replies: [
          {
            user: 2,
            body: 'Sometimes, if the site is complex and the guide is clearly authorised. Otherwise a good audio guide or a short book chapter works for me.',
            votes: [1],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:midday-light',
    boardSlug: 'photography',
    type: 'tip',
    title: 'Shooting at midday: what worked for me',
    language: 'en',
    hoursAgo: 140,
    voters: [0, 4],
    images: imagesFor([30171014]),
    body: `Everyone says to avoid the middle of the day. On a short trip you sometimes cannot, so I stopped treating it as wasted time.

What helped:
- Looking for shade and reflected light instead of open sun.
- Photographing details and patterns rather than wide views.
- Waiting for a person or a bird to break the symmetry, then shooting quickly.
- Keeping the camera in a bag that is easy to open, because the good moment rarely lasts.

The result is not the postcard version of a place, but it is an honest record of the hour I was actually there.`,
    comments: [
      {
        user: 4,
        body: 'The shade tip is good. I also underexpose slightly and bring the shadows back later, which keeps the highlights from blowing out.',
        votes: [0],
      },
    ],
  },
  {
    seedKey: 'demo:post:temple-etiquette',
    boardSlug: 'uttar-pradesh',
    type: 'question',
    title: 'Temple etiquette for a first-time visitor',
    language: 'en',
    hoursAgo: 165,
    voters: [1, 2, 3, 7],
    images: imagesFor([31498387, 31105903, 6667282]),
    body: `I am visiting a temple town for the first time and do not want to get the basics wrong.

Beyond removing shoes and dressing modestly, what should a visitor know? Is it acceptable to watch a ceremony from a distance? Where should I stand so I am not in the way of people who are there to pray?`,
    comments: [
      {
        user: 7,
        body: 'Follow what other visitors do, keep to the edges, and do not photograph anyone without asking. If a priest or volunteer tells you to move, move first and ask later.',
        votes: [1, 2, 3],
        replies: [
          {
            user: 1,
            body: 'That last part is important. Being corrected is not rude; it usually means you are standing where the ceremony needs to pass.',
            votes: [7],
          },
        ],
      },
      {
        user: 3,
        body: 'Carry a cloth bag for shoes so you are not hunting for them afterwards. Small thing, big difference.',
        votes: [2],
      },
    ],
  },
  {
    seedKey: 'demo:post:street-food-rules',
    boardSlug: 'west-bengal',
    type: 'story',
    title: 'Street food rules I follow without overthinking it',
    language: 'en',
    hoursAgo: 190,
    voters: [0, 2, 5, 6],
    images: imagesFor([32667046]),
    body: `I am not a food safety expert, so I keep this simple and adaptable:

- Eat where the queue is moving. Busy stalls turn food over.
- Watch something being made before ordering it.
- Ask for less chilli if you are unsure; you can always add more.
- Carry water and a clean handkerchief, and use the washbasin if there is one.
- If a place looks like it is having a slow day, come back later.

That is it. No rigid list and no pretending that one rule covers every town.

The best meals I have had were at stalls with three things on the menu and someone cooking who clearly cared.`,
    comments: [
      {
        user: 6,
        body: '“Watch it being made” is the one I use everywhere. It also tells you what is actually fresh that day.',
        votes: [0, 2],
      },
      {
        user: 5,
        body: 'Do you avoid raw things entirely?',
        votes: [0],
        replies: [
          {
            user: 0,
            body: 'No. I use judgement about how it is handled and how busy the stall is. Being too rigid makes travel less enjoyable and is not a guarantee of anything.',
            votes: [5],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:solo-routine',
    boardSlug: 'solo-travel',
    type: 'tip',
    title: 'अकेले यात्रा में मेरी सुरक्षा दिनचर्या',
    language: 'hi',
    hoursAgo: 215,
    voters: [1, 4, 6],
    images: imagesFor([31105902, 36998156]),
    body: `मैं दावा नहीं करता कि कोई तरीका पूरी तरह सुरक्षित बनाता है। ये केवल वे आदतें हैं जिनसे मुझे अकेले चलने में भरोसा रहता है:

- पहुँचने से पहले रहने की जगह और वहाँ पहुँचने का रास्ता किसी को बताना।
- रात में नई जगह ढूँढ़ने के बजाय दिन में रास्ते देख लेना।
- अपने कमरे की जानकारी किसी भरोसेमंद व्यक्ति से साझा करना, सोशल मीडिया पर नहीं।
- जब मन में संदेह हो तो विनम्रता से मना करना और भीड़ वाली जगह पर लौटना।

सबसे उपयोगी आदत है: अपनी योजना बदलने में झिझक न करना।`,
    comments: [
      {
        user: 4,
        body: '“दिन में रास्ते देख लेना” — यह मैंने भी अपनाया। रात में दिशा भटकने से बहुत फर्क पड़ता है।',
        votes: [1, 6],
      },
    ],
  },
  {
    seedKey: 'demo:post:rail-pass',
    boardSlug: 'budget-travel',
    type: 'question',
    title: 'Is a rail pass worth it for a two-week trip?',
    language: 'en',
    hoursAgo: 240,
    voters: [2, 5],
    body: `I am comparing a rail pass with booking each leg separately. My route is roughly one long hop every three days, with short local trips in between.

For anyone who has done the maths: did the pass actually save money, or was the flexibility the real benefit? I would rather pay a little more for the ability to change plans than lock everything in advance.`,
    comments: [
      {
        user: 5,
        body: 'For me the flexibility was the point, not the saving. Once I accepted that, the decision was easy.',
        votes: [2],
      },
      {
        user: 0,
        body: 'Write down the legs you are certain about and price those separately. If the pass only wins because of legs you might not take, it is not really a saving.',
        votes: [2, 5],
      },
    ],
  },
  {
    seedKey: 'demo:post:three-generations',
    boardSlug: 'family-trips',
    type: 'story',
    title: 'তিন প্রজন্ম, একটি গাড়ি: প্যাকিং কীভাবে সহজ করলাম',
    language: 'bn',
    hoursAgo: 270,
    voters: [1, 3, 6],
    images: imagesFor([28368721]),
    body: `আমাদের যাত্রায় দাদা-দাদি, আমরা আর একটি ছোট বাচ্চা ছিল। প্রথমে সবাই আলাদা ব্যাগ করেছিল, ফলে গাড়িতে জিনিস খোঁজা শুরু হয়ে গিয়েছিল।

তারপর আমরা তিনটি ভাগ করলাম:
- **প্রতিদিনের ব্যাগ**: ওষুধ, জল, একটি চাদর, বাচ্চার একটা খেলনা।
- **বড় ব্যাগ**: কাপড়, যা রাতে একবার খুললেই হয়।
- **খাবারের ব্যাগ**: শুকনো খাবার আর প্লেট-গ্লাস আলাদা।

সবচেয়ে বড় পরিবর্তন ছিল ওষুধের তালিকা একটা কাগজে লিখে গাড়ির দরজার পকেটে রাখা। কেউ আর “কোথায় রাখলাম” বলতে হয়নি।`,
    comments: [
      {
        user: 1,
        body: 'ওষুধের তালিকা খুব কাজের। আমরা প্রতিদিনের ওষুধ একটা ছোট বাক্সে আলাদা রাখি।',
        votes: [3],
      },
    ],
  },
  {
    seedKey: 'demo:post:hawa-mahal-morning',
    boardSlug: 'heritage',
    type: 'photo',
    title: 'One morning in front of Hawa Mahal',
    language: 'en',
    hoursAgo: 300,
    voters: [0, 2, 3, 4, 6],
    images: imagesFor([28801422, 15395061, 38068052]),
    body: `I went early, not to beat a crowd but to watch the building change colour. The facade faces the street, so the light arrives gradually and the lattice windows go from grey to warm pink.

What I noticed while standing there:
- The building is best read from across the road, not from directly below.
- The windows are not just decoration; they control light and air.
- Most people look up for a few seconds and move on. Staying for twenty minutes changed the visit.

I did not go inside that morning. The outside was enough.`,
    comments: [
      {
        user: 3,
        body: 'The “read it from across the road” point is true of so many facades. Stepping back is usually the best editing decision.',
        votes: [0, 6],
      },
      {
        user: 7,
        body: 'Was it very crowded later?',
        votes: [0],
        replies: [
          {
            user: 0,
            body: 'The street got busier, but the pavement opposite stayed manageable. Early was calmer for photographs.',
            votes: [7],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:asking-portraits',
    boardSlug: 'photography',
    type: 'question',
    title: 'How do you ask before photographing people?',
    language: 'en',
    hoursAgo: 330,
    voters: [1, 4, 5],
    images: imagesFor([36565412]),
    body: `I want to photograph more people, but I do not want to be the visitor who treats a market as a backdrop.

If you ask first, what do you say? Do you show the photo afterwards? And how do you take “no” without making the moment awkward?

I am especially interested in situations where language is a barrier.`,
    comments: [
      {
        user: 4,
        body: 'Gesture with the camera and raise your eyebrows; a nod is enough. If they shake their head, smile and move on. Showing the screen afterwards often turns it into a nice exchange.',
        votes: [1, 5],
      },
      {
        user: 6,
        body: 'I ask myself whether I would want the same photo taken of me in that situation. It filters a lot.',
        votes: [1, 4],
      },
    ],
  },
  {
    seedKey: 'demo:post:bored-child',
    boardSlug: 'family-trips',
    type: 'tip',
    title: 'Small things that help a bored child on a travel day',
    language: 'en',
    hoursAgo: 360,
    voters: [2, 3, 7],
    body: `Long days are hard for adults too, so I stopped expecting a child to be entertained by scenery.

What has worked for us:
- One small new thing per day, wrapped or hidden, not a bag of them.
- A job: holding the tickets, counting the bags, choosing the next snack.
- A “boring bag” with a notebook, a pencil and one familiar toy.
- Saying the plan out loud, including when we will stop.

The last one matters most. A child who knows there is a break coming complains less than one who is told to be patient indefinitely.`,
    comments: [
      {
        user: 7,
        body: 'Giving them a job is such a simple change. My nephew became the official map holder and stopped asking how long was left.',
        votes: [2, 3],
      },
    ],
  },
  {
    seedKey: 'demo:post:cheap-things',
    boardSlug: 'budget-travel',
    type: 'story',
    title: 'The cheap things I still pay for',
    language: 'en',
    hoursAgo: 390,
    voters: [0, 5, 6],
    images: imagesFor([32262464, 29023465]),
    body: `Budget travel is not about saying no to everything. These are the small expenses I stopped trying to avoid:

- A bottle of water when I am thirsty, instead of waiting for a cheaper shop.
- A seat rather than standing for three hours.
- Laundry once a week, so I can carry less.
- A proper meal after a long walk, even if the street stall was cheaper.
- Entry to the small museum I was unsure about.

None of them are dramatic. Together they make the trip feel less like a test of endurance.

The things I do cut are the ones I would forget by next month: the souvenir I almost bought, the upgrade I did not need, the taxi because I was impatient.`,
    comments: [
      {
        user: 5,
        body: '“Less like a test of endurance” is exactly it. I used to treat every small comfort as a failure of discipline.',
        votes: [0, 6],
      },
    ],
  },
  {
    seedKey: 'demo:post:regional-breakfast',
    boardSlug: 'food',
    type: 'question',
    title: 'सुबह का नाश्ता: कौन सी जगह की चीज़ सबसे पहले आज़माएँ?',
    language: 'hi',
    hoursAgo: 420,
    voters: [1, 2, 4, 7],
    images: imagesFor([40047410]),
    body: `मैं यात्रा में सुबह जल्दी उठकर स्थानीय नाश्ता ढूँढ़ना पसंद करता हूँ। लेकिन हर जगह की अपनी आदतें हैं और मुझे पता नहीं चलता कि क्या पहले आज़माऊँ।

आपकी राय में किसी नई जगह पर सुबह की सबसे भरोसेमंद चीज़ क्या होती है — जो वहाँ के लोग खुद खाते हों?`,
    comments: [
      {
        user: 4,
        body: 'मैं वही लेता हूँ जो सबसे ज़्यादा लोग ले रहे हों। साथ में गरम चाय या दूध। पहली बार में कम मसाला माँगना भी ठीक है।',
        votes: [1, 2],
      },
      {
        user: 7,
        body: 'स्टेशन के पास नहीं, थोड़ा अंदर जाकर देखें। वहाँ के लोग जहाँ रोज़ खाते हैं, वह अक्सर बेहतर होता है।',
        votes: [0],
      },
    ],
  },
  {
    seedKey: 'demo:post:weather-changed',
    boardSlug: 'trekking-adventure',
    type: 'story',
    title: 'A short trek where the weather changed faster than the forecast',
    language: 'en',
    hoursAgo: 450,
    voters: [0, 3, 6],
    images: imagesFor([38467253, 39850105, 38416876, 34484892]),
    body: `The forecast said clear. Forty minutes in, the valley filled with cloud and the temperature dropped.

We turned back. It was not a dramatic rescue; it was a decision made early, while everyone was still warm and calm.

What I took from it:
- The forecast is a hint, not a promise, especially in mountains.
- A turnaround time agreed before starting removes the argument later.
- Warm layers belong in the daypack even when the morning is mild.
- A shorter walk that ends comfortably is a better story than a summit you barely remember.

I went back a year later and finished the route. The view was lovely, but the first attempt taught me more.`,
    comments: [
      {
        user: 3,
        body: 'Agreeing a turnaround time before you start is the single most useful thing I learned from a guide.',
        votes: [0, 6],
      },
      {
        user: 1,
        body: 'Did you feel disappointed at the time?',
        votes: [0],
        replies: [
          {
            user: 0,
            body: 'A little. But by the time we reached the teahouse I was mostly relieved. The disappointment came later, and it passed.',
            votes: [1],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:restoration-signs',
    boardSlug: 'heritage',
    type: 'tip',
    title: 'How to read a monument’s restoration signs',
    language: 'en',
    hoursAgo: 480,
    voters: [2, 5],
    images: imagesFor([17911339]),
    body: `Restoration signs are usually the least-read text at a heritage site, and often the most revealing.

I look for:
- **Dates.** A long gap between phases explains why one wall looks different.
- **Materials.** Original stone, replacement stone and plaster tell different stories.
- **Who paid and who did the work.** It changes how a site is presented.
- **What was removed.** Sometimes the sign is honest about a later addition that is now gone.

You do not need to agree with every decision. Knowing that a site has been repaired, rebuilt and reinterpreted makes it more interesting, not less authentic.

Take a photo of the sign; it is easier to read later than in the sun.`,
    comments: [
      {
        user: 5,
        body: 'Photographing the sign is a good habit. I have a folder of them and it makes sorting trip photos much easier.',
        votes: [2],
      },
    ],
  },
  {
    seedKey: 'demo:post:meeting-people',
    boardSlug: 'solo-travel',
    type: 'question',
    title: 'How do you meet people without making it the goal?',
    language: 'en',
    hoursAgo: 510,
    voters: [1, 4, 6],
    images: imagesFor([30854355]),
    body: `I like travelling alone, but after a few days I want a conversation that is not about directions.

What has worked for you? I am not interested in forcing a “solo travel family”. I would rather have one good chat than a week of group plans I do not want.

Do you choose places to stay with that in mind, or does it happen by itself?`,
    comments: [
      {
        user: 4,
        body: 'Shared breakfast tables and walking tours are the easiest. You get two hours together with a natural end, so nobody has to commit to more.',
        votes: [1, 6],
      },
      {
        user: 0,
        body: 'I stop trying. A book and a willingness to look up when someone speaks has worked better than any strategy.',
        votes: [1, 4],
      },
    ],
  },
  {
    seedKey: 'demo:post:quiet-temple-town',
    boardSlug: 'uttar-pradesh',
    type: 'story',
    title: 'A quiet morning in a temple town',
    language: 'en',
    hoursAgo: 540,
    voters: [2, 3, 7],
    images: imagesFor([32592677, 31984535]),
    body: `I arrived before the streets were fully awake. The river was still, the steps were wet, and the only sound was a bell somewhere behind me.

I did not take many photographs. I sat on the top step and watched the town start its day: a man washing a cup, a dog finding the warm patch, a boat being untied.

Travelling often rewards the things you can photograph. That morning rewarded the thing I could not.

If you go, check where visitors are welcome before walking down to the water. The ghats are a working place, not only a viewpoint.`,
    comments: [
      {
        user: 7,
        body: '“A working place, not only a viewpoint” is worth repeating. It changed how I behave at ghats.',
        votes: [2, 3],
      },
      {
        user: 2,
        body: 'I had a similar morning in a different town. The best part was having nowhere else to be.',
        votes: [3],
      },
    ],
  },
  {
    seedKey: 'demo:post:kerala-dawn',
    boardSlug: 'kerala',
    type: 'photo',
    title: 'விடியலில் கேரளாவின் பின்னணி நீர்',
    language: 'ta',
    hoursAgo: 570,
    voters: [0, 1, 5],
    images: imagesFor([32950103, 36647370, 33249971, 28890056]),
    body: `விடியலில் பின்னணி நீரின் நிறம் ஒவ்வொரு நிமிடமும் மாறுகிறது. படகுகள் இன்னும் கரையில் கட்டப்பட்டிருந்தன, பறவைகள் மட்டும் அசைந்தன.

நான் படம் எடுப்பதை நிறுத்தி சிறிது நேரம் அமர்ந்தேன். அமைதியைப் படமாக்க முடியாது, ஆனால் அதை நினைவில் வைத்துக்கொள்ள முடியும்.

பயணம் செய்யும்போது, ஒவ்வொரு காட்சியையும் படமாக்க வேண்டும் என்ற அவசரத்தை விட, சில நிமிடங்கள் வெறுமனே பார்ப்பது அதிகம் தருகிறது.`,
    comments: [
      {
        user: 1,
        body: 'அழகான காட்சி. காலையில் படகுகள் எப்போது புறப்படும் என்று தெரியுமா?',
        votes: [0],
        replies: [
          {
            user: 0,
            body: 'ஒவ்வொரு இடத்திலும் வேறுபடும். முந்தைய இரவே உள்ளூரில் கேட்டுக்கொள்வது சிறந்தது.',
            votes: [1],
          },
        ],
      },
    ],
  },
  {
    seedKey: 'demo:post:sick-child',
    boardSlug: 'family-trips',
    type: 'question',
    title: 'बच्चा यात्रा में बीमार हो जाए तो क्या करें?',
    language: 'hi',
    hoursAgo: 600,
    voters: [2, 4, 6],
    body: `हम अगले महीने बच्चे के साथ पहली बार लंबी यात्रा कर रहे हैं। मुझे यह सोचकर चिंता होती है कि अगर वह रास्ते में बीमार हो जाए तो क्या करें।

क्या आप पहले से कोई तैयारी करते हैं — जैसे दवाओं की सूची, नज़दीकी अस्पताल, या बीमा की जानकारी? मैं कोई चिकित्सा सलाह नहीं चाहता, बस यह जानना चाहता हूँ कि अनुभवी लोग क्या पहले से व्यवस्थित रखते हैं।`,
    comments: [
      {
        user: 4,
        body: 'मैं बच्चे की दवाओं की सूची और डॉक्टर का नंबर एक कागज़ पर रखता हूँ, और यात्रा से पहले अपने डॉक्टर से बात कर लेता हूँ।',
        votes: [2, 6],
      },
      {
        user: 2,
        body: 'पहले दिन भारी योजना न रखें। थकान और भूख से बच्चे जल्दी चिड़चिड़े होते हैं।',
        votes: [2],
      },
    ],
  },
  {
    seedKey: 'demo:post:first-last-night',
    boardSlug: 'budget-travel',
    type: 'tip',
    title: 'Book the first and last night before you go',
    language: 'en',
    hoursAgo: 630,
    voters: [1, 3, 5],
    images: imagesFor([35916766, 28550377]),
    body: `I like travelling without a fixed plan, but I no longer arrive with nowhere to sleep.

Booking only the first and last night has three advantages:
- You land with an address and a place to leave your bag.
- You can ask locally about the next stretch from someone who has just met you.
- The final night is not spent worrying about a early departure.

In between, I book a day or two ahead when I know where I want to be. It keeps the trip flexible without turning arrival into a negotiation while tired.

It is a small habit, but it has saved me from some of my worst first evenings.`,
    comments: [
      {
        user: 5,
        body: 'The last night is the one people forget. I once spent a whole evening moving between guesthouses because I had left it open.',
        votes: [1, 3],
      },
    ],
  },
  {
    seedKey: 'demo:post:one-lens',
    boardSlug: 'photography',
    type: 'story',
    title: 'A photo walk with one lens',
    language: 'en',
    hoursAgo: 660,
    voters: [0, 2, 4, 6],
    images: imagesFor([36470540]),
    body: `I left the hotel with one small lens and no bag. It felt restrictive for the first ten minutes, then liberating.

Without a choice of focal length, I moved more. I walked closer, crossed the street, waited for the background to clear. The photographs are not technically better, but they are more consistent, and I remember the walk itself.

What I would do again:
- Pick a direction, not a shot list.
- Stop when something makes me look twice.
- Finish before I am tired, not when the light is perfect.

A single lens is a good cure for the feeling that the next corner must be better than this one.`,
    comments: [
      {
        user: 4,
        body: '“Finish before you are tired” is advice I need. I always stay too long and end up with a hundred forgettable frames.',
        votes: [0, 2],
      },
    ],
  },
  {
    seedKey: 'demo:post:museum-labels',
    boardSlug: 'heritage',
    type: 'question',
    title: 'Museum labels: what do you look for?',
    language: 'en',
    hoursAgo: 690,
    voters: [1, 5, 7],
    images: imagesFor([31773646]),
    body: `I read every label for the first twenty minutes and then stop. By the end I am looking at objects without really seeing them.

Do you have a way of reading a museum that keeps you curious? I am thinking about small regional museums, not the huge national ones where a route is obvious.

I would also like to know what you do when a label is missing or clearly out of date.`,
    comments: [
      {
        user: 5,
        body: 'I pick three objects per room and read only those labels properly. The rest I look at first, then read if something stays with me.',
        votes: [1, 7],
      },
      {
        user: 1,
        body: 'If a label is missing, I photograph the object and look it up afterwards. It turns the visit into a longer conversation.',
        votes: [5],
      },
    ],
  },
  {
    seedKey: 'demo:post:rajasthan-trip-report',
    boardSlug: 'rajasthan',
    type: 'trip-report',
    title: 'A week in Rajasthan by train: what I would repeat',
    language: 'en',
    hoursAgo: 720,
    voters: [0, 2, 3, 5, 7],
    images: imagesFor([17423832, 11635371]),
    body: `A week is not enough for Rajasthan, so I planned fewer stops and stayed longer. This is the shape of the trip I would repeat, without pretending it is the only way to do it.

**What worked**
- Two nights minimum in each place, so arrival day was not also sightseeing day.
- Booking the long legs in advance and leaving the short ones flexible.
- Keeping one afternoon free in every stop for the thing I had not planned.
- Carrying a light layer for early mornings and a scarf for dust.

**What I would change**
I would not schedule a monument on the same day as a long journey. The visit deserves better attention than that.

The trip ended with a shared plan and a list of places I did not reach. That felt like the right kind of unfinished.`,
    comments: [
      {
        user: 5,
        body: 'Two nights minimum is the rule I wish I had followed on my first trip. One night is just logistics.',
        votes: [0, 2],
        replies: [
          {
            user: 0,
            body: 'Exactly. The second morning is when a place starts to feel familiar enough to wander.',
            votes: [5],
          },
        ],
      },
      {
        user: 3,
        body: 'Did you use the shared trip planner for this? The link in the post is useful.',
        votes: [0],
      },
      {
        user: 7,
        body: 'Saving this for next winter. The “no monument after a long journey” note is going straight into my plan.',
        votes: [2],
      },
    ],
  },
];

const DEMO_TRIP = {
  title: 'Demo: a week in Rajasthan by train',
  destinationName: 'Jaipur',
  token: 'demoSharedTripRajasthan2026token',
  daysAgo: 32,
};

module.exports = { DEMO_USERS, IMAGES, POSTS, DEMO_TRIP };
