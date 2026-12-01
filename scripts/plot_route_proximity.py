"""绘制杭州路线在不同距离阈值下的美食邻近性。"""

import json
from math import inf

from plot_figures import DATA, GRID, HZ_OUT, INK, PLAY, SUB, haversine, plt, setup_style


def coordinates(record):
    return record["longitude"], record["latitude"]


def route_distances(routes, records):
    food = [coordinates(point) for point in records if point["resource_type"] == "food"]
    closest_food = {
        point["id"]: min(haversine(coordinates(point), candidate) for candidate in food) / 1000
        for point in records if point["resource_type"] == "play"
    }
    for route in routes:
        distances = sorted(closest_food[stop] for stop in set(route["stops"]) if stop in closest_food)
        distances.extend([inf, inf])
        yield distances[0], distances[1]


def confirmed_count(distances, radius):
    return sum(nearest <= radius for nearest in distances)


def plot_thresholds(distances, output):
    end = 5
    nearest, second_nearest = zip(*distances)
    thresholds = sorted({*range(end + 1), *(value for pair in distances for value in pair if value <= end)})
    observed = [confirmed_count(nearest, radius) for radius in thresholds]
    multiple = [confirmed_count(second_nearest, radius) for radius in thresholds]

    setup_style()
    paper = "#FFFDF9"
    fig, ax = plt.subplots(figsize=(6.4, 4.05), facecolor=paper)
    fig.subplots_adjust(left=.135, right=.96, top=.82, bottom=.18)
    ax.set_facecolor(paper)
    top = max(10, (observed[-1] // 10 + 1) * 10)
    ax.set(xlim=(0, end), ylim=(0, top + 2), xticks=range(end + 1), yticks=range(0, top + 1, 10))
    ax.set_xlabel("距收录美食门店的直线距离阈值（千米）", labelpad=8)
    ax.set_ylabel("累计确认路线数", labelpad=9)
    ax.spines["left"].set_visible(False)
    ax.tick_params(length=0, pad=5)
    ax.grid(False)
    ax.grid(axis="y", color=GRID, linewidth=.7)
    lower = ax.fill_between(thresholds, 0, multiple, step="post", color="#B4CCDD",
                            linewidth=0, label="至少两个站点达标", zorder=2)
    upper = ax.fill_between(thresholds, multiple, observed, step="post", color="#DEE8EF",
                            linewidth=0, label="仅一个站点达标", zorder=2)
    ax.step(thresholds, multiple, where="post", color="#789AAF", linewidth=1, zorder=3)
    ax.step(thresholds, observed, where="post", color=PLAY, linewidth=2, zorder=3)
    ax.legend([lower, upper], ["至少两个站点达标", "仅一个站点达标"],
              loc="lower left", bbox_to_anchor=(-.018, 1.035), ncol=2,
              fontsize=9.1, labelcolor=INK, columnspacing=1.9)

    for radius in (1, 3):
        known = confirmed_count(nearest, radius)
        ax.vlines(radius, 0, known, color=SUB, linestyles=(0, (2, 3)), linewidth=.75, zorder=4)
        ax.plot(radius, known, "o", color=PLAY, markeredgecolor=paper, markersize=5.2, zorder=5)
        ax.annotate(f"{known} 条", (radius, known), xytext=(0, 7), textcoords="offset points",
                    ha="center", va="bottom", color=PLAY, fontsize=10, fontweight="bold")

    for extension in ("svg", "png"):
        fig.savefig(output / f"route-proximity-thresholds.{extension}", facecolor=paper,
                    dpi=300, bbox_inches=None)
    plt.close(fig)


def main():
    routes = json.loads((DATA / "hangzhou_routes.json").read_text(encoding="utf-8"))["routes"]
    records = json.loads((DATA / "hangzhou_poi.json").read_text(encoding="utf-8"))["records"]
    distances = list(route_distances(routes, records))
    output = HZ_OUT / "analysis"
    output.mkdir(exist_ok=True)
    plot_thresholds(distances, output)
    nearest, second_nearest = zip(*distances)
    for radius in range(1, 6):
        print(f"{radius} km: {confirmed_count(nearest, radius)} routes with at least one stop, "
              f"{confirmed_count(second_nearest, radius)} with at least two")


if __name__ == "__main__":
    main()
