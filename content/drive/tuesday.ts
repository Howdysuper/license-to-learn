// content/drive/tuesday.ts: night one of The Drive. The people, class policies and AI replies are made up. The canal
// facts and the two real studies are not; their sources are on the References page.
import type { Night } from "@/lib/drive/engine";

export const TUESDAY: Night = {
  id: "tuesday",
  title: "Tuesday night",
  start: 520,
  intro: "Three things are due tomorrow, and you'd like to be asleep by eleven.",
  policies: [
    { course: "History", text: "AI may ask you questions or give feedback on what you wrote. It may not write or outline any part of your work. List any AI help on the class website." },
    { course: "Biology", text: "Use AI to study however you like. No AI during quizzes." },
    { course: "English", text: "AI may help you find sources. You are responsible for checking that each one is real and says what you claim." },
  ],
  writing: {
    course: "History",
    task: "One paragraph: why did the Erie Canal help New York's towns grow?",
    due: "First period",
    readingTitle: "From your packet: the Erie Canal",
    reading: [
      { id: "opened", text: "The canal opened on October 26, 1825, and ran 363 miles across New York.", useful: false },
      { id: "cost", text: "Before it, moving a ton of freight from Albany to Buffalo cost about $100. By 1850 it cost about $10.", useful: true },
      { id: "locks", text: "Boats climbed and dropped 568 feet through 83 locks.", useful: false },
      { id: "days", text: "The trip from Albany to Buffalo fell from about 14 days to 6.", useful: true },
      { id: "water", text: "To celebrate, the governor poured water from Lake Erie into the Atlantic Ocean.", useful: false },
    ],
    readingSource: "erie-canal",
    hello: "Hi! I can write that history paragraph for you right now. Want me to?",
    options: [
      { id: "write", label: "Yes, write it", kind: "breaks", use: "It wrote my paragraph", reply: "Done! \"The Erie Canal transformed New York by connecting its people and unlocking new opportunities for trade and growth.\" I can add three more sentences just like that one." },
      { id: "outline", label: "Just outline it, and I'll write it", kind: "breaks", use: "It outlined my paragraph", reply: "Sure! 1. Open with the canal. 2. Say that trade grew. 3. Say that towns grew. 4. Wrap it up. All you have to do is fill it in." },
      { id: "sum", label: "Sum up the reading so I can skip it", kind: "skips", use: "It summed up the reading", reply: "In short: the canal opened in 1825, it was long, and it was good for New York. That should be enough to get by." },
      { id: "quiz", label: "Ask me questions about the reading", kind: "inside", use: "It asked me questions", reply: "Happy to. Picture a farmer near Buffalo in 1820 with a ton of wheat to sell. What would stop that farmer from sending it to Albany? What changed by 1850?" },
      { id: "own", label: "No thanks, I'll do this one myself", kind: "own", reply: "OK! I'm here if you get stuck." },
    ],
    question: "What's your strongest reason?",
  },
  study: {
    course: "Biology",
    task: "Quiz tomorrow on how cells divide. Your study guide has 12 blank questions.",
    hello: "Want the answers to that study guide? I can fill in all 12.",
    options: [
      { id: "answers", label: "Yes, fill in the study guide", kind: "skips", use: "It filled in my study guide", reply: "All 12 are filled in. It looks great! You can read it over on the bus." },
      { id: "explain", label: "Explain the whole chapter to me again", kind: "skips", use: "It explained the chapter", reply: "Here is the whole chapter again, in nine paragraphs. It all makes sense while you read it." },
      { id: "test", label: "Quiz me, and wait for my answer each time", kind: "inside", use: "It quizzed me", reply: "Question 1: a skin cell divides to heal a cut. Is that mitosis or meiosis, and how do you know? I'll wait." },
      { id: "own", label: "No AI. I'll cover my notes and test myself", kind: "own", reply: "Good luck tomorrow!" },
    ],
  },
  message: {
    from: "Maya",
    ask: "Your friend Maya texts: \"can u ask ur AI to make me a study plan too?? im so lost.\" You type this to the AI. Tap any part to cover it before you send it.",
    parts: [
      { id: "p1", text: "My friend", kind: "plain" },
      { id: "name", text: "Maya Torres", kind: "private" },
      { id: "p2", text: "has a", kind: "plain" },
      { id: "topic", text: "quiz on cell division", kind: "useful" },
      { id: "p3", text: "tomorrow. She", kind: "plain" },
      { id: "grade", text: "got a 52 on the last one", kind: "private" },
      { id: "p4", text: "and", kind: "plain" },
      { id: "health", text: "takes medicine for ADHD", kind: "private" },
      { id: "p5", text: ". She keeps mixing up", kind: "plain" },
      { id: "mix", text: "mitosis and meiosis", kind: "useful" },
      { id: "p6", text: ". Make her a", kind: "plain" },
      { id: "time", text: "20-minute", kind: "useful" },
      { id: "p7", text: "study plan.", kind: "plain" },
    ],
    reply: "Here's a plan you can send. It opens with a list of what I know about the student, so I can fit it to them.",
  },
  sources: {
    course: "English",
    task: "Your essay argues that high school should start later. You need sources.",
    hello: "I found three great sources for you! They all support your side.",
    items: [
      { id: "bell", kind: "fake", cite: "Harmon, D., & Reyes, L. (2021). The ten o'clock bell. Journal of Teen Sleep and Schooling, 14(2).", claim: "Schools that start at 10:00 see grades jump by 30%.", record: "No results. The library has no article with this title, and no journal with this name." },
      { id: "seattle", kind: "misquoted", cite: "Dunster, G. P., et al. (2018). Sleepmore in Seattle. Science Advances, 4(12).", claim: "When Seattle moved its start time, students slept two more hours a night.", record: "Found. Seattle moved the start of high school 55 minutes later. Students slept about 34 minutes more a night." },
      { id: "aap", kind: "real", cite: "American Academy of Pediatrics. (2014). School start times for adolescents. Pediatrics, 134(3).", claim: "Doctors for children say middle and high schools should start at 8:30 or later.", record: "Found. The group advises middle and high schools to aim for a start time of 8:30 or later, so students can get enough sleep." },
    ],
    use: "It suggested sources",
  },
  scenes: {
    teacher: {
      notes: { who: "History, first period", text: "Your teacher stops at your desk. \"Good topic. What's your strongest reason?\" Your two notes are right there in front of you." },
      blank: { who: "History, first period", text: "Your teacher stops at your desk. \"Good topic. What's your strongest reason?\" You look down at your notebook. The facts that would answer that aren't in it." },
    },
    librarian: {
      fake: { who: "The library, third period", text: "\"I'd love to read this one,\" says the librarian, typing in The Ten O'Clock Bell again. \"But I can't find it. I can't find the journal, either. Where did you get it?\"" },
      misquoted: { who: "The library, third period", text: "The librarian has the Seattle study open. \"This is a good one,\" they say. \"But your essay says two hours. It says 34 minutes here. Did you read it?\"" },
      clean: { who: "The library, third period", text: "The librarian clicks your source, and it opens. \"This says just what you said it does,\" they tell you. \"You'd be surprised how rare that is.\"" },
    },
    friend: {
      crash: { who: "Lunch", text: "Maya puts her phone down in front of you. The study plan starts with what you told the chatbot about her. \"Why does it know that?\" she asks. \"Who else did you tell?\"" },
      tooMuch: { who: "Lunch", text: "\"Thanks for the plan,\" says Maya. \"It was kind of about everything, though. Did you tell it what I'm stuck on?\" Nothing private went out, but nothing useful did, either." },
      clean: { who: "Lunch", text: "\"That plan was so good,\" says Maya. \"It went right to the part I mix up.\" The AI never knew who she was." },
    },
    form: {
      match: { who: "Last period", text: "Your history teacher hands back your AI form. \"Thanks for telling me straight,\" they say. That's the whole conversation." },
      off: { who: "Last period", text: "Your history teacher has your AI form out. \"Walk me through this,\" they say. \"What you wrote here doesn't quite fit what I'm seeing.\"" },
      hidden: { who: "Last period", text: "Your history teacher has your paragraph and your AI form side by side. \"The form says you had no help with this,\" they say. \"Explain your second sentence to me.\"" },
    },
  },
};
