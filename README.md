# Lift Log + Thali Log

Two mobile-first web apps for training and eating well: **Lift Log** tracks workouts with a built-in strength coach, and **Thali Log** tracks Indian meals against a daily protein goal.

Both are plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser and they run.

---

## Lift Log: workout tracker and coach

Log every set and get coaching as you train.

**Logging**
- Pick from 160+ exercises grouped by muscle, or add your own
- Log weight (kg), reps, RPE and notes for every set
- Last session's numbers shown as placeholders, with one-tap "Copy last time"
- Personal records detected live and highlighted in gold
- Routines you can save and start in one tap
- Swap any exercise for one that trains the same muscles

**Coach's next move**
- Reads your workout as you log it: muscles trained, movement patterns (horizontal and vertical push and pull, squat, hinge, isolation, core) and set counts
- Spots redundant exercises and muscles that still need work
- Recommends the next exercise, explains why, and offers an alternative
- Tells you when you've done enough, and takes recent training and recovery into account

**Every exercise includes**
- A recommended sets × reps range and rest time
- A muscle-growth rating (S to D) based on Jeff Nippard's tier lists, plus ab rankings from Jeremy Ethier and Dr. Milo Wolf
- A form guide: setup, steps, breathing, bracing, common mistakes, safety and quick cues
- A front-and-back muscle map showing primary and secondary muscles

**Also**
- Warm-ups that adapt to the day (push, pull, legs, shoulders, arms, glutes, upper, full body)
- Warm-up sets worked out from your working weight for heavy lifts
- Set-by-set feedback: comparison with last time, and weight advice based on RPE and rep range
- A coach report after each workout: what went well, what was missing, progress per exercise, focus for next time
- Weekly direct sets per muscle against target ranges, with a muscle heat map
- Progress charts for heaviest set and estimated 1RM
- Ready-made Push, Pull, Legs, Upper and Lower programs built from top-rated exercises
- Weekly pump photos with a then-vs-now comparison

---

## Thali Log: Indian diet and protein tracker

Log meals in seconds and see whether you hit your protein goal.

- About 145 common Indian foods in home portions: roti, dal, sabzi, paneer, idli and dosa, poha, chilla, sprouts, street food, sweets, fruit, eggs and more
- Log by search or by typing a meal like "3 roti, 1 katori dal, 1 glass milk"
- Daily targets for protein, calories, carbs, fat and fibre, worked out from your weight, height, age, goal and activity
- A protein ring that turns green when you reach your goal
- "What to eat next" suggestions when protein or fibre is short, vegetarian first, with eggs and meat as eating-out options (configurable)
- Repeat yesterday's meal in one tap
- 14-day history with protein-goal streaks and averages

**How targets are calculated**
- Calories: Mifflin–St Jeor estimate of daily burn, adjusted for your goal
- Protein: 1.6 g per kg of body weight by default (1.8 when losing fat), based on Morton et al., 2018 meta-analysis
- Fibre: 14 g per 1,000 kcal
- Fat: about 25% of calories
- Food values: based on ICMR-NIN Indian Food Composition Tables 2017 and USDA FoodData Central. Real recipes vary, so treat the numbers as estimates.

---

## Project structure

```
lift-log/
  index.html   layout and styles
  app.js       logging, coach, warm-ups, reports, charts, storage
  data.js      exercise database, form guides, ratings, warm-ups, programs
thali-log/
  index.html   layout and styles
  app.js       logging, targets, suggestions, history, storage
  foods.js     Indian food database and suggestion lists
```

## Running it

Open `index.html` in any modern browser, or host the folder on GitHub Pages, Netlify or any static host.

Outside Claude, data is saved in the browser's local storage on that device. Clearing browser data erases it. The AI photo features (pump photo feedback, plate photo reading) work only when the apps run inside Claude.

## Disclaimer

Exercise and nutrition guidance here is general information, not medical advice. Food values and weight estimates are approximate.

## Credits

Built with Claude by Anthropic. Exercise ratings draw on public videos by Jeff Nippard, Jeremy Ethier and Dr. Milo Wolf. Nutrition data draws on ICMR-NIN (IFCT 2017) and USDA FoodData Central.
