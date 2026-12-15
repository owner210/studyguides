# Study Guides

A static site for sharing study guides. Visitors search, filter by subject and download. You upload from the page. No build step.

## Setup (one time)
1. Create a GitHub repo (for example `study-guides`) and upload every file from this folder.
2. Turn on GitHub Pages: **Settings, Pages, Deploy from a branch, main / root**.
3. Make a token: **Settings, Developer settings, Fine-grained tokens, Generate new token**. Choose **Only select repositories**, pick this repo, and set **Contents: Read and write**.
4. Open your site, click **Admin**, confirm the repo name, paste the token and save.

## Uploading
Click **Upload guide**, fill in the title, subject and description, and choose the file. It is committed to `guides/` and listed in `guides.json`. Visitors see it after GitHub Pages redeploys (usually under a minute). Files can be up to 40 MB.

## Security
Only someone with your token can upload or delete. The token stays in your browser and is never put in the code. Everything in `guides/` is public, so don't upload anything private.
