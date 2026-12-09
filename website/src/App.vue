<template>
  <div id="app" :data-theme="activeTheme">
    <app-header/>
    <main>
      <homepage/>
    </main>
    <app-footer/>
  </div>
</template>

<script>
import AppHeader from "./layout/AppHeader.vue";
import AppFooter from "./layout/AppFooter.vue";
import Homepage from "./views/Homepage.vue";
import { resolvedTheme } from "./theme";

export default {
  components: { AppHeader, AppFooter, Homepage },
  computed: {
    activeTheme() {
      return resolvedTheme();
    }
  }
};
</script>

<style src="./assets/pixelsmeasure.css"></style>
