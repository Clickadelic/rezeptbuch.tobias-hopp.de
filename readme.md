# Toby's Rezeptbuch

<!-- app-version: 1.1.1 -->
<!-- version-badge:start -->

![Version](https://img.shields.io/badge/version-v1.1.1-blue)

<!-- version-badge:end -->

<img src="Screenshot-2025-10-29-233234.png" width="300" height="auto" alt="Rezeptbuch Vorschaue" />

## Description

Personal receipe book for food and cocktails. Users can register and login in order to publish receipes for food and cocktails.

Ingredients are registered globally and can be used by every user.

Every user has a it's own dashboard where receipes can be maintained.

## Production version

Change the version in the `app-version` marker above (without a leading `v`).
Run `npm run version:install-hook` once per clone. The pre-commit hook copies
that version to `VERSION`, updates the badge, and stages both files. Commit and
push to `prod`; deployment uses the same version in the site footer. The
installer will not overwrite an existing pre-commit hook.
