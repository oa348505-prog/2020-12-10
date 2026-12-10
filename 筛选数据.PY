from collections import Counter
from itertools import product
from pathlib import Path

import numpy as np
import pandas as pd

INPUT_FILE = Path(r"your_project")
OUTPUT_FILE = Path(r"your_project")

TARGET_SIZE = 30_000
CHUNK_SIZE = 100_000
RANDOM_SEED = 42
GROUP_COLUMNS = ["city", "year", "season"]
SAMPLE_PRIORITY_COLUMN = "_sample_priority"

CITY_ORDER = [
    "Shanghai", "Tokyo", "London", "Lima", "Beijing", "SaoPaulo",
    "SaintPetersburg", "Melbourne", "MexicoCity", "Toronto",
    "Stockholm", "Paris", "BuenosAires", "CapeTown", "Cairo",
    "Singapore", "NewDelhi", "LosAngeles", "Johannesburg",
    "NewYork", "Darwin", "Dubai", "Athens", "Jakarta"
]
YEARS = [2020, 2021, 2022, 2023, 2024]
SEASONS = [1, 2, 3, 4]

EXPECTED_GROUPS = [
    (city, year, season)
    for city, year, season in product(CITY_ORDER, YEARS, SEASONS)
]


def normalize_group_key(group_key):
    city, year, season = group_key
    return str(city), int(year), int(season)


def normalize_group_columns(dataframe):
    missing_columns = [
        column for column in GROUP_COLUMNS if column not in dataframe.columns
    ]
    if missing_columns:
        raise ValueError(f"输入 CSV 缺少列：{missing_columns}")

    null_mask = dataframe[GROUP_COLUMNS].isna().any(axis=1)
    if null_mask.any():
        bad_rows = dataframe.loc[null_mask, GROUP_COLUMNS]
        print(f"\n[错误定位] 当前数据块中发现 {len(bad_rows)} 行存在空值！")
        print("前 20 条异常记录详情（左侧数字为 CSV 行号减 2）：")
        print(bad_rows.head(20))
        print("\n异常记录按城市分布：")
        print(bad_rows["city"].fillna("<城市为空>").value_counts())
        print("\n异常记录按年份分布：")
        print(bad_rows["year"].fillna(-1).astype(int).value_counts())
        raise ValueError("city/year/season 中存在空值，无法保证分层覆盖。")

    dataframe["city"] = dataframe["city"].astype(str)
    dataframe["year"] = pd.to_numeric(
        dataframe["year"], errors="raise"
    ).astype("int16")
    dataframe["season"] = pd.to_numeric(
        dataframe["season"], errors="raise"
    ).astype("int8")
    return dataframe


def count_all_groups():
    group_counts = Counter()

    reader = pd.read_csv(
        INPUT_FILE,
        usecols=GROUP_COLUMNS,
        chunksize=CHUNK_SIZE,
        encoding="utf-8-sig",
        on_bad_lines="error"
    )

    for chunk_number, chunk in enumerate(reader, start=1):
        chunk = normalize_group_columns(chunk)
        chunk_counts = chunk.groupby(
            GROUP_COLUMNS, sort=False, observed=True
        ).size()

        for raw_key, count in chunk_counts.items():
            group_counts[normalize_group_key(raw_key)] += int(count)

        if chunk_number % 10 == 0:
            print(f"第一遍：已统计 {chunk_number * CHUNK_SIZE:,} 行左右...")

    return group_counts


def validate_groups(group_counts):
    expected_set = set(EXPECTED_GROUPS)
    actual_set = set(group_counts)
    missing_groups = sorted(expected_set - actual_set)
    unexpected_groups = sorted(actual_set - expected_set)

    if missing_groups:
        preview = ", ".join(map(str, missing_groups[:20]))
        suffix = " ..." if len(missing_groups) > 20 else ""
        print(
            f"警告：{len(missing_groups)} 个组合没有数据，将自动跳过："
            f"{preview}{suffix}"
        )

    if unexpected_groups:
        preview = ", ".join(map(str, unexpected_groups[:20]))
        raise RuntimeError(
            f"发现 {len(unexpected_groups)} 个非预期组合：{preview}"
        )

    total_rows = sum(group_counts.values())
    if total_rows < TARGET_SIZE:
        raise RuntimeError(
            f"总数据只有 {total_rows:,} 行，不足 {TARGET_SIZE:,} 行。"
        )

    active_groups = [
        group for group in EXPECTED_GROUPS if group in actual_set
    ]
    if not active_groups:
        raise RuntimeError("没有可用的城市—年份—季节组合。")

    return active_groups, missing_groups


def allocate_group_quotas(group_counts, active_groups):
    if TARGET_SIZE < len(active_groups):
        raise ValueError("目标数量小于分层组数，无法做到每组至少 1 条。")

    quotas = {group: 1 for group in active_groups}
    remaining = TARGET_SIZE - len(active_groups)
    random_generator = np.random.default_rng(RANDOM_SEED)

    while remaining > 0:
        eligible_groups = [
            group for group in active_groups
            if quotas[group] < group_counts[group]
        ]
        if not eligible_groups:
            raise RuntimeError("所有组的数据都已用完，仍无法凑足 30,000 条。")

        random_generator.shuffle(eligible_groups)
        add_per_group = max(1, remaining // len(eligible_groups))

        for group in eligible_groups:
            capacity = group_counts[group] - quotas[group]
            added = min(add_per_group, capacity, remaining)
            quotas[group] += added
            remaining -= added
            if remaining == 0:
                break

    return quotas


def stratified_reservoir_sample(quotas):
    reservoirs = {}
    random_generator = np.random.default_rng(RANDOM_SEED + 1)

    reader = pd.read_csv(
        INPUT_FILE,
        chunksize=CHUNK_SIZE,
        encoding="utf-8-sig",
        on_bad_lines="error",
        low_memory=False
    )

    for chunk_number, chunk in enumerate(reader, start=1):
        chunk = normalize_group_columns(chunk)

        if SAMPLE_PRIORITY_COLUMN in chunk.columns:
            raise ValueError(f"输入 CSV 已包含保留列 {SAMPLE_PRIORITY_COLUMN}。")

        chunk[SAMPLE_PRIORITY_COLUMN] = random_generator.random(len(chunk))

        for raw_key, group_chunk in chunk.groupby(
            GROUP_COLUMNS, sort=False, observed=True
        ):
            group = normalize_group_key(raw_key)
            if group not in quotas:
                raise RuntimeError(f"遇到非预期组合：{group}")

            quota = quotas[group]
            candidates = group_chunk.nsmallest(
                quota, SAMPLE_PRIORITY_COLUMN
            ).copy()

            if group in reservoirs:
                candidates = pd.concat(
                    [reservoirs[group], candidates], ignore_index=True
                ).nsmallest(quota, SAMPLE_PRIORITY_COLUMN).copy()

            reservoirs[group] = candidates

        if chunk_number % 10 == 0:
            print(f"第二遍：已抽样 {chunk_number * CHUNK_SIZE:,} 行左右...")

    selected_groups = []
    for group in quotas:
        selected = reservoirs.get(group)
        quota = quotas[group]
        if selected is None or len(selected) != quota:
            actual = 0 if selected is None else len(selected)
            raise RuntimeError(
                f"分组 {group} 应抽 {quota} 条，实际只抽到 {actual} 条。"
            )
        selected_groups.append(selected)

    final_dataframe = pd.concat(selected_groups, ignore_index=True)
    final_dataframe = final_dataframe.drop(columns=[SAMPLE_PRIORITY_COLUMN])

    final_dataframe = final_dataframe.sample(
        frac=1, random_state=RANDOM_SEED
    ).reset_index(drop=True)
    return final_dataframe


def validate_final_sample(final_dataframe, quotas):
    if len(final_dataframe) != TARGET_SIZE:
        raise RuntimeError(
            f"最终数量为 {len(final_dataframe):,}，不是 {TARGET_SIZE:,}。"
        )

    actual_counts = final_dataframe.groupby(
        GROUP_COLUMNS, sort=False, observed=True
    ).size()
    normalized_counts = {
        normalize_group_key(group): int(count)
        for group, count in actual_counts.items()
    }

    for group, expected_count in quotas.items():
        if normalized_counts.get(group, 0) != expected_count:
            raise RuntimeError(
                f"最终校验失败：{group} 应有 {expected_count} 条，"
                f"实际为 {normalized_counts.get(group, 0)} 条。"
            )


def save_result(final_dataframe):
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    temporary_file = OUTPUT_FILE.with_suffix(".partial.csv")

    if temporary_file.exists():
        temporary_file.unlink()

    try:
        final_dataframe.to_csv(
            temporary_file,
            index=False,
            encoding="utf-8-sig"
        )
        temporary_file.replace(OUTPUT_FILE)
    except Exception:
        if temporary_file.exists():
            temporary_file.unlink()
        raise


def main():
    if not INPUT_FILE.is_file():
        raise FileNotFoundError(f"未找到输入文件：{INPUT_FILE}")

    print("第一遍：统计城市—年份—季节组合...")
    group_counts = count_all_groups()
    active_groups, missing_groups = validate_groups(group_counts)
    print(
        f"可用分层组合：{len(active_groups)} / {len(EXPECTED_GROUPS)}；"
        f"跳过空组合：{len(missing_groups)}。"
    )

    quotas = allocate_group_quotas(group_counts, active_groups)
    print(
        f"抽样名额：每组最少 {min(quotas.values())} 条，"
        f"最多 {max(quotas.values())} 条，总计 {sum(quotas.values()):,} 条。"
    )

    print("\n第二遍：开始无放回分层随机抽样...")
    final_dataframe = stratified_reservoir_sample(quotas)
    validate_final_sample(final_dataframe, quotas)
    save_result(final_dataframe)

    print("\n抽样完成。")
    print(f"输出行数：{len(final_dataframe):,}")
    print(f"覆盖有数据的组合：{len(quotas)} / {len(active_groups)}")
    print(f"跳过空组合：{len(missing_groups)}")
    print(f"输出文件：{OUTPUT_FILE}")


if __name__ == "__main__":
    main()