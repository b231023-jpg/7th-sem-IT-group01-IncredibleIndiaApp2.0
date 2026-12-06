require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Event = require('../models/Event');
const Package = require('../models/Package');
const Destination = require('../models/Destination');
const Business = require('../models/Business');
const GuideAvailability = require('../models/GuideAvailability');
const Review = require('../models/Review');
const { classifySentiment } = require('../services/sentimentService');

const verifiedAt = new Date('2026-11-30T00:00:00.000Z');
const date = (value) => new Date(`${value}T00:00:00.000Z`);

const events = [
  {
    name: 'Rann Utsav 2026–27',
    slug: 'rann-utsav-2026-27',
    state: 'Gujarat',
    city: 'Kutch',
    venue: 'White Rann, Dhordo',
    description: 'A seasonal tent-city celebration of Kutch’s music, craft, food and landscapes on the edge of the White Rann.',
    category: 'cultural',
    startDate: date('2026-11-01'),
    endDate: date('2027-03-07'),
    dateStatus: 'confirmed',
    sourceName: 'Gujarat Tourism',
    sourceUrl: 'https://gujarattourism.com/fair-and-festival/rann-utsav.html',
    sourceNote: 'Official event page lists 1 November 2026 to 7 March 2027.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Bali Jatra 2026',
    slug: 'bali-jatra-2026',
    state: 'Odisha',
    city: 'Cuttack',
    venue: 'Qila Padia and Gadagadia Ghat',
    description: 'Cuttack’s historic riverfront fair brings together Odia food, craft, cultural performances and maritime trading traditions.',
    category: 'cultural',
    startDate: date('2026-11-24'),
    endDate: date('2026-12-01'),
    dateStatus: 'confirmed',
    sourceName: 'Odisha Tourism',
    sourceUrl: 'https://odishatourism.gov.in/en/events',
    sourceNote: 'Official tourism event listing gives 24 November to 1 December 2026.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Hornbill Festival 2026',
    slug: 'hornbill-festival-2026',
    state: 'Nagaland',
    city: 'Kohima',
    venue: 'Kisama Heritage Village',
    description: 'Ten days of Naga tribal cultural performances, handloom, handicraft, indigenous games and food at Kisama.',
    category: 'cultural',
    startDate: date('2026-12-01'),
    endDate: date('2026-12-10'),
    dateStatus: 'confirmed',
    sourceName: 'Tourism Nagaland',
    sourceUrl: 'https://tourism.nagaland.gov.in/events/hornbill-festival/',
    sourceNote: 'Tourism Nagaland lists 1–10 December 2026 on its current festival page.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Konark Festival 2026',
    slug: 'konark-festival-2026',
    state: 'Odisha',
    city: 'Konark',
    venue: 'Open-Air Auditorium, Konark',
    description: 'Classical dance performances against the setting of the UNESCO-listed Konark Sun Temple.',
    category: 'music',
    startDate: date('2026-12-01'),
    endDate: date('2026-12-05'),
    dateStatus: 'confirmed',
    sourceName: 'Odisha Tourism',
    sourceUrl: 'https://odishatourism.gov.in/en/konark-festival',
    sourceNote: 'Official festival information lists 1–5 December 2026.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Kanjiramattom Kodikuthu',
    slug: 'kanjiramattom-kodikuthu-2027',
    state: 'Kerala',
    city: 'Ernakulam',
    venue: 'Kanjiramattom Mosque',
    description: 'A local Muslim festival with processions and community gatherings near Kochi.',
    category: 'religious',
    startDate: date('2027-01-14'),
    endDate: date('2027-01-14'),
    dateStatus: 'estimated',
    sourceName: 'Kerala Tourism',
    sourceUrl: 'https://www.keralatourism.org/festivalcalendar/',
    sourceNote: 'Kerala Tourism calculates dates from the Malayalam calendar and advises confirmation with local authorities.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Pariyanampetta Pooram',
    slug: 'pariyanampetta-pooram-2027',
    state: 'Kerala',
    city: 'Palakkad',
    venue: 'Pariyanampetta Bhagavathy Temple',
    description: 'A temple Pooram known for processions and traditional percussion-led celebrations.',
    category: 'cultural',
    startDate: date('2027-02-19'),
    endDate: date('2027-02-19'),
    dateStatus: 'estimated',
    sourceName: 'Kerala Tourism',
    sourceUrl: 'https://www.keralatourism.org/festivalcalendar/',
    sourceNote: 'Approximate date calculated by Kerala Tourism; confirm locally.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Attukal Pongala',
    slug: 'attukal-pongala-2027',
    state: 'Kerala',
    city: 'Thiruvananthapuram',
    venue: 'Attukal Bhagavathi Temple',
    description: 'A large women-led gathering and ritual offering centred on Attukal Bhagavathi Temple.',
    category: 'religious',
    startDate: date('2027-02-22'),
    endDate: date('2027-02-22'),
    dateStatus: 'estimated',
    sourceName: 'Kerala Tourism',
    sourceUrl: 'https://www.keralatourism.org/festivalcalendar/',
    sourceNote: 'Approximate date calculated by Kerala Tourism; confirm locally.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Uthralikkavu Pooram',
    slug: 'uthralikkavu-pooram-2027',
    state: 'Kerala',
    city: 'Thrissur',
    venue: 'Sree Ruthira Mahakalikavu Temple',
    description: 'A celebrated Pooram with caparisoned elephants, traditional music and temple rituals.',
    category: 'cultural',
    startDate: date('2027-03-02'),
    endDate: date('2027-03-02'),
    dateStatus: 'estimated',
    sourceName: 'Kerala Tourism',
    sourceUrl: 'https://www.keralatourism.org/festivalcalendar/',
    sourceNote: 'Approximate date calculated by Kerala Tourism; confirm locally.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Othera Padayani',
    slug: 'othera-padayani-2027',
    state: 'Kerala',
    city: 'Pathanamthitta',
    venue: 'Puthukulangara Devi Temple',
    description: 'A multi-day Padayani observance featuring ritual folk performance and community tradition.',
    category: 'cultural',
    startDate: date('2027-04-04'),
    endDate: date('2027-04-13'),
    dateStatus: 'estimated',
    sourceName: 'Kerala Tourism',
    sourceUrl: 'https://www.keralatourism.org/festivalcalendar/',
    sourceNote: 'Approximate date range calculated by Kerala Tourism; confirm locally.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Thrissur Pooram 2027',
    slug: 'thrissur-pooram-2027',
    state: 'Kerala',
    city: 'Thrissur',
    venue: 'Thekkinkadu Maidanam',
    description: 'One of Kerala’s best-known Poorams, with two participating temples, processions and a major percussion gathering.',
    category: 'cultural',
    startDate: date('2027-04-17'),
    endDate: date('2027-04-17'),
    dateStatus: 'estimated',
    sourceName: 'Kerala Tourism',
    sourceUrl: 'https://www.keralatourism.org/festivalcalendar/',
    sourceNote: 'Approximate date calculated by Kerala Tourism; confirm locally.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Karkidaka Vavu Bali',
    slug: 'karkidaka-vavu-bali-2027',
    state: 'Kerala',
    city: 'Thiruvananthapuram',
    venue: 'Thiruvananthapuram',
    description: 'An annual Karkidaka vavu observance when families perform Bali rituals at beaches and riverbanks.',
    category: 'religious',
    startDate: date('2027-08-02'),
    endDate: date('2027-08-02'),
    dateStatus: 'estimated',
    sourceName: 'Kerala Tourism',
    sourceUrl: 'https://www.keralatourism.org/festivalcalendar/',
    sourceNote: 'Approximate date calculated by Kerala Tourism; confirm locally.',
    lastVerifiedAt: verifiedAt,
  },
  {
    name: 'Diwali 2027',
    slug: 'diwali-2027',
    state: 'Delhi',
    city: 'New Delhi',
    venue: 'Celebrated across India',
    description: 'The national festival of lights, observed with lamps, family gatherings and local celebrations across India.',
    category: 'cultural',
    startDate: date('2027-10-29'),
    endDate: date('2027-10-29'),
    dateStatus: 'confirmed',
    sourceName: 'National Portal of India',
    sourceUrl: 'https://www.india.gov.in/calendar?date=2027-11',
    sourceNote: 'Government holiday calendar lists Diwali on 29 October 2027; local observance can span several days.',
    lastVerifiedAt: verifiedAt,
  },
];

// Demo tour packages. These are intentionally marked `sampleData: true` so
// the UI can label them as sample products; prices and day plans should be
// replaced with real operator contracts before taking live bookings.
const packages = [
  {
    title: 'Rajasthan Forts & Palaces',
    slug: 'rajasthan-forts-palaces',
    description:
      'A six-day introduction to Jaipur and Udaipur: hill forts, city palaces, stepwells and craft workshops, with time for the lakeside ghats.',
    durationDays: 6,
    priceINR: 42500,
    destinationSlugs: ['jaipur', 'udaipur'],
    itinerary: [
      { day: 1, title: 'Arrive in Jaipur', description: 'Airport transfer, an evening walk in the old city and a welcome dinner.', stay: 'Heritage hotel, Jaipur' },
      { day: 2, title: 'Amber Fort and Jaipur old city', description: 'Amber Fort in the morning, then Hawa Mahal, Jantar Mantar and the bazaars.', stay: 'Heritage hotel, Jaipur' },
      { day: 3, title: 'Jaipur to Udaipur', description: 'Scenic drive with a stop at a craft village; evening at Lake Pichola.', stay: 'Lake-view hotel, Udaipur' },
      { day: 4, title: 'Udaipur palaces and ghats', description: 'City Palace, Jagdish Temple and a sunset boat ride on Lake Pichola.', stay: 'Lake-view hotel, Udaipur' },
      { day: 5, title: 'Ranakpur and rural Rajasthan', description: 'Day trip to the Ranakpur Jain temple complex and a local farm lunch.', stay: 'Lake-view hotel, Udaipur' },
      { day: 6, title: 'Depart Udaipur', description: 'Slow breakfast and airport transfer.', stay: '' },
    ],
  },
  {
    title: 'Kerala Backwaters & Tea Hills',
    slug: 'kerala-backwaters-tea-hills',
    description:
      'Five days linking Munnar tea country with the Alleppey backwaters: plantation walks, a village lunch and an overnight houseboat.',
    durationDays: 5,
    priceINR: 36000,
    destinationSlugs: ['munnar-kerala', 'alleppey-backwaters'],
    itinerary: [
      { day: 1, title: 'Arrive in Kochi, drive to Munnar', description: 'Transfer through spice country to a tea-estate stay.', stay: 'Tea-estate bungalow, Munnar' },
      { day: 2, title: 'Munnar tea trails', description: 'Guided plantation walk, tea museum and a quiet hill viewpoint.', stay: 'Tea-estate bungalow, Munnar' },
      { day: 3, title: 'Munnar to Alleppey', description: 'Drive down to the backwaters with a stop for a Kerala sadya lunch.', stay: 'Houseboat, Alleppey' },
      { day: 4, title: 'Backwater villages', description: 'Houseboat cruise, village walk and a cooking demonstration.', stay: 'Houseboat, Alleppey' },
      { day: 5, title: 'Depart Kochi', description: 'Disembark and transfer to Kochi airport.', stay: '' },
    ],
  },
  {
    title: 'Heart of India Heritage',
    slug: 'heart-of-india-heritage',
    description:
      'Seven days across Bhopal, Sanchi, Orchha and Khajuraho for travellers who want Buddhist stupas, Bundela palaces and temple architecture in one loop.',
    durationDays: 7,
    priceINR: 39500,
    destinationSlugs: ['bhopal', 'sanchi', 'orchha', 'khajuraho'],
    itinerary: [
      { day: 1, title: 'Arrive in Bhopal', description: 'Old-city walk and an introduction to the Begum era.', stay: 'Boutique hotel, Bhopal' },
      { day: 2, title: 'Sanchi stupas', description: 'Day trip to the UNESCO-listed Buddhist complex with a local guide.', stay: 'Boutique hotel, Bhopal' },
      { day: 3, title: 'Bhopal to Orchha', description: 'Drive north with a stop at a rural craft centre.', stay: 'Heritage stay, Orchha' },
      { day: 4, title: 'Orchha palaces and Betwa river', description: 'Palace complex, cenotaphs and a river-side sunset.', stay: 'Heritage stay, Orchha' },
      { day: 5, title: 'Orchha to Khajuraho', description: 'Drive to Khajuraho and an evening light-and-sound introduction.', stay: 'Hotel, Khajuraho' },
      { day: 6, title: 'Khajuraho temples', description: 'Guided temple walk covering the western and eastern groups.', stay: 'Hotel, Khajuraho' },
      { day: 7, title: 'Depart Khajuraho', description: 'Airport transfer.', stay: '' },
    ],
  },
  {
    title: 'Rishikesh Himalayan Retreat',
    slug: 'rishikesh-himalayan-retreat',
    description:
      'A four-day slow break in Rishikesh with riverside yoga, a short Himalayan walk and an optional rafting session with a licensed operator.',
    durationDays: 4,
    priceINR: 24000,
    destinationSlugs: ['rishikesh'],
    itinerary: [
      { day: 1, title: 'Arrive in Rishikesh', description: 'Riverside check-in, evening aarti and a gentle yoga session.', stay: 'Riverside retreat' },
      { day: 2, title: 'Ganga and local ashrams', description: 'Guided walk across the suspension bridges and visits to ashrams.', stay: 'Riverside retreat' },
      { day: 3, title: 'Himalayan foothills walk', description: 'Short guided forest walk and free time for an optional rafting trip.', stay: 'Riverside retreat' },
      { day: 4, title: 'Depart Rishikesh', description: 'Morning practice and transfer to Dehradun airport.', stay: '' },
    ],
  },
  {
    title: 'Varanasi Ganges Journey',
    slug: 'varanasi-ganges-journey',
    description:
      'Four days in Varanasi for an unhurried look at the ghats, silk weaving and the city’s ritual life, with a sunrise boat and a Sarnath half-day.',
    durationDays: 4,
    priceINR: 26000,
    destinationSlugs: ['varanasi'],
    itinerary: [
      { day: 1, title: 'Arrive in Varanasi', description: 'Check in, then an evening ghat walk and Ganga aarti.', stay: 'Ghat-side guesthouse' },
      { day: 2, title: 'Sunrise boat and old city', description: 'Sunrise boat, narrow-lane walk and a silk-weaving workshop.', stay: 'Ghat-side guesthouse' },
      { day: 3, title: 'Sarnath', description: 'Half-day trip to Sarnath’s stupa and museum, with a free evening.', stay: 'Ghat-side guesthouse' },
      { day: 4, title: 'Depart Varanasi', description: 'Breakfast and airport transfer.', stay: '' },
    ],
  },
  {
    title: 'Central India Wildlife Escape',
    slug: 'central-india-wildlife-escape',
    description:
      'Six days of small-group safaris in Kanha and Bandhavgarh with naturalist-led drives, forest lodges and no guaranteed sightings claims.',
    durationDays: 6,
    priceINR: 52000,
    destinationSlugs: ['kanha-national-park', 'bandhavgarh-national-park'],
    itinerary: [
      { day: 1, title: 'Arrive in Kanha', description: 'Transfer to a forest lodge and an evening naturalist briefing.', stay: 'Forest lodge, Kanha' },
      { day: 2, title: 'Kanha safaris', description: 'Morning and afternoon jeep safaris with a licensed naturalist.', stay: 'Forest lodge, Kanha' },
      { day: 3, title: 'Kanha to Bandhavgarh', description: 'Scenic transfer and an afternoon forest walk outside the core zone.', stay: 'Forest lodge, Bandhavgarh' },
      { day: 4, title: 'Bandhavgarh safaris', description: 'Morning and afternoon safaris; sightings depend on wildlife and permits.', stay: 'Forest lodge, Bandhavgarh' },
      { day: 5, title: 'Bandhavgarh village morning', description: 'Optional village visit and a relaxed afternoon safari.', stay: 'Forest lodge, Bandhavgarh' },
      { day: 6, title: 'Depart Bandhavgarh', description: 'Transfer to Jabalpur airport.', stay: '' },
    ],
  },
  {
    title: 'Goa Coastal Escape',
    slug: 'goa-coastal-escape',
    description:
      'Four days balancing south Goa’s quieter beaches with a Latin-quarter heritage walk, a spice farm lunch and a river cruise.',
    durationDays: 4,
    priceINR: 30000,
    destinationSlugs: ['goa'],
    itinerary: [
      { day: 1, title: 'Arrive in Goa', description: 'Beach check-in and a sunset walk.', stay: 'Beach hotel, South Goa' },
      { day: 2, title: 'Old Goa and Latin Quarter', description: 'Heritage walk through Panaji’s Fontainhas and Old Goa churches.', stay: 'Beach hotel, South Goa' },
      { day: 3, title: 'Spice farm and river', description: 'Spice-farm lunch and an evening river cruise.', stay: 'Beach hotel, South Goa' },
      { day: 4, title: 'Depart Goa', description: 'Free morning and airport transfer.', stay: '' },
    ],
  },
  {
    title: 'Amritsar Punjab Heritage',
    slug: 'amritsar-punjab-heritage',
    description:
      'Three days around Amritsar’s Golden Temple, the Partition Museum and the Wagah border ceremony, with a food walk led by a local host.',
    durationDays: 3,
    priceINR: 18000,
    destinationSlugs: ['amritsar'],
    itinerary: [
      { day: 1, title: 'Arrive in Amritsar', description: 'Golden Temple visit and an evening food walk.', stay: 'City hotel, Amritsar' },
      { day: 2, title: 'History and border ceremony', description: 'Partition Museum, Jallianwala Bagh and the Wagah border ceremony.', stay: 'City hotel, Amritsar' },
      { day: 3, title: 'Depart Amritsar', description: 'Breakfast and airport transfer.', stay: '' },
    ],
  },
];

async function seedPackages() {
  const slugs = [...new Set(packages.flatMap((pkg) => pkg.destinationSlugs))];
  const destinations = await Destination.find({ slug: { $in: slugs } }).select('_id slug');
  const bySlug = new Map(destinations.map((destination) => [destination.slug, destination._id]));

  for (const pkg of packages) {
    const { destinationSlugs, ...fields } = pkg;
    await Package.updateOne(
      { slug: pkg.slug },
      {
        $set: {
          ...fields,
          destinations: destinationSlugs.map((slug) => bySlug.get(slug)).filter(Boolean),
          active: true,
          sampleData: true,
        },
      },
      { upsert: true }
    );
  }

  console.log(`Added or updated ${packages.length} sample tour packages without deleting existing data.`);
}

async function seedGuideAvailability() {
  const guides = await Business.find({ type: 'guide', status: 'approved' }).select('_id');
  const today = new Date();
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  let inserted = 0;

  for (const guide of guides) {
    for (let offset = 0; offset < 21; offset += 1) {
      const day = new Date(start);
      day.setUTCDate(day.getUTCDate() + offset);
      const dateKey = day.toISOString().slice(0, 10);
      const unavailable = offset % 7 === 6;
      const result = await GuideAvailability.updateOne(
        { business: guide._id, dateKey },
        {
          $setOnInsert: {
            business: guide._id,
            dateKey,
            status: unavailable ? 'unavailable' : 'available',
            note: unavailable ? 'Sample day off; edit this calendar from the provider workspace.' : '',
          },
        },
        { upsert: true }
      );
      if (result.upsertedCount) inserted += 1;
    }
  }

  console.log(`Added ${inserted} sample guide-availability days without overwriting existing calendars.`);
}

async function backfillReviewSentiment() {
  const reviews = await Review.find({
    $or: [{ sentiment: { $exists: false } }, { sentiment: null }, { sentimentMethod: { $exists: false } }],
  }).select('_id rating comment');
  for (const review of reviews) {
    review.sentiment = classifySentiment(review.rating, review.comment);
    review.sentimentMethod = 'keyword-based';
    await review.save();
  }
  console.log(`Backfilled keyword-based sentiment for ${reviews.length} existing reviews.`);
}

async function seedExtras() {
  await connectDB();
  for (const event of events) {
    await Event.updateOne({ slug: event.slug }, { $set: event }, { upsert: true });
  }
  console.log(`Added or updated ${events.length} sourced festival records without deleting existing data.`);
  await seedPackages();
  await seedGuideAvailability();
  await backfillReviewSentiment();
  await mongoose.disconnect();
}

seedExtras().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
