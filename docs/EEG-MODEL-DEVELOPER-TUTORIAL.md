# EEG 模型开发者教程

这是一条从原始 EEG 到可复现实验、基础模型微调和公开评测的实践路线。教程把成熟开源项目放在同一条工程链路中，适合需要快速进入 EEG 模型开发的算法、数据和工程团队。

## 1. 先建立正确的工程边界

EEG 模型开发至少包含四层工作：

1. **信号层**：读取文件、通道命名、采样率、参考电极、滤波、伪迹和事件。
2. **数据层**：按被试划分训练集、验证集和测试集，记录数据版本、标签来源和许可。
3. **模型层**：监督模型、预训练模型、下游适配器和推理接口。
4. **评测层**：跨被试、跨设备、跨任务测试，报告随机种子、预处理和资源消耗。

不要在同一被试的相邻 epoch 之间随机切分后宣称模型具备跨被试泛化能力。每次实验都要同时报告 subject-wise 结果和整体平均结果。

## 2. 推荐的开源工具栈

| 目标 | 推荐项目 | 用法 |
| --- | --- | --- |
| 数据读取与预处理 | [MNE-Python](https://mne.tools/stable/auto_tutorials/) | Raw、事件、epoch、通道位置、可视化和报告 |
| 传统与深度学习基线 | [Braindecode](https://github.com/braindecode/braindecode) | EEGClassifier、数据集适配、增强和解码模型 |
| 通用多模态基础模型 | [Universal Brain](https://github.com/facebookresearch/universal-brain) | 加载 EEG、MEG、iEEG、fNIRS 和 fMRI 的统一模型 |
| EEG foundation model 评测 | [NeuralBench](https://github.com/facebookresearch/neuroai/tree/main/docs/neuralbench) | 统一运行下游任务和比较适配策略 |
| 模型集成机会 | [Braindecode issue #1201](https://github.com/braindecode/braindecode/issues/1201) | 追踪 EEG foundation model 和监督基线的接入任务 |
| 模型检索 | [NeuroInfra 模型目录](https://neuroinfra.eeg.fm/models/) | 对照模型、规模、论文和可用代码 |

EEGPT、LaBraM、BENDR、CBraMod、EEG-DINO 等模型的代码和许可状态不同。使用前必须打开原仓库确认 checkpoint、数据许可和商业使用限制，不能仅根据论文标题推断可用性。

## 3. 建立环境

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -U pip
python -m pip install mne braindecode torch scikit-learn pandas matplotlib
```

固定 Python、PyTorch、CUDA 和数据版本。将环境导出为 `requirements.txt` 或 `environment.yml`，并把 GPU 型号、显存和 batch size 写入实验记录。

## 4. 从一个可解释的基线开始

先用 MNE 完成读取、事件解析和 epoch，再用简单模型建立可信的下限。下面的代码展示数据流，文件名和事件编号需要按数据集修改。

```python
import mne
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

raw = mne.io.read_raw_fif("subject-01_raw.fif", preload=True)
raw.filter(1.0, 40.0)
events, event_id = mne.events_from_annotations(raw)
epochs = mne.Epochs(
    raw, events, event_id=event_id, tmin=-0.2, tmax=0.8,
    baseline=(None, 0), preload=True
)

X = epochs.get_data(copy=True)
y = epochs.events[:, -1]
X = X.reshape(len(X), -1)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000))
model.fit(X, y)
```

这个基线用于发现标签错位、通道顺序错误、数据泄漏和异常样本。基线没有通过之前，不要直接投入大型基础模型微调。

## 5. 进入 Braindecode 的训练流程

Braindecode 提供数据集、窗口化、增强和常用 EEG 架构。实践时先选择一个公开数据集，写出一个可以在 CPU 或小 GPU 上运行的 smoke test，再扩大训练规模。

建议训练脚本至少包含：

- `--seed`、`--subject-split`、`--dataset-version` 和 `--preprocessing-version`
- 训练、验证、测试指标和每个被试的指标
- 最佳 checkpoint、最终 checkpoint 和配置文件
- 训练日志、显存、运行时间和失败重试信息

## 6. 使用基础模型做下游适配

基础模型适配通常有三种方式：冻结 backbone 训练线性头，使用较小学习率进行全量微调，或只训练 adapter。第一轮实验建议按这个顺序执行，便于判断预训练表示是否真的有帮助。

每个模型适配都要明确：

1. 输入通道数和通道名称映射。
2. 采样率、窗口长度、归一化和参考方式。
3. checkpoint 版本和下载地址。
4. 冻结层、学习率、warmup、batch size 和训练轮数。
5. 目标任务、标签定义和评测指标。

通道不匹配时不要静默填零。应记录插值或通道映射文件，并在实验输出中保存映射结果。

## 7. 评测与复现

用 [NeuralBench](https://github.com/facebookresearch/neuroai/tree/main/docs/neuralbench) 或 [EEG-FM-Bench](https://github.com/xw1216/EEG-FM-Bench) 的思路组织评测。至少包含：

- 被试独立划分，避免同一被试跨 split。
- 与监督基线比较，不能只报告 foundation model 的单个分数。
- AUROC、balanced accuracy、F1 或回归指标的适用说明。
- 多个随机种子或置信区间。
- 跨设备、跨数据集或跨任务的泛化结果。
- 失败案例、类别不平衡和缺失通道分析。

将评测结果保存为机器可读的 JSON 或 CSV，再生成图表。这样别人可以复跑单个任务，也可以重建总表。

## 8. 贡献开源项目的标准流程

1. 先读仓库的 `CONTRIBUTING.md`、许可证和现有测试。
2. 在 issue 中确认任务没有被认领，并写清实现方案。
3. 先补最小复现或测试，再实现模型和文档。
4. 对新模型提供配置、权重加载、输入约定、最小示例和限制说明。
5. 在本地运行格式检查、单元测试和一个小规模训练 smoke test。
6. Pull request 中说明数据来源、许可、指标、资源消耗和已知限制。

目前最适合继续跟进的公开入口是 [Braindecode #1201](https://github.com/braindecode/braindecode/issues/1201)，它明确列出了将新的 EEG foundation model 和监督基线接入统一评测的工作项。提交前应先与维护者确认模型优先级、权重许可和验收标准。

截至本教程更新，#1201 已给出适合作为首个贡献的候选。TMSA-Net 使用 MIT 许可，适合先做 CPU 输出和梯度对齐。TFM-Tokenizer 的代码和权重均标注 MIT，但它使用 200 Hz STFT、`n_fft=200`、hop 100，并把输入通道限制为 16。实现前应在 issue 中确认 checkpoint、预处理和维护者希望的 API，再开始移植。

## 9. 开发完成检查表

- [ ] 数据许可、模型许可和 checkpoint 来源已记录。
- [ ] 通道、采样率、参考和预处理已写入配置。
- [ ] subject-wise split 已验证，没有跨 split 泄漏。
- [ ] 监督基线和基础模型结果使用相同评测协议。
- [ ] 至少有一个可在小规模数据上运行的 smoke test。
- [ ] 结果、配置、日志和随机种子可以复现。
- [ ] PR 或提交说明了实际价值和验证方式。

## 参考入口

- [MNE-Python tutorials](https://mne.tools/stable/auto_tutorials/)
- [Braindecode](https://github.com/braindecode/braindecode)
- [Universal Brain](https://github.com/facebookresearch/universal-brain)
- [NeuralBench benchmark guide](https://github.com/facebookresearch/neuroai/blob/main/docs/neuralbench/full_benchmark.rst)
- [EEG-FM-Bench](https://github.com/xw1216/EEG-FM-Bench)
- [EEG foundation model survey](https://arxiv.org/abs/2601.17883)
