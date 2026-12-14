# Team workflow

- `project` is the stable release branch (the role normally named `main`). Keep its name.
- `develop` is the integration branch. Start task branches from `develop`.
- Deploy the shared Render demo from `project`; release tested changes from `develop` before deploying.
- Use `feature/<name>`, `fix/<name>`, or `chore/<name>` for focused changes.
- Merge task branches into `develop`; release tested changes from `develop` into `project`.
- On GitHub, use pull requests and request one teammate review before merging.
- Prefer squash merges for task pull requests and a merge commit for releases into `project`.
- Do not push directly to `project` or force-push shared branches.
- Write focused commits with descriptive `feat:`, `fix:`, `chore:`, or `docs:` messages.
- Run checks appropriate to the change and report what was actually verified.
- Never commit API keys, `.env` files, or local agent skill folders.
- Keep work proportional to a three-person project: use existing code and small changes.
- Load only skills relevant to the current task; do not delegate unless requested.
