# Accounting Information & Operational Excellence – Interactive Study Hub

Interactive exam-prep app for the **EBS course Accounting Information & Operational Excellence** (IFRS part, Prof. Dr. Paul Pronobis), Topics 1–5, with a built-in **AI tutor**.

Open `index.html` in a browser, or enable **GitHub Pages** (Settings → Pages → Deploy from branch → `main` / root).

## Features
- **Chapters** – T1 IFRS financial statements · T2 business combinations & consolidation · T3 non-current assets, impairment & leases · T4 financial debt & equity · T5 KPIs (ROCE, EVA, FCF). Summary, formulas, exam traps, review questions with model answers and a **notes box under every topic**
- **Tutor (chatbot)** – docked panel on every page: summarise a chapter, quiz me, true/false drill, new case with fresh numbers, explain simply, cheat sheet; "Ask the tutor" buttons on every topic, practice question, mock question and mistake. It knows the chapter material, the cases with answer keys, your notes and your weak topics
- **Practice** – ~140 questions from the slide quizzes, in-class exercises and case sets (incl. L'Oréal, VW, SEAT, Porto, Malaga…) plus 22 generators that create fresh calculation questions every time
- **Mock exam** – true/false with justification, multiple choice, cases & calculations; timer, auto-grading + self-grading
- **Mistake memory** (spaced repetition), **strengths & weaknesses**, adaptive **study plan**, **flashcards**, **formula sheet**
- **Labs** – impairment test, IFRS 16 lease schedule, bond at amortised cost (EIR), PPA/goodwill/NCI, equity method, ROCE/DuPont/EVA

Progress and notes are saved in your browser (`localStorage`); use *Progress data* to back them up or move them. Opened as a Claude artifact, progress syncs to your Claude account.

## Tutor setup
- **As a Claude artifact:** works automatically through your Claude account.
- **On GitHub Pages / locally:** click ⚙ in the tutor and paste an Anthropic API key. The key is stored only in your browser and sent only to `api.anthropic.com`. Don't use a shared computer for this.

## Structure
```
index.html
css/style.css
js/chapters.js     chapter summaries, formulas, traps, review Q&A, topic list
js/questions.js    question bank (quizzes, exercises, cases)
js/generators.js   random calculation generators
js/flashcards.js   concept flashcards
js/app.js          app logic, labs and tutor
```
Content is study material derived from course documents; not an official course document. Answers to cases without an official solution were worked out for this hub – check stated assumptions.
