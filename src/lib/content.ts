import type { BadgeDef, PodcastData, TipData } from './types'

/* ---------- Goals ---------- */

export const GOAL_OPTIONS = [
  'Anxiety',
  'Low mood',
  'Public speaking',
  'Stress',
  'Sleep',
  'Just exploring',
] as const

export const GOAL_CATEGORY: Record<string, string[]> = {
  Anxiety: ['anxiety', 'stress'],
  'Low mood': ['mood', 'confidence'],
  'Public speaking': ['speaking', 'confidence'],
  Stress: ['stress', 'anxiety'],
  Sleep: ['sleep'],
  'Just exploring': ['anxiety', 'mood', 'speaking', 'stress', 'sleep', 'confidence'],
}

/* ---------- Category meta ---------- */

export const CATEGORY_META: Record<string, { label: string; emoji: string }> = {
  anxiety: { label: 'Anxiety', emoji: '🌊' },
  mood: { label: 'Low Mood', emoji: '🌧️' },
  speaking: { label: 'Public Speaking', emoji: '🎤' },
  stress: { label: 'Stress', emoji: '🌪️' },
  sleep: { label: 'Sleep', emoji: '🌙' },
  confidence: { label: 'Confidence', emoji: '💪' },
  feelings: { label: 'Feelings', emoji: '💗' },
  brave: { label: 'Brave', emoji: '🦁' },
  calm: { label: 'Calm', emoji: '🕊️' },
  kids: { label: 'Kids', emoji: '🧸' },
}

/* ---------- Tips ---------- */

type TipSeed = Omit<TipData, 'id'>

export const TIPS_SEED: TipSeed[] = [
  // ---- Anxiety (adult) ----
  {
    slug: 'box-breathing',
    title: 'Box Breathing',
    category: 'anxiety',
    audience: 'adult',
    emoji: '🎁',
    summary:
      'A simple square breathing pattern used by athletes and first responders to steady the nervous system.',
    steps: [
      'Sit tall and let your shoulders drop.',
      'Breathe in through your nose for 4 counts.',
      'Hold gently for 4 counts.',
      'Breathe out slowly for 4 counts.',
      'Hold again for 4 — that is one full box. Repeat 4 times.',
    ],
    minutes: 2,
    featured: false,
  },
  {
    slug: 'name-it-to-tame-it',
    title: 'Name It to Tame It',
    category: 'anxiety',
    audience: 'adult',
    emoji: '🏷️',
    summary:
      'Naming an emotion with precise words measurably lowers its intensity in the brain.',
    steps: [
      'Pause and ask: what am I feeling right now?',
      'Find a precise word — not just bad, but overwhelmed, lonely, nervous.',
      'Say it out loud or write it: I notice I am feeling…',
      'Ask the feeling: what do you need from me right now?',
      'Take one small action based on the answer.',
    ],
    minutes: 3,
    featured: false,
  },
  {
    slug: 'worry-window',
    title: 'Worry Window',
    category: 'anxiety',
    audience: 'adult',
    emoji: '🪟',
    summary:
      'Contain worry to a scheduled 10-minute window so it stops leaking into your whole day.',
    steps: [
      'Pick a daily 10-minute worry window (never before bed).',
      'When a worry shows up, jot it on a list and postpone it.',
      'During the window, review the list and worry on purpose.',
      'For each item ask: is this in my control?',
      'If yes — note one action. If no — cross it out and let it go.',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'cold-water-reset',
    title: 'Cold Water Reset',
    category: 'anxiety',
    audience: 'adult',
    emoji: '🧊',
    summary:
      'Activating the mammalian dive reflex rapidly slows a racing heart and resets panic.',
    steps: [
      'Fill a bowl with cold water or grab a cold pack.',
      'Take a deep breath and hold it.',
      'Press the cold gently to your face — eyes and cheeks — for 15–30 seconds.',
      'Breathe out slowly and notice your pulse settling.',
      'Repeat once if needed, then rest.',
    ],
    minutes: 2,
    featured: false,
  },
  // ---- Low mood (adult) ----
  {
    slug: 'activation-ladder',
    title: 'Activation Ladder',
    category: 'mood',
    audience: 'adult',
    emoji: '🪜',
    summary:
      'When motivation is gone, action comes first and motivation follows. Climb in tiny rungs.',
    steps: [
      'Pick one thing that used to bring a little life — music, a walk, a friend.',
      'Break it into the smallest possible step (put on shoes).',
      'Do only that first step today, and celebrate it.',
      'Tomorrow, take the next rung. No rushing.',
      'Track your mood before and after — see the proof it helps.',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'five-minute-rule',
    title: 'The 5-Minute Rule',
    category: 'mood',
    audience: 'adult',
    emoji: '⏱️',
    summary:
      'Commit to just five minutes of a task. Starting is the hardest part — you may stop after.',
    steps: [
      'Choose the task you keep avoiding.',
      'Set a timer for exactly 5 minutes.',
      'Work on it with full focus — messy counts.',
      'When the timer rings, you may stop guilt-free.',
      'Most days you will keep going — but you never have to.',
    ],
    minutes: 5,
    featured: false,
  },
  {
    slug: 'sunlight-first',
    title: 'Sunlight First',
    category: 'mood',
    audience: 'adult',
    emoji: '☀️',
    summary:
      'Morning daylight anchors your body clock and naturally lifts mood chemistry.',
    steps: [
      'Within an hour of waking, get outside if you can.',
      'Spend 5–10 minutes in daylight.',
      'Combine it with a short walk or your morning coffee.',
      'If it is dark, sit by a bright lamp instead.',
      'Notice your energy over 7 days.',
    ],
    minutes: 5,
    featured: false,
  },
  {
    slug: 'tiny-wins',
    title: 'Tiny Wins Journal',
    category: 'mood',
    audience: 'adult',
    emoji: '🏅',
    summary:
      'Low mood makes your brain filter out wins. Re-train it by recording three every day.',
    steps: [
      'Each evening, write 3 things you did today — however small.',
      'Got out of bed, showered, ate lunch — all count.',
      'Note how each one helped you or someone else.',
      'Reread the list when your inner critic gets loud.',
      'Repeat for 7 days and notice the trend.',
    ],
    minutes: 5,
    featured: false,
  },
  {
    slug: 'connect-one',
    title: 'Connect One',
    category: 'mood',
    audience: 'adult',
    emoji: '🤝',
    summary:
      'Connection is powerful medicine — aim for one small real moment, not a party.',
    steps: [
      'Think of one person who feels safe and warm.',
      'Send a low-pressure message: a meme, a memory, a thinking-of-you.',
      'Or simply sit in a café or park among people.',
      'If invited out and energy is low, say yes to 15 minutes.',
      'Quality beats quantity — one real moment counts.',
    ],
    minutes: 5,
    featured: false,
  },
  // ---- Public speaking (adult) ----
  {
    slug: 'power-posture',
    title: 'Power Posture',
    category: 'speaking',
    audience: 'adult',
    emoji: '🧍',
    summary:
      'Two minutes of open, expansive posture shifts your body chemistry toward confidence.',
    steps: [
      'Find a private spot before you speak.',
      'Stand tall, feet apart, hands on hips or stretched wide.',
      'Lift your chin and breathe deeply for 2 minutes.',
      'Walk in holding that shape — even seated, keep an open chest.',
      'If you shrink mid-talk, quietly reset your posture.',
    ],
    minutes: 2,
    featured: false,
  },
  {
    slug: 'rehearse-out-loud',
    title: 'Rehearse Out Loud',
    category: 'speaking',
    audience: 'adult',
    emoji: '🔊',
    summary:
      'Your brain treats rehearsed material as familiar — and familiarity dissolves fear.',
    steps: [
      'Write your first three sentences word for word — openers matter most.',
      'Say them out loud 5 times: in the shower, on a walk, to your mirror.',
      'Run the whole talk aloud once, standing up.',
      'Record it once on your phone and listen while doing chores.',
      'Rehearse the opening one last time right before you go on.',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'audience-friends',
    title: 'Audience as Friends',
    category: 'speaking',
    audience: 'adult',
    emoji: '🫂',
    summary:
      'Reframe the audience from judges into supporters who genuinely want you to win.',
    steps: [
      'List 3 people who believe in you.',
      'Imagine them scattered in the audience, nodding.',
      'Remember: people think about you far less than you fear — and they hope you do well.',
      'Pick 2 friendly faces early and return to them between points.',
      'Smile at the start — it tricks your brain into calm.',
    ],
    minutes: 5,
    featured: false,
  },
  {
    slug: 'pause-practice',
    title: 'The Power of the Pause',
    category: 'speaking',
    audience: 'adult',
    emoji: '⏸️',
    summary:
      'Slow, deliberate pauses make you sound confident and buy your nerves time to settle.',
    steps: [
      'Mark 3 spots in your notes where a pause fits naturally.',
      'Practice pausing a full 2 seconds after key points.',
      'Replace um with a silent breath — pauses read as thoughtful.',
      'Watch a great speaker and count their pauses.',
      'Use a pause right after your opening line.',
    ],
    minutes: 5,
    featured: false,
  },
  {
    slug: 'shrink-the-stage',
    title: 'Shrink the Stage',
    category: 'speaking',
    audience: 'adult',
    emoji: '🔍',
    summary:
      'Fear magnifies the stage. Shrink it back down to a conversation between humans.',
    steps: [
      'Before speaking, look around and find one person who looks kind.',
      'Imagine explaining your topic to just them, over coffee.',
      'Start your talk as if continuing that conversation.',
      'Use we and us — it turns a performance into a shared moment.',
      'Afterward, note what actually went well, not what felt scary.',
    ],
    minutes: 5,
    featured: false,
  },
  // ---- Stress (adult) ----
  {
    slug: 'grounding-54321',
    title: '5-4-3-2-1 Grounding',
    category: 'stress',
    audience: 'adult',
    emoji: '🌍',
    summary:
      'An anchor for overwhelming moments — return to the present through your five senses.',
    steps: [
      'Name 5 things you can see, slowly.',
      'Name 4 things you can physically feel.',
      'Name 3 things you can hear right now.',
      'Name 2 things you can smell — or 2 smells you love.',
      'Name 1 thing you can taste. Take one slow breath. You are here.',
    ],
    minutes: 5,
    featured: true,
  },
  {
    slug: 'shoulder-release',
    title: 'Shoulder Release Roll',
    category: 'stress',
    audience: 'adult',
    emoji: '🌊',
    summary: 'Stress pools in the neck and shoulders — three minutes of rolling melts it.',
    steps: [
      'Sit comfortably, hands resting in your lap.',
      'Inhale and lift your shoulders toward your ears.',
      'Hold 2 seconds, exhale and let them drop with a sigh.',
      'Roll them slowly backwards 5 times, then forwards 5 times.',
      'Tilt your right ear to your right shoulder, then left — 15 seconds each.',
    ],
    minutes: 3,
    featured: false,
  },
  {
    slug: 'brain-dump',
    title: 'Brain Dump',
    category: 'stress',
    audience: 'adult',
    emoji: '🧠',
    summary:
      'Empty a full mental cache onto paper — a 10-minute unloading for an overloaded head.',
    steps: [
      'Set a 10-minute timer.',
      'Write everything on your mind — tasks, worries, ideas. No order, no editing.',
      'Group the list: Do / Decide / Delete / Defer.',
      'Choose just ONE Do item for the next hour.',
      'Keep the paper — a dumped mind is a lighter mind.',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'walk-it-out',
    title: 'Walk It Out',
    category: 'stress',
    audience: 'adult',
    emoji: '🚶',
    summary:
      'Rhythmic walking plus daylight is one of the fastest natural stress relievers.',
    steps: [
      'Step outside with no destination in mind.',
      'Set a relaxed pace — let your arms swing freely.',
      'Match breath to steps: in for 4 steps, out for 4.',
      'Name 3 things you notice on the way — trees, colors, sounds.',
      'Walk 10–15 minutes. Return lighter.',
    ],
    minutes: 15,
    featured: false,
  },
  // ---- Sleep (adult) ----
  {
    slug: 'screen-sunset',
    title: 'Screen Sunset',
    category: 'sleep',
    audience: 'adult',
    emoji: '🌇',
    summary:
      'Screens delay melatonin. Give your brain a 30-minute analog runway into sleep.',
    steps: [
      'Set your screens to sunset 30 minutes before bed.',
      'Charge your phone across the room, not at your pillow.',
      'Swap scrolling for paper: a book, journal, or tomorrow to-do list.',
      'Dim the lights to signal night to your brain.',
      'Try it for 3 nights and compare how you fall asleep.',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'wind-down-ritual',
    title: 'Wind-Down Ritual',
    category: 'sleep',
    audience: 'adult',
    emoji: '🛁',
    summary:
      'A repeatable 15-minute sequence trains your brain to expect sleep.',
    steps: [
      'Choose 3 calming actions: warm shower, herbal tea, light stretching.',
      'Do them in the same order every night.',
      'Keep lights low and your voice soft — even to yourself.',
      'End with the same closing cue: a phrase, a journal line, or a breath.',
      'Consistency matters more than the specific actions.',
    ],
    minutes: 15,
    featured: false,
  },
  {
    slug: 'body-scan',
    title: 'Body Scan for Sleep',
    category: 'sleep',
    audience: 'adult',
    emoji: '🧘',
    summary:
      'A slow head-to-toe release that gives a busy mind a soft job to do.',
    steps: [
      'Lie down and close your eyes.',
      'Bring attention to your toes — let them go completely heavy.',
      'Move slowly upward: feet, calves, knees, thighs.',
      'At each area, imagine warm honey loosening it.',
      'Reach your face last: unclench the jaw, smooth the brow. Drift.',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'worry-parking',
    title: 'Worry Parking Lot',
    category: 'sleep',
    audience: 'adult',
    emoji: '🅿️',
    summary:
      "Park tomorrow's worries on paper tonight — they keep better than you would think.",
    steps: [
      'Keep a notepad by your bed.',
      'Write each worry as one specific sentence.',
      'Next to it, write the very next action — or decide tomorrow.',
      'Close the notebook. The worries are parked, not lost.',
      'If one returns, remind yourself: it is parked until morning.',
    ],
    minutes: 5,
    featured: false,
  },
  // ---- Confidence (adult) ----
  {
    slug: 'evidence-log',
    title: 'Evidence Log',
    category: 'confidence',
    audience: 'adult',
    emoji: '📒',
    summary: 'Confidence is built on proof. Collect yours daily, like a detective.',
    steps: [
      'Each day write down 1 thing you handled well.',
      'Include tiny things — a kind email, a hard conversation started.',
      'Note what it says about you: I follow through.',
      'Before a scary moment, reread your last 7 entries.',
      'Watch the evidence pile grow into self-trust.',
    ],
    minutes: 5,
    featured: false,
  },
  {
    slug: 'kind-voice-swap',
    title: 'Kind Voice Swap',
    category: 'confidence',
    audience: 'adult',
    emoji: '💬',
    summary:
      'You would never talk to a friend the way your inner critic talks to you. Swap the voice.',
    steps: [
      'Catch one self-critical sentence today.',
      'Write it down exactly.',
      "Rewrite it as you would speak to a dear friend in the same situation.",
      'Say the kind version out loud twice.',
      'Repeat daily — the swap gets faster each week.',
    ],
    minutes: 3,
    featured: false,
  },
  {
    slug: 'comfort-zone-ladder',
    title: 'Comfort Zone Ladder',
    category: 'confidence',
    audience: 'adult',
    emoji: '🪜',
    summary: 'Courage grows in small doses. Build a ladder of tiny brave acts.',
    steps: [
      'Pick a fear — for example, speaking up.',
      'Write 5 steps from easiest to hardest.',
      'Do rung 1 this week. Notice that you survive.',
      'Repeat each rung until it feels boring before climbing.',
      'Climb slowly — boring is the goal.',
    ],
    minutes: 10,
    featured: false,
  },
  // ---- Kids ----
  {
    slug: 'kids-balloon-breath',
    title: 'Balloon Breathing',
    category: 'feelings',
    audience: 'kid',
    emoji: '🎈',
    summary: 'Blow up your invisible balloon to make fluttery feelings float away!',
    steps: [
      'Sit tall like a proud superhero.',
      'Breathe in slowly and imagine your balloon growing BIG.',
      'Hold it… one, two, three!',
      'Breathe out slowly — shhhhh — let the balloon float away.',
      'Do it three more times!',
    ],
    minutes: 2,
    featured: true,
  },
  {
    slug: 'kids-candle-blows',
    title: 'Blow the Candles',
    category: 'calm',
    audience: 'kid',
    emoji: '🕯️',
    summary: 'Pretend to blow out birthday candles to calm your body fast.',
    steps: [
      'Hold up 5 fingers — these are your candles.',
      'Take a big breath and blow out one candle! Fold a finger down.',
      'Keep blowing until all 5 candles are out.',
      'Wait… they relit themselves! Blow them all out again.',
      'Now your body is calm like a sleeping cat.',
    ],
    minutes: 2,
    featured: false,
  },
  {
    slug: 'kids-worry-monster',
    title: 'Feed the Worry Monster',
    category: 'feelings',
    audience: 'kid',
    emoji: '👾',
    summary: 'Draw your worry and feed it to the monster box — it gobbles worries up!',
    steps: [
      'Draw or write your worry on paper.',
      'Tell the worry: you are too big to carry!',
      'Fold the paper and put it in your monster box.',
      'Say bye-bye — the monster will handle it now.',
      'Check tomorrow: did the worry shrink?',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'kids-brave-ladder',
    title: 'Brave Ladder',
    category: 'brave',
    audience: 'kid',
    emoji: '🪜',
    summary: 'Small steps make big brave. Climb your ladder one rung at a time!',
    steps: [
      'Pick something that feels scary, like raising your hand in class.',
      'Write 3 steps: tiny, medium, and big-brave.',
      'Do the tiny step first — high five yourself!',
      'Try the medium step next time.',
      'Soon the big-brave step will feel easy!',
    ],
    minutes: 10,
    featured: false,
  },
  {
    slug: 'kids-feelings-weather',
    title: 'Feelings Weather Report',
    category: 'feelings',
    audience: 'kid',
    emoji: '🌦️',
    summary: 'Is your inside world sunny, cloudy or stormy? Report it like a weather star!',
    steps: [
      'Put your hand on your heart.',
      'Ask: what is my inside weather today?',
      'Say it out loud: today I feel… cloudy with some angry thunder!',
      'All weather is okay — storms always pass.',
      'Tell a grown-up your report today.',
    ],
    minutes: 3,
    featured: false,
  },
  {
    slug: 'kids-superhero-pose',
    title: 'Superhero Pose',
    category: 'brave',
    audience: 'kid',
    emoji: '🦸',
    summary: 'Stand like a superhero for 2 minutes to feel strong inside.',
    steps: [
      'Stand tall with feet wide like a star.',
      'Hands on hips, chin up, big smile.',
      'Breathe like a dragon: deep breath in… whoosh out.',
      'Hold your pose for a slow count to 20.',
      'Go be amazing!',
    ],
    minutes: 2,
    featured: false,
  },
  {
    slug: 'kids-glitter-jar',
    title: 'Glitter Jar Mind',
    category: 'calm',
    audience: 'kid',
    emoji: '✨',
    summary: 'Shake your imaginary glitter jar and watch busy thoughts settle.',
    steps: [
      'Imagine a jar full of swirling glitter — that is your busy mind!',
      'Shake it up! Watch the sparkles dance.',
      'Now hold it very still…',
      'Breathe slowly as the glitter settles down.',
      'When the glitter rests, your mind rests too.',
    ],
    minutes: 5,
    featured: false,
  },
  {
    slug: 'kids-counting-hugs',
    title: 'Counting Hugs',
    category: 'feelings',
    audience: 'kid',
    emoji: '🤗',
    summary: 'A cozy ritual that fills your heart with warm fuzzies.',
    steps: [
      'Think of 3 people (or pets!) who love you.',
      'Give each one a giant imaginary hug.',
      'Squeeze a pillow with each hug — make it squishy!',
      'Whisper something nice about each one.',
      'Now hug yourself — you deserve one too!',
    ],
    minutes: 3,
    featured: false,
  },
]

/* ---------- Affirmations ---------- */

export const AFFIRMATIONS_ADULT = [
  'I can do hard things, one small step at a time.',
  'My feelings are visitors. I am the sky.',
  'I do not have to be perfect to be worthy.',
  'Anxiety is a wave. I know how to ride it out.',
  'My voice deserves to be heard.',
  'I have survived every difficult day so far.',
  'Rest is productive. I am allowed to pause.',
  'I choose progress over perfection.',
  'Courage is a muscle. Every small try makes it stronger.',
  'I am more than my worst thoughts.',
  'Today, I only need to do the next right thing.',
  'I can be nervous and brave at the same time.',
  'My worth is not my productivity.',
  'Feelings are information, not instructions.',
  'I am learning, and that is enough.',
]

export const AFFIRMATIONS_KID = [
  'You are braver than you feel!',
  'Mistakes help your brain grow!',
  'Your voice matters, always.',
  'You make the world brighter just by being you.',
  'Big feelings are okay — and you are bigger.',
  'Every day you learn something new!',
  'You are a good friend.',
  'It is okay to ask for help. Superheroes do it!',
  'You can do hard things, one try at a time.',
  'You are loved exactly as you are.',
]

/* ---------- Podcasts ---------- */

type PodcastSeed = Omit<PodcastData, 'id'>

export const PODCASTS_SEED: PodcastSeed[] = [
  {
    slug: 'morning-calm',
    title: 'A Calm Morning Start',
    description:
      'A gentle guided start: soft breathing, morning light, and one kind intention for the day.',
    category: 'calm',
    audience: 'adult',
    audioUrl: '/audio/morning-calm.wav',
    coverUrl: '/art/cover-morning.png',
    duration: 66,
  },
  {
    slug: 'unwinding-anxiety',
    title: 'Unwinding Anxiety',
    description:
      'Slow a racing mind with paced breathing, grounding, and a leaf-on-a-stream visualization.',
    category: 'anxiety',
    audience: 'adult',
    audioUrl: '/audio/unwinding-anxiety.wav',
    coverUrl: '/art/cover-anxiety.png',
    duration: 72,
  },
  {
    slug: 'stage-confidence',
    title: 'Confident Before the Stage',
    description:
      'A pre-presentation ritual: posture, breath, and a mental rehearsal that turns nerves into excitement.',
    category: 'confidence',
    audience: 'adult',
    audioUrl: '/audio/stage-confidence.wav',
    coverUrl: '/art/cover-confidence.png',
    duration: 65,
  },
  {
    slug: 'deep-sleep',
    title: 'Deep Sleep Wind-Down',
    description:
      'A slow body scan that melts the day away, breath by breath, into deep rest.',
    category: 'sleep',
    audience: 'adult',
    audioUrl: '/audio/deep-sleep.wav',
    coverUrl: '/art/cover-sleep.png',
    duration: 78,
  },
  {
    slug: 'kids-balloon',
    title: 'Balloon Breathing Adventure',
    description:
      'Blow up your invisible balloon and learn the calm-down superpower of slow breaths!',
    category: 'kids',
    audience: 'kid',
    audioUrl: '/audio/kids-balloon.wav',
    coverUrl: '/art/cover-kids-balloon.png',
    duration: 64,
  },
  {
    slug: 'kids-lion',
    title: 'The Brave Little Lion',
    description:
      'The story of Leo, a cub who was scared to roar — until he learned brave happens one breath at a time.',
    category: 'kids',
    audience: 'kid',
    audioUrl: '/audio/kids-lion.wav',
    coverUrl: '/art/cover-kids-lion.png',
    duration: 78,
  },
  {
    slug: 'kids-stars',
    title: 'Counting Sleepy Stars',
    description:
      'A cozy cloud-ride through the night sky, counting stars until little eyes get heavy.',
    category: 'kids',
    audience: 'kid',
    audioUrl: '/audio/kids-stars.wav',
    coverUrl: '/art/cover-kids-stars.png',
    duration: 70,
  },
]

/* ---------- Badges ---------- */

export const BADGES: BadgeDef[] = [
  { id: 'first-breath', emoji: '🎈', title: 'Balloon Captain', hint: 'Finish a balloon breathing game' },
  { id: 'breathing', emoji: '🌬️', title: 'Breath Master', hint: 'Complete the 4-7-8 breathing exercise' },
  { id: 'grounding', emoji: '🌍', title: 'Grounded Explorer', hint: 'Finish a 5-4-3-2-1 grounding walk' },
  { id: 'tool-user', emoji: '🧰', title: 'Tool Collector', hint: 'Complete any calm tool' },
  { id: 'mood-buddy', emoji: '📅', title: 'Mood Buddy', hint: 'Check in with your mood' },
  { id: 'story-time', emoji: '🎧', title: 'Story Listener', hint: 'Play a podcast episode' },
  { id: 'brave-talk', emoji: '💬', title: 'Brave Talker', hint: 'Have a chat with your companion' },
  { id: 'guide-friend', emoji: '🧭', title: "Navi's Friend", hint: 'Ask Navi for a suggestion' },
]

/* ---------- Companion identity ---------- */

export const COMPANION = {
  adult: { name: 'Sage', tagline: 'Your face-to-face wellness companion', voice: 'tongtong' },
  kid: { name: 'Buddy', tagline: 'Your friendly feelings coach', voice: 'chuichui' },
}

export const MOOD_FACES = [
  { score: 1, emoji: '😖', label: 'Really hard', color: 'bg-rose-400' },
  { score: 2, emoji: '😕', label: 'Low', color: 'bg-orange-400' },
  { score: 3, emoji: '😐', label: 'Okay-ish', color: 'bg-amber-400' },
  { score: 4, emoji: '🙂', label: 'Good', color: 'bg-lime-500' },
  { score: 5, emoji: '😄', label: 'Great', color: 'bg-emerald-500' },
]
