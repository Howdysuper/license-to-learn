# Question review

Every question on the site, with the right answer marked. The site shuffles the choices, so the order here doesn't matter.
Read ten at a time. Tick the box when your team agrees with a question, or write what to change.

## Road Test

- [ ] **1. (rt-1)** A phone keyboard starts suggesting a nickname you made up last week. What does that tell you?
  - Someone added a rule for you
  - Its makers know all nicknames
  - **RIGHT:** It learned from your typing
  - It looked the name up online
  - *Why:* You invented the name, so it can only have come from your own typing.

- [ ] **2. (rt-2)** A parking gate opens for any plate on a typed list. The school now wants it to spot badly parked cars. What changes?
  - It would need a faster motor to lift the gate
  - It would need a longer list of license plates
  - It would need a rule for each car in the lot
  - **RIGHT:** It would need examples of bad parking
  - *Why:* A list works for exact matches. "Badly parked" is a pattern, and patterns are learned from examples.

- [ ] **3. (rt-3)** A game's enemy always turns left at a wall. After an update it learns from thousands of matches. What should players expect?
  - The same moves, since the game's code is fixed
  - Random moves, since nobody wrote down its rules
  - Perfect moves, since it has seen so many games
  - **RIGHT:** Moves that can shift as it trains on more games
  - *Why:* Learned behavior follows the data, so it can change. It is neither perfect nor random.

- [ ] **4. (rt-4)** A model reads worksheets well at school but badly at home. Which test best shows whether lighting is the cause?
  - **RIGHT:** Photograph one sheet in one spot, lamp on and lamp off
  - Try one sheet at school and a different one at home
  - Ask the model how sure it is about each photo
  - Train it longer on the same school photos again
  - *Why:* Only the light changes, so any difference comes from the light.

- [ ] **5. (rt-5)** A model that finds cracks in bridges was trained on 5,000 photos, all taken in summer. What should the team collect next?
  - **RIGHT:** Photos of bridges in snow, rain and low light
  - Another 5,000 photos from the same summer
  - Sharper copies of the photos that they have
  - Photos of roads and walls from that summer
  - *Why:* The gap is weather and light. More summer photos can't fill it.

- [ ] **6. (rt-6)** A club tests its bird-song model on the recordings it trained on and gets 100%. What should it do before sharing the score?
  - Test it on the same files in a new order
  - Train it on those recordings once more
  - **RIGHT:** Test it on recordings it has never heard
  - Round the score down a little, to be fair
  - *Why:* Memorizing the training set also gives 100%. Unheard recordings are the honest test.

- [ ] **7. (rt-7)** After 1,000 training steps, a model's loss is still high and barely moving. The steps are tiny. What is worth trying first?
  - Lower the learning rate a lot and retrain
  - Stop here, because the loss has settled down
  - **RIGHT:** Raise the learning rate a little and retrain
  - Remove the loss, so that it trains freely
  - *Why:* Tiny steps crawl downhill. Slightly bigger ones can get there in time.

- [ ] **8. (rt-8)** Training is finished, and an app now uses the model to label new photos. What are its settings doing?
  - Going back to where they first started
  - Growing in number with each new photo
  - **RIGHT:** Staying fixed as it makes its guesses
  - Adjusting a little after each new photo
  - *Why:* Using a finished model is called inference. It learns again only if someone trains it again.

- [ ] **9. (rt-9)** A network mixes up huskies and wolves. Every wolf photo it trained on had snow. What did its weights most likely tune to?
  - The wolves, because the labels named the animal
  - The ears, because people look at the ears first
  - Nothing, because snow is not part of an animal
  - **RIGHT:** The snow, because it matched the label so well
  - *Why:* Weights tune to whatever predicts the label. Here, snow did.

- [ ] **10. (rt-10)** Lab 1 learns your shapes in seconds, while big image models take days. Why is yours so fast?
  - It has fewer shapes, so it needs no network
  - **RIGHT:** It reuses a network that already sees patterns
  - It is a small app, so it skips the training
  - It looks up your shapes in a big online list
  - *Why:* That is transfer learning. The slow part was done before you arrived.

- [ ] **11. (rt-11)** In the Next-Word Engine you set temperature to 0 and run the same start twice. What happens?
  - The same words twice, because it is now accurate
  - Shorter text, because it skips the rare words
  - Different words each time, because each run starts over
  - **RIGHT:** The same words twice, and they may still be wrong
  - *Why:* Zero always takes the top word. Predictable is not the same as true.

- [ ] **12. (rt-12)** A chatbot writes a smooth paragraph about a battle, but two dates in it disagree. How can that happen?
  - It ran out of memory and mixed up the pages
  - It was set to give a wrong date once in a while
  - It copied from two books that do not agree
  - **RIGHT:** It picks likely words and does not check facts
  - *Why:* Each word was likely where it stood. Nothing compared the dates.

- [ ] **13. (rt-13)** An app says it is 96% sure a wild mushroom is safe. What does the 96% tell you?
  - It checked the answer in 96 reliable sources
  - About 96 out of 100 experts would agree with it
  - This kind of mushroom is safe 96% of the time
  - **RIGHT:** How strongly it leans, not whether it is right
  - *Why:* Confidence describes the model, not the mushroom.

- [ ] **14. (rt-14)** A school scanner says a student was absent. The teacher remembers them giving a talk that day. What should the office do?
  - Keep the absence, as memories are less exact
  - **RIGHT:** Treat it as a possible error and look into it
  - Delete all the records that the scanner made
  - Keep the absence, as the scanner has no bias
  - *Why:* Automation bias would side with the machine. A fair process checks the evidence.

- [ ] **15. (rt-15)** You have 20 minutes and a history paragraph to write. Which plan teaches you the most?
  - Ask AI for an outline, then fill in the parts
  - Have AI write it, then reword each sentence
  - **RIGHT:** Draft it, then ask AI for the weakest point
  - Read an AI paragraph twice, then retype it
  - *Why:* Your own attempt comes first. The AI only points at a problem.

- [ ] **16. (rt-16)** Two students get an A on AI-assisted homework. Only one can solve a new problem alone. What is the likely difference?
  - One used a newer AI model with better answers
  - One typed the answers out instead of pasting
  - One spent more time reading the AI's answers
  - **RIGHT:** One tried first and used AI to find mistakes
  - *Why:* The grade measured the homework. The struggle built the skill.

- [ ] **17. (rt-17)** You let AI solve five problems, and you followed every step. How can you find out whether you learned it?
  - **RIGHT:** Do a new one alone with the chat closed
  - Explain it while you look at the chat
  - Read through the five solutions again
  - Ask the AI if you have understood it
  - *Why:* Following along feels like knowing. Doing one without help is the test.

- [ ] **18. (rt-18)** You write: "I'm in 10th grade. Act as a tutor. Be kind. One question at a time." The AI asks about random topics. What is missing?
  - **RIGHT:** The ask: what to quiz you on
  - The tone: how it should sound
  - The role: who the AI should be
  - The format: how to lay it out
  - *Why:* Context, role, tone and format are all there. The task itself is not.

- [ ] **19. (rt-19)** An AI study plan would suit a college student and is far too hard for you. What is the best next message?
  - "That was a bad plan. Please try a lot harder."
  - **RIGHT:** "I'm in 9th grade and new to this. Start lower."
  - "Make the same plan again, but much shorter."
  - "Act as the best teacher in the whole world."
  - *Why:* The AI was missing your level. That is context, so give it.

- [ ] **20. (rt-20)** Why does the Road Test mix all three modules instead of testing one module at a time?
  - Mixing makes every one of the questions easier
  - **RIGHT:** Mixing makes you work out which idea applies
  - Mixing makes the test shorter for most people
  - Mixing stops you from sharing your answers
  - *Why:* That is interleaving. It feels harder and helps you more later.

- [ ] **21. (rt-21)** Your chemistry test is in 10 days, and you have two hours to spend on it. How should you split them?
  - **RIGHT:** Four 30-minute quizzes, spread over the days
  - One two-hour session on the final night
  - Two one-hour sessions re-reading your notes
  - One two-hour session today, while it's fresh
  - *Why:* Spacing and self-quizzing beat one long session or a second reading.

- [ ] **22. (rt-22)** A classmate asks AI to "fix the flow" of a story, and every sentence comes back different. What should they do with it?
  - Ask for another rewrite that sounds like them
  - Turn it in, after changing a few words back
  - Turn it in, because the plot is still theirs
  - **RIGHT:** Find the problems in it, then fix their own
  - *Why:* Used as feedback, it teaches. Handed in, it is ghostwriting.

- [ ] **23. (rt-23)** AI says your argument needs "more evidence." What is the most useful follow-up?
  - "Give me three facts that I can paste in."
  - **RIGHT:** "Which of my claims is the weakest one?"
  - "Now tell me what is good about my argument."
  - "Write the evidence in, and keep my style."
  - *Why:* It turns a vague comment into something you can go and do.

- [ ] **24. (rt-24)** An AI gives you a source. The title, authors and journal are all real. What still needs checking?
  - **RIGHT:** That the article says what the AI claims
  - That the AI repeats it when asked again
  - That the article is a long one to read
  - That the article is less than a year old
  - *Why:* Real sources get misquoted. Match the claim to the text.

- [ ] **25. (rt-25)** An AI summary says a study "proves" music raises grades. The study says the two "were linked." What should your report say?
  - That it is proven, as long as you cite the study
  - That the study is wrong, as the two do not match
  - **RIGHT:** That they were linked, as the study itself says
  - That music raises grades, as the AI explained
  - *Why:* Linked does not mean one caused the other. Report what the source says.

- [ ] **26. (rt-26)** Three websites repeat the same statistic, and all three point to one press release. How many sources do you have?
  - Three, since each site is run by other people
  - **RIGHT:** One, since they all lead to the same place
  - None, since press releases are always false
  - Four, since the press release counts as well
  - *Why:* Copies are not confirmation. Look for a source that found it separately.

- [ ] **27. (rt-27)** You need the time of today's late bus. Which is the best place to look?
  - An old screenshot, which a friend sent you
  - **RIGHT:** The school website, which is kept current
  - A search summary, which is written by AI
  - A chatbot, which answers in a few seconds
  - *Why:* A fact that changes daily needs a source that is updated daily.

- [ ] **28. (rt-28)** You want to practice ordering food in Spanish before a trip. Which tool fits, and how would you use it?
  - A search engine, finding a menu you can read
  - A translator, turning each line into Spanish
  - **RIGHT:** A chatbot, playing the waiter while you speak
  - A spreadsheet, listing all the foods you like
  - *Why:* Conversation is what chatbots do well, and here you do the talking.

- [ ] **29. (rt-29)** Class policy: "AI for ideas only." Which request stays inside it?
  - **RIGHT:** List five questions that my topic could ask
  - Fix the grammar in my draft, not the ideas
  - Turn my notes into a first draft that I will edit
  - Rewrite my thesis three ways for me to pick
  - *Why:* The other three change the work you hand in.

- [ ] **30. (rt-30)** English class allows AI with disclosure. Spanish class bans it. You have one essay in each. What do you do?
  - Use AI in both, and write a disclosure in both
  - **RIGHT:** Follow each class's own rule for its own essay
  - Follow the English rule, since it is the newer one
  - Skip AI in Spanish only if the teacher checks
  - *Why:* The policy belongs to the class. A disclosure does not undo a ban.

- [ ] **31. (rt-31)** A teammate pasted AI text into your group's project. AI is banned, and the project is due tonight. What is best?
  - Submit it, then tell the teacher if it's caught
  - Reword it together, so it won't read as AI
  - **RIGHT:** Talk to them and replace it before you submit
  - Submit it, since only they broke the rule
  - *Why:* All of you are handing it in. Fix the problem; don't hide it.

- [ ] **32. (rt-32)** AI helped you brainstorm on Monday and fixed your grammar on Friday. Your note mentions only Monday. What is wrong?
  - Nothing, as grammar help does not count as AI
  - It should not list days, only the tool's name
  - **RIGHT:** It leaves out a use that touched your writing
  - It should cite the teacher who allowed the AI
  - *Why:* A disclosure covers every use, above all the ones that changed the text.

- [ ] **33. (rt-33)** Another student wants to check the AI answer that you quoted. What helps them the most?
  - **RIGHT:** The tool, the date, your prompt and a link
  - The words "generated by AI" after the quote
  - Your promise that the AI really said that
  - The tool's logo and a short review of it
  - *Why:* A citation lets someone else trace what you saw.

- [ ] **34. (rt-34)** A screener never sees race, but approval rates still differ by race. What do you check first?
  - Whether the file still has a race column
  - Whether it needs more training rounds first
  - **RIGHT:** Whether zip code or another input stands in
  - Whether the approval cutoff is set too high
  - *Why:* Another input can carry the same information. That is a proxy.

- [ ] **35. (rt-35)** A voice assistant understands most people but often fails for one accent. What is the most likely cause?
  - The microphone blocks that type of voice
  - **RIGHT:** Few training recordings had that accent
  - The assistant was told to skip accents
  - People with that accent speak too fast
  - *Why:* A model is weakest where its data was thinnest.

- [ ] **36. (rt-36)** You balance a loan dataset so both groups are the same size. The old approvals in it were unfair. What will the model learn?
  - The opposite pattern, favoring the other group
  - No pattern, because the groups cancel out
  - A fair pattern, because the sizes now match
  - **RIGHT:** The same unfair pattern, from balanced data
  - *Why:* Group size and fair labels are two different problems. Lab 6 lets you try both.

- [ ] **37. (rt-37)** You want advice about a friend's message. Which version is safest to paste into a chatbot?
  - **RIGHT:** A summary in your words, without any names
  - The whole chat, with your own name deleted
  - The whole chat, because it was sent to you
  - A screenshot, because AI can't read images
  - *Why:* Your friend's details are theirs. A summary keeps the problem and drops the person.

- [ ] **38. (rt-38)** A free quiz app asks for your birthday, school and a selfie so its AI can "personalize" things. What should you do?
  - **RIGHT:** Share only what the quiz truly needs
  - Share the selfie, because a face is not data
  - Share it all, then delete the app afterward
  - Share it all, because the app costs no money
  - *Why:* A quiz works without your face. Deleting an app does not delete what it already sent.

- [ ] **39. (rt-39)** A post says a shark is loose in a flooded mall. The photo is real, but it was taken at an aquarium. How would you describe the post?
  - A harmless joke, because nobody got hurt
  - **RIGHT:** A real photo being used to mislead people
  - A trusted post, because the photo is real
  - A deepfake, because the story is not true
  - *Why:* Real media with a false caption is one of the easiest tricks. Check the story, not only the pixels.

- [ ] **40. (rt-40)** A grandfather gets a call in his grandchild's voice asking for money right now. What should he do first?
  - Send a little money, in case it is real
  - **RIGHT:** Hang up and call back on the usual number
  - Ask the caller to say their full name twice
  - Listen closely for a robotic sound in it
  - *Why:* A cloned voice can sound perfect. A number you already trust checks the source.

- [ ] **41. (rt-41)** A student council wants AI cameras to stop hallway fights. Which question should it settle first?
  - Which brand of camera has the sharpest image?
  - How soon could the cameras be put in place?
  - Which hallways have the best internet signal?
  - **RIGHT:** Who checks its mistakes, and who can appeal?
  - *Why:* Decide who is responsible before you buy anything.

- [ ] **42. (rt-42)** A new caption tool helps deaf students but often gets names wrong. What is the strongest position?
  - **RIGHT:** Use it, fix errors and listen to its users
  - Drop it, since a tool should never make errors
  - Wait for a perfect tool, so nobody is misled
  - Use it as is, since some help beats no help
  - *Why:* It admits the cost, keeps the benefit and listens to the people affected.

## Lesson 1.1: What counts as AI?

- [ ] **43. (1.1-a)** A music app plays the same 20 songs in the order you saved them. When would that start to count as machine learning?
  - When it plays songs in a random order
  - When it has over a million songs to play
  - When it streams songs from the internet
  - **RIGHT:** When it picks songs from what you skip
  - *Why:* Learning means its choices come from data about you. Shuffling, streaming and size don't learn anything.

- [ ] **44. (1.1-b)** One thermostat turns on below 68 degrees. Another works out when you get home and warms the house early. How could you tell which one learned?
  - See which one costs more and has an app
  - **RIGHT:** See if a month of new habits changes it
  - See which one keeps the house warmer
  - See which one has the newer computer chip
  - *Why:* A learning system changes when its data changes. A rule does the same thing forever.

- [ ] **45. (1.1-c)** One tool finds every photo of your dog. Another makes a picture of your dog surfing. What does the second tool do that the first does not?
  - It understands what a dog feels like
  - It checks that the scene is realistic
  - It works without any training examples
  - **RIGHT:** It makes a new image that never existed
  - *Why:* Both tools learned from examples. Only generative AI creates new content.

## Lesson 1.2: Data is the fuel

- [ ] **46. (1.2-a)** You want a model to spot ripe bananas in any kitchen. You can add 200 more photos. Which set helps most?
  - 200 extra photos from your own kitchen
  - 200 copies of your sharpest photograph
  - 200 photos with only perfect bananas
  - **RIGHT:** 200 photos from 40 different kitchens
  - *Why:* Varied data teaches the model what matters. More of the same teaches it your kitchen.

- [ ] **47. (1.2-b)** A friend tags 30 of your 100 cat photos as dogs by mistake. What will the model most likely do?
  - Skip the wrong tags, since they clash
  - **RIGHT:** Call some cats dogs, as it was taught
  - Stop and ask which of the tags is right
  - Fix the tags after enough training time
  - *Why:* A model treats labels as the truth. It has no way to know that a tag is a mistake.

- [ ] **48. (1.2-c)** Your model scores 99% on the photos it trained on and 61% on new photos. What should you tell people?
  - About 80%, because that is the fair average
  - **RIGHT:** About 61%, because those photos were new
  - About 99%, because it has proved it can learn
  - Nothing yet, because the two scores disagree
  - *Why:* Only new examples show how it will do for other people. The 99% shows it memorized.

## Lesson 1.3: How a model learns

- [ ] **49. (1.3-a)** During training, a model's loss drops from 9.2 to 1.4. What just happened?
  - **RIGHT:** Its guesses got closer to the answers
  - It began to understand what the data means
  - It deleted the examples that it got wrong
  - It used less of the computer's memory
  - *Why:* Loss measures how wrong the guesses are, so a smaller loss means closer guesses.

- [ ] **50. (1.3-b)** The learning rate is set far too high. What will you most likely see?
  - The loss stays exactly where it started
  - The loss falls slowly but very smoothly
  - **RIGHT:** The loss jumps around and never settles
  - The loss hits zero sooner than expected
  - *Why:* Huge steps leap over the lowest point of the valley again and again.

- [ ] **51. (1.3-c)** A line predicts quiz scores from hours studied. Every guess is 10 points too low. What will gradient descent do next?
  - Throw out the settings and start again
  - Lower the real scores to fit the line
  - Ask a person to type in the right line
  - **RIGHT:** Nudge the settings so the guesses go up
  - *Why:* It moves the settings a little in the direction that shrinks the error, then repeats.

## Lesson 1.4: Neural networks without the math

- [ ] **52. (1.4-a)** In the park network, you raise the weight on "homework done" and lower the one on "warm." What changes?
  - The network now needs more examples
  - Homework is now checked before the rest
  - **RIGHT:** Homework now sways the decision more
  - The network now ignores the weather
  - *Why:* A weight sets how much an input matters. It does not change the order, and "sunny" still counts.

- [ ] **53. (1.4-b)** Nobody wrote a rule for "dog," yet the network finds dogs. Where did its rules come from?
  - From a photo library it searches through
  - From a hidden list that engineers wrote
  - **RIGHT:** From weights tuned on labeled examples
  - From a dictionary meaning of the word dog
  - *Why:* Training adjusts the weights until the outputs fit the examples. The "rule" lives in those numbers.

- [ ] **54. (1.4-c)** You have 40 photos and want a model that tells your two dogs apart. What is the smartest start?
  - Build a new network from nothing at all
  - **RIGHT:** Reuse a network trained on many images
  - Write out the rules for each of the dogs
  - Wait until you have a million dog photos
  - *Why:* Transfer learning reuses patterns a big network already knows, so 40 photos can be enough.

## Lesson 1.5: How chatbots write

- [ ] **55. (1.5-a)** You type "Once upon a" into a chatbot. How does it choose the next word?
  - It asks a database which word is correct
  - It finds the story online and copies it
  - **RIGHT:** It ranks likely words and picks one
  - It plans the whole story, then writes it
  - *Why:* It predicts one next word piece at a time, over and over.

- [ ] **56. (1.5-b)** A chatbot gives you a perfect-looking citation. Why is the neat format not evidence that the paper exists?
  - Only the newest papers can be checked
  - Real papers almost never look that neat
  - Chatbots are built to hide real sources
  - **RIGHT:** Citation patterns are easy for it to copy
  - *Why:* Author, year, title, journal is a predictable pattern, so a model can fill it in with made-up parts.

- [ ] **57. (1.5-c)** You want ten wild band names, not the usual ones. Which way do you turn the temperature, and what is the catch?
  - Up, and the names will take longer to load
  - Down, and the names will be more original
  - Down, and some of the names may be too rude
  - **RIGHT:** Up, and more of the names may be nonsense
  - *Why:* Higher temperature gives unlikely words a better chance. That brings surprises, good and bad.

## Lesson 1.6: What AI can't do (yet)

- [ ] **58. (1.6-a)** A chatbot says your town has 14,382 people. Why is that exact number a reason to check, not to trust?
  - Chatbots only know about the largest cities
  - **RIGHT:** Exact numbers can be guesses that look sure
  - Chatbots are not allowed to give out numbers
  - Exact numbers are always rounded up by AI
  - *Why:* A model can produce a precise number as easily as a vague one. Precision is not proof.

- [ ] **59. (1.6-b)** A GPS says to turn onto a road that is clearly closed. The driver turns anyway. What went wrong?
  - They picked a route that had not been tested
  - They should have asked the app a second time
  - **RIGHT:** They trusted the machine over their own eyes
  - They used a map app with too little data
  - *Why:* That is automation bias: believing a computer just because it is a computer.

- [ ] **60. (1.6-c)** You ask a chatbot with no web search who won last night's game. It names a winner. What is the best explanation?
  - **RIGHT:** It guessed, since the game is not in its data
  - It knows, since the question is an easy one
  - It lied, since it wanted you to stop asking
  - It knows, since chatbots learn every night
  - *Why:* Its data stops at a cutoff date. It can still produce an answer that sounds right.

## Lesson 2.1: Think first, then AI

- [ ] **61. (2.1-a)** You did 30 practice problems with a chatbot that gave you each answer. What is the most likely result on Friday's test without it?
  - **RIGHT:** A lower score than your practice suggests
  - The same score, since the problems match
  - No change, since tests ignore homework
  - A higher score, since you saw more answers
  - *Why:* Practice with answers handed to you can look great while you learn little.

- [ ] **62. (2.1-b)** You are stuck on step 3 of a chemistry problem. Which request protects your learning?
  - "Give me just the answer, not the steps."
  - **RIGHT:** "Here are my steps. Where did I slip?"
  - "Solve it and show every step clearly."
  - "Solve a few more just like this one."
  - *Why:* You did the work first, and the AI only points at the gap.

- [ ] **63. (2.1-c)** You tried, asked AI about a gap and fixed it. What is the last step of the loop, and why?
  - Ask AI for a final version, to be safe
  - Hand it in, since the loop is now done
  - **RIGHT:** Explain it yourself, to see if it stuck
  - Ask AI to grade it, to save you the time
  - *Why:* Check means you can explain every line. If you can't, go around the loop again.

## Lesson 2.2: Prompting with C.R.A.F.T.

- [ ] **64. (2.2-a)** The prompt "Explain volcanoes" keeps getting dull answers. Which addition will help the most?
  - The word "please" and a promise of a reward
  - **RIGHT:** Your grade, your goal and the format
  - An order to use the longest words it knows
  - The same request typed out three more times
  - *Why:* Context, goal and format narrow the pattern to what you need.

- [ ] **65. (2.2-b)** You want to be quizzed, but the AI lists all ten questions with answers. Which part of C.R.A.F.T. should you fix?
  - Tone: ask it to sound more friendly
  - Role: ask it to act like an expert
  - **RIGHT:** Format: one question at a time
  - Context: tell it what class you take
  - *Why:* The content is fine. The shape of the output is wrong, and that is Format.

- [ ] **66. (2.2-c)** Which last line turns a homework prompt into practice?
  - "Use simple words so it sounds like me."
  - **RIGHT:** "Wait for my try before you show an answer."
  - "Make each answer short so I can copy it."
  - "Check your answer twice before you send it."
  - *Why:* The learning boundary keeps you doing the thinking.

## Lesson 2.3: AI as your study coach

- [ ] **67. (2.3-a)** You have 20 minutes before a biology quiz. Which plan should raise your score the most?
  - Copy the key terms onto a clean page
  - Read an AI summary of the chapter twice
  - **RIGHT:** Answer questions from memory, then check
  - Re-read the chapter with a highlighter
  - *Why:* Pulling facts out of memory is retrieval practice, and it beats looking at them again.

- [ ] **68. (2.3-b)** You learned 12 vocabulary words today and got them all right. When should you test yourself again?
  - Never, since you got every one of them right
  - **RIGHT:** Tomorrow, then after longer and longer gaps
  - The night before the test, all in one sitting
  - Tonight, five more times in the same hour
  - *Why:* Growing gaps make you remember just as you start to forget. That makes memories last.

- [ ] **69. (2.3-c)** You are not sure your idea about how plants breathe is right. Which prompt is most likely to show you?
  - "Give me ten facts about plants to memorize."
  - **RIGHT:** "Here is my idea. Ask me things that test it."
  - "Tell me that my idea about plants is right."
  - "Write a full page about how plants breathe."
  - *Why:* You put your own idea on the table and ask to have it tested, so a mistake can show up.

## Lesson 2.4: Feedback, not ghostwriting

- [ ] **70. (2.4-a)** Your essay is due tomorrow and feels weak. Which request keeps you the author?
  - "Swap my plain words for more advanced ones."
  - "Write a stronger ending in my own style."
  - **RIGHT:** "Name my two weakest points and say why."
  - "Make it flow better, but keep my ideas."
  - *Why:* Asking for your weakest points leaves every word to you. The others have AI write.

- [ ] **71. (2.4-b)** AI rewrote your paragraph, and your teacher allows AI. What have you still lost?
  - Your right to turn in the paragraph at all
  - Nothing, because the teacher has allowed it
  - The facts that were in your first paragraph
  - **RIGHT:** Practice at the skill you are being graded on
  - *Why:* Allowed is not the same as useful. You get better at writing by writing.

- [ ] **72. (2.4-c)** AI says your funny opening is "too informal." You chose it on purpose for a speech. What should you do?
  - **RIGHT:** Keep it, since you know who will be listening
  - Ask again until the AI agrees with your choice
  - Cut the opening, to be safe with your teacher
  - Change it, since AI has read more speeches
  - *Why:* Feedback is advice. You know the audience, and you are the author.

## Lesson 2.5: Fact-check like a pro

- [ ] **73. (2.5-a)** An AI says "teens check their phones 352 times a day" and links a blog. What do you do next?
  - **RIGHT:** Follow the blog's link to the original study
  - Use it, since the blog agrees with the AI
  - Ask the AI how confident it is in the number
  - Look for the same number on two other blogs
  - *Why:* Blogs copy each other. Only the original source can confirm the number.

- [ ] **74. (2.5-b)** You land on a polished health site you have never seen. What would a professional fact-checker do first?
  - Read the site's own About page very closely
  - Read the whole page slowly for any mistakes
  - Check whether the site looks modern and neat
  - **RIGHT:** Leave the page and see what others say of it
  - *Why:* That is lateral reading. A site can say anything about itself.

- [ ] **75. (2.5-c)** You search an AI-given article title in quotes and find nothing in two databases. What is the best conclusion?
  - Use it, because the journal's name is real
  - **RIGHT:** Leave it out, because you could not find it
  - Change the title until a real article shows up
  - Use it, but only cite the author and the year
  - *Why:* If you can't verify it, don't use it. A real journal name does not make the article real.

## Lesson 2.6: Choosing the right tool

- [ ] **76. (2.6-a)** You need the average of 140 lab measurements. Which tool, and why?
  - A chatbot, as it can explain the result
  - **RIGHT:** A spreadsheet, as it does exact math
  - A chatbot, as it reads numbers faster
  - A search engine, as it finds averages
  - *Why:* A spreadsheet calculates. A chatbot predicts text and can slip on arithmetic.

- [ ] **77. (2.6-b)** You need three published studies on sleep. Why start with a library database instead of a chatbot?
  - **RIGHT:** A database only lists sources that exist
  - A chatbot cannot talk about any studies
  - A database writes the summary for you
  - A chatbot only knows about older studies
  - *Why:* A chatbot can invent a study. A database can only show you what it holds.

- [ ] **78. (2.6-c)** Your friend is upset, and you don't know what to say. What is the best use of a chatbot here, if any?
  - Have it write the text, then send it as is
  - Paste in their messages to get a verdict
  - Let your friend chat with it and not you
  - **RIGHT:** Think through options, then talk to them
  - *Why:* It can help you think. The caring part, and your friend's privacy, are your job.

## Lesson 3.1: Academic integrity in the AI era

- [ ] **79. (3.1-a)** Your history class allows "AI for ideas only." You want AI to turn your ideas into an outline. What do you do?
  - Give up, since AI is banned for the project
  - **RIGHT:** Ask first, since an outline is part of the work
  - Go ahead, since the ideas in it are all yours
  - Go ahead, since an outline is never graded
  - *Why:* An outline sits between ideas and writing, so the teacher decides.

- [ ] **80. (3.1-b)** Your AI-assisted report has a wrong date in it. The AI made the mistake. Who answers for it?
  - **RIGHT:** You, because you handed it in as your work
  - The AI company, because its tool got it wrong
  - No one, because it was an honest mistake
  - Your teacher, because AI use was allowed
  - *Why:* Whoever submits the work is responsible for its facts.

- [ ] **81. (3.1-c)** The syllabus says nothing about AI. You want it to check your grammar tonight. What is the safest move?
  - Use it, because nothing in writing bans it
  - Do what you did in your other English class
  - **RIGHT:** Email your teacher and say how you'd use it
  - Use it, then mention it only if you're asked
  - *Why:* Policies differ by class, and silence is not permission. Asking is never the wrong move.

## Lesson 3.2: Disclose and cite AI

- [ ] **82. (3.2-a)** You quoted one chatbot sentence and also used it to quiz yourself. What do you owe your reader?
  - A citation for the quote, and nothing else
  - A note that says "AI was used for this paper"
  - A citation for each question that it asked you
  - **RIGHT:** A citation for the quote, and a disclosure
  - *Why:* Cite the exact words you borrowed. Disclose how you used the tool.

- [ ] **83. (3.2-b)** Which detail would make this disclosure useful: "I used ChatGPT for my lab report"?
  - **RIGHT:** What it did, and which parts you did alone
  - Which company made it, and in what year
  - Why AI is helpful for most lab reports today
  - How long the chat was, and what it cost you
  - *Why:* A reader wants to know what is yours and what is not.

- [ ] **84. (3.2-c)** A classmate asks why your APA citation lists OpenAI, not ChatGPT, as the author. What do you say?
  - The tool's name is too informal for a paper
  - The company owns every answer the tool gives
  - The tool cannot be named anywhere in a paper
  - **RIGHT:** The company that makes the tool is the author
  - *Why:* APA credits the company. The tool's name comes later in the reference.

## Lesson 3.3: Bias in, bias out

- [ ] **85. (3.3-a)** A scholarship model learns from ten years of past winners, mostly from two schools. What will it likely do?
  - **RIGHT:** Keep favoring students from those two schools
  - Refuse to choose until it sees more schools
  - Favor new schools, to make up for past choices
  - Treat every school the same, with no opinions
  - *Why:* A model repeats the pattern in its data, fair or not.

- [ ] **86. (3.3-b)** You delete the gender column, but the résumé model still favors men. What is the most likely reason?
  - **RIGHT:** Clubs and job titles still hint at gender
  - Men must have sent in much better résumés
  - The model kept a copy of the deleted column
  - The model has to be restarted to forget it
  - *Why:* Those inputs are proxies. They carry the same information in another form.

- [ ] **87. (3.3-c)** A loan model is 94% accurate. What else must you check before calling it fair?
  - **RIGHT:** Whether groups are approved at similar rates
  - Whether it was trained on a very large dataset
  - Whether it can explain itself in plain words
  - Whether it is just as accurate for next year
  - *Why:* Overall accuracy can hide a group that is treated badly. Measure each group.

## Lesson 3.4: Privacy: what you type is data

- [ ] **88. (3.4-a)** You want AI to help you answer your group chat about a fight. What should you take out first?
  - **RIGHT:** Names, and anything that shows who they are
  - Slang, so that the AI can follow the story
  - Nothing, since the chat app deletes it later
  - Your own part, so that the advice is fair
  - *Why:* Your friends never agreed to share their details with a company.

- [ ] **89. (3.4-b)** Which prompt would you be fine seeing on the school bulletin board?
  - **RIGHT:** "Explain how vaccines work for a 9th grader."
  - "Is my coach's divorce why practice got harder?"
  - "Why does my best friend skip lunch each day?"
  - "Make a schedule for me. I live at 9 Oak Lane."
  - *Why:* The other three reveal something private about you or someone else.

- [ ] **90. (3.4-c)** Your essay is about your cousin Mia, who has asthma. How could you describe it to an AI safely?
  - "My essay is about Mia. Keep this a secret."
  - "My essay is about Mia, who is in 8th grade."
  - **RIGHT:** "My essay is about a relative's illness."
  - "My essay is about M., who goes to my school."
  - *Why:* The AI does not need to know who it is. An initial plus a school can still point to one person.

## Lesson 3.5: Deepfakes and misinformation

- [ ] **91. (3.5-a)** A clip shows a famous singer insulting fans. Thousands are sharing it. What do you do first?
  - Zoom in on the mouth and look for glitches
  - Check how many people have shared it so far
  - **RIGHT:** Search for what trusted news outlets report
  - Share it, and add that it might not be real
  - *Why:* If it happened, reliable sources will cover it. Visual clues and share counts mislead.

- [ ] **92. (3.5-b)** A photo passes every visual check you know: hands, text and shadows all look right. What can you conclude?
  - It is fake, because real photos have flaws
  - It is real, as long as its text is spelled right
  - It is real, because fakes always have flaws
  - **RIGHT:** Not much, because good fakes pass them too
  - *Why:* Clues fade as generators improve. Check where the photo came from.

- [ ] **93. (3.5-c)** A news photo has content credentials that show the camera and two edits. How should you use that?
  - **RIGHT:** As useful evidence of how the file was made
  - As a sign that someone tampered with it
  - As proof that the story about it is true
  - As a reason to skip checking other sources
  - *Why:* Credentials describe the file. A real photo can still carry a false caption.

## Lesson 3.6: Shaping the AI future

- [ ] **94. (3.6-a)** Your school may let AI grade essays. Which plan takes both the benefit and the risk seriously?
  - AI sets the grade, and students get it faster
  - AI grades everyone, so nobody gets special help
  - **RIGHT:** AI drafts feedback, and teachers set the grade
  - AI is banned, and teachers grade more slowly
  - *Why:* It keeps the speed and leaves a person responsible.

- [ ] **95. (3.6-b)** A classmate says AI has no environmental cost because it is "just software." What is the best reply?
  - It uses power only while a model is being built
  - **RIGHT:** It runs in data centers that use power and water
  - It costs nothing once the app is on your phone
  - It now uses most of the electricity in the world
  - *Why:* Data centers used about 1.5% of the world's electricity in 2024. That is real, and it is not "most."

- [ ] **96. (3.6-c)** A school chatbot gives medical advice to a sick student. Which guardrail fits best?
  - It adds "I am only an AI" after each answer
  - It asks the student to confirm they are sick
  - It gives shorter answers to health questions
  - **RIGHT:** It points to the nurse and will not diagnose
  - *Why:* A guardrail stops the harmful action. A warning label leaves the bad advice in place.

## Elective E1: AI and your future career

- [ ] **97. (E1-a)** A clinic buys AI that reads X-rays. What is most likely to change first for the radiologist?
  - Who is to blame when a scan is misread
  - **RIGHT:** Which scans they look at first each day
  - Whether patients need X-rays any longer
  - Whether the clinic still needs a doctor
  - *Why:* AI usually changes tasks inside a job before it changes the job.

- [ ] **98. (E1-b)** You can practice one skill this year. Which gains the most value as AI spreads?
  - **RIGHT:** Spotting when an answer in your field is wrong
  - Memorizing prompts that work in one chatbot
  - Doing by hand what a calculator does quickly
  - Typing so fast that you can keep up with AI
  - *Why:* Judgment and real knowledge are what let you direct and check AI.

- [ ] **99. (E1-c)** A lawyer uses AI to find past cases. What must the lawyer still do?
  - Use only the cases that sound the newest
  - **RIGHT:** Read each case to confirm that it is real
  - Ask the AI to promise that each is real
  - Cite the AI and let the judge check them
  - *Why:* AI has put made-up cases into real court filings. The person who files is responsible.

## Elective E2: Creating with AI

- [ ] **100. (E2-a)** You type one prompt and sell the AI image as a print. Someone copies it. What is likely true in the United States?
  - The first person to sell it owns the image
  - You own it, because you typed the prompt
  - **RIGHT:** You may have no copyright in it to enforce
  - The AI owns it, because it made the image
  - *Why:* The U.S. Copyright Office says purely AI-generated material is not protected.

- [ ] **101. (E2-b)** You used an AI background in a poster for a contest that restricts AI. What should you do?
  - **RIGHT:** Check the contest rules and label that part
  - Enter it, because you made the rest yourself
  - Blur the background, so it looks handmade
  - Enter it, and mention AI only if you win
  - *Why:* Rules differ, and hiding the AI part is the real problem.

- [ ] **102. (E2-c)** You want help with a song and still want it to be yours. Which use fits?
  - Ask for the lyrics, then change one line
  - Ask for a song in a living artist's style
  - Ask for a full song, then add your name
  - **RIGHT:** Ask for 12 titles, then write it yourself
  - *Why:* Use AI to explore ideas early. Keep the creative choices for yourself.