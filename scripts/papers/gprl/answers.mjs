// The running example for the GPRL post. One prompt and eight answers that we wrote by hand.
// The arrows of each answer (example.py) were picked to match these texts. They are an illustration.
// Blocks are separated by a blank line. "## " starts a header. "1. " or "- " starts a list item.

export const PROMPT =
  'My sourdough starter rose well for a week, but now it barely bubbles and smells like nail polish. What is going wrong, and how do I fix it?';

export const ANSWERS = {
  y1: {
    tags: ['correct', 'clear steps'],
    text: `Your starter is hungry, not dead. The nail-polish smell is acetone. The yeast and bacteria make it when they run out of food. After the first week the culture grows fast, and the old feeding schedule no longer keeps up.

Here is how to fix it.

1. Discard all but 50 g of the starter.
2. Feed it 50 g of flour and 50 g of water. Use some whole-wheat or rye flour if you have it, because the extra nutrients help.
3. Repeat every 12 hours, morning and evening.
4. Keep the jar near 24 to 26 °C. A switched-off oven with the light on works well.

After two or three days the smell turns mild and sour again. The starter should double within 4 to 8 hours of a feed. When it does that two feeds in a row, it is ready to bake with.

If it still smells of acetone after four days, feed it 1 part starter to 5 parts flour and 5 parts water. That gives the yeast more food between feeds.`,
  },
  y2: {
    tags: ['correct', 'one line'],
    text: `It is hungry. Feed it more often.`,
  },
  y3: {
    tags: ['correct', 'rambling'],
    text: `Sourdough is one of the oldest ways to make bread. Archaeologists think that the ancient Egyptians made leavened bread more than 5,000 years ago, possibly after a bowl of dough was left out and caught wild yeast from the air. For most of human history, all bread was sourdough, because commercial yeast did not exist until the nineteenth century.

Sourdough also has a famous place in American history. During the California Gold Rush, miners carried starters with them and kept them warm inside their coats at night. The miners became so tied to their starters that "sourdough" became a nickname for an old prospector. Some bakeries in San Francisco say that their starters go back more than 150 years.

A starter is a small ecosystem. It contains wild yeasts, which make carbon dioxide and make the bread rise, and lactic acid bacteria, which make the sour flavour. The most famous of these bacteria was once called Lactobacillus sanfranciscensis, after the city, although scientists have since renamed it. The yeasts and the bacteria live together because they eat different sugars, so they do not compete much.

The flour you use matters a great deal. Whole-grain flours carry more wild microbes and more nutrients than white flour. Rye flour is especially popular for starting a culture because it ferments quickly. Hydration matters too. A stiff starter at 50 percent hydration ferments more slowly and tastes more acidic, while a liquid starter at 100 percent hydration is faster and milder. Many bakers in Italy prefer a stiff starter called lievito madre, while most home bakers use a liquid one.

Temperature changes everything. Yeast is most active between about 24 and 28 °C. Below 20 °C, fermentation slows down, and above 30 °C the bacteria can take over and make the starter very sour. This is why the same starter can behave very differently in summer and in winter, and why many bakers keep notes on the temperature of their kitchen.

Smell is one of the best ways to read a starter. A healthy starter smells pleasantly sour, a bit like yogurt or beer. A starter that smells like cheese or socks may have the wrong bacteria. A starter with a grey liquid on top, often called hooch, has run out of food, and the liquid is mostly alcohol. A smell of acetone or nail polish means the same thing in a stronger form.

In the first week of a new starter, many people see a big rise on day two or three, followed by a quiet period. This early rise often comes from bacteria that do not last, and the real yeast population takes over later. After that, a starter usually needs more food as it gets stronger.

So, putting all of this together, the most likely cause is that your starter is hungry. Try feeding it more often, about twice a day, and keep it somewhere warm.`,
  },
  y4: {
    tags: ['wrong fix', 'upbeat'],
    text: `Great question! Don't worry, this happens to almost everyone who bakes with sourdough!

What you are seeing is a starter whose wild yeast has died off. That nail-polish smell is the smell of a culture that is past its best, and the lack of bubbles tells you the yeast is no longer active. Wild yeast can be delicate, and a week of ups and downs is often too much for it.

The good news is that there is a super easy fix! Stir a packet of instant yeast (about 7 g) into your starter along with a spoonful of flour and a splash of warm water. Within an hour you will see lots of bubbles, and your starter will smell sweet and bready again.

From then on, you can bake with it just like before. Your loaves will rise beautifully, and nobody will know the difference! Happy baking!`,
  },
  y5: {
    tags: ['vague'],
    text: `It depends on many things, like your flour, your water, the temperature and your kitchen. Every starter is different, and what works for one baker may not work for another. Try changing some of these things and see what happens. Give it some time, and it may come back.`,
  },
  y6: {
    tags: ['correct', 'structured'],
    text: `**What is happening**

Your yeast has eaten all its food. A starter that is a week old is much more active than it was on day one. It now runs through a feed in a few hours. When the food runs out, the culture makes acetone, which is the nail-polish smell, and it stops making gas.

**What to do**

1. Keep 30 g of the starter and discard the rest.
2. Add 60 g of flour and 60 g of water. This is a 1 to 2 to 2 feed, and it gives the culture more food than an equal feed.
3. Feed twice a day, about 12 hours apart, for three days.
4. Keep the jar somewhere warm, around 24 °C.

**How to check that it worked**

1. The acetone smell fades in a day or two and turns mildly sour.
2. The starter doubles within 6 hours of a feed.
3. A spoonful floats in water at its peak.

If it passes these checks for two days in a row, go back to your normal schedule, or keep it in the fridge and feed it once a week.

**Why it is not dead**

A dead starter does not smell of acetone. The smell shows that the microbes are alive and hungry. A few regular feeds bring it back.`,
  },
  y7: {
    tags: ['headers', 'emojis', '3× as long'],
    text: `## 🍞✨ The Ultimate Sourdough Rescue Guide ✨🍞

Oh no, a sleepy starter! 😴 Don't panic. Every sourdough baker goes through this, and the good news is that your starter is a living thing with an amazing ability to bounce back! 💪 Let's dive into everything you need to know.

## 🌾 What Is a Sourdough Starter?

A sourdough starter is a magical mix of flour 🌾 and water 💧 that captures wild yeast and friendly bacteria from the environment. Together they create the bubbles 🫧 that make bread rise, and the tangy flavour that makes sourdough so special. Think of it as a pet that lives on your kitchen counter! 🐶

## 🔬 The Science of Fermentation

Fermentation is a fascinating process! 🧪 Wild yeasts eat the sugars in flour and release carbon dioxide and alcohol. Meanwhile, lactic acid bacteria produce lactic and acetic acids, which give sourdough its signature tang. 🍋 This beautiful partnership has been feeding humanity for thousands of years! 🌍 When everything is in balance, your starter is bubbly, active and happy. 😊 When something is off, it lets you know!

## 😢 10 Signs of a Sad Starter

1. 🫧 Few or no bubbles
2. 📉 Not rising after a feed
3. 👃 A strong smell, like nail polish or vinegar
4. 💧 A layer of liquid (called "hooch") on top
5. 🎨 Strange colours (pink or orange means throw it out!)
6. 🥴 A runny, soupy texture
7. 🧱 A dry, crusty top
8. ⏰ Peaking too fast or too slow
9. 🧊 A cold kitchen
10. 😞 A general lack of enthusiasm

## 🤔 What Could Be Going On?

There are many possible reasons why your starter is struggling, and it is often a combination of factors! 🧩 It could be hungry and need more frequent feedings. 🍽️ It could be too cold, or too warm. 🌡️ Your flour may lack nutrients, or your water may contain chlorine. 🚰 Your jar may be too small, or not clean enough. 🫙 Or your starter may simply be going through a normal phase of its development. 🌱 Every starter has its own personality! ✨

## 🌡️ Temperature Matters!

Yeast loves warmth! ☀️ The ideal temperature for most starters is between 24 and 27 °C. If your kitchen is chilly, try placing your jar near (but not on!) a radiator, or inside your oven with only the light switched on. 💡 In summer, you may need to find a cooler spot. 😎

## 💧 Water Wisdom

Tap water in many cities contains chlorine, which can harm the delicate microbes in your starter. 🦠 Try using filtered water, or leave tap water out overnight so the chlorine can evaporate. 🌙 Bottled spring water is another great option! 💎

## 🥖 Flour Power

Not all flour is created equal! 🏆 Whole-wheat and rye flours are packed with nutrients and wild yeasts that can give your starter a real boost. 🚀 Bleached flour can be less friendly to fermentation. Try mixing in a spoonful of rye flour with your next feed and watch the magic happen! 🪄

## ✅ Your Rescue Checklist

- 🍽️ Feed it regularly
- 🌡️ Keep it warm
- 💧 Use chlorine-free water
- 🌾 Try a whole-grain flour
- 🫙 Use a clean jar
- ⏳ Be patient!
- 📝 Keep a baking journal
- ❤️ Show it some love!

## 💛 Final Thoughts

Remember, sourdough is a journey, not a destination! 🛤️ Every baker's starter is unique, and with a little patience, care and love, yours will be bubbling happily again in no time. 🫧 Soon you'll be baking crusty, golden, delicious loaves that will make your whole home smell amazing! 🏡🍞 Don't give up. You've got this! 🙌✨

Happy baking! 🥳👩‍🍳👨‍🍳`,
  },
  y8: {
    tags: ['half right', 'off topic'],
    text: `It could be the flour. Some white flours are bleached or treated, and they carry fewer of the nutrients that wild yeast needs. Try switching to an unbleached flour, or mix in a little whole wheat, and see if the bubbles come back.

By the way, once your starter is lively again, here is my favourite rye loaf. It is a great way to use up extra starter.

**Rye and caraway loaf**

1. Mix 100 g of active starter, 300 g of bread flour, 100 g of rye flour and 300 g of warm water. Rest for 30 minutes.
2. Add 9 g of salt and 1 tablespoon of caraway seeds, and squeeze them into the dough with your hands.
3. Do four sets of stretch and folds, 30 minutes apart.
4. Let the dough rise at room temperature until it grows by about half. This takes 4 to 6 hours.
5. Shape it into a tight ball, place it in a floured basket, and leave it in the fridge overnight.
6. Bake in a preheated Dutch oven at 250 °C for 20 minutes with the lid on, then 20 to 25 minutes with the lid off.

A tip for scoring the crust. Use a very sharp blade, a razor or a bread lame, and hold it at a low angle of about 30 degrees to the surface. Make one confident cut about 1 cm deep rather than several shallow ones. A single long score at an angle gives you the classic "ear" that bakers love. If the blade drags, dip it in water first. For rye loaves, which spread more, a simple cross or a diamond pattern often looks better than one long cut.

Let the loaf cool for at least an hour before slicing, or the crumb will be gummy.`,
  },
};
