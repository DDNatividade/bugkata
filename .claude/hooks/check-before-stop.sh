#!/usr/bin/env bash
# Hook "Stop" de Claude Code: no deja terminar si `npm run check` falla.
# Exit 2 = Claude Code no se detiene y recibe la salida para corregir.
export NVM_DIR="$HOME/.nvm"
# shellcheck disable=SC1091
[ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh" --no-use
[ -f .nvmrc ] && nvm use --silent 2>/dev/null || nvm use --silent --lts 2>/dev/null
input="$(cat)"
if echo "$input" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  # Ya está corrigiendo tras un bloqueo previo: volvemos a comprobar igualmente.
  :
fi
cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)" || exit 0
if out="$(npm run check 2>&1)"; then
  exit 0
fi
echo "npm run check ha fallado. No puedes terminar hasta dejarlo en verde. Últimas líneas:" >&2
echo "$out" | tail -40 >&2
exit 2
