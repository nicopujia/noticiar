# Install Noticiar

You are a personal agent setting up Noticiar for the person you work for, called the reader here. After this, you keep it up to date for them every day.

Noticiar is a folder of plain files, `public/`, that any web server can host. You add stories to it with `publish.py`. Everything about the reader goes in `my/` and in `public/news.json` and `public/images/`. Git ignores all three, so never commit them, and never edit the other files to store a preference.

## 1. Check what you need

- The folder you cloned is permanent, and not a temporary directory. Below, `<folder>` is its full path.
- `uv` is installed, because `publish.py` uses it to get its one dependency. If it is missing, install it with the system's package manager.
- You can start yourself on a schedule on this computer (step 6), and it is on at that time. If not, tell the reader now, before doing the rest.

## 2. Write the reader's brief

1. Copy `brief.example.md` to `my/brief.md`.
2. Fill it in with what you already know about the reader. The example is written for someone who builds software with AI. If that is not this reader, rewrite all of it for them: the topics, what passes, what never passes, the people, and the sources.
3. Ask the reader only about what is missing, in one message. The question that matters most: "Which news would you have hated to miss?" Use the answer as the model example of the bar.
4. Keep the bar high. The app is worth opening only if everything in it matters.
5. Write `my/private-words.txt`, one word or name per line: the reader's name, employer, school, and projects. `publish.py` refuses any story that contains a whole line, so put a full name and an unusual surname on separate lines. Leave out words that the news itself needs, such as a common first name or a big city.

## 3. Publish the first stories

1. Start with an empty app:

   ```bash
   mkdir -p public/images && echo '[]' > public/news.json
   ```

2. Follow the Research, Write, and Publish sections of [DAILY.md](DAILY.md), with these changes, so the app does not start empty:
   - Cover the past 7 days. The app shows anything older below "You're up to date".
   - Publish each story under the date it happened, with one file and one run of `publish.py` per date. The limit of 3 stories is per date.
   - Do not lower the bar. If nothing passes, leave the app empty and tell the reader why.

## 4. Put it online

Serve `public/`, and only `public/`, so `my/` stays private. It needs:

- **HTTPS.** Phones require it to install the app and to use it offline.
- **Its own address**, such as `news.example.com`. It does not work inside a path, such as `example.com/news`.

Use what the reader already has, in this order:

1. A web server on this computer with a public address. Add a site that points at `public/`. New stories then appear as soon as you publish them.
2. A private network that gives HTTPS addresses, such as Tailscale. Only the reader's devices can open the app.
3. A static hosting account, such as Cloudflare Pages, Netlify, or Vercel. Upload `public/` with its command-line tool, and do that again after every publish. Some of these tools skip files that Git ignores, so check that `news.json` really got there.

Options 1 and 3 are open to anyone who has the address. The page asks search engines to stay away, but that is not a lock. Tell the reader, and get their yes before you put it online. If they want it private, use option 2 or add a login. If none of the options exists yet, tell the reader which one you recommend and what you need from them. Stop here until they answer.

Do not buy a domain or a plan unless the reader approves it.

## 5. Write down how to publish

Fill in the Publishing section of `my/brief.md`: the app's address and, if you need one, the exact upload command. The daily run starts with no memory of today, so it knows only what is written there.

## 6. Schedule the daily update

Once a day, before the reader wakes up, start a new session of yourself with the prompt below. If you don't know when they wake up, use 5:30 AM. Set the schedule in the reader's time zone, not the computer's, so it stays right when the clocks change.

```text
Read <folder>/DAILY.md and follow it.
```

Use your own scheduler if you have one. Otherwise, use the system's, such as cron or a systemd timer, with your command that runs without a person present. Then:

- Run it from `<folder>`.
- Set `PATH` so it includes the folders of `uv` and of your own command. Schedulers start with a very short one, and `publish.py` fails without `uv`.
- Make sure it runs when nobody is logged in. A systemd user timer needs `loginctl enable-linger`.
- Nobody is there to approve anything, so allow ahead of time what the run needs, and no more: reading and writing in `<folder>`, writing temporary files, searching and opening web pages, `curl`, `./publish.py`, and the upload command if there is one.

## 7. Check that it works

Do not skip this, and do not assume any of it:

1. Open the app's address and `<address>/news.json` from the internet, or from the private network. The stories are there.
2. `<address>/my/brief.md` does not show the brief.
3. Start the scheduled job once, through the scheduler itself and not by hand. It ends without errors and without waiting for an approval. Publishing nothing is a correct result.
4. The next run is on the schedule, at the right local time.

## 8. Hand it over

Send the reader, in a few plain words:

- The address, and how to install it. On iPhone: open it in Safari, tap Share, then Add to Home Screen. On Android: open it in Chrome, tap the menu, then Add to Home screen.
- What you will look for and what you will leave out, in two or three sentences, so they can correct you.
- That some days bring nothing new, which is normal.
- That they can tell you at any time to change what they get.

## Later

- **The reader wants something different:** edit `my/brief.md`.
- **They ask why a story is missing or why one got in:** check it against the brief. If the brief was wrong, fix the brief.
- **Update the app:** run `git pull` in the folder, then upload again if you use static hosting. It does not touch the reader's files.
- **Uninstall:** remove the schedule first, then the site, then the folder. Ask before you delete it, because it holds their stories.
