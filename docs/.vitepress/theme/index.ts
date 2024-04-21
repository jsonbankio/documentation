import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import "./styles/index.scss";
import Note from "../../../components/Note.vue";
import Logo from "../../../components/Logo.vue";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("Note", Note);
    app.component("Logo", Logo);
  },
} satisfies Theme;
