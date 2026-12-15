# Study Guides

A static site that lists every file in the `guides/` folder of your repo, so people can search and download them. No build step, no admin page.

## Setup (one time)
1. Create a GitHub repo and upload everything from this folder.
2. Turn on GitHub Pages: **Settings, Pages, Deploy from a branch, main / root**.

## Adding study guides
1. Open your repo on github.com, click **Add file, Upload files**.
2. Drag your files into the `guides` folder (open `guides` first, then upload) and **Commit changes**.
3. To group guides by subject, drag a whole folder in. A folder named `Biology` inside `guides` becomes a Biology filter. Files directly in `guides` are listed under General.

The page title for each guide comes from the file name, so `cell-biology-notes.pdf` shows as "cell biology notes". It updates about a minute after you commit. Uploads through the GitHub website are limited to 25 MB per file.

Everything in `guides/` is public.
