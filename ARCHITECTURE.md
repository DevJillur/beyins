# Architecture decision

We chose **Option A**: JSON content and Liquid themes live in Git; a separately hosted Node/Express admin edits a local working copy, and GitHub Actions builds static output for Cloudflare Pages. The admin is initially run locally; production should use a separate admin subdomain and a Node host with persistent storage and HTTPS. Cloudflare Pages does not run Express.

Git provides history, review and rollback, and static hosting keeps the public attack surface small. The tradeoff is that edits are not live until committed and deployed, concurrent writers need conflict handling, and the admin host needs persistent storage and a secure deployment mechanism. This initial implementation saves locally; publishing builds locally and provides explicit Git/deployment instructions rather than silently pushing credentials or claiming a deployment occurred. A production GitHub integration should use a narrowly scoped installation token, optimistic concurrency and observable workflow status.

The existing exported website remains untouched. CMS output is generated into the ignored `dist/` directory; deploying it replaces the public site, so review it before connecting production. Sessions use a local file store for single-instance development; use a durable shared session store behind HTTPS before deploying the admin.
