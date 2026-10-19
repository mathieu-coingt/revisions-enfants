#!/usr/bin/env bash
# Crée le dépôt GitHub et envoie le code (nécessite git et GitHub CLI : gh auth login)
set -e
git init -b main
git add .
git commit -m "Révisions CM1 - CM2"
gh repo create revisions-cm1-cm2 --public --source=. --push
