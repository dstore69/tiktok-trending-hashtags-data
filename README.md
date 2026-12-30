# TikTok trending hashtags by country: weekly dataset

Top 10 trending TikTok hashtags for 27 countries, refreshed every week. Each country has a 7-day and a 30-day ranking with post count and view count. Plain CSV and JSON, free to use.

The rankings come from TikTok Creative Center and are collected by [d-store API](https://www.d-store.org/).

## Files

| Path | Content |
|---|---|
| `data/latest/<CC>-7d.csv` | Current top 10 of the last 7 days for one country |
| `data/latest/<CC>-30d.csv` | Current top 10 of the last 30 days |
| `data/latest/all.json` | Every country in one file |
| `data/<year>/<year>-W<week>/` | The same files as they were in that ISO week |

`<CC>` is the two-letter country code. Raw file URLs are stable, for example:

```
https://raw.githubusercontent.com/dstore69/tiktok-trending-hashtags-data/develop/data/latest/US-7d.csv
```

## Columns

| Column | Meaning |
|---|---|
| `rank` | Position in the country ranking, 1 is the top |
| `hashtag` | Hashtag name without `#` |
| `posts` | Videos published with the hashtag in the period |
| `views` | Views of those videos in the period |

## Countries

AE, AR, AU, BR, CA, CO, DE, EG, ES, FR, GB, ID, IL, IT, JP, KR, MX, MY, PH, SA, SG, TH, TR, TW, US, VN, ZA.

## Quick start

```python
import pandas as pd

url = "https://raw.githubusercontent.com/dstore69/tiktok-trending-hashtags-data/develop/data/latest/US-7d.csv"
print(pd.read_csv(url).head())
```

## Need more than the top 10?

This dataset is a weekly preview. The full ranking has up to 100 hashtags per country, a 90-day window, a daily popularity curve, top creators and audience analytics per hashtag. It is available as an API, with a free plan: see [www.d-store.org](https://www.d-store.org/) and the live country pages at [www.d-store.org/trending-tiktok-hashtags](https://www.d-store.org/trending-tiktok-hashtags).

## How it is updated

A scheduled GitHub Actions workflow runs `scripts/update.mjs` every Monday (UTC). The script reads the public country pages and writes the files above. Run it yourself with Node 18 or newer:

```
node scripts/update.mjs
```

## License and notes

The script is MIT licensed. The data is provided as is, for research and analysis. This project is not affiliated with or endorsed by TikTok.
