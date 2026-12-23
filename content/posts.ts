// content/posts.ts: the 12 posts in Lab L4 "Real or Rendered?" (four also appear in Lesson 3.5).
// Every post is a made-up scenario. The pictures are drawings made for this site, not real posts or real people.

export type Answer = "real" | "misleading" | "ai";
export type CheckId = "others" | "search" | "source" | "label" | "zoom";

export const ANSWERS: { id: Answer; label: string }[] = [
  { id: "real", label: "Real" },
  { id: "misleading", label: "Real but misleading" },
  { id: "ai", label: "AI-made" },
];

export const CHECKS: { id: CheckId; label: string }[] = [
  { id: "others", label: "See what trusted sources report" },
  { id: "search", label: "Search for older copies" },
  { id: "source", label: "Look at who posted it" },
  { id: "label", label: "Look for a content label" },
  { id: "zoom", label: "Zoom in and hunt for glitches" },
];

export type Post = {
  id: "flood" | "dog" | "singer" | "spider" | "voice" | "headline" | "beam" | "moon" | "review" | "crowd" | "coach" | "robots";
  kind: "Photo" | "Text" | "Video clip" | "Voicemail" | "Screenshot";
  handle: string;
  content: string;
  answer: Answer;
  /** What each check turns up. */
  finds: Record<CheckId, string>;
  /** The checks that settle this post by themselves. */
  settles: CheckId[];
  why: string;
};

export const POSTS: Post[] = [
  {
    id: "flood", kind: "Photo", handle: "@citywx_updates", answer: "misleading",
    content: "The downtown library steps under three feet of water. \"Happening NOW.\"",
    finds: {
      others: "No local station or city page mentions a flood today.",
      search: "The same photo ran in 2019, about a different city.",
      source: "A weather fan account with 200 followers. It posts a lot of reused photos.",
      label: "No content label.",
      zoom: "Nothing odd. The light, water and reflections all look right.",
    },
    settles: ["search"],
    why: "The photo is real. The story is not: it is an old picture of another place. Nothing in the pixels could tell you that.",
  },
  {
    id: "dog", kind: "Photo", handle: "@artsy.daily", answer: "ai",
    content: "A golden retriever in a tiny graduation cap, holding a diploma, in soft studio light.",
    finds: {
      others: "Nobody reports on dog graduations, so this check has nothing to say.",
      search: "No older copies.",
      source: "An art account that posts a new cute animal every day.",
      label: "Content Credentials attached: \"Created with a generative AI tool.\"",
      zoom: "The tassel looks a little blurry. So do plenty of real photos.",
    },
    settles: ["label"],
    why: "The file says how it was made. Most images carry no label yet, so a missing one proves nothing.",
  },
  {
    id: "singer", kind: "Video clip", handle: "@breakingclips247", answer: "ai",
    content: "A famous singer tells the camera they are quitting music tonight.",
    finds: {
      others: "No news outlet has it. The singer's own page posted tour dates an hour ago.",
      search: "The background matches an old interview, with different words.",
      source: "The account was made last week.",
      label: "No content label.",
      zoom: "The lips drift out of sync for a moment. A slow connection can do that too.",
    },
    settles: ["others", "search"],
    why: "It is a deepfake built on a real interview. News this big would be reported everywhere.",
  },
  {
    id: "spider", kind: "Photo", handle: "@macro_nature", answer: "real",
    content: "A jumping spider up close, with huge glossy eyes and shiny blue scales.",
    finds: {
      others: "A field guide shows the same species with the same colors.",
      search: "The first copy is on the photographer's own site, in a set of 30 from one shoot.",
      source: "A photographer who has posted insects for eight years.",
      label: "Camera model and settings attached.",
      zoom: "It looks almost too perfect.",
    },
    settles: ["search", "label", "source"],
    why: "Close-up photos of tiny animals often look unreal. \"Too perfect\" is a feeling, not evidence.",
  },
  {
    id: "voice", kind: "Voicemail", handle: "Forwarded to the group chat", answer: "ai",
    content: "The principal's voice: \"School is cancelled tomorrow. Please tell everyone.\"",
    finds: {
      others: "The school website and alert system show a normal day.",
      search: "You can't search a voicemail this way.",
      source: "It was forwarded five times. Nobody knows who sent it first.",
      label: "No content label.",
      zoom: "It sounds exactly like the principal.",
    },
    settles: ["others"],
    why: "A short sample is enough to copy a voice. The official alert system is what you can trust.",
  },
  {
    id: "headline", kind: "Screenshot", handle: "Group chat", answer: "misleading",
    content: "A news headline: \"Study: chocolate linked to better test scores.\"",
    finds: {
      others: "The article exists. It says 14 people took part and a candy company paid for the study.",
      search: "The headline is on the outlet's site, word for word.",
      source: "A classmate, who read only the headline.",
      label: "Screenshots carry no label.",
      zoom: "The font and logo match the outlet.",
    },
    settles: ["others"],
    why: "The headline is real. A tiny study paid for by a candy company can't support what it seems to say.",
  },
  {
    id: "beam", kind: "Photo", handle: "@historypics", answer: "real",
    content: "Workers in the 1930s eat lunch on a steel beam, high above a city.",
    finds: {
      others: "Museums and newspapers have written about this photo for decades.",
      search: "Copies go back to a 1932 newspaper.",
      source: "A history account. It gives no credit for the photo.",
      label: "No label. The photo is far older than labels.",
      zoom: "It looks staged.",
    },
    settles: ["others", "search"],
    why: "It was probably posed for the camera, and it is still a real photo. Posed and AI-made are different questions.",
  },
  {
    id: "coach", kind: "Video clip", handle: "@gamedayclips", answer: "misleading",
    content: "Six seconds of a coach shouting at players: \"I do NOT want you to win!\"",
    finds: {
      others: "The local paper covered the speech and quotes the next line.",
      search: "The full video is three minutes long. The next words are: \"I want you to play for each other.\"",
      source: "An account that posts short clips of people looking angry.",
      label: "No content label.",
      zoom: "The video is clean. The cut comes right after \"win.\"",
    },
    settles: ["search", "others"],
    why: "Every second is real. Cutting the next sentence flipped the meaning.",
  },
  {
    id: "moon", kind: "Photo", handle: "@newsfast_world", answer: "ai",
    content: "A world leader shakes hands with an astronaut on the moon.",
    finds: {
      others: "No outlet and no space agency reports anything like it.",
      search: "The first copy is on a page for AI image contests.",
      source: "The account mixes real news with invented pictures.",
      label: "No content label.",
      zoom: "Every glove has five fingers. No glitches at all.",
    },
    settles: ["others", "search"],
    why: "It would be the biggest story in the world. Clean hands mean little, because generators have mostly fixed them.",
  },
  {
    id: "review", kind: "Text", handle: "Product review", answer: "real",
    content: "\"Battery lasts all week. The left ear cushion squeaks, which bugs me in quiet rooms.\"",
    finds: {
      others: "Three other buyers mention the squeak.",
      search: "The text appears nowhere else.",
      source: "Three years of mixed reviews, and the store confirms the purchase.",
      label: "Text carries no label.",
      zoom: "A specific complaint sounds human. AI can be told to add one.",
    },
    settles: ["source", "others"],
    why: "The buyer's history and the other reviews back it up. The writing style alone never could.",
  },
  {
    id: "crowd", kind: "Photo", handle: "@protest_watch", answer: "misleading",
    content: "Thousands of people fill a city square. \"Huge protest tonight!\"",
    finds: {
      others: "The local paper reports a protest of about 200 people.",
      search: "The same photo is on a music festival's page from last summer.",
      source: "It posts crowd photos about any protest it likes.",
      label: "No content label.",
      zoom: "Some signs are unreadable. They are far away and out of focus.",
    },
    settles: ["search", "others"],
    why: "A real crowd at a different event. Real photos with false captions are easier to make than deepfakes.",
  },
  {
    id: "robots", kind: "Video clip", handle: "@localnews_official", answer: "real",
    content: "A student robotics team celebrates winning a state competition.",
    finds: {
      others: "The event's results page lists the same team in first place.",
      search: "The clip matches the full story on the station's website.",
      source: "The station's verified account, active for ten years.",
      label: "The station's own watermark.",
      zoom: "Shaky video and uneven light.",
    },
    settles: ["others", "search", "source"],
    why: "The station's story and the event's own results agree. Shaky video is normal, not suspicious.",
  },
];
