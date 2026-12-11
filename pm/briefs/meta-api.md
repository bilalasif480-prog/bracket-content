# Meta Graph API for @bracketkw + Bracket Kuwait page (Bilal, 6 Dec 2026)

Why: posting and stats through the API cost far fewer tokens than Chrome + screenshots, and don't need Bilal's Mac.

- Network: `graph.facebook.com` is on the account's allowed domains (Bilal, 6 Dec 2026).
- App: "Bracket poster" (Meta developer app, development mode, business portfolio ending 3616).
- Facebook page id: 1481588185026996 · Instagram user id: 17841476309861979 · Graph version v21.0.
- Permissions: pages_show_list, pages_read_engagement, pages_manage_posts, business_management, instagram_basic, instagram_content_publish, instagram_manage_insights.
- **Other keys in the same private Doc:** COMPANIES_HOUSE_KEY, GOOGLE_PLACES_KEY (Places API (New) + YouTube Data API v3 enabled in Google Cloud project bracket-api). Allowed domains: graph.facebook.com, api.company-information.service.gov.uk, places.googleapis.com, www.googleapis.com.
- **Token: NEVER in this repo, a commit, a log or a message.** Bilal keeps it in a private Google Drive file named `bracket-meta-token (PRIVATE)`; read it with the Drive connector at run time, keep it in a 600-permission file outside the repo, delete it at the end of the run. Long-lived user token, made 6 Dec 2026, expires ~4 Feb 2027: remind Bilal a week before.
- Tested 6 Dec 2026: `/me/accounts` returns the page + @bracketkw; `/{ig-user}/media?fields=…,insights.metric(views,reach,saved,shares)` returns per-reel stats.

## Use
- **Stats (instapulse):** `GET /{ig-user-id}/media?fields=caption,timestamp,like_count,comments_count,insights.metric(views,reach,saved,shares)` instead of Chrome.
- **Comments:** `GET /{media-id}/comments` (never commit names or text).
- **Post a reel to Instagram:** `POST /{ig-user-id}/media` with `media_type=REELS`, `video_url=<raw.githubusercontent.com link to the mp4 in this repo>`, `caption`, `cover_url` (cover jpg, also raw GitHub) → wait until the container `status_code=FINISHED` → `POST /{ig-user-id}/media_publish`. The API has no "schedule" for Instagram, so a scheduled task publishes at the posting time. Location tags need a Facebook place id (`location_id`).
- **Facebook page:** page token from `/me/accounts`; `POST /{page-id}/video_reels` (start/upload/finish) or scheduled posts with `published=false&scheduled_publish_time`.
- Still Chrome-only: DMs to new leads (salesman), Business Suite drafts.
- Approval rules in CLAUDE.md are unchanged.

## YouTube Shorts (Bilal, 6 Dec 2026)
- Google Cloud project bracket-api, OAuth app "Bracket YouTube" (published, unverified: fine for Bilal's own channel), client type Desktop. Channel: Bracket, UCq7Hq1pgJFvBY-yfWB2vcqA. Sign-in tested 6 Dec 2026.
- **Fixed 11 Dec 2026** (the 6 Dec setup never saved a refresh token). Google Cloud project id `bracket-api-516913` on bracketkw@gmail.com (Chrome authuser=1). Secrets live only in Bilal's private Drive docs: YT_CLIENT_SECRET in "bracket-meta-token (PRIVATE)"; YT_CLIENT_ID + YT_REFRESH_TOKEN in "bracket-youtube-token (PRIVATE)". Scopes: youtube.upload, youtube.readonly, yt-analytics.readonly (tested 11 Dec: channel stats + per-video views read OK, uploads + publishAt scheduling OK). These scopes can't edit or unschedule an existing video: do that in YouTube Studio (Chrome, authuser=1). Access token: `POST https://oauth2.googleapis.com/token` (grant_type=refresh_token). Never print the tokens.
- Upload a Short: resumable `POST https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status`, title ≤100 chars ending "#Shorts", description = caption + "More: bracketkw.com", selfDeclaredMadeForKids=false, privacyStatus=private + publishAt (18:30 Kuwait) to schedule. ~1,600 of 10,000 daily quota units per upload.
- Allowed domains: oauth2.googleapis.com, www.googleapis.com.

## Daily API posting (Bilal, 7 Dec 2026: "do it with the API, it's better")
From week-06 on, reels are NOT scheduled in Business Suite. After Bilal's yes, the weekly reel task sets each entry in `week-NN/schedule.json` to `"status": "approved"`, `"post_via": "api"`, `"time": "21:00"` (Kuwait). A cloud scheduled task runs every day at 12:57 and 20:57 Kuwait and publishes that day's approved entries (carousels 13:00, reels 21:00). **It looks for today's date in every `week-NN/schedule.json`, not only the newest** (weeks overlap: week-05 ends Mon 14 Dec, week-06 starts Tue 15 Dec; PM 11 Dec 2026). Carousel slides must be JPEG for the Instagram API (`slides` lists JPG links):
1. Token: read META_USER_TOKEN from Bilal's private Doc "bracket-meta-token (PRIVATE)" with the Google Drive connector. Never print or commit it.
2. Instagram (tested 7 Dec, works): `POST /17841476309861979/media` media_type=REELS, video_url + cover_url = raw.githubusercontent.com links to the mp4 and cover in this repo (repo must be pushed first), caption, share_to_feed=true → poll `?fields=status_code` until FINISHED (~30 s) → `POST /17841476309861979/media_publish` creation_id=<id>.
3. Facebook page: page token from `/1481588185026996?fields=access_token`; `POST /1481588185026996/video_reels` upload_phase=start → `POST https://rupload.facebook.com/video-upload/v21.0/<video_id>` with headers `Authorization: OAuth <page token>` and `file_url: <raw mp4 link>` → `POST /1481588185026996/video_reels` upload_phase=finish, video_id, video_state=PUBLISHED, description=<caption>. (rupload.facebook.com allowed by Bilal 7 Dec 2026; upload tested OK, nothing published.)
4. Location tag: the API has no "Manchester" text field; skip it unless a Facebook place id is known.
5. YouTube Shorts: scheduled once a week with the upload API (publishAt 18:00 UTC) when a valid YouTube token is available; otherwise YouTube Studio in Chrome.
6. Log in `week-NN/SCHEDULED.md` (time + permalink per platform), commit, push. Never post an entry twice (check SCHEDULED.md first). Never post anything not marked approved.
