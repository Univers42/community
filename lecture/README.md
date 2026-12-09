# GitHub lecture

## Join Univers42

To request a membership invitation, reply from your GitHub account in the [community discussion](https://github.com/orgs/Univers42/discussions/3). You can also use the [private request form](https://univers42.github.io/community/join/).

Owners can review public replies in the discussion and private requests in the [admin dashboard](https://univers42-membership.growingblackbird32.chatgpt.site/admin/membership). Sign in to the dashboard with the authorized account. To approve a request, open [Univers42 → People](https://github.com/orgs/Univers42/people), choose **Invite member**, and invite the applicant’s username with the **Member** role. For private requests, record the outcome in the dashboard. Membership begins when the applicant accepts the invitation.

## Run a separate Express instance

1. Use Node.js 20. Run `npm install` and `npm run build`.
2. Set `MEMBERSHIP_ADMIN_PASSWORD` to a random password and `MEMBERSHIP_DATA_DIR` to a private, persistent directory outside `dist/` and `src/`. Run a single instance with `npm start` behind HTTPS.
3. Share the server’s `/join` URL. Open `/admin/membership` on that server and sign in as `admin` with the configured password to review requests.
