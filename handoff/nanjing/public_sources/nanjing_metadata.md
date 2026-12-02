# 南京公开来源点位候选交接

主表含 **1074 条**，其中游玩 **246** 条、美食 **828** 条。数据取自 Overture 开放档案，课程组原南京地图和采集清单尚待取得。本包供南京专题试制与数据口径讨论，接入课程报告前需确认这批开放样本的选点口径。

## 数据来源与范围

- 主表为 Overture Maps Foundation Places 2026-11-18.0，下载日期为 2026-12-01。`is_sample: false` 表示按下面规则导出了完整的候选子集。原始供应商的采集日期与逐店实地核验日期均未取得。`collection_date` 和 `checked_at` 留空。`overture_sources` 保留上游来源、原 ID、许可和来源更新日期。 [Overture Places](https://docs.overturemaps.org/guides/places/)
- 用 WGS84 点位与同版 Overture Divisions 中南京 11 区行政区面做空间匹配。区县据点落区推定。两类数据使用同一筛选范围，数据源的实际共同采集覆盖边界未知。 [Overture Divisions](https://docs.overturemaps.org/guides/divisions/)
- 文旅局景区、博物馆名录均截至 2026 年 8 月，分别有 50 和 82 个条目。同区同名严格匹配为主表的 5 条游玩点追加了官方名录来源。整份名录单独保存供核对，保留原文区名和序号。博物馆表中的重复序号按原表保留。 [等级景区名录](https://wlj.nanjing.gov.cn/zwfw/bszlxz/202601/t20260121_5773976.html) · [博物馆名录](https://wlj.nanjing.gov.cn/zwfw/bszlxz/202506/t20250619_5589508.html)

## 选点和对账

- 游玩地点选取景观类、历史文化类、公园、展馆和公共娱乐地点，剔除名称明显指向住宅、出入口、交通站点等设施的记录。秦淮区政府资料用于复核并排除一条落在玄武区的夫子庙点位。 [南京夫子庙地址](https://www.njqh.gov.cn/dmqh/yzqh/fzmzlg/)
- 餐饮取餐厅、小吃、饮品甜品和快餐面包店等具名地点。通用餐厅归为正餐，快餐和面包店归其他餐饮。原始类别使用 Overture 的 taxonomy.primary，统一大类按用途映射。
- 对同区同名的游玩点保留一条。餐饮按同区同名且坐标相距不超过 45 米合并疑似重复，更远的点保留待核，避免把可能的不同分店合并。保留记录优先匹配官方名录，其次用 Overture 置信度排序。
- 餐饮共 688 条带源地址，514 条标注了同区同名的分店复核状态。地址和来源记录可用于逐店核对，别名、营业状态和同址不同名等情况仍待确认。

| 阶段 | 条数 |
|---|---:|
| 下载矩形 | 3384 |
| 区界外 | 421 |
| 落在南京区界内 | 2963 |
| 类别不在选取范围 | 1825 |
| 无明确实体名称或为出入口等 | 40 |
| 与官方位置冲突 | 1 |
| 同区同名游玩点去重 | 21 |
| 同名近距离门店去重 | 2 |
| 最终纳入 | 1074 |

## 区县样本数

| 区县 | 游玩 | 美食 |
|---|---:|---:|
| 玄武区 | 64 | 151 |
| 秦淮区 | 52 | 169 |
| 建邺区 | 16 | 94 |
| 鼓楼区 | 48 | 124 |
| 浦口区 | 14 | 55 |
| 栖霞区 | 13 | 55 |
| 雨花台区 | 11 | 49 |
| 江宁区 | 20 | 103 |
| 六合区 | 4 | 16 |
| 溧水区 | 3 | 6 |
| 高淳区 | 1 | 6 |
| 合计 | 246 | 828 |

## 南京美食品类专题

- 平台提供 **44 个餐饮原始类目**。按这些类别可以计算样本内的树图和区县热力图。咖啡店和快餐在平台样本里数量较大，跨城比例应交代选点来源差异。
- 明确出现在门店名中的专题品类有 27 条候选线索，火锅 14 条、鸭（血）粉丝汤 8 条、汤包 3 条、锅贴 1 条、馄饨 1 条。其余 801 条的 `food_subcategory` 暂空。依赖门店名称的规则需要人工核对，南京小吃细类当前适合展示已知计数。
- 两层的地理筛选都覆盖 11 个区。1 km 网格还依赖实际采集完整性的证据，现有区界可用于制图和区县汇总。

## 分类映射

| 资源类型 | 原始类别 | 统一类别 | 条数 |
|---|---|---|---:|
| 游玩 | `park` | 公园与休闲 | 58 |
| 游玩 | `public_plaza` | 公园与休闲 | 4 |
| 游玩 | `botanical_garden` | 公园与休闲 | 3 |
| 游玩 | `zoo` | 公园与休闲 | 3 |
| 游玩 | `aquarium` | 公园与休闲 | 1 |
| 游玩 | `history_museum` | 博物馆与展览 | 19 |
| 游玩 | `art_museum` | 博物馆与展览 | 8 |
| 游玩 | `museum` | 博物馆与展览 | 8 |
| 游玩 | `art_gallery` | 博物馆与展览 | 4 |
| 游玩 | `historic_site` | 历史文化 | 76 |
| 游玩 | `buddhist_place_of_worship` | 历史文化 | 23 |
| 游玩 | `monument` | 历史文化 | 7 |
| 游玩 | `palace` | 历史文化 | 1 |
| 游玩 | `movie_theater` | 商业与娱乐 | 16 |
| 游玩 | `theatre_venue` | 商业与娱乐 | 6 |
| 游玩 | `amusement_park` | 商业与娱乐 | 5 |
| 游玩 | `national_park` | 自然景观 | 4 |
| 美食 | `fast_food_restaurant` | 其他餐饮门店 | 223 |
| 美食 | `bakery` | 其他餐饮门店 | 2 |
| 美食 | `ramen_restaurant` | 小吃门店 | 10 |
| 美食 | `sandwich_shop` | 小吃门店 | 7 |
| 美食 | `dim_sum_restaurant` | 小吃门店 | 6 |
| 美食 | `burger_restaurant` | 小吃门店 | 4 |
| 美食 | `diner` | 小吃门店 | 4 |
| 美食 | `soup_restaurant` | 小吃门店 | 4 |
| 美食 | `chinese_restaurant` | 正餐门店 | 90 |
| 美食 | `restaurant` | 正餐门店 | 32 |
| 美食 | `italian_restaurant` | 正餐门店 | 24 |
| 美食 | `pizza_restaurant` | 正餐门店 | 23 |
| 美食 | `japanese_restaurant` | 正餐门店 | 13 |
| 美食 | `asian_restaurant` | 正餐门店 | 11 |
| 美食 | `barbecue_restaurant` | 正餐门店 | 10 |
| 美食 | `korean_restaurant` | 正餐门店 | 6 |
| 美食 | `steakhouse` | 正餐门店 | 4 |
| 美食 | `halal_restaurant` | 正餐门店 | 3 |
| 美食 | `american_restaurant` | 正餐门店 | 2 |
| 美食 | `bar_and_grill_restaurant` | 正餐门店 | 2 |
| 美食 | `cantonese_restaurant` | 正餐门店 | 2 |
| 美食 | `german_restaurant` | 正餐门店 | 2 |
| 美食 | `hong_kong_style_cafe` | 正餐门店 | 2 |
| 美食 | `indian_restaurant` | 正餐门店 | 2 |
| 美食 | `seafood_restaurant` | 正餐门店 | 2 |
| 美食 | `shanghainese_restaurant` | 正餐门店 | 2 |
| 美食 | `theme_restaurant` | 正餐门店 | 2 |
| 美食 | `comfort_food_restaurant` | 正餐门店 | 1 |
| 美食 | `fondue_restaurant` | 正餐门店 | 1 |
| 美食 | `mexican_restaurant` | 正餐门店 | 1 |
| 美食 | `scandinavian_restaurant` | 正餐门店 | 1 |
| 美食 | `tapas_bar` | 正餐门店 | 1 |
| 美食 | `thai_restaurant` | 正餐门店 | 1 |
| 美食 | `turkish_restaurant` | 正餐门店 | 1 |
| 美食 | `vegetarian_restaurant` | 正餐门店 | 1 |
| 美食 | `vietnamese_restaurant` | 正餐门店 | 1 |
| 美食 | `coffee_shop` | 饮品甜品门店 | 263 |
| 美食 | `bubble_tea_shop` | 饮品甜品门店 | 22 |
| 美食 | `cafe` | 饮品甜品门店 | 13 |
| 美食 | `smoothie_juice_bar` | 饮品甜品门店 | 10 |
| 美食 | `ice_cream_shop` | 饮品甜品门店 | 8 |
| 美食 | `dessert_shop` | 饮品甜品门店 | 5 |
| 美食 | `tea_room` | 饮品甜品门店 | 3 |
| 美食 | `cupcake_shop` | 饮品甜品门店 | 1 |

## 文件和复核方法

- [点位主表](nanjing_poi.json) 使用 WGS84。[南京区界](nanjing_districts_wgs84.geojson) 与主表同坐标参考。项目原网页使用 GCJ-02 底图。接入时需统一空间参考，并核对网页和静态图的样本说明。
- [官方名录](nanjing_official_lists.json) 保留可核对的来源。[排除记录](nanjing_exclusions.json) 包含纳入前数量和被排除的同范围候选记录。
- 可用 Overture 官方 CLI 重取同版档案。使用 `--release 2026-11-18.0 --bbox=118.32,31.2,119.27,32.66`，按 `--type=place` 和 `--type=division_area` 分别下载。 [下载文档](https://docs.overturemaps.org/getting-data/)

## 来源署名

- 点位数据来自 Overture Maps Foundation。逐条署名见 `overture_sources`。CDLA-Permissive-2.0、Apache-2.0 和 CC0-1.0 按上游记录标注，许可与 Foursquare 署名附在 `licenses/`。点位在本项目中经过空间筛选、类别映射、去重和字段整理。 [Overture 许可说明](https://docs.overturemaps.org/attribution/) · [Foursquare 原始署名](https://opensource.foursquare.com/places-notice-txt/) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/)
- 区界署名为 © OpenStreetMap contributors, Overture Maps Foundation，以 ODbL 1.0 提供。 [OpenStreetMap 版权和许可](https://www.openstreetmap.org/copyright)
