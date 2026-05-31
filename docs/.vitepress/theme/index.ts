import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import "./styles/index.scss";
import Note from "../../../components/Note.vue";
import Logo from "../../../components/Logo.vue";
import JsbExample from "../../../components/JsbExample.vue";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("Note", Note);
    app.component("Logo", Logo);
    app.component("JsbExample", JsbExample);
  },
} satisfies Theme;
