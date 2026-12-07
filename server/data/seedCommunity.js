/* eslint-disable no-console */
// Additive community seed. It only creates/updates boards and three official
// posts written by an existing admin account. It never deletes anything and
// never creates fake members, likes or testimonials.
//
// Run with: npm run seed:community
require('dotenv').config();
const mongoose = require('mongoose');

const Board = require('../models/Board');
const Post = require('../models/Post');
const User = require('../models/User');
const { renderBody } = require('../services/communityText');
const { computeHotScore } = require('../services/communityRanking');
const { generateUniqueUsername } = require('../utils/username');

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal',
];

const UNION_TERRITORIES = [
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

const THEME_BOARDS = [
  {
    slug: 'announcements',
    name: 'Announcements',
    description: 'Official news and guidance from the Incredible India team.',
    rules: ['Only official posts appear here.', 'Read the welcome post before posting elsewhere.'],
    official: true,
    order: 0,
  },
  {
    slug: 'budget-travel',
    name: 'Budget travel',
    description: 'Stretching every rupee without missing the good parts.',
    rules: ['Share what actually worked.', 'Say when a price is old.'],
    order: 1,
  },
  {
    slug: 'solo-travel',
    name: 'Solo travel',
    description: 'Planning, meeting people and staying comfortable on your own.',
    rules: ['No meet-up requests with personal contact details.', 'Respect privacy.'],
    order: 2,
  },
  {
    slug: 'family-trips',
    name: 'Family trips',
    description: 'Travelling with children, parents and everyone in between.',
    rules: ['Keep advice practical.', 'No medical claims.'],
    order: 3,
  },
  {
    slug: 'food',
    name: 'Food',
    description: 'Regional dishes, food streets and what to try first.',
    rules: ['Describe the dish, not just the restaurant.', 'Ask before photographing people.'],
    order: 4,
  },
  {
    slug: 'trekking-adventure',
    name: 'Trekking and adventure',
    description: 'Trails, gear and honest difficulty notes.',
    rules: ['Never present a route as safe without saying when you went.', 'No guiding offers.'],
    order: 5,
  },
  {
    slug: 'heritage',
    name: 'Heritage',
    description: 'Monuments, museums, craft traditions and living history.',
    rules: ['Credit sources for historical claims.', 'Respect photography rules at sites.'],
    order: 6,
  },
  {
    slug: 'photography',
    name: 'Photography',
    description: 'Light, timing, gear and respectful ways to photograph India.',
    rules: ['Ask before photographing people.', 'No stolen images.'],
    order: 7,
  },
  {
    slug: 'spiritual',
    name: 'Spiritual',
    description: 'Temples, monasteries, festivals and quiet places.',
    rules: ['Explain dress and etiquette clearly.', 'No conversion or hostility.'],
    order: 8,
  },
];

const OFFICIAL_POSTS = [
  {
    seedKey: 'official:welcome',
    boardSlug: 'announcements',
    type: 'story',
    title: 'Welcome to the Incredible India community',
    language: 'en',
    daysAgo: 30,
    body: `This is a place to ask real questions and share what you learned on the road, in your own words.

**What works well here**
- Ask one clear question per post, and say what you have already tried.
- Write for someone planning their first trip, not someone who already agrees with you.
- Use the board that matches the place or the theme. State boards are for places; theme boards are for how you travel.

**What we ask of you**
- Be specific. "Three days in Kochi in June" gets better answers than "Kerala tips?".
- Be kind. People remember their first question here.
- Never post someone else's photos, phone number or address.

Everything you write stays yours. Read the [community guidelines](/community/guidelines) for the full rules.`,
  },
  {
    seedKey: 'official:how-to-post',
    boardSlug: 'announcements',
    type: 'tip',
    title: 'How to post, comment and save',
    language: 'en',
    daysAgo: 21,
    body: `**Starting a post**
Choose a board, pick a type (story, question, tip, photo or trip report), give it a clear title and write your post. You can add up to four photos; every photo needs alt text so screen-reader users know what it shows.

**Formatting**
You can use **bold**, *italic*, simple lists and links. Pasted HTML is not rendered.

**Comments**
Replies nest three levels deep. You can edit or delete your own comments at any time. Use the reply button on a comment rather than starting a second thread.

**Saving and sharing**
Save a post to keep it in your saved places, or copy its link to share it. Guests can read everything; posting, voting and saving need a free account.`,
  },
  {
    seedKey: 'official:rules',
    boardSlug: 'announcements',
    type: 'tip',
    title: 'Community rules and how reporting works',
    language: 'en',
    daysAgo: 12,
    body: `**The short version**
1. Be respectful. Disagree with the advice, not the person.
2. No spam, referral links or repeated promotional posts.
3. No personal information about anyone, including yourself.
4. Mark unverified claims as uncertain instead of stating them as fact.

**Reporting**
Every post and comment has a report button with five reasons: spam, harassment, misinformation, off-topic and other. Reports are private. When three different people report the same item it is hidden automatically and sent to the moderation queue, where an admin can restore it, remove it or block the author from posting.

**If you think a decision was wrong**
Contact the team through the contact page and include the post link.`,
  },
];

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function boardRules(name, kind) {
  return kind === 'state'
    ? [
        `Keep posts about travel in ${name}.`,
        'No commercial promotion or booking links.',
        'Say when you visited, because roads and opening rules change.',
      ]
    : ['Stay on the board topic.', 'No spam or repeated promotion.', 'Credit sources for factual claims.'];
}

async function upsertBoard({ slug, name, kind, description, rules, official = false, order = 0 }) {
  return Board.findOneAndUpdate(
    { slug },
    {
      $setOnInsert: { slug },
      $set: {
        name,
        kind,
        description,
        rules: rules || boardRules(name, kind),
        official,
        order,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/yatramitra';
  await mongoose.connect(uri);
  console.log('Seeding community boards…');

  let created = 0;
  const allBoards = [];

  const stateNames = [...STATES, ...UNION_TERRITORIES];
  for (let index = 0; index < stateNames.length; index += 1) {
    const name = stateNames[index];
    const slug = slugify(name);
    const existing = await Board.findOne({ slug }).select('_id').lean();
    const board = await upsertBoard({
      slug,
      name,
      kind: 'state',
      description: `Travel questions, tips and trip reports for ${name}.`,
      order: index,
    });
    if (!existing) created += 1;
    allBoards.push(board);
  }

  for (const theme of THEME_BOARDS) {
    const existing = await Board.findOne({ slug: theme.slug }).select('_id').lean();
    const board = await upsertBoard({ ...theme, kind: 'theme' });
    if (!existing) created += 1;
    allBoards.push(board);
  }

  const admin = await User.findOne({ role: 'admin' }).select('_id name username').lean();
  let postCount = 0;
  if (!admin) {
    console.warn('No admin account found; official welcome posts were not created.');
  } else {
    if (!admin.username) {
      const username = await generateUniqueUsername(admin.name);
      await User.updateOne({ _id: admin._id }, { $set: { username } });
      console.log(`Assigned community handle u/${username} to the admin account.`);
    }
    for (const item of OFFICIAL_POSTS) {
      const board = allBoards.find((entry) => entry.slug === item.boardSlug);
      if (!board) continue;
      const createdAt = new Date(Date.now() - item.daysAgo * 24 * 60 * 60 * 1000);
      const existing = await Post.findOne({ seedKey: item.seedKey }).select('_id').lean();
      if (existing) {
        // Keep the rendered body in step with renderer fixes without
        // touching anything users added (votes, comments, timestamps).
        await Post.updateOne({ _id: existing._id }, { $set: { bodyHtml: renderBody(item.body) } });
        console.log(`  official post already present: ${item.title}`);
        continue;
      }
      await Post.create({
        author: admin._id,
        board: board._id,
        type: item.type,
        title: item.title,
        body: item.body,
        bodyHtml: renderBody(item.body),
        language: item.language,
        score: 0,
        commentsCount: 0,
        hotScore: computeHotScore(0, createdAt),
        status: 'active',
        official: true,
        createdAt,
        updatedAt: createdAt,
        seedKey: item.seedKey,
      });
      postCount += 1;
    }
  }

  for (const board of allBoards) {
    const postsCount = await Post.countDocuments({ board: board._id, status: 'active' });
    await Board.updateOne({ _id: board._id }, { $set: { postsCount } });
  }

  console.log(`Boards ready: ${allBoards.length} (${created} new). Official posts created: ${postCount}.`);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Community seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
