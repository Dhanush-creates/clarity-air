# Push AirPulse to GitHub

Your repo is ready: **initial commit is done** (126 files). Do the following on your machine.

## 1. Create a new repository on GitHub

1. Go to [github.com/new](https://github.com/new).
2. Set **Repository name** (e.g. `airpulse` or `clarity-air`).
3. Choose **Public** (or Private).
4. **Do not** add a README, .gitignore, or license (we already have them).
5. Click **Create repository**.

## 2. Add the remote and push

In a terminal, from the project folder (`clarity-air`):

```bash
cd c:\Users\user\OneDrive\Desktop\clarity-air

git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username and `YOUR_REPO_NAME` with the repo name you chose.

**Example:** if your repo is `https://github.com/john/airpulse`:

```bash
git remote add origin https://github.com/john/airpulse.git
git push -u origin main
```

When you run `git push`, GitHub may ask you to sign in (browser or credential manager).

---

After the first push you can delete this file or keep it for reference.
