export const DIFFICULTY_MODES = {
  EASY: {
    key: 'EASY',
    label: 'Easy',
    durationSec: 15,
    description: '15s timer, friendlier corporate tone, clearer cues.',
    toneNote: 'Mr. Claw is mildly tolerant today.',
  },
  NORMAL: {
    key: 'NORMAL',
    label: 'Normal',
    durationSec: 10,
    description: '10s timer, standard CivicCorp interview.',
    toneNote: 'Standard bureaucratic pressure.',
  },
  HARD: {
    key: 'HARD',
    label: 'Hard',
    durationSec: 7,
    description: '7s timer, sharper corporate scrutiny.',
    toneNote: 'Executive scrutiny. Zero mercy.',
  },
};

export const SUPER_MOVE = {
  name: 'Counter-Question',
  requiredWitty: 2,
  damage: 35,
  spottyLine: 'If CivicCorp is so efficient, why does fixing one pothole require six departments?',
  clawLine: "Wait. I'M supposed to ask the questions!",
};

export const INTERVIEW_QUESTIONS = [
  {
    id: 'q1',
    question: 'Why should CivicCorp hire you instead of a toaster?',
    hardPrefix: 'Executive Audit: ',
    options: [
      { id: 'q1_w', classification: 'WITTY', text: 'A toaster burns bread. I identify burning civic problems.' },
      { id: 'q1_s', classification: 'SAFE', text: 'I have experience in community issue reporting.' },
      { id: 'q1_c', classification: 'CRINGE', text: 'Because my feathers look better in formalwear.' },
    ],
  },
  {
    id: 'q2',
    question: 'Why does NammaFix need an interactive map?',
    hardPrefix: 'GIS Compliance Check: ',
    options: [
      { id: 'q2_w', classification: 'WITTY', text: 'Because potholes refuse to provide their postal addresses.' },
      { id: 'q2_s', classification: 'SAFE', text: 'It helps citizens locate and report neighbourhood issues.' },
      { id: 'q2_c', classification: 'CRINGE', text: 'Maps make the website look expensive.' },
    ],
  },
  {
    id: 'q3',
    question: 'How does NammaFix prioritize civic complaints?',
    hardPrefix: 'SLA Triage Review: ',
    options: [
      { id: 'q3_w', classification: 'WITTY', text: 'Severity, votes and time. Not seventeen approval meetings.' },
      { id: 'q3_s', classification: 'SAFE', text: 'We calculate a weighted priority score.' },
      { id: 'q3_c', classification: 'CRINGE', text: 'We choose whichever pothole looks the saddest.' },
    ],
  },
  {
    id: 'q4',
    question: 'How do you prevent duplicate reports?',
    hardPrefix: 'Data Hygiene Probe: ',
    options: [
      { id: 'q4_w', classification: 'WITTY', text: 'One pothole, one case. Unlike your paperwork.' },
      { id: 'q4_s', classification: 'SAFE', text: 'We compare nearby issues of the same category.' },
      { id: 'q4_c', classification: 'CRINGE', text: 'We politely ask potholes not to appear twice.' },
    ],
  },
  {
    id: 'q5',
    question: 'How do you verify whether a problem has been fixed?',
    hardPrefix: 'Verification Audit: ',
    options: [
      { id: 'q5_w', classification: 'WITTY', text: 'Photographic evidence, not a celebratory PowerPoint.' },
      { id: 'q5_s', classification: 'SAFE', text: 'Authorities provide resolution updates and supporting evidence.' },
      { id: 'q5_c', classification: 'CRINGE', text: 'We close our eyes and hope for the best.' },
    ],
  },
  {
    id: 'q6',
    question: 'Why should citizens trust NammaFix?',
    hardPrefix: 'Public Credibility Stress-Test: ',
    options: [
      { id: 'q6_w', classification: 'WITTY', text: 'Our complaints have tracking IDs, not abandonment issues.' },
      { id: 'q6_s', classification: 'SAFE', text: 'We provide transparent issue tracking and community participation.' },
      { id: 'q6_c', classification: 'CRINGE', text: 'Because owls are legally incapable of lying.' },
    ],
  },
  {
    id: 'q7',
    question: 'Where do you see yourself in five minutes?',
    hardPrefix: 'Velocity Benchmark: ',
    options: [
      { id: 'q7_w', classification: 'WITTY', text: 'Fixing civic issues while your meeting is still loading.' },
      { id: 'q7_s', classification: 'SAFE', text: 'Working on improving the reporting platform.' },
      { id: 'q7_c', classification: 'CRINGE', text: 'Probably taking a nap inside a garbage bin.' },
    ],
  },
  {
    id: 'q8',
    question: 'Why are community upvotes important?',
    hardPrefix: 'Engagement ROI Question: ',
    options: [
      { id: 'q8_w', classification: 'WITTY', text: 'Democracy, but for potholes.' },
      { id: 'q8_s', classification: 'SAFE', text: 'They help identify issues affecting more citizens.' },
      { id: 'q8_c', classification: 'CRINGE', text: 'We wanted potholes to become social media influencers.' },
    ],
  },
  {
    id: 'q9',
    question: 'Can you work under pressure?',
    hardPrefix: 'Stress Resilience Check: ',
    options: [
      { id: 'q9_w', classification: 'WITTY', text: 'Have you seen Bengaluru roads? Pressure is my natural habitat.' },
      { id: 'q9_s', classification: 'SAFE', text: 'I can manage urgent issues using the priority system.' },
      { id: 'q9_c', classification: 'CRINGE', text: 'Only if somebody brings me snacks.' },
    ],
  },
  {
    id: 'q10',
    question: 'What makes NammaFix different from CivicCorp?',
    hardPrefix: 'Competitive Differentiation: ',
    options: [
      { id: 'q10_w', classification: 'WITTY', text: 'We resolve complaints instead of scheduling meetings about complaints.' },
      { id: 'q10_s', classification: 'SAFE', text: 'We combine reporting, community participation and status tracking.' },
      { id: 'q10_c', classification: 'CRINGE', text: 'Our mascot has bigger eyes.' },
    ],
  },
  {
    id: 'q11',
    question: 'Why does NammaFix assign reports to departments?',
    hardPrefix: 'Routing Governance Test: ',
    options: [
      { id: 'q11_w', classification: 'WITTY', text: "A broken streetlight doesn't need to spend three weeks in the water department." },
      { id: 'q11_s', classification: 'SAFE', text: 'Department assignment helps direct issues to the appropriate teams.' },
      { id: 'q11_c', classification: 'CRINGE', text: 'We spin a wheel and hope it lands correctly.' },
    ],
  },
  {
    id: 'q12',
    question: 'What is your greatest achievement?',
    hardPrefix: 'Final Executive Evaluation: ',
    options: [
      { id: 'q12_w', classification: 'WITTY', text: 'Turning angry neighbourhood complaints into trackable civic action.' },
      { id: 'q12_s', classification: 'SAFE', text: 'Creating an accessible platform for reporting infrastructure problems.' },
      { id: 'q12_c', classification: 'CRINGE', text: 'Successfully escaping my own runaway button.' },
    ],
  },
];
