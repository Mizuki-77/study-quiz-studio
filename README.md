# 刷题复习工坊 · Study Quiz Studio

轻量级本地桌面刷题与多模态 AI 自动批改工具。支持导入 AI 根据课件/笔记生成的 `.quiz.json` 或 `.md` 试卷，客观题本地秒批，主观大题支持打字作答或**同一 Wi-Fi 手机扫码拍手写卷 1 秒传回电脑**，接入多模态视觉大模型后自动按采分点精批、输出复习总评与错题四要素表。

---

## 功能亮点

- **首页科目索引 + 考试阶段标签**：按课程自动归档，支持「期末 / 月考 / 期中 / 单元测试 / 专项练习」筛选与徽章标注。
- **做题前详细知识点梳理（支持直接导入 `.md` / `.guide.json`）**：点击试卷先进入专属「考前梳理」页，支持完整导入你的 Markdown 详细复习讲义/速背提纲（原样渲染多级章节、表格、公式符号、加粗重点与代码块），带左侧章节目录导航、进度勾选、历史薄弱点标红与「背诵自检」加粗关键词挖空遮罩；也支持一键导出 `.md` 或调用 AI 深度梳理，梳理完毕一键进入刷题。
- **多种导入方式**：拖拽或选择 `.quiz.json` / `.md` 试卷、直接粘贴文本预览、或把题包放进 `data/quizzes/` 一键刷新。
- **客观题秒批 + 大题拍照**：支持单选、多选、判断、填空与主观大题；手机扫码即调起相机拍手写过程，自动纠正方向并支持 90° 旋转。
- **多模态 AI 精批与复盘**：支持通义千问 DashScope、Google Gemini（AI Studio）、硅基流动、智谱 GLM 及任意 OpenAI 兼容接口；自动按采分点打分、写评语、生成薄弱点总评与错题四要素表，并可导出 Markdown 复习笔记。
- **独立桌面体验**：暖纸浅色 / 纯白极简 / 羊皮纸护眼 / 深夜暗色 4 套主题，支持在「外观与阅读设置」中实时调节字体（含自定义本机字体）、字号、行距、页面宽度与刷题偏好；Windows 绿色免安装，关闭窗口 3 秒后本地服务自动彻底退出，不留后台残留。
- **精修配色与交互动效**：四套主题重新调色（渐变主色、软阴影、羊皮纸暖棕配色），并加入按钮涟漪与流光、导航滑块、卡片悬停聚光、列表错峰入场、选项对错反馈动画、得分环绘制与数字滚动、彩色提示条与回到顶部；可在设置中一键「减少界面动效」。
- **离线 KaTeX 数学公式排版**：内置官方 KaTeX，自动渲染标准 LaTeX（`$...$` / `$$...$$` / `\(...\)` / `\[...\]`）与常见伪公式（如 `Σ_{1≤i,j≤n}`、分式 `n(n+1)/2`），覆盖题干、选项、解析、参考答案、梳理讲义与 AI 对话。
- **AI 学习助教对话抽屉**：顶栏与每道题卡/梳理页一键唤起多轮 AI 对话，打开时主页面保持清晰不模糊、支持边看题边提问，自动附带当前题目或讲义上下文、快捷提问、截图/草稿贴图与公式排版回复。
- **大题手写答卷排版**：主观大题参考答案默认呈现为「法式方格 + 蓝黑钢笔」答卷纸（自动对齐 `⇔`/等号推导链、生成 `Tableau de signes` 符号表与框选结论），可一键切换「横线答卷 + 碳黑楷体」或「标准印刷」，并完整保留护眼深夜暗色纸面与墨色适配。
- **隐私安全**：完全本地运行，零遥测、零云端上传；API Key 仅保存在本机 `data/config.json`。
- **全屏 / 宽屏自适应（v1.4.2）**：页面宽度默认「自适应」随窗口铺开；顶栏、做题栏、答题卡与章节目录吸顶互不遮挡（调字号亦自动对齐）；窗口 ≥ 1440px 时 AI 助教抽屉停靠在右侧、页面自动让位。
- **原地订正闭环（v1.4.4）**：做题页「写完即判对错」与交卷后「批改与总结」双入口支持原地订正；大题支持「带入原答案修改」、手机扫码/电脑拍照/贴图后调用 AI 对照原错点精批或自查掌握，客观题支持单/多/判/填空原地校验，附错因标签与订正笔记。交卷自动复用已核对大题结果（不重复消耗额度）并完整带入订正记录与原卷得分；历史记录、问 AI 上下文、Obsidian MD 导出及深色模式 Toast 同步适配。

---

## 同学快速上手（推荐下载绿色免安装版）

1. 前往 **[GitHub Releases 最新版本](https://github.com/Mizuki-77/study-quiz-studio/releases/latest)** 下载：
   - **`StudyQuizStudio-v1.4.4-win64-portable.zip`**（Windows 绿色免安装版，已内置官方 Python 3.14 运行时与 Pillow，**无需安装 Python 或任何依赖**）
2. 解压到任意文件夹，双击 **`刷题复习工坊.exe`** 即可使用。
   - 若 Windows SmartScreen 弹出「Windows 已保护你的电脑」（因为未购买商业签名证书），点击 **「更多信息」→「仍要运行」** 即可。
3. 软件已预装 **4 套示例题库**（思政课史论 2 套 + 数学法语 2 套），打开就能直接开刷。

---

## 配置 AI 自动批改（可选）

- **不填 API Key** 也能完整做题、客观题秒批、查看解析和大题标准参考答案。
- **填入 API Key** 后即可启用大题打字/手写照片的 AI 自动批改：
  1. 点击右上角「AI 未配置」打开设置窗口。
  2. **国内接口（推荐免代理）**：选择「通义千问 DashScope」「硅基流动」或「智谱 GLM」，填入 Key，代理保持「直连」。
  3. **海外接口（Google Gemini / OpenAI / OpenRouter）**：选择对应预设，填入 Key，代理推荐选「跟随系统代理」（或填入本机代理端口，如 Clash `127.0.0.1:7890` / v2ray `127.0.0.1:10808`）。
  4. 点击「测试连通性」通过后保存即可。

---

## 如何让 AI 帮你出题并导入

完整题包 Schema 与字段说明见 [出题与导入格式说明.md](出题与导入格式说明.md)。你也可以直接把下面这段话连同你的课件/笔记发给任意 AI（ChatGPT / Gemini / DeepSeek / Claude）：

```text
请根据我提供的课件/笔记出一套复习题，并直接输出符合 schema_version: 1 的 .quiz.json 文件。
顶层包含：schema_version(1), id, title, subject, exam_type(期末/月考/期中/单元测试/专项练习), description, duration_minutes, questions。
题型支持 single(单选), multi(多选), true_false(判断), fill(填空，配 acceptable_answers 数组), subjective(大题，配 hints, rubric[{point, score}], reference_answer)。
每道题都要有 id, type, section, score, tags, stem, explanation。
```

拿到 JSON 后，直接拖进软件顶部导入框，预览无误点「确认导入」就能开刷。

---

## 从源码运行（Windows / macOS / Linux）

需要 Python 3.10+（Pillow 为可选依赖，用于拍照 EXIF 自动转正与旋转）：

```bash
# 可选：安装 Pillow
pip install -r requirements.txt

# 方式一：跨平台命令行启动（自动打开浏览器 http://127.0.0.1:8765）
python server.py

# 方式二：Windows 独立桌面窗口模式
python desktop_app.pyw
```

重新编译 Windows 启动器 `刷题复习工坊.exe`（需 Windows 自带 `.NET Framework 4.x csc.exe` 与 Pillow）：

```bash
python scripts/build_desktop.py
```

构建 GitHub Release 压缩包（便携版 + 源码版）：

```bash
python scripts/build_release.py
```

---

## 开源协议与第三方组件声明

- 本项目源码基于 [MIT License](LICENSE) 开源。
- Windows 绿色免安装版内嵌了官方 [Python Embeddable Package](https://www.python.org/)（PSF License）与 [Pillow](https://python-pillow.org/)（MIT-CMU License），仅用于提供开箱即用的本地运行环境。
