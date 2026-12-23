# Adneck Testing

A creative experiment. It is a separate copy of the Adneck landing page and changes nothing on the original or on the showcase link.

Run it: `node server.js`, then open http://localhost:4200

## The idea

Every section gives one more reason to buy, the strongest first. The page has one material: dots. The mark in the opening, new ads, the brain, the fingerprint, the lost weekend and the coins are all made of dots.

## The order

1. The opening, and the AI apps it works in
2. The ring of ads: made from your photos, for cents
3. The chat: an ad team you just talk to
4. "Your best ad might be your worst.": ads judged by the orders you kept
5. Four tabs: ask once and it gets done
6. "Your AI forgets. Adneck doesn't.": the brain, one for each client
7. "Your page broke on Friday. You'd find out on Monday.": the hourly check, one weekend under the stars, then the sun comes up
8. "It can't spend a dollar without you.": the approval, in the light part. Then the sun goes down again
9. 140+ apps
10. Set up in five minutes
11. "An agency costs $750 a month. This costs $29."
12. Prices, and the switch for sharing what works
13. Questions, closing

## New files

- `dots.js`: draws a grid of dots (WebGL 2). The other scripts give it a scene. Nothing runs while it is off the screen.
- `loop.js`: the opening. The Adneck mark as a tube of dots, the light runs from your AI through the mark to the ad platforms.
- `yours.js`: what somebody types in "What do you sell?" becomes the headline of the ring and is already in the last field of the page.
- `night.js`: section 7. The hours and the lost money follow the scroll (`STOPS`). Outside the sun the number is $160, inside it $2. Also the sunset after the approval. Its classes end in `13`, its styles are at the end of `sell.css`.
- `sell.js`, `sell.css`: the sections 4, 6, 8 and 11. All their classes end in `12`. The lessons of the brain are in `CLIENTS`, their places in `SPOT`. One coin is $50.
- `share.js`: the switch under the plans. The size of the reward is not decided yet, so it is not shown.
- `rail.js`: the menu that comes back when you scroll up.
- `new.css`: comes after `styles.css` and only adds to it.
- Space: every section keeps `--gap` (140 px, 80 px on phones) between its headline or content and the lines.

With reduced motion switched on, everything shows its finished state.

## From the original

`styles.css`, `ask.js`, `motion.js`, `reel.js`, `chat.js`: the ring of ads, the conversation, the four tabs, the tools grid, pricing, questions and the closing blocks.

`chat.js` is the conversation. Only clicks move it on (Approve, Send, a step on the left), never the scroll. The buttons stand under the last message, the message bar is always at the bottom. The thread scrolls by itself like in a messenger, with a round button back to the newest message. It stops while it is off the screen and keeps its place: once somebody has answered, moving the page does not touch the thread until most of the panel is out of sight. `CHAT.send` has the visitor's answers.

- `?v=` after the file names in `index.html`: change it whenever you change that file, otherwise returning visitors can get an old copy for a few minutes
- Hidden from search engines by the `robots` tag at the top of `index.html`
- The businesses, ads and numbers in the examples are made up. Prices and tasks are the ones on adneck.com.

## Loading

The words come first, then the mark, and only then everything further down: `DOTS.after()` in `dots.js` keeps that work until the opening is on the screen or somebody scrolls. The graphics card prepares its programs in the background, the page never waits for them. Ads for a section load when it comes near. Do not ask the browser for points along a curve one by one (`getPointAtLength`), it stops the page for more than a second: `trace()` in `ask.js` works them out.
