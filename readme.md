# Toby's Rezeptbuch

<!-- version-badge:start -->
<!-- version-badge:end -->

<img src="Screenshot-2025-10-29-233234.png" width="300" height="auto" alt="Rezeptbuch Vorschaue" />

## Description
Personal receipe book for food and cocktails. Users can register and login in order to publish receipes for food and cocktails.

Ingredients are registered globally and can be used by every user.

Every user has a it's own dashboard where receipes can be maintained.

## Production version

Set `VITE_APP_VERSION` in your local `.env` without a leading `v`. Before
committing and pushing to `prod`, run `npm run version:sync` and commit the
updated `VERSION` file. The deployment uses this version for the site footer
and updates the badge on the `prod` branch after a successful deployment.
The default branch's README is not updated automatically.

