import pandas as pd
import numpy as np
import lightgbm as lgb
import shap
import os
from sklearn.model_selection import train_test_split
from matplotlib.colors import LinearSegmentedColormap
import matplotlib.gridspec as gridspec

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns

file_path = r'your_project_id'
save_dir = r'your_project_id'


INVERT_LST_DIFF_TARGET = False
if not os.path.exists(save_dir):
    os.makedirs(save_dir)

plt.rcParams['font.family'] = 'serif'
plt.rcParams['font.serif'] = ['Times New Roman']
plt.rcParams['mathtext.fontset'] = 'custom'
plt.rcParams['mathtext.rm'] = 'Times New Roman'
plt.rcParams['mathtext.it'] = 'Times New Roman:italic'
plt.rcParams['mathtext.bf'] = 'Times New Roman'
plt.rcParams['axes.unicode_minus'] = True
plt.rcParams['figure.facecolor'] = 'white'
plt.rcParams['axes.facecolor'] = 'white'
plt.rcParams['savefig.facecolor'] = 'white'
plt.rcParams['axes.linewidth'] = 0.8
plt.rcParams['font.size'] = 12
plt.rcParams['font.weight'] = 'normal'
plt.rcParams['axes.labelweight'] = 'normal'
plt.rcParams['axes.titleweight'] = 'normal'

print("正在加载数据...")
df = pd.read_csv(file_path)

feature_order = [
    'hw', 'lp', 'height', 'urban', 'lcz', 'svf',
    'ndvi', 'sza', 'vza_signed', 'raa', 'wind_speed', 'sr'
]

norm_features = [f'{name}_norm' for name in feature_order]
raw_features = [
    'lcz' if name == 'lcz' else f'{name}_raw'
    for name in feature_order
]

missing_columns = [
    col for col in norm_features + raw_features + ['lst_diff_target']
    if col not in df.columns
]
if missing_columns:
    raise ValueError(f'输入数据缺少列：{missing_columns}')

X_norm = df[norm_features]
X_raw = df[raw_features]

target_raw = pd.to_numeric(
    df['lst_diff_target'],
    errors='raise'
)

if INVERT_LST_DIFF_TARGET:
    y = -target_raw
    print('目标变量已取反：δLST = -lst_diff_target')
else:
    y = target_raw
    print('目标变量未取反：δLST = lst_diff_target')

indices = np.arange(len(df))

train_idx, test_idx = train_test_split(
    indices,
    train_size=20000,
    random_state=42
)

X_train_norm = X_norm.iloc[train_idx]
y_train = y.iloc[train_idx]

X_test_norm = X_norm.iloc[test_idx]
X_test_raw = X_raw.iloc[test_idx]

feature_labels = {
    'hw': 'h/w',
    'lp': 'lp',
    'height': 'height',
    'urban': 'urban',
    'lcz': 'LCZ',
    'svf': 'SVF',
    'ndvi': 'NDVI',
    'sza': 'SZA',
    'vza_signed': 'VZA',
    'raa': 'RAA',
    'wind_speed': 'Wind',
    'sr': 'SR'
}

clean_feature_names = [feature_labels[name] for name in feature_order]

print(f"参与训练特征数：{len(norm_features)}")

print("正在训练 LightGBM 模型...")

model = lgb.LGBMRegressor(
    n_estimators=800,
    learning_rate=0.05,
    max_depth=8,
    num_leaves=63,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42
)

model.fit(X_train_norm, y_train)

print("正在计算 SHAP 值...")

explainer = shap.TreeExplainer(model)
shap_values = explainer.shap_values(X_test_norm)

figure3_palette = [
    '#E8F2F1',
    '#C5DCE7',
    '#9DBFD8',
    '#7E9CC8',
    '#7B7DB8',
    '#895AA8'
]

colors_A = figure3_palette
cmap_A = LinearSegmentedColormap.from_list(
    'figure3_importance',
    figure3_palette
)

cmap_B = LinearSegmentedColormap.from_list(
    'figure3_correlation',
    [
        figure3_palette[3],
        figure3_palette[1],
        '#FFFFFF',
        figure3_palette[4],
        figure3_palette[5]
    ]
)

colors_C = {
    'line': figure3_palette[5],
    'fill': figure3_palette[1],
    'scatter': figure3_palette[2],
    'hist': figure3_palette[3],
    'highlight': figure3_palette[4]
}

feature_axis_config = {
    'hw':         {'xlim': (0, 5),      'xticks': [0, 1, 2, 3, 4, 5]},
    'lp':         {'xlim': (0, 1),      'xticks': [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]},
    'height':     {'xlim': (0, 50),     'xticks': [0, 10, 20, 30, 40, 50]},
    'urban':      {'xlim': (0.3, 1.0),  'xticks': [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]},
    'lcz':        {'xlim': (0.5, 10.5), 'xticks': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]},
    'svf':        {'xlim': (0, 1),      'xticks': [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]},
    'ndvi':       {'xlim': (0, 1),      'xticks': [0.0, 0.2, 0.4, 0.6, 0.8, 1.0]},
    'sza':        {'xlim': (0, 90),     'xticks': [0, 15, 30, 45, 60, 75, 90]},
    'vza_signed': {
        'xlim': (-60, 60),
        'xticks': [-60, -40, -20, 0, 20, 40, 60],
        'ylim': (-2.5, 2.0),
        'yticks': [-2, -1, 0, 1, 2]
    },
    'raa':        {'xlim': (0, 180),    'xticks': [0, 30, 60, 90, 120, 150, 180]},
    'wind_speed': {'xlim': (0, 10),     'xticks': [0, 2, 4, 6, 8, 10]},
    'sr':         {'xlim': (0, 1000),   'xticks': [0, 200, 400, 600, 800, 1000]},
}


def apply_clean_axes(ax_main, ax_hist, feat_key, x_vals):
    cfg = feature_axis_config.get(feat_key, {})
    xlim = cfg.get('xlim')
    xticks = cfg.get('xticks')

    if xlim is not None and xticks is not None:
        ax_hist.set_xlim(xlim)
        ax_hist.set_xticks(xticks)
    else:
        xmin, xmax = float(np.nanmin(x_vals)), float(np.nanmax(x_vals))
        ax_hist.set_xlim(xmin, xmax)
        ticks = np.linspace(xmin, xmax, 5)
        if xmax - xmin >= 10:
            ticks = np.round(ticks).astype(int)
        else:
            ticks = np.round(ticks, 2)
        ax_hist.set_xticks(ticks)

    ax_main.set_xlim(ax_hist.get_xlim())
    ax_main.set_xticks(ax_hist.get_xticks())

    ylim = cfg.get('ylim')
    yticks = cfg.get('yticks')
    if ylim is not None:
        ax_main.set_ylim(ylim)
    if yticks is not None:
        ax_main.set_yticks(yticks)

print("正在绘制图 A...")

fig, ax = plt.subplots(
    figsize=(14, 8),
    dpi=300
)

importances = model.feature_importances_
sort_idx = np.argsort(importances)

sorted_importances = importances[sort_idx]
sorted_names = [clean_feature_names[i] for i in sort_idx]

ax.barh(
    np.arange(len(sorted_names)),
    sorted_importances,
    height=0.56,
    color=cmap_A(np.linspace(0.25, 1, len(sorted_names))),
    alpha=0.65
)

for pos, i in enumerate(sort_idx):

    feature_vals = X_test_norm.iloc[:, i].values

    if feature_vals.max() - feature_vals.min() == 0:
        scaled_vals = np.zeros_like(feature_vals)
    else:
        scaled_vals = (
            feature_vals - feature_vals.min()
        ) / (
            feature_vals.max() - feature_vals.min()
        )

    x_jitter = scaled_vals * sorted_importances[pos]
    y_jitter = np.random.normal(pos, 0.075, size=len(x_jitter))

    ax.scatter(
        x_jitter,
        y_jitter,
        s=5,
        color=colors_A[-1],
        alpha=0.38,
        edgecolors='none'
    )

    ax.text(
        sorted_importances[pos] + sorted_importances.max() * 0.015,
        pos,
        f"{sorted_importances[pos]:.0f}",
        va='center',
        ha='left',
        color='#573299',
        fontsize=13,
        fontweight='normal'
    )

ax.set_yticks(np.arange(len(sorted_names)))
ax.set_yticklabels(
    sorted_names,
    fontsize=13,
    fontweight='normal'
)

ax.tick_params(
    axis='x',
    labelsize=13,
    direction='in',
    length=6,
    width=1.3
)

ax.tick_params(
    axis='y',
    labelsize=13,
    width=1.3
)

ax.set_xlabel(
    'LightGBM Feature Importance',
    fontsize=13,
    fontweight='normal',
    labelpad=10
)

ax.set_title(
    "A. Global Feature Importance for δLST",
    fontsize=13,
    fontweight='normal',
    loc='left',
    pad=16
)

ax.spines['right'].set_visible(False)
ax.spines['top'].set_visible(False)

plt.subplots_adjust(
    left=0.13,
    right=0.96,
    top=0.90,
    bottom=0.12
)

plt.savefig(
    os.path.join(save_dir, 'A_Global_Importance.png'),
    dpi=600,
    bbox_inches='tight'
)

plt.close()

print("正在绘制图 B...")

corr_matrix = X_test_raw.corr()
corr_matrix.columns = clean_feature_names
corr_matrix.index = clean_feature_names

fig, ax = plt.subplots(
    figsize=(12, 10),
    dpi=300
)

sns.heatmap(
    corr_matrix,
    annot=True,
    fmt=".2f",
    cmap=cmap_B,
    vmin=-1,
    vmax=1,
    center=0,
    square=True,
    linewidths=1.4,
    linecolor='white',
    cbar_kws={
        "shrink": 0.82,
        "pad": 0.035
    },
    annot_kws={
        "size": 12,
        "fontweight": "normal"
    },
    ax=ax
)

ax.set_title(
    "B. SHAP Interaction Matrix",
    fontsize=12,
    fontweight='normal',
    loc='left',
    pad=16
)

ax.set_xticklabels(
    ax.get_xticklabels(),
    rotation=0,
    fontsize=12
)

ax.set_yticklabels(
    ax.get_yticklabels(),
    rotation=90,
    fontsize=12
)

ax.tick_params(
    axis='both',
    length=5,
    width=1.2
)

cbar = ax.collections[0].colorbar
cbar.ax.tick_params(
    labelsize=12,
    direction='in',
    length=5,
    width=1.2
)

plt.subplots_adjust(
    left=0.12,
    right=0.92,
    top=0.90,
    bottom=0.10
)

plt.savefig(
    os.path.join(save_dir, 'B_Feature_Interaction.png'),
    dpi=600,
    bbox_inches='tight'
)

plt.close()

print("正在绘制图 C...")

num_features = len(raw_features)
cols = 3
rows = int(np.ceil(num_features / cols))

fig = plt.figure(
    figsize=(cols * 7.6, rows * 5.8),
    dpi=300
)

fig.suptitle(
    "C. SHAP Dependence Panel for δLST",
    fontsize=13,
    fontweight='normal',
    x=0.05,
    y=0.965,
    ha='left'
)

outer_grid = gridspec.GridSpec(
    rows,
    cols,
    figure=fig,
    wspace=0.19,
    hspace=0.18
)

for i, (feat_key, norm_col, raw_col, clean_name) in enumerate(
    zip(feature_order, norm_features, raw_features, clean_feature_names)
):

    inner_grid = outer_grid[i].subgridspec(
        2,
        1,
        height_ratios=[4.8, 0.8],
        hspace=0.005
    )

    ax_main = fig.add_subplot(inner_grid[0])
    ax_hist = fig.add_subplot(inner_grid[1], sharex=ax_main)

    x_vals = X_test_raw[raw_col].values
    y_vals = shap_values[:, i]

    ax_main.scatter(
        x_vals,
        y_vals,
        alpha=0.35,
        s=14,
        color=colors_C['scatter'],
        edgecolor='none'
    )

    sort_idx_feature = np.argsort(x_vals)
    x_sorted = x_vals[sort_idx_feature]
    y_sorted = y_vals[sort_idx_feature]

    window = max(len(x_sorted) // 20, 10)

    roll_mean = pd.Series(y_sorted).rolling(
        window,
        center=True,
        min_periods=1
    ).mean()

    roll_std = pd.Series(y_sorted).rolling(
        window,
        center=True,
        min_periods=1
    ).std().fillna(0)

    ax_main.fill_between(
        x_sorted,
        roll_mean - roll_std,
        roll_mean + roll_std,
        color=colors_C['fill'],
        alpha=0.25,
        edgecolor='none'
    )

    ax_main.plot(
        x_sorted,
        roll_mean,
        color=colors_C['line'],
        linewidth=1.2,
        label="Rolling mean"
    )

    ax_main.axhline(
        0,
        color='gray',
        linestyle='--',
        linewidth=0.8
    )

    threshold_val = np.percentile(x_vals, 85)

    ax_main.axvline(
        threshold_val,
        color=colors_C['highlight'],
        linestyle=':',
        linewidth=1.0
    )

    apply_clean_axes(ax_main, ax_hist, feat_key, x_vals)
    xmin_cur, xmax_cur = ax_hist.get_xlim()

    if feat_key == 'lcz':
        hist_bins = np.arange(0.5, 11.5, 1.0)
    else:
        hist_bins = np.linspace(xmin_cur, xmax_cur, 61)

    ax_hist.hist(
        x_vals,
        bins=hist_bins,
        color=colors_C['hist'],
        alpha=0.75,
        rwidth=0.75 if feat_key == 'lcz' else 1.0
    )

    ax_hist.axvline(
        threshold_val,
        color=colors_C['highlight'],
        linestyle=':',
        linewidth=1.0
    )

    apply_clean_axes(ax_main, ax_hist, feat_key, x_vals)

    ax_main.set_title(
        f"LightGBM: {clean_name} → δLST",
        fontsize=13,
        fontweight='normal',
        loc='left',
        pad=5
    )

    ax_main.set_ylabel(
        "SHAP Value",
        fontsize=13,
        fontweight='normal'
    )

    ax_hist.set_xlabel(
        clean_name,
        fontsize=13,
        fontweight='normal',
        labelpad=4
    )

    ax_main.legend(
        loc='upper right',
        fontsize=13,
        frameon=True
    )

    ax_main.tick_params(
        axis='both',
        labelsize=13,
        direction='in',
        length=5,
        width=1.2
    )

    ax_hist.tick_params(
        axis='x',
        labelsize=13,
        direction='in',
        length=5,
        width=1.2
    )

    ax_hist.set_yticks([])

    plt.setp(
        ax_main.get_xticklabels(),
        visible=False
    )

    for spine in ax_main.spines.values():
        spine.set_linewidth(0.8)

    for spine in ax_hist.spines.values():
        spine.set_linewidth(0.8)

    ax_hist.spines['top'].set_visible(False)
    ax_hist.spines['right'].set_visible(False)
    ax_hist.spines['left'].set_visible(False)

plt.subplots_adjust(
    left=0.05,
    right=0.99,
    top=0.93,
    bottom=0.05,
    wspace=0.18,
    hspace=0.18
)

plt.savefig(
    os.path.join(save_dir, 'C_SHAP_Dependence_Panel.png'),
    dpi=600,
    bbox_inches='tight'
)

plt.close()

print(f"全部论文版图件已保存至：{save_dir}")
