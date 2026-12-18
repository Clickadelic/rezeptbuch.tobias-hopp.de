# Toby's Rezeptbuch

<!-- version-badge:start -->
![Version](https://img.shields.io/badge/version-v1.0.0-blue)
<!-- version-badge:end -->

<img src="Screenshot-2025-10-29-233234.png" width="300" height="auto" alt="Rezeptbuch Vorschaue" />

## Description
Personal receipe book for food and cocktails. Users can register and login in order to publish receipes for food and cocktails.

Ingredients are registered globally and can be used by every user.

Every user has a it's own dashboard where receipes can be maintained.

## Production version

Set `APP_VERSION` in your local `.env` without a leading `v`. Run
`npm run version:install-hook` once per clone. The hook copies the version to
`VERSION` and stages it on each commit. Commit after changing the version,
then push to `prod`. Deployment uses it for the site footer and updates the
badge on the `prod` branch. The default branch's README is not updated
automatically. The installer will not overwrite an existing pre-commit hook.

