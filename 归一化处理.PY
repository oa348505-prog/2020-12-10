import pandas as pd
import os
from sklearn.preprocessing import MinMaxScaler
import gc  

input_file = r'your_project_id'

file_base, file_ext = os.path.splitext(input_file)
output_file = f"{file_base}_归一化{file_ext}"

chunk_size = 500000

if not os.path.exists(input_file):
    print(f"未找到文件：{input_file}")
else:
    all_columns = pd.read_csv(input_file, nrows=0).columns.tolist()

    exact_targets = [
        'hw_raw', 'lp_raw', 'height_raw', 'urban_raw', 'lcz',
        'svf_raw', 'ndvi_raw', 'sza_raw', 'raa_raw', 'sr_raw'
    ]

    prefix_targets = ['vza_signed', 'wind_speed']

    raw_features = []
    for col in exact_targets:
        if col in all_columns:
            raw_features.append(col)
        else:
            print(f"警告：未在表头中找到列 {col}")

    for prefix in prefix_targets:
        matched = [c for c in all_columns if c.startswith(prefix)]
        if matched:
            raw_features.append(matched[0])
        else:
            print(f"警告：未在表头中找到以 {prefix} 开头的列")

    norm_features = [
        name[:-4] + '_norm' if name.endswith('_raw') else name + '_norm'
        for name in raw_features
    ]

    print(f"目标文件: {input_file}")
    print(f"输出文件: {output_file}")
    print(f"匹配到 {len(raw_features)} 个待归一化列:\n  {raw_features}\n")

    print(">>> 阶段一：分块扫描数据寻找全局极值...")
    scaler = MinMaxScaler()

    reader_phase1 = pd.read_csv(input_file, usecols=raw_features, chunksize=chunk_size)
    for i, df_chunk in enumerate(reader_phase1):

        scaler.partial_fit(df_chunk.loc[:, raw_features])
        del df_chunk
        gc.collect()

        if (i + 1) % 10 == 0:
            print(f"已扫描 {(i + 1) * chunk_size:,} 行...")

    print("全局极值锁定完毕！\n")

    print(">>> 阶段二：开始分块归一化并导出...")

    if os.path.exists(output_file):
        os.remove(output_file)

    reader_phase2 = pd.read_csv(input_file, chunksize=chunk_size)
    for i, df_chunk in enumerate(reader_phase2):
        normalized_values = scaler.transform(df_chunk.loc[:, raw_features])
        df_chunk[norm_features] = normalized_values

        is_first_chunk = (i == 0)
        df_chunk.to_csv(
            output_file,
            mode='w' if is_first_chunk else 'a',
            header=is_first_chunk,
            index=False
        )

        del df_chunk
        gc.collect()

        if (i + 1) % 5 == 0:
            print(f"已处理并保存 {(i + 1) * chunk_size:,} 行...")

    print("\n全部数据归一化完成！")
    print(f"请前往 {output_file} 查看最终结果。")
