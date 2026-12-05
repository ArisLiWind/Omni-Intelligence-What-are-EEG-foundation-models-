# Omni Intelligence 品牌与产品体系核心梳理

本项目是全域智能（Omni Intelligence）品牌与产品体系的核心梳理，以完整手册的方式呈现企业品牌、Omni EEG 脑机接口基座大模型、Omni Data 数据体系和 Omni 硬件与采集能力。它面向希望了解公司定位、产品能力、技术服务和应用生态的访客，也作为后续持续修改文案的工作底稿。

网站顶部依次是 `Omni Intellgence`、`Omni EEG Model`、`Omni Data Center` 和 `Omni BCI Hardware` 四个栏目。打开网站首先进入企业品牌画册；切换栏目，直接显示对应的完整可翻页手册。前三册保留了用户提供的原始 HTML 内容，分别为 17、10、13 页。硬件栏目为依据三册中设备、采集和模型接入信息整理的 3 页介绍，文字标注了来源与待验证范围。封面保留原稿的橙色，网页背景为中性灰，内页保留原稿的浅纸色。

书册使用双页展开、书脊阴影和纸张翻动动画。点击纸张中部或页角、下方按钮，或按键盘左右方向键翻页；窄屏会切换为单页。封面可翻开，末页可合上。页面保留 HTML 文字和 SVG 图表，普通文字可直接点击修改，SVG 标签点击后可在原位置修改。离开文字后，修改自动保存在当前浏览器。

右下角的“保存到 GitHub”可将本地修改提交到仓库中的 `edits.json`，供其他设备读取。该操作需要具备仓库 Contents 写入权限的 GitHub 细粒度令牌，令牌仅保留在当前浏览器标签页。也可先下载 JSON 修改备份。

本地预览可在项目目录运行 `python3 -m http.server 8765`，再打开 `http://127.0.0.1:8765/`。若从独立仓库的 GitHub Pages 发布，可选择 `main` 分支根目录，网站地址为 `https://ArisLiWind.github.io/Omni-Intelligence-What-are-EEG-foundation-models-/`。

规模、评测及产品状态来自原稿。模型排名是公司内部对比结果。硬件设备与同步能力按项目验证，展示内容不代表均已商品化。

翻页效果使用 [StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7，MIT 许可证见 `STPAGEFLIP-LICENSE.txt`。
