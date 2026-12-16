# Noticiar

A news app with one reader: you. Your personal agent sets it up, reads the news every day, and publishes only what you can't afford to miss. Most days that is nothing.

<p>
  <img src="docs/heading.png" width="250" alt="A story filling the screen, with only its heading">
  <img src="docs/bullets.png" width="250" alt="The same story after a tap, with three short points and links to its sources">
  <img src="docs/up-to-date.png" width="250" alt="The last screen, which says: You're up to date">
</p>

- One story per screen. Tap it for 3 short points, and open the sources if you want more.
- At most 3 stories a day. When you reach the end, you're up to date.
- It installs on your phone like any other app, and it works offline.

## Install

Paste this into your personal agent (Claude Code, Codex, OpenClaw, Hermes, or any other that can run commands):

```text
Set up Noticiar for me. It is a news app that you will host and keep up to date for me.

Clone https://github.com/nicopujia/noticiar somewhere permanent, read INSTALL.md in it, and follow it to the end. Decide the technical details yourself. Ask me only what you can't find out, and before anything that costs money or makes something public.

You are done when the app opens on my phone with real stories in it, and you are scheduled to update it every day without me.
```

Your agent needs three things:

- A computer that is on when the daily update runs, such as a small server.
- Web access, to read the news.
- A way to start itself on a schedule.

## Change what you get

Tell your agent, in your own words: "less about funding rounds", "follow this person", "why did you skip that?". It keeps your preferences in a private file that never leaves its computer.

## How it works

| Part | What it does |
|---|---|
| [INSTALL.md](INSTALL.md) | What your agent follows once, to set everything up. |
| [DAILY.md](DAILY.md) | What your agent follows every day. |
| [brief.example.md](brief.example.md) | The starting point for your preferences: who you are, what counts as news, and where to look. |
| [publish.py](publish.py) | Checks each story, finds its picture, and adds it to the app. |
| [public/](public) | The app. Plain files, with no build step, accounts, or tracking. |

The [first version](https://github.com/nicopujia/noticiar/tree/shipba) was made in 24 hours at the ShipBA hackathon. [It is still online](https://noticiar.vercel.app).

## License

[MIT](LICENSE). The Archivo font has [its own open license](public/archivo-license.txt).
