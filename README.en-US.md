# RocketNeuro

[Português (Brasil)](README.md) · **English (United States)**

**[Study online](https://app.rocketneuro.iarossi.tech/)** · [Windows x64](https://github.com/EricKingGit/RocketNeuro/releases/latest/download/RocketNeuro-win-x64.zip) · [Website](https://rocketneuro.iarossi.tech/) · [Contribute](CONTRIBUTING.en-US.md) · [Buy me a coffee](https://github.com/sponsors/EricKingGit?frequency=one-time)

RocketNeuro is a free, open-source study app for certification exams. Practice questions, work through guided labs and review mistakes on your computer or phone. You do not need an account.

## Find your next practice session

Start in the **Atlas**. Pick a galaxy, then a goal and an exam. Each planet is an exam and each continent represents a skill. Switch between **Questions** and **Labs**. Choose **One skill** or **All skills**. Search by exam code to open a planet directly.

Under **Questions → All skills**, select **Mock exam** to practice up to 50 graded questions, prioritizing unseen items. You can also choose mock exam mode in practice settings, filter by skill, change the length and toggle the stopwatch or topic weights. Flag questions to revisit before submitting. Mark guesses for review even if correct. Grading, review and achievements update on submission. Paused mock exams and the latest detailed report for each exam last until you close or reload the app. Submitted question progress stays in your profile.

AB-100, AI-103 and AZ-104 each include 100 new graded questions with reference tabs (R1–R100). Filter by the RocketNeuro bank to practice just those items. Each variation starts from the original configuration. AZ-104 R1–R5 cover the Malha Sul case.

AZ-400 includes 120 graded questions. The original D1–D20 keep their identifiers, and D21–D120 share 20 scenarios with reference tabs.

Each galaxy has its own colors, nebulae and star clusters. The Pioneiro rocket, comets and meteorites cross the sky in three sizes on the galaxy map and as you explore systems and planets. Use the pause button to stop the animations. If your device prefers reduced motion, they start paused.

The built-in catalog covers Microsoft AB-100, AI-103, AZ-104, AZ-305, AZ-400 and AZ-401, GitHub GH-900 and CertiProf SFPC. This independent study material includes original exercises and openly licensed content. A practice score does not predict your official score.

## Reference tabs

In the question editor, open **Reference tabs** to add screenshots, text, tables and code to any question type. Name a set to reuse it in other questions. During practice, switch tabs without losing your answer. Try AZ-104 questions T207 through T215 or import `entregas/Referencias.rocketneuro`. Exams with reference tabs use the v3 package format and require an app with tab support. Other exams still export as v1 or v2.

## Achievements and topic mastery

Select the trophy to view mastery across built-in and imported exams. Answer a scored question correctly twice with confidence at least 24 hours apart to master it. A mistake or guess resets that question. Flashcards and discussions are excluded. In the Atlas, the number inside each star identifies a topic. The first correct scored answer turns the star white. Its color, progress ring and percentage reflect current mastery. The route below each system or planet shows overall mastery for each exam. Select an exam to open its planet or **Goal** to see the requirements. You keep your bronze (25%), silver (50%), gold (75%) and diamond (100%) medals.

Select a medal or an achievement in your collection to see the Orbit and Aurora animation. The Pioneiro rocket and its trail match the medal’s color. Use the circular arrow to replay the two-second reveal or the pause button to stop motion. The app respects your device’s reduced motion preference.

Imported exams get medals automatically. The symbol represents the topic and the color shows the tier. Topic names matching the built-in catalog reuse the corresponding symbol. Other topics get symbols in display order. Each challenge uses a trophy and the exam code.

Under **My exams**, mark exams you have passed. This personal flag is independent of the gold trophy, which requires at least 80% confident correct answers in an optional challenge. The trophy recognizes practice performance within the app. Only the exam provider can verify an official credential. Achievements and self-reported passes are included in your local backup.

## Choose your language

The **Remember** panel links each question’s decisive clue to a concept, a comparison or a short example. For personal imports you can use `memo`, `comparison` and `example` in JSON or the columns `Dica`, `Comparação` and `Exemplo` in tables. The editor saves them together as one editable note. Without a note, the app tries to pair a clue with the correct response or show the completed steps locally.

Open **Menu → Languages** to set the interface, question text and answers, and hints separately. English and Brazilian Portuguese are available. The app follows the browser language initially and falls back to Brazilian Portuguese. Your choices stay on this device. Some translations are automated and can contain errors. Imported content keeps its original language.

## Interactive labs

Open **Labs** from the exam planet or the library. Each of the eight built-in exams has a six-step interactive lab. The guidance is in Brazilian Portuguese. Switch between **Guiado** and **Assistido** to show instructions or request hints while working on the same case. **Desafio** opens a separate case without hints. Both save locally. Simulated tools run offline with fictional data.

In the lab editor, adapt the instructions of an existing simulation or select **Ambiente próprio** for a custom six-step console with separate expected text values for practice and challenge. Personal exams with interactive labs use RocketNeuro v4. Additional labs for built-in exams use RocketNeuro.Labs v2. Import the package before restoring your progress.

### Screenshot-based labs

Choose **Criar a partir de prints** to arrange up to 16 screenshots. Remove private information first. On Windows the app can send each image and the task to a local Ollama vision model after confirmation. The web version supports pasting JSON from a vision assistant. Review the proposed controls, inferred options and answers before saving. Screenshot backgrounds are static and included in exported projects.

### Visual lab editor

In **Labs → Create lab**, open **Editor visual** for any built-in or personal exam. Add screens, interactive controls and optional screenshots, connect actions and test the result before saving. Use the File menu to import or export individual `.rnlab.json` projects. Packages containing visual labs use RocketNeuro v5 for personal exams and RocketNeuro.Labs v3 for supplements. Projects include answers and images.

**Criar com IA** takes a short description. On Windows, confirm the provider and model for one request. On the web, copy the prepared instructions and paste the JSON response. The request includes the exam code, your description and formatting instructions. Review generated forms and answer keys before saving.

## Windows and web

Extract the full Windows archive to a folder and open `RocketNeuro/RocketNeuro.exe`. Keep the DLLs in the same folder. Windows requires .NET Framework 4.8 and the WebView2 Runtime. The executable is unsigned. The public Windows download follows the latest published release and may differ from this branch.

You can study offline. AI connectors and OCR are available only on Windows. An online model may require your own provider credentials and incur charges. The web app can import prepared material without an API key.

## Move between devices

1. In **Manage exams**, export personal exams and additional labs as `.rocketneuro` files.
2. In **My backup**, export your progress as JSON. Keep these files private.
3. On the destination device, import exam and lab files first, then progress.

The Windows app and each browser store separate local data. There is no automatic cloud sync. Back up your data before clearing browser storage. A paused round lasts while the app is open. Graded answers remain in your history.

## Run from source

From the repository root, use Python 3.10 or newer.

```powershell
python -B -X utf8 app/gerar.py --html
```

Open `entregas/web/index.html` locally. This build uses the Python standard library. See [the full build and testing notes in Portuguese](README.md) for Windows requirements, source inventories and license details.

## License and credits

Original code is available under the [MIT license](LICENSE). Third-party materials retain their own licenses. The app includes offline translations prepared with OPUS-MT by Jörg Tiedemann and Santhosh Thottingal (2020), using the English–Portuguese and Portuguese–English models packaged by Argos Translate. The models are not required to run the app.
