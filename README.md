# 基于 GUTA-ATCE 与 LightGBM-SHAP 的 MODIS 地表温度天底校正及 SUHII 归因分析
本仓库为论文《[在这里填你的论文题目]》的实验配套代码。研究主要包含两部分：
1. 在 Google Earth Engine (GEE) 平台构建 **GUTA-ATCE** 模型，完成 MODIS 地表温度（LST）的天底校正及地表城市热岛强度（SUHII）计算。
2. 在本地 Python 环境下，使用 **LightGBM + SHAP** 进行驱动因素归因分析。

## 1. 数据准备
* **城市地表属性数据**：来源于 U-Surf 数据集（*U-Surf: A global 1km spatially continuous urban surface property dataset for kilometer-scale urban-resolving Earth system modeling*，DOI: [10.5194/essd-2024-416](https://doi.org/10.5194/essd-2024-416)）。
* **注意**：由于原始`.tif` 数据体积过大，本仓库未直接上传。请自行前往上述论文链接下载所需数据并上传至您的 GEE Assets，或替换为其他同类城市数据集。

## 2. 运行流程
### 第一部分：GEE 天底校正与 SUHII 计算（`gee/` 文件夹）
请按以下顺序在 GEE 中依次运行脚本：
1. `LST_Original`：获取原始 MODIS LST 数据
2. `NDVI`：计算归一化植被指数
3. `Kernel`：核函数计算
4. `Parameters`：模型参数计算
5. `LST_Nadir`：生成天底校正后的地表温度
6. `Validation`：校正结果验证实验
7. `LST_Dif`：计算校正前后的 LST 差异
8. `Urban_rural`：划分城乡区域（Nadir / Original）
9. `SUHII`：计算不同情景下的 SUHII（Nadir / Original / Uniform）
10. `SUHII_Dif`：计算 SUHII 差异
11. `Export_CSV`：导出分析所需的 CSV 数据表（作为第二部分的输入）

### 第二部分：LightGBM-SHAP 归因分析（`python/` 文件夹）
在本地 Python 环境中运行（需安装 `pandas`、`numpy`、`scikit-learn`、`lightgbm`、`shap` 等常用库），请按以下顺序执行：
1. `data_filter.py`：读取 GEE 导出的 CSV 并进行数据筛选
2. `normalization.py`：特征归一化处理
3. `LightGBM-SHAP.py`：LightGBM_SHAP模型训练与评估和归因分析与可视化

## 3. 引用说明
如果本代码对您的研究有所帮助，请引用我们的论文：
> [论文发表后，可在此补充完整的引用格式]
