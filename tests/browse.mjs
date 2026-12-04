// Manifest, home, browse (Discover tabs & filters, Saved Collections, Following),
// savedAlbums, station, similar, profile, hotSearches, trackMenu, and menuAction.
// node --experimental-vm-modules tests/browse.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { load } from "./harness.mjs";

const plain = (x) => JSON.parse(JSON.stringify(x));
const manifest = JSON.parse(await readFile(new URL("../plugin.json", import.meta.url), "utf8"));
const locale = JSON.parse(await readFile(new URL("../locales/zh-CN.json", import.meta.url), "utf8"));

// 1. Manifest validation
{
  assert.equal(manifest.id, "bilibili");
  assert.equal(manifest.minAppVersion, "3.0.0");
  assert.equal(manifest.permissions.process, undefined);
  assert.ok(manifest.permissions.network.includes("b23.tv"));
  assert.ok(manifest.permissions.network.includes("bili2233.cn"));
  assert.deepEqual(manifest.searchKinds, ["tracks", "albums", "artists", "playlists"]);
  const st = manifest.settings.find((x) => x.key === "savedOrder");
  assert.equal(locale[st.label], "收藏合集顺序");
  assert.ok(locale[manifest.description]);
  console.log("PASS manifest validation");
}

const target = "BV1pr6aYiE97";
const owner = { mid: 3546580254722351, name: "发狂的音乐细胞" };
const media = (bvid, page, duration, extra = {}) => ({
  id: 1,
  type: 2,
  bvid,
  title: bvid,
  cover: "//i0.hdslb.com/bfs/archive/c.jpg",
  duration,
  page,
  attr: 0,
  upper: owner,
  pubtime: 1735300000,
  ...extra,
});
const folder = (id, title, media_count, extra = {}) => ({ id, fid: id, mid: 1, title, cover: "", media_count, attr: 0, upper: { mid: 1, name: "me" }, ...extra });

function bilibili({ created = [], collected = [], contents = {}, signed = true } = {}) {
  const asked = [];
  const fetch = async (url) => {
    const u = new URL(url);
    const q = Object.fromEntries(u.searchParams);
    asked.push(`${u.pathname}?${u.searchParams}`);
    if (u.pathname === "/x/frontend/finger/spi") return Response.json({ code: 0, data: { b_3: "B3", b_4: "B4" } });
    if (u.pathname === "/x/web-interface/nav") {
      return Response.json(
        signed
          ? {
              code: 0,
              data: {
                isLogin: true,
                mid: 1,
                uname: "测试用户",
                face: "//i0.hdslb.com/bfs/face/u.jpg",
                level_info: { current_level: 6 },
                vipStatus: 1,
                vip: { label: { text: "年度大会员" } },
                wbi_img: { img_url: "https://i0.hdslb.com/bfs/wbi/7cd084941338484aae1ad9425b84077c.png", sub_url: "https://i0.hdslb.com/bfs/wbi/4932caff0ff746eab6f01bf08b70ac45.png" },
              },
            }
          : { code: -101, data: { isLogin: false, wbi_img: { img_url: "https://i0.hdslb.com/bfs/wbi/7cd084941338484aae1ad9425b84077c.png", sub_url: "https://i0.hdslb.com/bfs/wbi/4932caff0ff746eab6f01bf08b70ac45.png" } } },
      );
    }
    if (u.pathname === "/x/relation/stat") return Response.json({ code: 0, data: { following: 32, follower: 128 } });
    if (u.pathname === "/x/copyright-music-publicity/toplist/all_period") return Response.json({ code: 0, data: { list: { 2026: [{ ID: 10, priod: 99 }] } } });
    if (u.pathname === "/x/copyright-music-publicity/toplist/music_list") {
      return Response.json({ code: 0, data: { list: [{ creation_bvid: "BV1ch111111A", creation_title: "榜一", creation_cover: "//i0.hdslb.com/bfs/archive/1.jpg", creation_up: 10, creation_nickname: "UP1", creation_duration: 180 }] } });
    }
    if (u.pathname === "/x/web-interface/ranking/v2") {
      return Response.json({ code: 0, data: { list: [{ bvid: q.rid === "0" ? "BV1si111111A" : "BV1rk111111A", title: "热门视频", pic: "//i0.hdslb.com/bfs/archive/2.jpg", owner: { mid: 2, name: "UP2" }, duration: 200 }] } });
    }
    if (u.pathname === "/x/web-interface/region/feed/rcmd") {
      return Response.json({ code: 0, data: { archives: [{ bvid: "BV1fr111111A", title: "新投稿", pic: "//i0.hdslb.com/bfs/archive/3.jpg", owner: { mid: 3, name: "UP3" }, duration: 150 }] } });
    }
    if (u.pathname === "/x/web-interface/popular") {
      return Response.json({ code: 0, data: { list: [{ bvid: "BV1pp111111A", title: "综合热门", pic: "//i0.hdslb.com/bfs/archive/4.jpg", owner: { mid: 4, name: "UP4" }, duration: 160 }], no_more: true } });
    }
    if (u.pathname === "/x/web-interface/popular/precious") {
      return Response.json({ code: 0, data: { list: [{ bvid: "BV1cl111111A", title: "入站必刷", pic: "//i0.hdslb.com/bfs/archive/5.jpg", owner: { mid: 5, name: "UP5" }, duration: 210 }] } });
    }
    if (u.pathname === "/x/web-interface/wbi/index/top/feed/rcmd") {
      return Response.json({ code: 0, data: { item: [{ bvid: "BV1rc111111A", cid: 11, title: "个性推荐", pic: "//i0.hdslb.com/bfs/archive/6.jpg", owner: { mid: 6, name: "UP6" }, duration: 190 }] } });
    }
    if (u.pathname === "/x/web-interface/archive/related") {
      return Response.json({ code: 0, data: [{ bvid: "BV1rl111111A", cid: 12, tid: 3, title: "相关音乐", pic: "//i0.hdslb.com/bfs/archive/7.jpg", owner: { mid: 7, name: "UP7" }, duration: 170 }] });
    }
    if (u.hostname === "s.search.bilibili.com" && u.pathname === "/main/hotword") {
      return Response.json({ code: 0, list: [{ keyword: "晴天", show_name: "周杰伦 晴天" }] });
    }
    if (u.pathname === "/x/polymer/web-dynamic/v1/feed/all") {
      return Response.json({
        code: 0,
        data: {
          has_more: false,
          items: [{ modules: { module_author: { mid: 9, name: "UP9", pub_ts: 1700000000 }, module_dynamic: { major: { archive: { bvid: "BV1dy111111A", title: "动态视频", cover: "//i0.hdslb.com/bfs/archive/8.jpg", duration_text: "03:20" } } } } }],
        },
      });
    }
    if (u.pathname === "/x/relation/followings") {
      return Response.json({ code: 0, data: { total: 1, list: [{ mid: 9, uname: "UP9", face: "//i0.hdslb.com/bfs/face/9.jpg" }] } });
    }
    if (u.pathname === "/x/v3/fav/folder/created/list-all") return Response.json({ code: 0, data: { count: created.length, list: created } });
    if (u.pathname === "/x/v3/fav/folder/collected/list") return Response.json({ code: 0, data: { count: collected.length, list: collected } });
    if (u.pathname === "/x/v3/fav/resource/list") {
      const f = contents[q.media_id];
      const pn = +q.pn;
      const all = f?.medias || [];
      return Response.json({ code: 0, data: { info: { id: +q.media_id, title: f?.title || "", media_count: all.length, upper: { mid: 1, name: "me" } }, medias: all.slice((pn - 1) * 20, pn * 20), has_more: pn * 20 < all.length } });
    }
    throw new Error(`unexpected ${url}`);
  };
  return { fetch, asked };
}

const signedIn = () => new Map([["cookie", "DedeUserID=1; SESSDATA=x; bili_jct=y"]]);

// 2. Home, Discover, station, similar, hotSearches, trackMenu, menuAction
{
  const b = bilibili({
    created: [folder(1, "默认收藏夹", 1), folder(9, "音乐合集", 1)],
    collected: [{ id: 77, type: 21, title: "订阅合集A", cover: "//i0.hdslb.com/bfs/archive/s.jpg", media_count: 5, ctime: 1700000000, upper: { mid: 5, name: "up5" } }],
    contents: {
      1: { title: "默认收藏夹", medias: [media("BV1def11111A", 1, 100)] },
      9: { title: "音乐合集", medias: [media(target, 100, 24447)] },
    },
  });
  const { api, openedUrls } = await load({ fetch: b.fetch, storage: signedIn(), settings: { savedOrder: "音乐合集" } });

  const h = plain(await api.home());
  assert.equal(h.sections[0].style, "modes");
  assert.equal(h.sections[0].modes.length, 2);
  assert.equal(h.sections[0].modes[0].station, "recommended");
  assert.equal(h.sections[0].modes[1].station, "related");
  assert.ok(h.sections.slice(1).every((s) => s.style === "songs"));

  const disc = plain(await api.browse({ page: "" }));
  assert.equal(disc.tabs.length, 3);
  assert.equal(disc.tabs[0].selected, true);
  assert.equal(disc.filters[0][0].selected, true);
  assert.equal(disc.sections.length, 5);

  const saved = plain(await api.browse({ page: "saved" }));
  assert.equal(saved.tabs[1].selected, true);
  assert.equal(saved.filters[0][0].page, "saved");
  assert.equal(saved.sections[0].title, "音乐合集");
  assert.equal(saved.sections[0].style, "shelf");
  assert.equal(saved.sections[1].title, "默认收藏夹");
  assert.equal(saved.sections[2].title, "订阅的合集");
  assert.equal(saved.sections[2].style, "grid");

  const folderPage = plain(await api.browse({ page: "saved:fav:9" }));
  assert.equal(folderPage.sections[0].style, "grid");
  assert.equal(folderPage.filters[0].find((f) => f.selected).page, "saved:fav:9");

  const fol = plain(await api.browse({ page: "following" }));
  assert.equal(fol.tabs[2].selected, true);
  assert.equal(fol.sections[0].style, "songs");
  assert.equal(fol.sections[1].style, "grid");

  const sa = plain(await api.savedAlbums({ offset: 0 }));
  assert.equal(sa.albums[0].id, "season:5:77");
  assert.equal(sa.more, false);

  const st = plain(await api.station({ id: "related", seed: "BV1xx411c7mD" }));
  assert.equal(st.tracks[0].id, "BV1rl111111A");
  assert.equal(st.more, true);

  const sim = plain(await api.similar({ id: "BV1xx411c7mD" }));
  assert.equal(sim[0].id, "BV1rl111111A");

  const prof = plain(await api.profile());
  assert.equal(prof.name, "测试用户");
  assert.deepEqual(prof.badges, ["Lv.6", "年度大会员"]);
  assert.equal(prof.facts[0].value, "32");
  assert.equal(prof.facts[1].value, "128");
  assert.equal(prof.playlists.length, 1);

  const hot = plain(await api.hotSearches());
  assert.deepEqual(hot[0], { word: "晴天", hint: "周杰伦 晴天" });

  const menu = plain(api.trackMenu({ track: { id: "BV1xx411c7mD", url: "https://www.bilibili.com/video/BV1xx411c7mD" } }));
  assert.equal(menu.length, 2);
  assert.deepEqual(plain(await api.menuAction({ id: "related-radio", track: { id: "BV1xx411c7mD" } })), { station: { id: "related", seed: "BV1xx411c7mD" } });
  const openRes = plain(await api.menuAction({ id: "open-web", track: { id: "BV1xx411c7mD" } }));
  assert.ok(openRes.toast);
  assert.equal(openedUrls[0], "https://www.bilibili.com/video/BV1xx411c7mD");

  console.log("PASS home, browse, savedAlbums, station, similar, profile, hotSearches, trackMenu");
}

// 3. Signed out guard for saved & following
{
  const b = bilibili({ signed: false });
  const { api } = await load({ fetch: b.fetch });
  await assert.rejects(api.browse({ page: "saved" }), (e) => e.code === "signIn");
  await assert.rejects(api.browse({ page: "following" }), (e) => e.code === "signIn");
  await assert.rejects(api.browse({ page: "nope" }), (e) => e.code === "unavailable");
  console.log("PASS signed out & unknown page guards");
}

console.log("browse tests passed");
