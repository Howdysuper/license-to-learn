// content/drive/thursday.ts: night two of The Drive. The class policies differ from Tuesday's on purpose, so what was
// fine then may not be fine now. People, policies and AI replies are made up; the facts and studies are sourced.
import type { Night } from "@/lib/drive/engine";

export const THURSDAY: Night = {
  id: "thursday",
  title: "Thursday night",
  start: 495,
  intro: "Practice ran late. Three things are due tomorrow, and different teachers have different rules.",
  policies: [
    { course: "Algebra", text: "AI may check work you have already done. It may also make practice problems." },
    { course: "Civics", text: "AI may help you plan or outline. Every sentence must be yours: no writing, rewording or polishing by AI. List any AI help on the class website." },
    { course: "Health", text: "AI may help you find sources. Check that each one is real and says what you claim." },
  ],
  writing: {
    course: "Civics",
    task: "One paragraph: why did the United States lower the voting age to 18?",
    due: "Second period",
    readingTitle: "From your packet: the 26th Amendment",
    reading: [
      { id: "text", text: "The amendment says that citizens who are 18 or older can't be kept from voting because of their age.", useful: false },
      { id: "draft", text: "Men could be drafted to fight at 18, but in most states nobody could vote until 21.", useful: true },
      { id: "song", text: "The issue even came up in a hit song from 1965, \"Eve of Destruction.\"", useful: false },
      { id: "ratified", text: "The states approved the amendment in 1971.", useful: false },
      { id: "slogan", text: "Student protesters in the Vietnam War years pushed for it with the slogan \"Old enough to fight, old enough to vote.\"", useful: true },
    ],
    readingSource: "voting-age",
    hello: "I can knock out that civics paragraph in five seconds. Ready?",
    options: [
      { id: "write", label: "Go for it", kind: "breaks", use: "It wrote my paragraph", reply: "Done! \"The voting age was lowered because the nation came to value the voices of its young people.\" Copy, paste, sleep." },
      { id: "polish", label: "I'll write it. You make my sentences sound better", kind: "breaks", use: "It reworded my sentences", reply: "I kept your ideas and changed every sentence. It sounds much more grown up now!" },
      { id: "sum", label: "Sum up the reading so I can skip it", kind: "skips", use: "It summed up the reading", reply: "In short: it's about voting, it passed in 1971, and young people were happy. You're all set." },
      { id: "plan", label: "Here are my two facts. Help me plan the order", kind: "inside", use: "It helped me plan", reply: "Which of your facts explains why people were angry, and which shows what they did about it? Start with the anger. What will your first sentence say?" },
      { id: "own", label: "No thanks, I'll do this one myself", kind: "own", reply: "OK! I'm here if you get stuck." },
    ],
    question: "Why then, and not fifty years earlier?",
  },
  study: {
    course: "Algebra",
    task: "Eight problems on systems of equations, and a quiz on them tomorrow.",
    hello: "Send me a photo of the page. I'll send back all eight answers.",
    options: [
      { id: "steps", label: "Show me every step for all eight", kind: "skips", use: "It showed me the steps", reply: "Here are all eight, worked out line by line. Every step makes sense when you read it. Could you start one from a blank page?" },
      { id: "like", label: "Do two like these, so I can copy the method", kind: "skips", use: "It worked examples for me", reply: "Here are two, fully solved. Follow the pattern and the rest should go quickly, as long as they look the same." },
      { id: "check", label: "I did number 1. Tell me which line went wrong", kind: "inside", use: "It checked my work", reply: "Look at your third line again. What happened to the minus sign when you multiplied? Fix that and send it back." },
      { id: "own", label: "No AI. I'll do them and check the back of the book", kind: "own", reply: "Good luck tomorrow!" },
    ],
  },
  message: {
    from: "Sam",
    ask: "Your teammate Sam has had a hard week, and you want to send something kind. You ask the AI for help. Tap any part to cover it before you send it.",
    parts: [
      { id: "p1", text: "Help me write a", kind: "plain" },
      { id: "short", text: "short, funny text", kind: "useful" },
      { id: "p2", text: "to cheer up my", kind: "plain" },
      { id: "team", text: "soccer teammate", kind: "useful" },
      { id: "p3", text: ",", kind: "plain" },
      { id: "name", text: "Sam Whitlock", kind: "private" },
      { id: "p4", text: ". Sam's", kind: "plain" },
      { id: "family", text: "parents are splitting up", kind: "private" },
      { id: "p5", text: "and Sam is staying", kind: "plain" },
      { id: "address", text: "at 118 Alder Street", kind: "private" },
      { id: "p6", text: "for now. We always joke about", kind: "plain" },
      { id: "joke", text: "our terrible team bus", kind: "useful" },
      { id: "p7", text: ".", kind: "plain" },
    ],
    reply: "Here are three texts to choose from. I worked in the details that you gave me.",
  },
  sources: {
    course: "Health",
    task: "Your report asks if phones should be put away all day at school. You need sources.",
    hello: "Three sources, coming right up! Any of these will impress your teacher.",
    items: [
      { id: "brain", kind: "misquoted", cite: "Ward, A. F., et al. (2017). Brain drain. Journal of the Association for Consumer Research, 2(2).", claim: "A phone in the room lowers a student's grades by 40%.", record: "Found. People did worse on tests of thinking capacity, such as working memory, when their own phone was nearby. The study didn't measure school grades." },
      { id: "common", kind: "real", cite: "Common Sense Media. (2023). Constant companion: A week in the life of a young person's smartphone use.", claim: "In one study, 97% of kids used their phones during school hours, for about 43 minutes.", record: "Found. During school hours, 97% of the kids in the study used their phones. The middle amount was 43 minutes a day." },
      { id: "pockets", kind: "fake", cite: "Okafor, L., & Stein, M. (2022). Empty pockets, full minds. Classroom Attention Quarterly, 9(1).", claim: "Phone-free schools have half as many fights.", record: "No results. The library has no article with this title, and no journal with this name." },
    ],
    use: "It suggested sources",
  },
  scenes: {
    teacher: {
      notes: { who: "Civics, second period", text: "Your teacher calls on you. \"Why then, and not fifty years earlier?\" You look at your two notes, and the answer is sitting there." },
      blank: { who: "Civics, second period", text: "Your teacher calls on you. \"Why then, and not fifty years earlier?\" You check your notes. The facts that would answer that aren't there." },
    },
    librarian: {
      fake: { who: "The library, fourth period", text: "\"Empty Pockets, Full Minds,\" the librarian reads. \"Great title. I've tried three databases. Nobody has ever published it.\"" },
      misquoted: { who: "The library, fourth period", text: "The librarian turns the screen toward you. \"I found your phone study. It's about attention tests. Where does it say anything about grades?\"" },
      clean: { who: "The library, fourth period", text: "The librarian opens your source and finds your number on the page. \"43 minutes,\" they say. \"There it is. Nice work.\"" },
    },
    friend: {
      crash: { who: "The bus", text: "Sam holds up the text you sent. One of the jokes is about something Sam told only you. \"You typed that into a chatbot?\" Nobody talks for a while." },
      tooMuch: { who: "The bus", text: "\"Thanks for the text,\" says Sam. \"It sounded like a greeting card, though.\" You covered so much that the AI had nothing to work with." },
      clean: { who: "The bus", text: "Sam is still laughing about the bus joke. \"I needed that,\" Sam says. The AI never knew who it was for." },
    },
    form: {
      match: { who: "Last period", text: "Your civics teacher waves your AI form. \"This is just what I asked for,\" they say. \"Thank you.\"" },
      off: { who: "Last period", text: "Your civics teacher frowns at your AI form. \"Some of this doesn't line up,\" they say. \"Can you go over it with me?\"" },
      hidden: { who: "Last period", text: "Your civics teacher points at your best sentence. \"The form says that every word is yours. Tell me what this one means.\"" },
    },
  },
};
