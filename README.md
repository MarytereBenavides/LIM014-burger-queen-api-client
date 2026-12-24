# Burger Queen

A web app for a burger restaurant. The cashier takes the order on a tablet, the kitchen sees it at once, and the counter calls the customer when it is ready.

It started in 2021 as a pair project at [Laboratoria](https://www.laboratoria.la/), a web development bootcamp in Latin America. I redesigned and rebuilt it in December 2026, working with Claude Code. The restaurant is fictional, from the brief we were given.

![The order screen on a tablet: illustrated menu on the left, the order and its total on the right](docs/order.png)

## Try it

**[Open the live demo](https://lim-014-burger-queen-api-client.vercel.app)** and press **Try the demo**. It needs no account and no server: the data is made up and stays in your browser.

To see the live part, open two tabs, one on **Order** and one on **Kitchen**. Send an order and it shows up in the other tab.

| Demo account | Password | Can open |
| --- | --- | --- |
| `crew@demo.test` | `demo` | Order, kitchen, pickup |
| `admin@demo.test` | `demo` | Everything, plus menu and staff |

## What it does

- **Order:** breakfast and lunch menus, a running total, and a name for the customer. An order without a name or without items is not sent, and nothing typed is lost if the connection fails.
- **Kitchen:** orders from oldest to newest, each with a timer. The ticket turns yellow at 5 minutes and red at 10.
- **Pickup:** customer names large enough to read from across the counter, with how long each order took to cook.
- **Admin:** add, edit and delete products and staff.
- **Undo:** marking an order ready, delivered or canceled can be taken back. A canceled order keeps its record.

| Kitchen | Pickup |
| --- | --- |
| ![Three kitchen tickets, white, yellow and red by waiting time](docs/kitchen.png) | ![A customer name in large letters with a Delivered button](docs/pickup.png) |

It works from phones to desktop, with the tablet as the main size. Every control can be reached with the keyboard and has a text name, colors meet WCAG AA contrast, and motion turns off for people who ask their device for less of it.

## How it is built

React 19, React Router and Vite, in JavaScript with plain CSS. Tests run on Vitest and Testing Library. The food illustrations are SVG components drawn for this project.

```
src/
  domain/    cart and order rules, with no React in them
  data/      two stores with the same methods: demo (browser) and Firebase
  modules/   one folder per station: cashier, chef, waiter, admin, auth, welcome
  shared/    frame, illustrations, messages with undo
```

Screens only talk to a store, so the demo and Firebase are interchangeable.

```sh
npm install
npm start       # the app, on your computer
npm test        # rules, and the full path of an order across the screens
npm run build
```

### With your own Firebase project

1. Copy `.env.example` to `.env.local`, set `VITE_DATA_SOURCE=firebase` and fill in your project's values.
2. Turn on email and password sign-in, and create the accounts in the Firebase console.
3. For each account, add a document `users/{uid}` with `name`, `email` and `role` (`admin` or `crew`).
4. Publish `firestore.rules`, so only the staff can read or write.

## What changed since 2021

The earlier code is kept in the [`first-version`](https://github.com/MarytereBenavides/LIM014-burger-queen-api-client/tree/first-version) branch.

| Before | Now |
| --- | --- |
| An order without a name was lost, and the screen said it was sent | The name is required, and errors say what to fix |
| The kitchen had to reload to see new orders, in no fixed order | Orders arrive live, oldest first, with a timer |
| Canceling erased the order | The record stays, and it can be undone |
| Adding a product said "Done" but saved nothing; edit, delete and staff did nothing | All of them work |
| "Log out" went to the home page with the session still open | It ends the session |
| Only the test that Create React App generates | Tests for the rules and for the whole path of an order |
| Create React App | Vite |

## Credits

The 2021 version was made by **Marytere Benavides** ([@MarytereBenavides](https://github.com/MarytereBenavides)) and **Denisse Montalvo** ([@dmarinel](https://github.com/dmarinel)). In the commit history, my part is the order screen with its cart, the kitchen and the waiter screens. Denisse's is the sign-in, the private routes and the admin product form. The brief and the menu are from Laboratoria.
