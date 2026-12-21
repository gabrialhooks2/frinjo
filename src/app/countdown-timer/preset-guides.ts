/**
 * Per-preset guide content for the countdown timer pages. Each duration has
 * its own uses, a suggested routine and a practical tip, so the 11 preset
 * pages are genuinely different documents rather than one template with the
 * number swapped.
 */
export interface PresetGuide {
  bestFor: string[];
  routineTitle: string;
  routine: string;
  tip: string;
}

export const PRESET_GUIDES: Record<string, PresetGuide> = {
  "1-minute-timer": {
    bestFor: [
      "A one-minute plank or wall-sit — long enough to burn, short enough to repeat for sets.",
      "The one-minute rule for tidying: clear one surface before the alarm, no more.",
      "Breathing resets between meetings — box breathing fits four slow cycles into a minute.",
      "Kids' transitions: 'one minute to finish and come to dinner' works because it is visible and fair.",
    ],
    routineTitle: "The one-minute reset routine",
    routine:
      "Stand up, set the timer, and spend the minute on exactly one thing: stretch your neck and shoulders, drink a glass of water, or clear your desk surface. When it rings, sit back down and start the next task immediately. The power of one minute is that it is too short to negotiate with — you never talk yourself out of it, so the reset actually happens, several times a day.",
    tip: "Bookmark this page. A one-minute timer you can open in one click gets used; one you have to set up does not.",
  },
  "2-minute-timer": {
    bestFor: [
      "Toothbrushing — two minutes is the dentist-recommended time, and most people stop at 45 seconds without a timer.",
      "The two-minute rule from productivity practice: if a task takes under two minutes, do it now instead of listing it.",
      "Microwave and kettle waits, steeping a quick cup of tea, or warming up before a workout.",
      "Speed-reading drills and typing tests, where two minutes gives a clean words-per-minute sample.",
    ],
    routineTitle: "Clear your inbox with two-minute tasks",
    routine:
      "Work through your inbox or task list and start this timer for each item. Anything you can finish before it rings — a one-line reply, filing a document, confirming a meeting — gets done on the spot. Anything still unfinished at the alarm is a real task: schedule it properly instead of letting it sit. Most people clear half their list this way, because most items were never as big as they looked.",
    tip: "For toothbrushing, divide the two minutes into four 30-second quarters — one per section of your mouth — so no area gets skipped.",
  },
  "3-minute-timer": {
    bestFor: [
      "Soft-boiled eggs: three minutes in simmering water gives a runny yolk and just-set white.",
      "Steeping green or white tea, which turns bitter if left much past three minutes.",
      "Presentation drills — the classic 'explain it in three minutes' test of whether you understand your own pitch.",
      "A quick posture and eye break: look at something far away, roll your shoulders, reset.",
    ],
    routineTitle: "The three-minute pitch drill",
    routine:
      "Set the timer and explain your project, product or idea out loud as if to a stranger. If you finish with time to spare, your pitch is tight. If the alarm catches you mid-sentence, you are carrying detail the listener does not need — cut examples first, then background, until the core fits comfortably. Repeat until you can land the ending before the ring; that version is the one to use on people.",
    tip: "For eggs, start timing when the water returns to a simmer after the eggs go in, not when you drop them in.",
  },
  "5-minute-timer": {
    bestFor: [
      "French-press coffee: four to five minutes of steeping before you press, for full flavour without bitterness.",
      "Face masks, hair treatments and other timed skincare that should not sit longer than directed.",
      "The Pomodoro break — five minutes away from the screen after a 25-minute focus block.",
      "Five-minute tidy-ups: one room, one bag for rubbish, everything back in its place before the alarm.",
      "Meditation for beginners — five minutes is long enough to settle, short enough to do daily.",
    ],
    routineTitle: "The five-minute start trick",
    routine:
      "For any task you are avoiding, commit to just five minutes of it with this timer running. Write the first paragraph, open the spreadsheet, put on running shoes and walk. Starting is the hard part; once the timer rings you are allowed to stop — but most of the time momentum carries you past it. The rule only works if stopping is genuinely allowed, so honour the alarm when you need to.",
    tip: "Keep the tab visible during a Pomodoro break — the countdown in the title stops a five-minute break drifting into twenty.",
  },
  "10-minute-timer": {
    bestFor: [
      "Pasta and many grains — ten minutes is the classic al dente window for dried spaghetti and penne.",
      "Study sprints for material you are avoiding: ten focused minutes beats an hour of half-attention.",
      "A complete bodyweight circuit: squats, push-ups, lunges and plank, one minute each, twice through.",
      "Getting-ready races with kids — dressed, teeth, shoes and bag before the alarm.",
      "Power-cleaning one room properly instead of half-cleaning the whole home.",
    ],
    routineTitle: "The ten-minute study sprint",
    routine:
      "Pick one narrow topic — ten vocabulary words, one maths method, one page of notes. Set the timer and work with your phone in another room. When it rings, stop and write down, from memory, everything you just covered. That recall step is where learning actually consolidates. Three sprints with breaks retain more than one unfocused half-hour, and ten minutes is short enough to fit between anything.",
    tip: "For pasta, salt the water, start the timer when the pasta goes in, and taste a minute before the alarm — packets are guidelines, not law.",
  },
  "15-minute-timer": {
    bestFor: [
      "A quarter-hour focus block for email: process, reply, archive — then close the inbox.",
      "Kids' daily reading time, a common school requirement that a visible timer makes painless.",
      "Journaling or morning pages without the pressure of filling a set number of pages.",
      "Baking checks: many biscuits, muffins and roasted vegetables land in the 12–15 minute window.",
      "A proper walk after meals, which fifteen minutes covers at a comfortable pace.",
    ],
    routineTitle: "Inbox zero in fifteen minutes",
    routine:
      "Set the timer and touch each email once: reply if it takes under two minutes, archive if it needs nothing, and convert anything bigger into a calendar block or task with a date. No re-reading, no 'mark as unread' limbo. When the alarm rings, close the inbox even if a few remain — the constraint forces decisions, and a daily fifteen minutes keeps the pile from ever becoming the weekend-ruining kind.",
    tip: "Fifteen minutes is a quarter of an hour — four of these blocks make a focused hour with natural pause points between them.",
  },
  "20-minute-timer": {
    bestFor: [
      "The classic power nap: 20 minutes refreshes without dropping into deep sleep and grogginess.",
      "A single-task work sprint for writing, coding or paperwork that needs real concentration.",
      "Roasting vegetables, baking chicken pieces and other mid-length oven jobs.",
      "A full home workout — warm-up, main set and cool-down fit inside twenty minutes.",
      "Screen-time limits for kids that are long enough to feel fair and short enough to enforce.",
    ],
    routineTitle: "The 20-minute power nap, done right",
    routine:
      "Set this timer before you lie down — that step matters, because an untimed nap drifts past 30 minutes into deep sleep and you wake up worse. Darken the room, put your phone face-down, and do not worry about actually sleeping; quiet rest with eyes closed delivers much of the benefit. When the alarm rings, get up immediately, get daylight or bright light, and give yourself five minutes before judging how you feel.",
    tip: "Nap before 3pm. Later than that and even 20 minutes can steal from tonight's sleep.",
  },
  "25-minute-timer": {
    bestFor: [
      "One full Pomodoro — the original 25-minute single-task focus block, followed by a 5-minute break.",
      "Deep reading: a chapter or a dense report section, phone in another room.",
      "Writing drafts where the goal is words on the page, not editing them.",
      "Baking cakes and casseroles that need an undisturbed stretch in the oven.",
      "Exam practice under timed conditions, one question set per block.",
    ],
    routineTitle: "Running a proper Pomodoro",
    routine:
      "Choose one task and write it down. Start the timer and work on only that — when a distraction pops into your head, note it on paper and return. If the task finishes early, use the remaining minutes to review rather than starting something new. When the alarm rings, take the full five-minute break away from the screen, then decide whether the next Pomodoro continues the same task. Four cycles earn a longer break. The technique works because 25 minutes is short enough to start and long enough to matter.",
    tip: "Track completed Pomodoros with tally marks. Seeing the count grow is surprisingly motivating, and it teaches you how long tasks really take.",
  },
  "30-minute-timer": {
    bestFor: [
      "Half-hour workouts — the standard length for a complete cardio or strength session.",
      "Baking bread, roasting a chicken crown, or simmering sauces that need time to come together.",
      "Deep-work blocks for people who find 25 minutes slightly too short to get into flow.",
      "Screen-time or gaming limits that map to a natural half-hour boundary.",
      "A proper lunch break away from the desk — timed, so it actually happens.",
    ],
    routineTitle: "The half-hour deep-work block",
    routine:
      "Thirty minutes suits work with a slow warm-up: writing, design, analysis, code. Spend the first two minutes reviewing where you left off and deciding the single outcome for the block. Work without checking messages — batch them for afterwards. In the final two minutes, write a note to your future self about the next step; that note is what makes the next block start fast instead of cold.",
    tip: "Two 30-minute blocks with a real break between them beat one 60-minute slog for most knowledge work.",
  },
  "45-minute-timer": {
    bestFor: [
      "A class period or lecture segment — the standard teaching block in many schools and universities.",
      "A full workout with warm-up and cool-down, or a long run at an easy pace.",
      "Long Pomodoros for deep work once 25 minutes starts feeling too short.",
      "Baking larger cakes, roasting joints, and slow-cooked dishes needing a mid-check.",
      "Timed exam sections and interview practice with realistic pressure.",
    ],
    routineTitle: "The 45/15 work rhythm",
    routine:
      "Work for 45 minutes, then take 15 properly off — walk, stretch, make tea, no feeds. The longer block suits tasks that need sustained context, like debugging or drafting, where a 25-minute cutoff lands mid-thought. The longer break matters just as much: it is enough time for your mind to actually release the problem, which is often when the solution surfaces. Two or three of these cycles is a serious morning of work.",
    tip: "At 45 minutes, hydration and posture stop being optional — stand up and move during every break.",
  },
  "60-minute-timer": {
    bestFor: [
      "Exam papers and timed practice tests run under real conditions.",
      "Long bakes, slow roasts and proving dough — an hour is baking's natural unit.",
      "Meetings with a hard stop: a visible countdown keeps discussion honest.",
      "An hour of deliberate practice — instrument, language, drawing — with a clear end.",
      "Laundry, cleaning the whole home, or any chore you want bounded to one hour.",
    ],
    routineTitle: "One hour of deliberate practice",
    routine:
      "Decide the single skill slice for the hour — not 'practise piano' but 'left-hand pattern in bars 9–16, slowly'. Split the hour: ten minutes warming up on something known, forty on the hard slice at a pace where you make few errors, ten playing through for pleasure so the session ends well. An hour with that structure, three times a week, out-progresses daily unfocused noodling — and the timer protects the hour from both under- and over-running.",
    tip: "For meetings, put the countdown where everyone can see it. Groups self-regulate when the remaining time is visible.",
  },
};

/** One specific trap per duration — the limit of each preset, stated plainly. */
export const PRESET_WATCHOUTS: Record<string, string> = {
  "1-minute-timer":
    "One minute is too short for anything with setup cost. If you spend twenty seconds preparing, the timer measures preparation, not the task — pick tasks that start instantly, like a plank or clearing one surface.",
  "2-minute-timer":
    "The two-minute rule fails when 'quick' tasks quietly expand. If the alarm rings and you are mid-reply, the task was never a two-minute task — schedule it properly instead of restarting the timer and pretending.",
  "3-minute-timer":
    "Three minutes is unforgiving for cooking precision: egg size, starting temperature and altitude all shift the result. Treat the timer as a checkpoint to inspect, not a guarantee of doneness.",
  "5-minute-timer":
    "Five-minute breaks drift because they feel too short to matter. Without a visible countdown, a Pomodoro break becomes fifteen minutes of scrolling and the next focus block never starts.",
  "10-minute-timer":
    "Ten minutes is long enough to start deep work and too short to finish it. Use it for sprints with a defined stopping point, or you will spend the last minutes dreading the interruption instead of working.",
  "15-minute-timer":
    "Quarter-hour blocks fragment easily: three of them back-to-back with phone checks between is not forty-five minutes of focus. Protect the boundary — one block, one job, then a real pause.",
  "20-minute-timer":
    "For naps, twenty minutes is a ceiling, not a target. If you regularly sleep through the alarm, you are sleep-deprived, not bad at napping — fix the night, not the timer.",
  "25-minute-timer":
    "Pomodoro breaks are part of the method, not a reward you can skip. Working through breaks feels productive and quietly destroys the fourth cycle; the alarm is for stopping, too.",
  "30-minute-timer":
    "Half-hour blocks invite meeting creep: a 30-minute timer on a call only works if someone owns the agenda. Without one, the countdown just documents how long the drift lasted.",
  "45-minute-timer":
    "At forty-five minutes, posture, eyes and hydration become the limiting factor. A 45/15 rhythm with real movement in the break outperforms back-to-back 45s at a desk.",
  "60-minute-timer":
    "An hour is long enough for attention to fade unnoticed. Split it with internal checkpoints — quarters at 45, 30 and 15 minutes remaining — or the last stretch is usually the least productive.",
};
