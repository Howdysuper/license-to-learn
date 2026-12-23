// content/references.ts: every source the site cites, in APA 7 style, with an anchor id.
// Citation chips in lessons link to /references/#<id>, so every number can be checked in one click.
import type { Reference } from "./types";

export const REFERENCES: Reference[] = [
  // Research and statistics
  { id: "pew-2026", group: "Research and statistics", apa: "Pew Research Center. (2026, February 24). How teens use and view AI.", url: "https://www.pewresearch.org/internet/2026/02/24/how-teens-use-and-view-ai", note: "Survey of U.S. teens (Sept-Oct 2025). Source of the 54% (chatbots for schoolwork) and 1-in-10 (all or most schoolwork) figures." },
  { id: "csm-2026", group: "Research and statistics", apa: "Common Sense Media. (2026). Teens in the AI era: Schoolwork and skills that matter [Research report].", url: "https://www.commonsensemedia.org/sites/default/files/research/report/commonsensemedia_teensaischoolworkskills_2026.pdf", note: "Separates using AI to get answers from using AI for help without direct answers; 68% of teens who use AI for schoolwork use multipurpose chatbots." },
  { id: "oecd-2026", group: "Research and statistics", apa: "OECD. (2026). OECD digital education outlook 2026 (as summarized in European Parliament briefing IUST_BRI(2026)784575).", url: "https://www.europarl.europa.eu/RegData/etudes/BRIE/2026/784575/IUST_BRI(2026)784575_EN.pdf", note: "Describes the AI learning paradox: general-purpose AI can raise task performance while reducing learning." },
  { id: "sailer-2020", group: "Research and statistics", apa: "Sailer, M., & Homner, L. (2020). The gamification of learning: A meta-analysis. Educational Psychology Review, 32, 77-112.", url: "https://doi.org/10.1007/s10648-019-09498-w", note: "Found small positive effects of gamification on learning, motivation and behavior; adding a story helped most with behavior. Why the site has one story, driver's ed." },
  { id: "retrieval-2026", group: "Research and statistics", apa: "Ruitenburg, S. K., Goos, M., Lambert, G., Kirschner, P. A., Jarodzka, H., & Camp, G. (2026). A meta-analysis of the effectiveness and boundary conditions of retrieval practice, distributed practice, and interleaved practice in authentic school classrooms. Educational Psychology Review, 38, Article 137.", url: "https://link.springer.com/article/10.1007/s10648-026-10225-5", note: "Classroom testing effect g = 0.37 and interleaving g = 0.40. Why every lesson ends with a check and the Road Test mixes modules." },
  { id: "gender-shades", group: "Research and statistics", apa: "Buolamwini, J., & Gebru, T. (2018). Gender shades: Intersectional accuracy disparities in commercial gender classification. Proceedings of Machine Learning Research, 81, 77-91.", url: "https://proceedings.mlr.press/v81/buolamwini18a.html", note: "Commercial face-analysis systems had error rates up to 34.7% for darker-skinned women versus 0.8% for lighter-skinned men." },
  { id: "obermeyer-2019", group: "Research and statistics", apa: "Obermeyer, Z., Powers, B., Vogeli, C., & Mullainathan, S. (2019). Dissecting racial bias in an algorithm used to manage the health of populations. Science, 366(6464), 447-453.", url: "https://doi.org/10.1126/science.aax2342", note: "A health algorithm used past spending as a proxy for need, which under-identified Black patients for extra care." },
  { id: "dastin-2018", group: "Research and statistics", apa: "Dastin, J. (2018, October 10). Amazon scraps secret AI recruiting tool that showed bias against women. Reuters.", url: "https://www.reuters.com/article/us-amazon-com-jobs-automation-insight-idUSKCN1MK08G", note: "A résumé screener trained on past hires learned to downgrade résumés that mentioned \"women's\"." },
  { id: "wineburg-2019", group: "Research and statistics", apa: "Wineburg, S., & McGrew, S. (2019). Lateral reading and the nature of expertise: Reading less and learning more when evaluating digital information. Teachers College Record, 121(11).", url: "https://doi.org/10.1177/016146811912101102", note: "Professional fact-checkers leave a page quickly and read across other sources; the basis for lateral reading in Lesson 2.5." },
  { id: "iea-2025", group: "Research and statistics", apa: "International Energy Agency. (2025). Energy and AI.", url: "https://www.iea.org/reports/energy-and-ai", note: "Data centres used about 1.5% of the world's electricity in 2024, and AI is a fast-growing share of that demand." },
  { id: "vaswani-2017", group: "Research and statistics", apa: "Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł., & Polosukhin, I. (2017). Attention is all you need. Advances in Neural Information Processing Systems, 30.", url: "https://arxiv.org/abs/1706.03762", note: "Introduced the transformer, the design behind modern large language models." },
  { id: "sandler-2018", group: "Research and statistics", apa: "Sandler, M., Howard, A., Zhu, M., Zhmoginov, A., & Chen, L.-C. (2018). MobileNetV2: Inverted residuals and linear bottlenecks. IEEE/CVF Conference on Computer Vision and Pattern Recognition, 4510-4520.", url: "https://arxiv.org/abs/1801.04381", note: "The pretrained image network Lab L1 reuses (transfer learning)." },

  // Frameworks and standards
  { id: "ailit-2026", group: "Frameworks and standards", apa: "European Commission & OECD. (2026). Empowering learners for the age of AI: An AI literacy framework for primary and secondary education.", url: "https://ailiteracyframework.org/pdfs/framework_pdf/AILF_en.pdf", note: "Four domains: Engage with AI, Create with AI, Manage AI, Design (Shape) AI. Every lesson is tagged with its domain." },
  { id: "unesco-2024", group: "Frameworks and standards", apa: "UNESCO. (2024). AI competency framework for students.", url: "https://unesdoc.unesco.org/ark:/48223/pf0000391105", note: "Levels Understand, Apply, Create; they map to the Permit, Provisional and Full License stages." },
  { id: "ai4k12", group: "Frameworks and standards", apa: "Touretzky, D., Gardner-McCune, C., Martin, F., & Seehorn, D. (2019). Envisioning AI for K-12: What should every child know about AI? Proceedings of the AAAI Conference on Artificial Intelligence, 33, 9795-9799.", url: "https://ai4k12.org", note: "The Five Big Ideas in AI. Module 1 follows them in order." },
  { id: "iste-2016", group: "Frameworks and standards", apa: "International Society for Technology in Education. (2016). ISTE standards for students.", url: "https://iste.org/standards/students", note: "Used in the educator standards map (Knowledge Constructor, Digital Citizen)." },
  { id: "wcag-22", group: "Frameworks and standards", apa: "World Wide Web Consortium. (2023). Web content accessibility guidelines (WCAG) 2.2.", url: "https://www.w3.org/TR/WCAG22/", note: "Our accessibility target is Level AA." },
  { id: "c2pa", group: "Frameworks and standards", apa: "Coalition for Content Provenance and Authenticity. (2024). C2PA technical specification (Version 2.1).", url: "https://c2pa.org/specifications/", note: "The standard behind Content Credentials, the provenance labels taught in Lesson 3.5." },

  // Style guides and law
  { id: "apa-chatgpt", group: "Style guides", apa: "McAdoo, T. (2023, April 7). How to cite ChatGPT. APA Style Blog.", url: "https://apastyle.apa.org/blog/how-to-cite-chatgpt", note: "The APA 7 pattern the Citation Builder follows." },
  { id: "mla-genai", group: "Style guides", apa: "MLA Style Center. (2023, March 17). How do I cite generative AI in MLA style?", url: "https://style.mla.org/citing-generative-ai/", note: "The MLA 9 pattern the Citation Builder follows." },
  { id: "copyright-office-2025", group: "Style guides", apa: "U.S. Copyright Office. (2025). Copyright and artificial intelligence, Part 2: Copyrightability.", url: "https://www.copyright.gov/ai/", note: "Purely AI-generated material is not protected by copyright; human creative contributions can be." },

  // Rules and events
  { id: "tsa-guide", group: "Rules and events", apa: "Technology Student Association. (2026). High school competitive events guide for the 2027 & 2028 national TSA conferences: Webmaster (pp. 397-402).", url: "https://tsaweb.org/competitions", note: "Event rules this site was built to: no login, documented frameworks, Reference page items." },
  { id: "tsa-themes", group: "Rules and events", apa: "Technology Student Association. (2026). 2026-2027 high school themes and problems.", url: "https://tsaweb.org/competitions/themes-and-problems", note: "The theme: an AI learning portal for grades 9-12." },

  // Libraries and tools
  { id: "lib-next", group: "Libraries and tools", apa: "Vercel. (2026). Next.js (Version 16.5) [Computer software]. MIT License.", url: "https://nextjs.org", note: "React framework; used in static-export mode, so the site is plain files with no server." },
  { id: "lib-react", group: "Libraries and tools", apa: "Meta Open Source. (2026). React (Version 19.3) [Computer software]. MIT License.", url: "https://react.dev", note: "User-interface library." },
  { id: "lib-ts", group: "Libraries and tools", apa: "Microsoft. (2026). TypeScript (Version 5) [Computer software]. Apache License 2.0.", url: "https://www.typescriptlang.org", note: "Typed JavaScript; every content file is type-checked at build time." },
  { id: "lib-tailwind", group: "Libraries and tools", apa: "Tailwind Labs. (2026). Tailwind CSS (Version 4.3) [Computer software]. MIT License.", url: "https://tailwindcss.com", note: "Utility CSS, driven by our own design tokens (no pre-built theme)." },
  { id: "lib-tfjs", group: "Libraries and tools", apa: "Google. (2024). TensorFlow.js (Version 4.22) and MobileNet model [Computer software]. Apache License 2.0.", url: "https://www.tensorflow.org/js/models", note: "Runs Lab L1 entirely in the browser, with our own nearest-neighbor classifier on top. Only loaded on that page." },
  { id: "lib-zustand", group: "Libraries and tools", apa: "Poimandres. (2026). Zustand (Version 5) [Computer software]. MIT License.", url: "https://github.com/pmndrs/zustand", note: "Holds progress in memory; saved to the device's localStorage." },
  { id: "lib-zod", group: "Libraries and tools", apa: "Colin McDonnell. (2026). Zod [Computer software]. MIT License.", url: "https://zod.dev", note: "Validates saved progress and import codes so bad data can't break the site." },
  { id: "lib-motion", group: "Libraries and tools", apa: "Motion Division. (2026). Motion for React (Version 14) [Computer software]. MIT License.", url: "https://motion.dev", note: "Micro-interactions; switched off by Reduce motion." },
  { id: "lib-components", group: "Libraries and tools", apa: "Adapted open-source components: Command Palette by vovalopuh13 via 21st.dev; Sliding Number from Motion Primitives (ibelick, MIT).", url: "https://21st.dev", note: "Search box and odometer. Both were rewritten to use our tokens and accessibility rules; credits kept in the source files." },
  { id: "lib-other", group: "Libraries and tools", apa: "lucide-react (ISC), lz-string (MIT), html-to-image (MIT), qrcode (MIT), Vitest (MIT).", url: "https://lucide.dev", note: "Icons, export codes, license-card image export, QR codes and unit tests." },

  // Fonts and icons
  { id: "font-overpass", group: "Fonts and icons", apa: "Delve Withrington, Thomas Jockin, & Red Hat. (2016). Overpass [Typeface]. SIL Open Font License 1.1.", url: "https://overpassfont.org", note: "Display face, inspired by Highway Gothic, the lettering on U.S. road signs." },
  { id: "font-source", group: "Fonts and icons", apa: "Hunt, P. D. (2021). Source Sans 3 [Typeface]. Adobe. SIL Open Font License 1.1.", url: "https://github.com/adobe-fonts/source-sans", note: "Body text." },
  { id: "font-jetbrains", group: "Fonts and icons", apa: "JetBrains. (2020). JetBrains Mono [Typeface]. SIL Open Font License 1.1.", url: "https://www.jetbrains.com/lp/mono/", note: "Numbers and code inside the labs." },
  { id: "font-atkinson", group: "Fonts and icons", apa: "Braille Institute of America. (2020). Atkinson Hyperlegible [Typeface]. SIL Open Font License 1.1.", url: "https://www.brailleinstitute.org/freefont/", note: "The optional reading-support font in Settings." },

  // Datasets
  { id: "data-synthetic", group: "Datasets", apa: "License to Learn team. (2026). Synthetic scholarship applicants, citation and deepfake scenario sets [Data set].", note: "All lab data that looks like people or events is made up by the team and labeled as synthetic. No real student data is used anywhere." },
  { id: "data-corpus", group: "Datasets", apa: "License to Learn team. (2026). School-life sentence corpus for the Next-Word Engine [Data set].", note: "About 230 original sentences written for the trigram model in Lab L3." },
  { id: "data-digits", group: "Datasets", apa: "License to Learn team. (2026). Procedurally drawn digit set for Break the Model [Data set].", note: "Digits drawn by code with random strokes and noise; the recognizer in Lab L2 is trained on these in your browser." },
];

export const refById = (id: string) => REFERENCES.find((r) => r.id === id);

/** Short author-year label, e.g. "Touretzky et al. (2019)" or "Pew Research Center (2026)". */
export function shortCite(r: Reference): string {
  const authors = r.apa.split(" (")[0].replace(/\.$/, "");
  const year = r.apa.match(/\((\d{4}|n\.d\.)/)?.[1] ?? "n.d.";
  const people = /, [A-Z](\.|$)/.test(authors);
  const first = people ? authors.split(",")[0] : authors;
  const many = people && (authors.includes("&") || authors.split(".,").length > 2);
  return `${first}${many ? " et al." : ""} (${year})`;
}
