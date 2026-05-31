import {defineConfig} from 'vitepress'
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

// https://vitepress.dev/reference/site-config
export default defineConfig({
    lang: "en-US",
    title: "JsonBank Documentation",
    description: "Official JsonBank Documentation and SDKs",
    head: [
        [
            "link",
            {
                rel: "canonical",
                href: "https://docs.jsonbank.io",
            },
        ],
        [
            "link",
            {
                rel: "stylesheet",
                href: "https://fonts.googleapis.com/css2?family=Fira+Code:wght@480&family=PT+Sans&family=Roboto+Condensed&display=swap",
            },
        ],
        [
            "link",
            {
                rel: "stylesheet",
                href: "/icons/css/all.min.css",
            },
        ],
        // favicon
        ["link", {rel: "icon", href: "/favicon.ico"}],
        // social / open graph
        ["meta", { property: "og:type", content: "website" }],
        ["meta", { property: "og:title", content: "JsonBank Documentation" }],
        ["meta", { property: "og:description", content: "Official JsonBank Documentation and SDKs — store and serve JSON via API and SDKs." }],
        ["meta", { property: "og:url", content: "https://docs.jsonbank.io" }],
        ["meta", { name: "twitter:card", content: "summary" }],
        ["meta", { name: "twitter:title", content: "JsonBank Documentation" }],
        ["meta", { name: "twitter:description", content: "Official JsonBank Documentation and SDKs." }],
    ],

    themeConfig: {
        // https://vitepress.dev/reference/default-theme-config
        // nav: [
        //     {text: 'Home', link: '/'},
        //     {text: 'Examples', link: '/markdown-examples'}
        // ],
        nav: [
            { text: "Home", link: "/" },
            { text: "Concepts", link: "/concepts/" },
            { text: "JSB Query", link: "/jsb-query/" },
            {
                text: "SDKs",
                items: [
                    {
                        text: "Choose your language",
                        link: "/sdks/",
                    },
                    {
                        text: "Javascript",
                        link: "/sdks/javascript/",
                    },
                    {
                        text: "GoLang",
                        link: "/sdks/golang/",
                    },
                    {
                        text: "Rust",
                        link: "/sdks/rust/",
                    },
                    {
                        text: "Python",
                        link: "/sdks/python/",
                    },
                ],
            },
            { text: "Webhooks", link: "/webhooks/" },
            {
                text: "Links",
                items: [
                    {
                        text: "jsonbank.io",
                        link: "https://jsonbank.io",
                    },
                    {
                        text: "blog.jsonbank.io",
                        link: "https://blog.jsonbank.io",
                    },
                ],
            },
        ],

        // Left sidebar: persistent quick shortcuts to each SDK, so the languages
        // aren't only reachable via the nav dropdown. Within-page navigation
        // (getDocumentMeta(), ...) lives in the right-hand outline below.
        sidebar: [
            { text: "Concepts", link: "/concepts/" },
            { text: "JSB Query", link: "/jsb-query/" },
            {
                text: "SDKs",
                items: [
                    { text: "JavaScript", link: "/sdks/javascript/" },
                    { text: "GoLang", link: "/sdks/golang/" },
                    { text: "Rust", link: "/sdks/rust/" },
                    { text: "Python", link: "/sdks/python/" },
                ],
            },
            { text: "Webhooks", link: "/webhooks/" },
        ],

        // Right-hand "On this page" outline: show h2 + h3 so the SDK methods
        // (### getDocumentMeta(), ### getContent(), ...) are listed.
        outline: "deep",

        socialLinks: [
            {icon: "github", link: "https://github.com/jsonbankio"},
            {icon: "twitter", link: "https://twitter.com/jsonbank"},
        ],

        search: {
            provider: "local",
        }
    },
    markdown: {
        code: {lineNumbers: false},
    },
    vite: {
        css: {
            postcss: {
                plugins: [tailwindcss, autoprefixer],
            },
        }
    }
})
