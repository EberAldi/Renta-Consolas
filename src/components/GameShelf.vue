<template>
  <div class="shelf" role="img" aria-label="Estante con juegos de PlayStation, Xbox y Nintendo Switch">
    <div class="shelf-row">
      <template v-for="(g, i) in ordered" :key="g.t">
        <div v-if="i === slipAt" class="slip">
          <span class="slip-label">En uso</span>
          <span class="slip-time">00:42</span>
          <span class="slip-label">restante</span>
        </div>
        <div class="case" :class="[`case--${g.p}`, { 'case--lean': g.lean }]" :style="{ '--c': g.c, '--ink': g.ink ?? '#fff' }">
          <span class="case-band">{{ bands[g.p] }}</span>
          <span class="case-title">{{ g.t }}</span>
        </div>
      </template>
    </div>
    <div class="shelf-board" />
  </div>
</template>

<script>
export default {
  name: 'GameShelf',
  props: {
    // Posición del hueco con el tiempo restante; -1 para no mostrarlo
    slipAt: { type: Number, default: 6 },
    // Desde qué juego empieza el estante
    start: { type: Number, default: 0 },
  },
  data() {
    return {
      bands: { ps5: 'PS5', ps4: 'PS4', xbox: 'XBOX', switch: 'NSW' },
      // Títulos de muestra: el catálogo real vive en el backend
      games: [
        { t: 'Spider-Man 2', p: 'ps5', c: '#8f1d22' },
        { t: 'God of War Ragnarök', p: 'ps5', c: '#33424d' },
        { t: 'EA Sports FC 25', p: 'ps5', c: '#17382c' },
        { t: 'Gran Turismo 7', p: 'ps5', c: '#d8d8d6', ink: '#1c1c1d' },
        { t: 'Astro Bot', p: 'ps5', c: '#2d6fb0' },
        { t: 'Tekken 8', p: 'ps5', c: '#1b1b1e' },
        { t: 'Halo Infinite', p: 'xbox', c: '#33503c' },
        { t: 'Forza Horizon 5', p: 'xbox', c: '#c4632a', ink: '#141415' },
        { t: 'Gears 5', p: 'xbox', c: '#3a4048' },
        { t: 'Mortal Kombat 1', p: 'xbox', c: '#1f1d1c', lean: true },
        { t: 'Zelda: Tears of the Kingdom', p: 'switch', c: '#2f5a4c' },
        { t: 'Mario Kart 8 Deluxe', p: 'switch', c: '#b8342b' },
        { t: 'Super Smash Bros. Ultimate', p: 'switch', c: '#27272b' },
        { t: 'Splatoon 3', p: 'switch', c: '#d9c437', ink: '#1c1c1d' },
        { t: 'Metroid Dread', p: 'switch', c: '#7c2026' },
        { t: 'Kirby y la tierra olvidada', p: 'switch', c: '#d58a9c', ink: '#1c1c1d' },
        { t: 'Bloodborne', p: 'ps4', c: '#24262b' },
        { t: 'The Last of Us Part II', p: 'ps4', c: '#3d4a44' },
        { t: 'Uncharted 4', p: 'ps4', c: '#8a6a45' },
        { t: 'Crash Bandicoot 4', p: 'ps4', c: '#c96a1f', ink: '#141415' },
        { t: 'Red Dead Redemption 2', p: 'ps4', c: '#a2261f' },
        { t: 'Minecraft', p: 'xbox', c: '#4d6b35' },
        { t: 'Cuphead', p: 'xbox', c: '#d9cba6', ink: '#1c1c1d' },
        { t: 'Sea of Thieves', p: 'xbox', c: '#1f5560' },
      ],
    }
  },
  computed: {
    ordered() {
      return [...this.games.slice(this.start), ...this.games.slice(0, this.start)]
    },
  },
}
</script>

<style scoped>
.shelf { overflow: hidden; }
.shelf-row {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 320px;
  padding: 0 12px;
}
.case {
  --plastic: #1d4fa3;
  flex: 1 0 40px;
  max-width: 52px;
  height: 284px;
  display: flex;
  flex-direction: column;
  border-radius: 3px 3px 0 0;
  overflow: hidden;
  background: var(--c);
  color: var(--ink);
  box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.16), inset -2px 0 0 rgba(0, 0, 0, 0.28);
}
.case--ps5 { --plastic: #e9e9ea; --plastic-ink: #1c1c1d; }
.case--ps4 { --plastic: #1d4fa3; --plastic-ink: #fff; }
.case--xbox { --plastic: #1c7a2e; --plastic-ink: #fff; }
.case--switch { --plastic: #c3202b; --plastic-ink: #fff; height: 256px; }
.case--lean { transform: rotate(-4deg); transform-origin: bottom right; margin: 0 2px 0 18px; }
.case-band {
  flex: none;
  padding: 8px 0;
  background: var(--plastic);
  color: var(--plastic-ink);
  font-size: 0.6875rem;
  font-weight: 600;
  font-stretch: 80%;
  line-height: 1;
  text-align: center;
}
.case-title {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  align-self: center;
  padding: 12px 0;
  writing-mode: vertical-rl;
  font-size: 1rem;
  font-weight: 600;
  font-stretch: 75%;
  line-height: 1;
  white-space: nowrap;
}
.slip {
  flex: none;
  width: 72px;
  margin: 0 6px;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: var(--nx-paper);
  color: var(--nx-paper-ink);
}
.slip-label { font-size: 0.75rem; line-height: 1; color: var(--nx-paper-ink-2); }
.slip-time { font-size: 1.5rem; font-weight: 600; font-stretch: 75%; line-height: 1; font-variant-numeric: tabular-nums; }
.shelf-board { height: 12px; background: #3a3a3d; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14); }

@media (max-width: 767px) {
  .shelf-row { height: 248px; padding: 0 8px; }
  .case { height: 224px; }
  .case--switch { height: 204px; }
  .case-title { font-size: 0.875rem; }
}
</style>
