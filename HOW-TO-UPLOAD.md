# How to upload study guides

Put this file at the top level of the repo (not inside `guides/`) so it never shows up on the site.

The site lists every file inside the `guides/` folder automatically. There is nothing to edit and no admin page. You just add files to that folder.

## Add a guide

1. Go to your repo on github.com.
2. Click the `guides` folder.
3. Click **Add file**, then **Upload files**.
4. Drag your files in.
5. Scroll down and click **Commit changes**.
6. Wait about a minute. The guide now appears on the site with a Download button.

## Group guides by subject

Each folder inside `guides` becomes a subject button on the site.

1. On your computer, make a folder named after the subject, like `Biology`, and put the files inside.
2. Open the `guides` folder on GitHub, click **Add file**, then **Upload files**.
3. Drag the whole `Biology` folder in and click **Commit changes**.

Files placed directly in `guides` (not in a subfolder) are listed under **General**. To add more files to an existing subject, open that subject's folder on GitHub first, then upload.

## Name your files well

The title on the site comes from the file name. Dashes and underscores turn into spaces and the extension is dropped.

- `cell-biology-notes.pdf` shows as "cell biology notes"
- `Chapter_4_Review.docx` shows as "Chapter 4 Review"

Rename the file on your computer before uploading. Capital letters are kept exactly as you type them.

## Delete or replace a guide

- **Delete:** open the file in the repo, click the three dots (**...**) at the top right, choose **Delete file**, then **Commit changes**.
- **Replace:** upload a new file with the exact same name and path. GitHub overwrites the old one when you commit.
- **Rename or move to another subject:** GitHub's website can't do this for PDFs and other non-text files. Delete the old one and upload it again with the new name or into the new folder.

## Share the site

Send people the site address:

`https://owner210.github.io/YOUR-REPO-NAME/`

Replace `YOUR-REPO-NAME` with the name of the repo. The **Copy link** button on each guide copies a direct link to that one file.

## If something is wrong

- **A new guide isn't showing.** Wait two minutes, then refresh the page (Ctrl+Shift+R on Windows, Cmd+Shift+R on Mac). Check the file is really inside the `guides` folder. The list is also remembered for two minutes in the browser, so a fresh tab helps.
- **The page says GitHub is limiting requests.** The site asks GitHub for the file list each time it loads, and GitHub allows about 60 of those per hour from one connection. Wait a few minutes and try again.
- **The upload is rejected for being too big.** The GitHub website accepts up to 25 MB per file. For larger files, use GitHub Desktop or git, which allow up to 100 MB. Splitting a big PDF or zipping it is easier.
- **A file isn't listed.** Files whose names start with a dot (like `.gitkeep`) and files named `README` are hidden on purpose.
- **The site is blank or never updates.** In the repo, open **Settings, Pages** and make sure it deploys from the `main` branch and `/ (root)`. The **Actions** tab shows whether the latest deploy finished.

## Good to remember

Everything in `guides/` is public. Anyone with the link can download it, and it can be found on GitHub. Don't upload anything private.
