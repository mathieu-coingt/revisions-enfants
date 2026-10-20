<script setup>
/**
 * Numéro de version discret, en bas à gauche du bloc principal.
 * La valeur vient de `package.json` (voir `src/lib/version.js`).
 */
import { APP_VERSION } from '../lib/version'
</script>

<template>
    <p class="text-xs text-slate-500 select-none">v{{ APP_VERSION }}</p>
</template>
