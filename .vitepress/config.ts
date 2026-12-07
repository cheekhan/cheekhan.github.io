import { defineConfig } from "vitepress";
import UnoCSS from "unocss/vite";
import { transformerTwoslash } from "@shikijs/vitepress-twoslash";

// Zenith 特性开关（支持页面 Frontmatter 覆写）
const zenithConfig = {
  i18n: false,
  versionSwitcher: false,
  helpful: false,
  zenModeToggle: false,
  contributors: false,
  themePicker: false,
  banner: false,
  pwaStatus: false,
  blog: false,
  commandPalette: true,
  mediumZoom: true,
  readingMetrics: true,
  readingProgressBar: true,
  linkPreview: true,
  keyboardShortcuts: true,
  codeFolding: true,
  zenMode: true,
};

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base: "/",
  lang: "zh-CN",
  title: "CheeKhan",
  description: "CheeKhan 知识库：国学、会计管理、省事考试与自传",
  themeConfig: {
    // Zenith 主题特性开关
    zenith: zenithConfig,
    // 导航栏
    logo: "/icon.jpg",
    nav: [
      { text: "国学", link: "/国学/01-传统哲学/01.世界观" },
      { text: "会计管理", link: "/会计管理/01-会计初级实务/01.实务基础" },
      { text: "省事考试", link: "/省事考试/01-行测/01.言语理解" },
      { text: "自传", link: "/自传/01.出生" },
    ],
    sidebar: {
      "/国学/": [
        {
          text: "传统哲学",
          items: [
            { text: "哲学背景教材", link: "/国学/01-传统哲学/01.世界观" },
            { text: "干支运算教材", link: "/国学/01-传统哲学/02.天干地支" },
          ],
        },
      ],
      "/会计管理/": [
        {
          text: "初级会计实务",
          items: [
            { text: "实务基础", link: "/会计管理/01-会计初级实务/01.实务基础" },
            { text: "资产类科目", link: "/会计管理/01-会计初级实务/02.资产类科目" },
            { text: "成本类科目", link: "/会计管理/01-会计初级实务/03.成本类科目" },
            { text: "损益类科目", link: "/会计管理/01-会计初级实务/04.损益类科目" },
            { text: "负债类科目", link: "/会计管理/01-会计初级实务/05.负债类科目" },
            { text: "所有者权益类科目", link: "/会计管理/01-会计初级实务/06.所有者权益类科目" },
          ],
        },
        {
          text: "初级会计经济法",
          items: [
            { text: "经济法基础", link: "/会计管理/02-会计初级经济法/01.经济法基础" },
          ],
        },
        {
          text: "ERP",
          items: [
            { text: "ERP调研", link: "/会计管理/03-ERP/01.ERP调研" },
          ],
        },
      ],
      "/省事考试/": [
        {
          text: "行测",
          items: [
            { text: "言语理解", link: "/省事考试/01-行测/01.言语理解" },
            { text: "资料分析", link: "/省事考试/01-行测/02.资料分析" },
            { text: "判断推理", link: "/省事考试/01-行测/03.判断推理" },
            { text: "政治理论", link: "/省事考试/01-行测/04.政治理论" },
          ],
        },
      ],
      "/自传/": [
        {
          text: "自传",
          items: [
            { text: "出生", link: "/自传/01.出生" },
            { text: "童年", link: "/自传/02.童年" },
          ],
        },
      ],
    },
    // 右侧目录显示层级：h2 ~ h3
    outline: {
      level: [2, 3],
      label: "本页目录",
    },
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/cheekhan/cheekhan.github.io",
      },
    ],
    lastUpdated: {
      text: "更新于",
      formatOptions: {
        dateStyle: "full",
        timeStyle: "medium",
      },
    },
    search: {
      provider: "local",
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: "搜索文档",
                buttonAriaLabel: "搜索文档",
              },
              modal: {
                displayDetails: "显示详细列表",
                resetButtonTitle: "重置搜索",
                backButtonTitle: "关闭搜索",
                noResultsText: "无法找到相关结果",
                footer: {
                  selectText: "选择",
                  selectKeyAriaLabel: "回车键",
                  navigateText: "切换",
                  navigateUpKeyAriaLabel: "向上箭头",
                  navigateDownKeyAriaLabel: "向下箭头",
                  closeText: "关闭",
                  closeKeyAriaLabel: "退出键",
                },
              },
            },
          },
        },
        miniSearch: {
          options: {
            // 中文使用 Intl.Segmenter 分词，西文按标点拆分
            tokenize(text) {
              if (typeof text !== "string") return [];
              if (/[\u4e00-\u9fa5]/.test(text) && typeof Intl !== "undefined" && Intl.Segmenter) {
                const segmenter = new Intl.Segmenter("zh-CN", { granularity: "word" });
                const tokens: string[] = [];
                for (const { segment } of segmenter.segment(text)) {
                  const s = segment.trim();
                  if (s) tokens.push(s.toLowerCase());
                }
                return tokens;
              }
              return text
                .toLowerCase()
                .split(/[\s,./\\;:'"[\]{}|`~!@#$%^&*()_+\-=?<>]+/)
                .filter(Boolean);
            },
          },
          searchOptions: {
            fuzzy: 0.2,
            prefix: true,
            boost: { title: 4, text: 2, titles: 1 },
          },
        },
      },
    },
  },
  markdown: {
    math: true,
    lineNumbers: true,
    codeTransformers: [transformerTwoslash()],
    config(md) {
      const defaultFence = md.renderer.rules.fence!;
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx];
        const lang = token.info.trim().split(/\s+/)[0];
        if (lang === "mermaid") {
          const key = `mermaid-${idx}`;
          const code = encodeURIComponent(token.content);
          return `<Mermaid id="${key}" code="${code}" />\n`;
        }
        if (lang === "markmap") {
          const key = `markmap-${idx}`;
          const code = encodeURIComponent(token.content);
          return `<Markmap id="${key}" code="${code}" />\n`;
        }
        const rendered = defaultFence(tokens, idx, options, env, self);

        // 修正 VitePress 内置行号插件与 Twoslash 混用时行号提前截断的问题
        const wrapperIdx = rendered.indexOf('<div class="line-numbers-wrapper"');
        if (wrapperIdx !== -1) {
          const matchStartLineNumber = token.info.match(/=(\d+)/);
          const startLineNumber = matchStartLineNumber ? parseInt(matchStartLineNumber[1], 10) : 1;
          const codeBeforeWrapper = rendered.slice(0, wrapperIdx);
          const cleanCode = codeBeforeWrapper
            .replace(/<template\s+(?:v-slot:popper|#popper)[\s\S]*?<\/template>/g, "")
            .replace(/<span\s+class="[^"]*twoslash-floating[^"]*"[\s\S]*?<\/span>\s*<\/span>\s*<\/span>/g, "");
          const lineMatches = cleanCode.match(/class="line(?:\s+[^"]*)?"/g);
          const rawLines = token.content.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n").length;
          const lineCount = lineMatches ? lineMatches.length : rawLines;
          const lineNumbersCode = Array.from(
            { length: lineCount },
            (_, i) => `<span class="line-number">${i + startLineNumber}</span><br>`
          ).join("");
          return rendered.replace(
            /<div class="line-numbers-wrapper"[^>]*>[\s\S]*?<\/div>/,
            `<div class="line-numbers-wrapper" aria-hidden="true">${lineNumbersCode}</div>`
          );
        }

        return rendered;
      };
    },
  },
  head: [
    // 防止强调色盘刷新时闪烁
    [
      "script",
      {},
      `(function(){try{var p=localStorage.getItem('zenith-theme-palette');if(p&&p!=='indigo'){document.documentElement.dataset.themePalette=p;}}catch(e){}})();`,
    ],
  ],
  vite: {
    plugins: [UnoCSS()],
  },
});
