# Adneck Testing

A creative experiment. It is a separate copy of the Adneck landing page and changes nothing on the original or on the showcase link.

Run it: `node server.js`, then open http://localhost:4200

## The idea

The page has one material: dots. The ads already came out of dots, so now everything does. The mark in the opening is made of dots, new ads come out of dots, the night sky and the sunrise are dots, and a yes runs through the page as a ring of dots. The page also has one day: it starts dark, gets dark blue-black at night, the sun comes up, the middle is light, and it ends dark again.

## New files

All new styles are in `new.css`. It comes after `styles.css` and only adds to it.

- `dots.js`: draws a grid of dots (WebGL 2). The other scripts give it a scene. Nothing runs while it is off the screen.
- `loop.js`: the opening. The Adneck mark as a tube of dots. It is drawn along its own line once, light runs from your AI through the mark to the ad platforms, it turns with the mouse and dissolves when you scroll on. The six lines to the logos are drawn once and mirrored, so both sides are always equal. Typing in the field sends light through it.
- `yours.js`: what somebody types in "What do you sell?" becomes the headline of the ring ("Ads for coffee.") and is already in the last field of the page.
- `orders.js`: "Your ads claim 55 sales. You made 38." One dot for each sale, 17 are claimed by both Meta and Google and drop out. The example is the one on adneck.com/for/shopify.
- Space: every section keeps `--gap` (140 px, 80 px on phones) between its headline or content and the lines.
- `night.js`: "It works the night shift." The clock runs from 22:00 to 07:00 with the scroll, the headline stays until the light reaches it, the morning has none. `NIGHT.stops` sets where it stands still. In the morning one ad waits for a yes; the ring of dots starts in the middle of that card. Also draws the dusk after the memory section.
- `lessons.js`: "Your AI forgets. Adneck doesn't." A small chat and, next to it, the private memory of one business. Four messages are already written, nothing moves before somebody presses Send. 1: "Make ads for the entire month.", the lessons it uses light up in the memory, 30 small ads are created (one picture, `assets/ads/month30.webp`, 10 x 3). 2: "What did you change?", three ads turn into better ones. 3: "Approved. Launch them.", four weeks later the chat is compacted and gone, the memory has grown. 4: "Make next month's ads.", it picks up where it left off, then Start free. Words are in index.html, times in `T`.
- `share.js`: "Share what works. Pay less." A light switch: off, three dark cards with the usual price, tasks and lessons. On, all three light up at once: discount, extra tasks, lessons from everyone. It switches itself on once when it comes into view. The numbers are the Studio plan; the size of the reward is not decided yet, so it is not shown.
- The brain in the memory card is drawn with the dot engine (in `lessons.js`): each lesson has its place in it and glows when Adneck uses it.
- `month.js`: "Find your plan." Four sliders, the cheapest plan that fits, its price and how many tasks that would use. Prices and allowances are the ones on the cards above.
- `rail.js`: the menu that comes back when you scroll up.

With reduced motion switched on, everything shows its finished state and the night is a simple list.

## From the original

`styles.css`, `ask.js`, `motion.js`, `reel.js`, `chat.js`: the ring of ads, the conversation, the six tabs, the budget dial, the tools grid, pricing, questions and the closing blocks. "Running in three steps" stands right under the AI strip, before the ads.

`chat.js` is the conversation. Only clicks move it on (Approve, Send, a step on the left), never the scroll. The buttons stand under the last message, the message bar is always at the bottom. The thread scrolls by itself like in a messenger, with a round button back to the newest message. It stops while it is off the screen and keeps its place: once somebody has answered, moving the page does not touch the thread until most of the panel is out of sight. `CHAT.send` has the visitor's answers.

- `?v=` after the file names in `index.html`: change it whenever you change that file, otherwise returning visitors can get an old copy for a few minutes
- Hidden from search engines by the `robots` tag at the top of `index.html`
- The businesses, ads and numbers in the examples are made up. Prices and tasks are the ones on adneck.com.

## Loading

The words come first, then the mark, and only then everything further down: `DOTS.after()` in `dots.js` keeps that work until the opening is on the screen or somebody scrolls. The graphics card prepares its programs in the background, the page never waits for them. Ads for a section load when it comes near. Do not ask the browser for points along a curve one by one (`getPointAtLength`), it stops the page for more than a second: `trace()` in `ask.js` works them out.
