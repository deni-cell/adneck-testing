# Adneck Testing

A creative experiment. It is a separate copy of the Adneck landing page and changes nothing on the original or on the showcase link.

Run it: `node server.js`, then open http://localhost:4200

## The idea

The page has one material: dots. The ads already came out of dots, so now everything does. The mark in the opening is made of dots, an order is a dot, the night sky and the sunrise are dots, a task is a dot. The page also has one day: it starts dark, gets dark blue-black at night, the sun comes up, the middle is light, and it ends dark again.

## New files

All new styles are in `new.css`. It comes after `styles.css` and only adds to it.

- `dots.js`: draws a grid of dots (WebGL 2). The other scripts give it a scene. Nothing runs while it is off the screen.
- `loop.js`: the opening. The Adneck mark as a tube of dots. It is drawn along its own line once, light runs from your AI through the mark to the ad platforms, it turns with the mouse and dissolves when you scroll on. Typing in the field sends light through it.
- `yours.js`: what somebody types in "What do you sell?" becomes the headline of the ring ("Ads for coffee.") and is already in the last field of the page.
- `orders.js`: "Which one would you keep?" Two ads, one dot for every order. Pick one and the returned orders fall out. `DATA` at the top has the numbers, `SAY` the answers.
- `night.js`: "It works the night shift." The clock runs from 22:00 to 07:00 with the scroll. `NIGHT.stops` sets where it stands still. Also draws the dusk after the lessons.
- `lessons.js`: "Every ad leaves a lesson." One sentence for each business, with the ad it came from.
- `month.js`: "What would a month take?" Four sliders, the cheapest plan that fits and its tasks as dots. `PLANS` at the top has the prices; change them together with the cards. Also the copy button under the three steps.
- `rail.js`: the menu that comes back when you scroll up, and the dot on the left line.

With reduced motion switched on, everything shows its finished state and the night is a simple list.

## From the original

`styles.css`, `ask.js`, `motion.js`, `reel.js`, `chat.js`: the ring of ads, the conversation, the six tabs, the budget dial, the tools grid, pricing, questions and the closing blocks. "How it works" moved down to just before the prices, because that is where somebody wants to start.

- `?v=` after the file names in `index.html`: change it whenever you change that file, otherwise returning visitors can get an old copy for a few minutes
- Hidden from search engines by the `robots` tag at the top of `index.html`
- The businesses, ads and numbers in the examples are made up. Prices and tasks are the ones on adneck.com.
