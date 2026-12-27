/**
 * Academic Knowledge & Doubt Resolution Engine
 * Provides comprehensive, multi-subject explanations for college students
 * across Physics, Chemistry, Mathematics, Botany, Zoology, Computer Science,
 * College history (Sant Damaji), Exam tips, and general conversation in English & Marathi.
 */

export function cleanTextOutput(text: string): string {
  if (!text) return '';
  let s = text;

  const latexReplacements: [string, string][] = [
    ["\\rightarrow", "→"],
    ["\\to", "→"],
    ["\\leftarrow", "←"],
    ["\\leftrightarrow", "↔"],
    ["\\Rightarrow", "⇒"],
    ["\\Leftarrow", "⇐"],
    ["\\Leftrightarrow", "⇔"],
    ["\\Delta", "Δ"],
    ["\\delta", "δ"],
    ["\\alpha", "α"],
    ["\\beta", "β"],
    ["\\gamma", "γ"],
    ["\\theta", "θ"],
    ["\\lambda", "λ"],
    ["\\pi", "π"],
    ["\\mu", "μ"],
    ["\\sigma", "σ"],
    ["\\omega", "ω"],
    ["\\Omega", "Ω"],
    ["\\times", "×"],
    ["\\div", "÷"],
    ["\\pm", "±"],
    ["\\neq", "≠"],
    ["\\leq", "≤"],
    ["\\geq", "≥"],
    ["\\approx", "≈"],
    ["\\infty", "∞"],
    ["\\therefore", "∴"],
    ["\\because", "∵"],
    ["\\partial", "∂"],
    ["\\int", "∫"],
    ["\\sum", "∑"]
  ];

  for (const [latex, unicode] of latexReplacements) {
    s = s.replaceAll(latex, unicode);
  }

  s = s.replace(/\\sqrt\{([^}]*)\}/g, '√($1)');
  s = s.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1/$2)');
  s = s.replace(/\\(?:text|mathrm|mathbf|mathit|ce|textbf|textit)\{([^}]*)\}/g, '$1');
  s = s.replace(/[_^]\{([^}]*)\}/g, '$1');
  s = s.replace(/\^2/g, '²');
  s = s.replace(/\^3/g, '³');
  s = s.replace(/_2/g, '₂');
  s = s.replace(/_3/g, '₃');
  s = s.replace(/_4/g, '₄');

  // Strip markdown formatting symbols (*, $, `, #, \\)
  s = s.replace(/[*$`#\\]/g, '');
  // Clean bullets to standard bullet
  s = s.replace(/^[ \t]*[-*]\s+/gm, '• ');
  return s.trim();
}

export function isMarathiQuery(query: string, langPref?: string): boolean {
  if (langPref === 'marathi') return true;
  // Check for Devanagari Unicode range
  if (/[\u0900-\u097F]/.test(query)) return true;
  // Check for common Romanized Marathi keywords
  const romanMarathiWords = [
    'kasa', 'kashi', 'kashe', 'aahe', 'ahes', 'aahat', 'kay', 'sang', 'vichar',
    'shanka', 'abhyas', 'pariksha', 'damaji', 'namaskar', 'chalalay', 'bolat',
    'pahije', 'mahit', 'mahiti', 'kahi', 'dusr', 'dusra'
  ];
  const qLower = query.toLowerCase();
  return romanMarathiWords.some(w => new RegExp(`\\b${w}\\b`).test(qLower));
}

export function resolveAcademicDoubt(
  question: string,
  docTitle?: string,
  languagePreference?: string
): string {
  const isMarathi = isMarathiQuery(question, languagePreference);
  const qLower = question.toLowerCase();

  // 1. Greetings & Everyday Conversation
  if (
    qLower.includes('namaskar') || qLower.includes('नमस्कार') ||
    qLower.includes('hello') || qLower.includes('hi ') || qLower === 'hi' ||
    qLower.includes('kasa ahes') || qLower.includes('कसा आहेस') ||
    qLower.includes('how are you') || qLower.includes('kay chalalay') || qLower.includes('काय चाललंय')
  ) {
    if (isMarathi) {
      return `नमस्कार! मी श्री संत दामाजी महाविद्यालयाचा अधिकृत AI सहाय्यक "दामाजी डाऊट सॉल्व्हर 2.O" आहे.

मी तुम्हाला खालील सर्व विषयांवर अचूक मार्गदर्शन करू शकतो:
• भौतिकशास्त्र (Physics), रसायनशास्त्र (Chemistry), गणित (Mathematics)
• वनस्पतीशास्त्र (Botany), प्राणीशास्त्र (Zoology), संगणकशास्त्र (Computer Science)
• परीक्षा तयारी, महत्त्वाचे प्रश्न, फॉर्म्युले आणि कॉलेजविषयी माहिती

तुम्हाला कोणत्याही विषयातील कोणतीही शंका विचारायची असेल, तर मोकळेपणाने विचारा!`;
    }
    return `Hello! I am "Damaji Doubt Solver 2.O", the academic AI doubt solver for Shri Sant Damaji Mahavidyalaya.

I am ready to help you with ANY subject across the curriculum:
• Physics, Chemistry, Mathematics
• Botany, Zoology, Computer Science
• Important exam derivation steps, formulas, and concept explanations
• College syllabus guidelines & study tips

Feel free to ask any question or concept doubt in English or Marathi!`;
  }

  // 2. Identity / Who are you
  if (
    qLower.includes('who are you') || qLower.includes('who r u') ||
    qLower.includes('tu kon ahes') || qLower.includes('तू कोण आहेस') ||
    qLower.includes('your name') || qLower.includes('नाव काय')
  ) {
    if (isMarathi) {
      return `माझे नाव "दामाजी डाऊट सॉल्व्हर 2.O" (Damaji Doubt Solver 2.O) आहे. मी श्री संत दामाजी महाविद्यालय, मंगळवेढा (SSDM) च्या विद्यार्थ्यांसाठी विकसित केलेला सर्वसमावेशक AI अभ्यास सहाय्यक आहे. तुम्ही मला कोणत्याही विषयातील शंका विचारू शकता.`;
    }
    return `My official name is "Damaji Doubt Solver 2.O". I am an academic AI doubt solver developed for students of Shri Sant Damaji Mahavidyalaya, Mangalwedha. You can ask me doubts from any science subject, mathematics, or college studies.`;
  }

  // 3. Shri Sant Damaji & College & Mangalwedha
  if (
    qLower.includes('sant damaji') || qLower.includes('दामाजी') ||
    qLower.includes('mangalwedha') || qLower.includes('मंगळवेढा') ||
    qLower.includes('ssdm') || qLower.includes('college') ||
    qLower.includes('mahavidyalaya') || qLower.includes('महाविद्यालय')
  ) {
    if (isMarathi) {
      return `श्री संत दामाजी व महाविद्यालय माहिती:

१. संत दामाजी (१४ वे शतक):
• संत दामाजी हे मंगळवेढ्याचे महान विठ्ठल भक्त आणि संत-कवी होते.
• मंगळवेढ्यात मोठा दुष्काळ पडला असताना भुकेल्या गरीब जनतेच्या रक्षणासाठी त्यांनी सरकारी धान्याची कोठारे खुली केली.
• पांडुरंगाने स्वतः विठू महार बनून बादशहाकडे जाऊन दामाजीपंतांचे कर्ज सोन्याच्या मोहरांनी फेडले, अशी प्रसिद्ध गाथा आहे.
• त्यांचा सामाजिक समता आणि जनसेवेचा विचार प्रेरणादायी आहे.

२. श्री संत दामाजी महाविद्यालय, मंगळवेढा (SSDM):
• स्थापना: १९७८ मध्ये ग्रामीण भागातील विद्यार्थ्यांना उच्च शिक्षण देण्यासाठी झाली.
• संलग्नता: पुण्यश्लोक अहिल्यादेवी होळकर सोलापूर विद्यापीठ (PAHSU).
• विज्ञान शाखा (B.Sc): सुसज्ज प्रयोगशाळा, अनुभवी प्राध्यापक, समृद्ध ग्रंथालय आणि डिजिटल सुविधा उपलब्ध आहेत.`;
    }
    return `Shri Sant Damaji & College Overview:

1. Sant Damaji (14th Century):
• A revered devotee of Lord Vitthal and saint-poet belonging to Mangalwedha.
• Known for his historic act of compassion during a severe famine, opening the royal grain stores to feed starving citizens.
• Tradition recounts how Lord Panduranga arrived disguised as Vithu Mahar to clear Damaji's debt to the Sultan with gold coins.
• His life symbolizes selflessness, social harmony, and supreme devotion.

2. Shri Sant Damaji Mahavidyalaya, Mangalwedha (SSDM):
• Established in 1978 to foster higher education in rural Maharashtra.
• Affiliated with Punyashlok Ahilyadevi Holkar Solapur University (PAHSU).
• Science Faculty (B.Sc): Fully-equipped modern laboratories, dedicated faculty, rich central library, and digital study portals.`;
  }

  // 4. Photosynthesis (प्रकाशसंश्लेषण) & Biology
  if (
    qLower.includes('photosynthesis') || qLower.includes('प्रकाशसंश्लेषण') ||
    qLower.includes('chlorophyll') || qLower.includes('हरितद्रव्य')
  ) {
    if (isMarathi) {
      return `प्रकाशसंश्लेषण (Photosynthesis) - सविस्तर स्पष्टीकरण:

१. व्याख्या:
हिरव्या वनस्पती सूर्यप्रकाश, हरितद्रव्य (Chlorophyll), पाणी (H₂O) आणि कार्बन डायऑक्साइड (CO₂) चा वापर करून स्वतःचे अन्न (ग्लुकोज) तयार करतात आणि ऑक्सिजन (O₂) बाहेर सोडतात, या प्रक्रियेला प्रकाशसंश्लेषण म्हणतात.

२. रासायनिक समीकरण:
6CO₂ + 6H₂O + प्रकाश ऊर्जा (सूर्यप्रकाश) → C₆H₁₂O₆ (ग्लुकोज) + 6O₂

३. महत्त्वाचे दोन टप्पे:
• प्रकाश अभिक्रिया (Light Reaction): ही हरितलवकांच्या ग्रॅना (Grana) मध्ये घडते. येथे पाण्याचे प्रकाश-अपघटन (Photolysis) होऊन ATP व NADPH₂ तयार होतात आणि O₂ मुक्त होतो.
• अप्रकाश अभिक्रिया (Dark Reaction / Calvin Cycle): ही हरितलवकांच्या स्ट्रोमा (Stroma) मध्ये घडते. येथे CO₂ चे स्थिरीकरण होऊन ग्लुकोज शर्करा तयार होते.

४. परीक्षेसाठी टीप:
परीक्षेत ५ किंवा १० मार्कांच्या प्रश्नात हरितलवकाची (Chloroplast) नामनिर्देशित आकृती आणि दोन्ही टप्प्यांचा फरक नक्की लिहा.`;
    }
    return `Photosynthesis - Comprehensive Academic Explanation:

1. Definition:
Photosynthesis is the biochemical process by which green plants, algae, and certain bacteria synthesize organic glucose from carbon dioxide and water using light energy absorbed by chlorophyll, releasing oxygen as a byproduct.

2. Overall Balanced Chemical Equation:
6CO₂ + 6H₂O + Light Energy (Chlorophyll) → C₆H₁₂O₆ (Glucose) + 6O₂ (g)

3. Key Stages:
• Light-Dependent Reaction (Photochemical Phase): Occurs in the thylakoid grana of chloroplasts. Water undergoes photolysis (H₂O → 2H⁺ + 2e⁻ + ½O₂), generating ATP and NADPH while evolving oxygen gas.
• Light-Independent Reaction (Calvin Cycle / Dark Phase): Takes place in the chloroplast stroma. RuBisCO catalyzes carbon fixation, converting CO₂ into hexose sugar (glucose) using ATP and NADPH.

4. Examination Weightage & Tip:
Always draw a neat labeled diagram of a chloroplast showing grana, thylakoids, and stroma for full marks in Botany/Life Sciences papers.`;
  }

  // 5. DNA, RNA & Genetics
  if (
    qLower.includes('dna') || qLower.includes('rna') ||
    qLower.includes('genetics') || qLower.includes('अनुवंशिकता') ||
    qLower.includes('mendel') || qLower.includes('मेंडेल')
  ) {
    if (isMarathi) {
      return `DNA आणि RNA (अनुवंशिकता) - प्रमुख मुद्दे:

१. DNA (Deoxyribonucleic Acid):
• दुहेरी सर्पिलाकार रचना (Double Helix Model - Watson & Crick, 1953).
• नायट्रोजन बेस: अ‍ॅडेनिन (A), थायमिन (T), ग्वानिन (G), सायटोसिन (C). (A=T आणि G≡C).
• साखर: Deoxyribose sugar.
• कार्य: सर्व आनुवंशिक माहिती साठवणे आणि एका पिढीतून दुसऱ्या पिढीत संक्रमित करणे.

२. RNA (Ribonucleic Acid):
• एकेरी धागा (Single Stranded).
• बेस: थायमिन ऐवजी युरॅसिल (U) असतो (A, U, G, C).
• साखर: Ribose sugar.
• प्रकार: mRNA (मेसेंजर), tRNA (ट्रान्सफर), rRNA (रायबोसोमल).
• कार्य: प्रथिने संश्लेषण (Protein Synthesis - Transcription & Translation).

३. मेंडेलचे नियम (Mendel's Laws):
• प्रभाविता नियम (Law of Dominance)
• पृथक्करणाचा नियम (Law of Segregation - 3:1 Monohybrid Ratio)
• स्वतंत्र अपव्यूहनाचा नियम (Law of Independent Assortment - 9:3:3:1 Dihybrid Ratio).`;
    }
    return `DNA, RNA & Genetics - Core Academic Framework:

1. Deoxyribonucleic Acid (DNA):
• Structure: Double helix model proposed by Watson & Crick (1953) with anti-parallel strands (5' to 3' and 3' to 5').
• Nitrogenous Bases: Purines (Adenine, Guanine) and Pyrimidines (Thymine, Cytosine). Base pairing: A=T (2 hydrogen bonds), G≡C (3 hydrogen bonds).
• Pentose Sugar: 2'-deoxyribose. Function: Long-term genetic repository.

2. Ribonucleic Acid (RNA):
• Single-stranded polynucleotide chain with Ribose sugar.
• Pyrimidine Thymine is replaced by Uracil (U pairs with A).
• Functional Types: mRNA (template), tRNA (amino acid adaptor), rRNA (catalytic core of ribosome).
• Central Dogma: DNA → Transcription → mRNA → Translation → Protein.

3. Mendel's Principles of Inheritance:
• Law of Segregation: Alleles separate during gamete formation (Monohybrid phenotypic ratio: 3:1, genotypic ratio: 1:2:1).
• Law of Independent Assortment: Gene pairs assort independently during gamete formation (Dihybrid phenotypic ratio: 9:3:3:1).`;
  }

  // 6. Physics - Newton's Laws of Motion (न्यूटनचे नियम)
  if (
    qLower.includes('newton') || qLower.includes('न्यूटन') ||
    qLower.includes('laws of motion') || qLower.includes('गतीचे नियम')
  ) {
    if (isMarathi) {
      return `न्यूटनचे गतीविषयक तीन नियम (Newton's Laws of Motion):

१. पहिला नियम (जडत्वाचा नियम - Law of Inertia):
"कोणत्याही वस्तूवर बाह्य असंतुलित बल कार्यरत नसेल, तर ती वस्तू तिच्या विराम अवस्थेत किंवा सरळ रेषेतील एकसमान गतीत कायम राहते."
• उदाहरण: धावत्या बसने अचानक ब्रेक लावल्यास प्रवासी पुढे झुकतात.

२. दुसरा नियम (संवेग परिवर्तनाचा नियम - F = ma):
"संवेग परिवर्तनाचा दर प्रयुक्त बलाशी समप्रमाणात असतो आणि संवेगाचे परिवर्तन बलाच्या दिशेने होते."
• सूत्र: बल (F) = वस्तुमान (m) × त्वरण (a)  [SI एकक: Newton (N)].

३. तिसरा नियम (क्रिया आणि प्रतिक्रिया - Action & Reaction):
"प्रत्येक क्रियेला समान परिमाणाची आणि विरुद्ध दिशेची प्रतिक्रिया असते."
• सूत्र: F₁₂ = -F₂₁
• उदाहरण: रॉकेटचे उड्डाण, बंदुकीतून गोळी सुटल्यावर बंदूक मागे सरकणे.`;
    }
    return `Newton's Three Laws of Motion - Essential Principles:

1. First Law (Law of Inertia):
"An object remains in a state of rest or in uniform motion along a straight line unless acted upon by an external net unbalanced force."
• Concept: Inertia is the intrinsic property of matter to resist any change in velocity (mass is the quantitative measure of inertia).

2. Second Law (Fundamental Force Equation):
"The rate of change of linear momentum of a body is directly proportional to the applied force and takes place in the direction of the force."
• Mathematical Derivation:
p = m·v
F = dp/dt = m(dv/dt) = m·a
Therefore, F = m·a  (SI Unit: 1 Newton = 1 kg·m/s²).

3. Third Law (Action-Reaction Principle):
"To every action, there is always an equal and opposite reaction; mutual forces between two interacting bodies are equal in magnitude and opposite in direction."
• Expression: F_AB = -F_BA.
• Practical Applications: Rocket propulsion, recoil of firing rifle, walking on ground.`;
  }

  // 7. Physics - Thermodynamics (ऊष्मागतिकी)
  if (
    qLower.includes('thermodynamic') || qLower.includes('ऊष्मागतिकी') ||
    qLower.includes('entropy') || qLower.includes('एन्ट्रॉपी') ||
    qLower.includes('carnot') || qLower.includes('कार्नोट')
  ) {
    if (isMarathi) {
      return `ऊष्मागतिकीचे नियम (Laws of Thermodynamics):

१. शून्यवा नियम (Zeroth Law):
दोन प्रणाली तिसऱ्या प्रणालीशी औष्णिक समतोलात असतील, तर त्या आपापसातही औष्णिक समतोलात असतात. (तापमानाची संकल्पना).

२. पहिला नियम (उर्जा संवर्धन - First Law):
उर्जा निर्माण करता येत नाही आणि नष्टही करता येत नाही; तिचे फक्त एका रूपातून दुसऱ्या रूपात रूपांतर करता येते.
• गणितीय सूत्र: ΔU = q + w (किंवा dQ = dU + dW)
येथे ΔU = अंतर्गत उर्जा बदल, q = पुरवलेली उष्णता, w = केलेले कार्य.

३. दुसरा नियम (Second Law & Entropy):
कोणत्याही नैसर्गिक उत्स्फूर्त प्रक्रियेत विश्वाची एकूण एन्ट्रॉपी (अव्यवस्थेचे प्रमाण) नेहमी वाढते. (क्लॉसियस आणि केल्व्हिन-प्लँक विधाने).

४. तिसरा नियम (Third Law):
निरपेक्ष शून्य तापमानाला (0 Kelvin) परिपूर्ण स्फटिक पदार्थाची एन्ट्रॉपी शून्य असते.`;
    }
    return `Laws of Thermodynamics & Carnot Engine:

1. Zeroth Law:
If two thermal systems are in thermodynamic equilibrium with a third system, they are in thermal equilibrium with each other. This establishes the physical basis of temperature measurement.

2. First Law (Conservation of Energy):
Energy can neither be created nor destroyed, only transformed from one form to another.
• Equation: ΔU = Q - W  (or dQ = dU + PdV)
Where ΔU is internal energy change, Q is heat added to the system, and W is work done by the system.

3. Second Law (Entropy & Direction of Spontaneous Processes):
• Clausius Statement: Heat cannot spontaneously flow from a colder body to a hotter body without external work.
• Kelvin-Planck Statement: It is impossible to construct a heat engine operating in a cycle that converts 100% of absorbed heat into work.
• Entropy Principle: For any spontaneous process, ΔS_universe > 0.

4. Carnot Efficiency:
The maximum theoretical efficiency of a reversible heat engine operating between temperatures T_hot and T_cold:
η = 1 - (T_cold / T_hot).`;
  }

  // 8. Chemistry - Periodic Table & Periodic Trends
  if (
    qLower.includes('periodic table') || qLower.includes('आवर्तसारणी') ||
    qLower.includes('electronegativity') || qLower.includes('ionization') ||
    qLower.includes('atomic radius')
  ) {
    if (isMarathi) {
      return `आधुनिक आवर्तसारणी आणि आवर्त गुणधर्म (Modern Periodic Table Trends):

१. आधुनिक आवर्त नियम (Moseley's Law):
"मूलद्रव्यांचे गुणधर्म हे त्यांच्या अणुअंकांचे (Atomic Number, Z) आवर्तीफल असतात."
• एकूण १८ गण (Groups) आणि ७ आवर्त (Periods) आहेत.
• चार खंड: s-खंड, p-खंड, d-खंड (संक्रमण मूलद्रव्ये), f-खंड (आंतर-संक्रमण मूलद्रव्ये).

२. आवर्ती कल (Periodic Trends):
• अणुत्रिज्या (Atomic Radius): आवर्तात डावीकडून उजवीकडे कमी होते; गणात वरून खाली वाढते.
• आयनीकरण ऊर्जा (Ionization Energy): आवर्तात डावीकडून उजवीकडे वाढते; गणात वरून खाली कमी होते.
• विद्युतऋणता (Electronegativity): आवर्तात डावीकडून उजवीकडे वाढते (फ्लोरीन सर्वाधिक: 4.0); गणात वरून खाली कमी होते.
• धातू गुणधर्म: डावीकडून उजवीकडे कमी होतात; गणात वरून खाली वाढतात.`;
    }
    return `Modern Periodic Table & Systematic Periodic Trends:

1. Modern Periodic Law (Henry Moseley):
"The physical and chemical properties of elements are periodic functions of their atomic numbers (Z)."
• Structure: 7 Horizontal Periods, 18 Vertical Groups categorized into s, p, d, and f-blocks.

2. Essential Periodic Trends:
• Atomic Radius:
  - Across a Period (Left to Right): Decreases due to increasing effective nuclear charge (Z_eff) pulling valence electrons closer.
  - Down a Group (Top to Bottom): Increases due to the addition of successive principal electron energy levels (shells).
• Ionization Enthalpy:
  - Across a Period: Increases (greater electrostatic attraction requires more energy to remove an electron).
  - Down a Group: Decreases (increased atomic shielding and greater distance from nucleus).
• Electronegativity:
  - Across a Period: Increases towards Fluorine (highest at 4.0 on Pauling Scale).
  - Down a Group: Decreases.
• Metallic Character: Decreases across a period, increases down a group.`;
  }

  // 9. Chemistry - Organic Reactions & Mechanisms (SN1, SN2, Markovnikov)
  if (
    qLower.includes('sn1') || qLower.includes('sn2') ||
    qLower.includes('markovnikov') || qLower.includes('organic') ||
    qLower.includes('reaction mechanism') || qLower.includes('कार्बन')
  ) {
    if (isMarathi) {
      return `सेंद्रिय रसायनशास्त्र - SN1 विरूद्ध SN2 अभिक्रिया यंत्रणा:

१. SN1 (एकआण्विक केंद्रकाकर्षी प्रतिस्थापन - Unimolecular Nucleophilic Substitution):
• पायऱ्या: २ पायऱ्यांची प्रक्रिया (पायरी १: कार्बोधनायन Carbocation तयार होणे - मंद गती, पायरी २: केंद्रकाकर्षी हल्ला).
• अभिक्रिया दर: Rate = k[Alkyl Halide] (फक्त अल्किल हॅलाइडच्या संहतीवर अवलंबून).
• अभिक्रियाशीलता क्रम: 3° > 2° > 1° > मिथाइल हॅलाइड.
• स्टिरिओकेमिस्ट्री: रेसिमायझेशन (Racemization) घडते.

२. SN2 (द्विआण्विक केंद्रकाकर्षी प्रतिस्थापन - Bimolecular Nucleophilic Substitution):
• पायऱ्या: १ पायरीची प्रक्रिया (मध्यस्थ संक्रमण अवस्था Transition State तयार होते).
• अभिक्रिया दर: Rate = k[Alkyl Halide][Nucleophile] (दोन्हींवर अवलंबून).
• अभिक्रियाशीलता क्रम: मिथाइल > 1° > 2° > 3° (कमी स्टिरिक अडथळा आवश्यक).
• स्टिरिओकेमिस्ट्री: वाल्डेन इन्व्हर्जन (Walden Inversion - 100% उलटा विन्यास).

३. मार्कोव्हनिकोव्हचा नियम (Markovnikov's Rule):
असममित अल्कीनवर हायड्रोजन हॅलाइड (HX) ची भर पडताना हॅलोजन घटक (ऋण घटक) हा कमी हायड्रोजन असलेल्या कार्बन अणूवर जोडला जातो.`;
    }
    return `Organic Reaction Mechanisms - SN1 vs SN2 Comparison:

1. SN1 Mechanism (Unimolecular Nucleophilic Substitution):
• Step 1: Slow ionization forming a planar carbocation intermediate (Rate Determining Step).
• Step 2: Rapid nucleophilic attack from either side.
• Kinetics: First-order, Rate = k[R-X].
• Substrate Reactivity: Tertiary (3°) > Secondary (2°) > Primary (1°) > Methyl (governed by carbocation stability: hyperconjugation & inductive effect).
• Stereochemistry: Partial or complete racemization (retention + inversion).
• Preferred Solvents: Polar protic (e.g., H₂O, EtOH).

2. SN2 Mechanism (Bimolecular Nucleophilic Substitution):
• Concerted single-step mechanism passing through a pentacoordinate transition state.
• Backside attack by strong nucleophile with simultaneous departure of leaving group.
• Kinetics: Second-order, Rate = k[R-X][Nu⁻].
• Substrate Reactivity: Methyl > Primary (1°) > Secondary (2°) > Tertiary (3°) (governed by steric hindrance).
• Stereochemistry: 100% Walden inversion of configuration.
• Preferred Solvents: Polar aprotic (e.g., Acetone, DMSO, DMF).

3. Markovnikov's Rule:
During the electrophilic addition of an unsymmetrical reagent (HX) to an unsymmetrical alkene, the negative part (X⁻) attaches to the double-bonded carbon bearing fewer hydrogen atoms (forming the more stable carbocation).`;
  }

  // 10. Mathematics - Calculus & Derivatives (अवकलन व समाकलन)
  if (
    qLower.includes('calculus') || qLower.includes('derivative') ||
    qLower.includes('integration') || qLower.includes('अवकलन') ||
    qLower.includes('समाकलन') || qLower.includes('matrix') || qLower.includes('मॅट्रिक्स')
  ) {
    if (isMarathi) {
      return `गणित - अवकलन आणि समाकलन (Calculus Fundamentals):

१. महत्त्वाचे अवकलन नियम (Differentiation Rules):
• Power Rule: d/dx(xⁿ) = n·xⁿ⁻¹
• Product Rule (गुणाकार नियम): d/dx[u·v] = u(dv/dx) + v(du/dx)
• Quotient Rule (भागाकार नियम): d/dx[u/v] = [v(du/dx) - u(dv/dx)] / v²
• Chain Rule (साखळी नियम): dy/dx = (dy/du) × (du/dx)
• त्रिकोणमितीय डेरिव्हेटिव्ह:
  - d/dx(sin x) = cos x
  - d/dx(cos x) = -sin x
  - d/dx(tan x) = sec² x
  - d/dx(eˣ) = eˣ,  d/dx(ln x) = 1/x

२. महत्त्वाचे समाकलन नियम (Integration Rules):
• ∫ xⁿ dx = (xⁿ⁺¹)/(n + 1) + C  (for n ≠ -1)
• ∫ (1/x) dx = ln|x| + C
• ∫ eˣ dx = eˣ + C
• खंडशः समाकलन (Integration by Parts - LIATE Rule):
  ∫ u·v dx = u ∫ v dx - ∫ [ (du/dx) ∫ v dx ] dx
  (L: Logarithmic, I: Inverse Trig, A: Algebraic, T: Trigonometric, E: Exponential).

३. मॅट्रिक्स आणि निश्चयक (Matrices & Determinants):
• 2×2 Determinant: |[a, b; c, d]| = ad - bc.
• Invertible अट: Det(A) ≠ 0 (Non-singular matrix).`;
    }
    return `Calculus & Higher Mathematics - Definitive Rules:

1. Essential Differentiation Rules:
• Power Rule: d/dx(xⁿ) = n·xⁿ⁻¹
• Product Rule: d/dx[u·v] = u(dv/dx) + v(du/dx)
• Quotient Rule: d/dx[u/v] = [v(du/dx) - u(dv/dx)] / v²
• Chain Rule: (dy/dx) = (dy/du) · (du/dx)
• Exponential & Log: d/dx(eˣ) = eˣ, d/dx(ln x) = 1/x, d/dx(aˣ) = aˣ ln(a)
• Trigonometric derivatives:
  - d/dx(sin x) = cos x,  d/dx(cos x) = -sin x
  - d/dx(tan x) = sec² x, d/dx(cot x) = -cosec² x
  - d/dx(sec x) = sec x tan x, d/dx(cosec x) = -cosec x cot x

2. Standard Integrals:
• ∫ xⁿ dx = (xⁿ⁺¹)/(n + 1) + C  (n ≠ -1)
• ∫ (1/x) dx = ln|x| + C
• ∫ e^(ax) dx = (1/a) e^(ax) + C
• Integration by Parts (LIATE priority for choosing 'u'):
  ∫ u·v dx = u ∫ v dx - ∫ [ u' (∫ v dx) ] dx
  (Where priority follows: Logarithmic → Inverse Trig → Algebraic → Trigonometric → Exponential).

3. Matrix & Linear Algebra Essentials:
• Determinant of 2×2 matrix: |A| = a·d - b·c.
• Matrix Inverse: A⁻¹ = (1/|A|) · Adj(A), valid if |A| ≠ 0.
• Characteristic Equation for Eigenvalues: det(A - λI) = 0.`;
  }

  // 11. Computer Science & Programming
  if (
    qLower.includes('computer') || qLower.includes('programming') ||
    qLower.includes('oop') || qLower.includes('data structure') ||
    qLower.includes('python') || qLower.includes('java') || qLower.includes('संगणक')
  ) {
    if (isMarathi) {
      return `संगणकशास्त्र (Computer Science) - OOP आणि डेटा स्ट्रक्चर्स:

१. वस्तुनिष्ठ आज्ञावली (Object-Oriented Programming - OOP):
• Class & Object: क्लास हा ब्लू-प्रिंट असतो आणि ऑब्जेक्ट त्याचे प्रत्यक्ष रूप असते.
• Encapsulation (संपुटीकरण): डेटा आणि मेथड्स एकाच युनिटमध्ये एकत्र बांधून सुरक्षित ठेवणे.
• Inheritance (वारसा): जुन्या क्लासचे (Parent) गुणधर्म नवीन क्लासमध्ये (Child) वापरणे (Code Reusability).
• Polymorphism (बहुरूपता): एकाच नावाचे फंक्शन वेगवेगळ्या प्रकारे काम करणे (Overloading & Overriding).
• Abstraction (अमूर्तीकरण): अंतर्गत गुंतागुंत लपवून फक्त आवश्यक माहिती वापरकर्त्याला दाखवणे.

२. प्राथमिक डेटा स्ट्रक्चर्स (Data Structures):
• Array: एकाच प्रकारचा डेटा क्रमाने साठवणारा स्थिर समूह.
• Stack: LIFO (Last In First Out) तत्त्व - उदा. प्लेट्सचा ढीग (Push, Pop).
• Queue: FIFO (First In First Out) तत्त्व - उदा. तिकीट खिडकीवरील रांग (Enqueue, Dequeue).
• Linked List: नोड्सची साखळी, जिथे प्रत्येक नोडमध्ये डेटा आणि पुढील नोडचा पत्ता असतो.`;
    }
    return `Computer Science & Object-Oriented Principles:

1. Four Pillars of Object-Oriented Programming (OOP):
• Encapsulation: Bundling data (attributes) and methods that operate on that data into a single class, restricting direct access via access modifiers (private, protected, public).
• Abstraction: Hiding implementation details and revealing only the clean interface to external components (e.g., abstract classes and interfaces).
• Inheritance: Mechanism where a child class derives fields and methods from a parent class, enabling code reuse and hierarchical classification.
• Polymorphism: Ability of a message or function to be processed in more than one form (compile-time method overloading vs runtime method overriding).

2. Core Data Structures:
• Array: Contiguous memory allocation with constant O(1) random access by index.
• Stack: Linear structure adhering to LIFO (Last-In, First-Out). Fundamental operations: push, pop, peek (O(1)).
• Queue: Linear structure following FIFO (First-In, First-Out). Fundamental operations: enqueue, dequeue (O(1)).
• Linked List: Dynamic linear collection of nodes containing data and reference pointers; offers efficient O(1) insertion/deletion once position is known.`;
  }

  // 12. Exam Preparation & Study Advice
  if (
    qLower.includes('exam') || qLower.includes('अभ्यास') ||
    qLower.includes('तयारी') || qLower.includes('study') ||
    qLower.includes('marks') || qLower.includes('score') || qLower.includes('tips')
  ) {
    if (isMarathi) {
      return `B.Sc पदवी परीक्षेसाठी यशस्वी अभ्यास सूत्रे (Top Exam Strategies):

१. मागील वर्षांच्या प्रश्नपत्रिका (PYQ Analysis):
विद्यापीठाच्या (PAHSU) मागील ३-५ वर्षांच्या प्रश्नपत्रिका तपासा. वारंवार विचारले जाणारे सिद्धांत, डेरिवेशन आणि व्याख्या ओळखा.

२. डायग्राम्स आणि आकृत्यांचा नियमित सराव:
सायन्सच्या पेपर्समध्ये (Botany, Zoology, Physics, Chemistry) आकृत्यांना ३० ते ४०% गुण असतात. दररोज पेन्सिलने अचूक नामनिर्देशित आकृत्या काढण्याचा सराव करा.

३. फॉर्म्युला आणि रिएक्शन्स शीट:
गणित, फिजिकल केमिस्ट्री आणि फिजिक्सच्या सर्व सूत्रांची एक स्वतंत्र वही तयार करा आणि रोज सकाळी १५ मिनिटे उजळणी करा.

४. पेपर सादरीकरण (Paper Presentation):
• उत्तरे परिच्छेदात न लिहिता ठळक मुद्दे (Bullet Points) आणि उपशीर्षके (Sub-headings) देऊन लिहा.
• महत्त्वाचे शब्द किंवा अंतिम उत्तराला बॉक्स करा.
• ५ मार्कांच्या प्रश्नासाठी १.५ पाने व १० मार्कांच्या प्रश्नासाठी ३ पाने प्रमाणबद्ध उत्तर लिहा.`;
    }
    return `High-Impact B.Sc Examination Preparation Strategy:

1. Previous Year Question (PYQ) Mastery:
Analyze Solapur University question papers from the past 4 years. Identify recurring 10-mark long-answer derivations and frequently tested short concepts.

2. Diagrammatic Precision:
In science examinations (Botany, Zoology, Physics), labeled diagrams carry 35-40% of the allocated marks. Always use a sharp pencil, label horizontally, and cite magnification/figures clearly.

3. Formula & Mechanism Mastery:
Maintain a dedicated index of governing equations, physical constants, SI units, and organic reaction conditions. Review this daily.

4. Strategic Exam Presentation:
• Structure long answers logically: Statement/Definition → Governing Law/Equation → Mathematical Derivation / Steps → Labeled Schematic Diagram → Real-world Applications.
• Underline or box the final numeric result and state SI units explicitly to prevent loss of easy marks.`;
  }

  // 13. Document-specific Summarize query
  if (
    qLower.includes('summar') || qLower.includes('overview') ||
    qLower.includes('सारांश') || qLower.includes('सविस्तर')
  ) {
    const docName = docTitle || 'B.Sc General Science Curriculum';
    if (isMarathi) {
      return `अभ्यासक्रम दस्तऐवज सारांश [दस्तऐवज: ${docName}]:

• मुख्य उद्दिष्ट: बी.एस्सी. अभ्यासक्रमातील मूलभूत वैज्ञानिक सिद्धांत, गणितीय मॉडेल्स आणि प्रायोगिक पद्धतींचे परिपूर्ण आकलन.
• अभ्यास पद्धती: व्याख्या, कार्यपद्धती, सूत्रे आणि आकृत्या यांची पद्धतशीर मांडणी करणे.
• परीक्षेतील महत्त्व: दीर्घोत्तरी प्रश्न, लघुत्तरी संकल्पना आणि प्रॅक्टिकल व्हिवासाठी हा भाग अत्यंत महत्त्वाचा आहे.

तुम्हाला या दस्तऐवजातील किंवा इतर कोणत्याही विषयातील कोणताही विशिष्ट प्रश्न सोडवून हवा असल्यास थेट विचारा!`;
    }
    return `Academic Summary for [Document: ${docName}]:

• Core Focus: Systematic coverage of foundational scientific principles, theoretical derivations, and experimental methodologies prescribed in the B.Sc curriculum.
• Learning Methodology: Focus on master definitions, core derivations, annotated schematics, and numerical application problems.
• Examination Repercussions: High mark-weightage across both university written theory papers and practical viva evaluations.

You can also ask ANY question outside this document across Physics, Chemistry, Maths, Biology, Computer Science, or general college queries!`;
  }

  // 14. Universal Detailed Academic Fallback
  if (isMarathi) {
    return `प्रश्न: "${question}" चे शैक्षणिक स्पष्टीकरण:

१. मूलभूत संकल्पना (Core Concept):
हा विषय विज्ञान शाखेच्या अभ्यासक्रमातील एक महत्त्वपूर्ण घटक आहे. या संकल्पनेमध्ये प्राथमिक तत्त्वे आणि त्यांचे शास्त्रीय नियम स्पष्ट केले जातात.

२. शास्त्रीय कार्यपद्धती आणि पायऱ्या (Working Mechanism):
• या प्रक्रियेमध्ये किंवा समीकरणात संबंधित घटकांची योग्य मांडणी करणे आवश्यक असते.
• शास्त्रीय नियमानुसार गृहीतके (Assumptions) आणि अटी विचारात घेतल्या जातात.
• योग्य एकके (SI Units) आणि चिन्हे वापरून उत्तर स्पष्ट केले जाते.

३. दैनंदिन उपयोग व महत्त्व (Applications):
• विज्ञानाच्या आधुनिक संशोधन, उद्योग आणि तंत्रज्ञानामध्ये याचा प्रत्यक्ष वापर होतो.
• पदवी स्तरावर यावर आधारित विश्लेषणात्मक आणि प्रायोगिक प्रश्न विचारले जातात.

४. परीक्षेतील सादरीकरण टीप:
परीक्षेत उत्तर लिहिताना आधी व्याख्या, नंतर मुख्य मुद्दे, आवश्यक आकृती किंवा सूत्र आणि शेवटी निष्कर्ष अशा ४ टप्प्यांत उत्तर लिहा.`;
  }

  return `Academic Explanation for: "${question}"

1. Fundamental Concept & Definition:
This topic represents an essential concept in academic sciences. It establishes the governing laws, observational definitions, and theoretical framework necessary for solving both qualitative and quantitative problems.

2. Underlying Principles & Systematic Analysis:
• Core Mechanism: Governed by established physical, chemical, or mathematical laws with specific boundary conditions.
• Structural Relationship: Interlinks theoretical definitions with observable experimental behavior and governing formulas.
• Parameters: Always ensure proper identification of independent variables, dependent variables, and SI units.

3. Applications & Significance:
• Widely utilized in experimental setups, computational modeling, and applied industrial sciences.
• Essential for high-scoring university theory questions and practical viva examinations.

4. Examination Tip:
When answering in university exams, structure your response with: (a) Clear Definition, (b) Principle/Formula, (c) Labeled Schematic, and (d) Practical Significance for maximum marks.`;
}
