// Comments API tests for YesPlayMusic 3.x:
// comments({ id, sort, offset }), postComment({ id, text, replyTo }), likeComment({ id, commentId, on }).
// node --experimental-vm-modules tests/comments.mjs
import assert from "node:assert/strict";
import { load } from "./harness.mjs";

const plain = (x) => JSON.parse(JSON.stringify(x));
const signedIn = () => new Map([["cookie", "DedeUserID=1; SESSDATA=x; bili_jct=csrf123"]]);

const asked = [];
const posts = [];

const fakeFetch = async (url, init = {}) => {
  const u = new URL(url);
  const q = Object.fromEntries(u.searchParams);
  asked.push({ pathname: u.pathname, q });
  if (init.method === "POST") posts.push({ pathname: u.pathname, body: Object.fromEntries(new URLSearchParams(init.body)) });
  if (u.pathname === "/x/frontend/finger/spi") return Response.json({ code: 0, data: { b_3: "B3", b_4: "B4" } });
  if (u.pathname === "/x/web-interface/view") {
    return Response.json({ code: 0, data: { bvid: "BV1xx411c7mD", aid: 170001, cid: 99, pages: [{ cid: 99, page: 1, duration: 120 }], title: "Song" } });
  }
  if (u.pathname === "/x/v2/reply") {
    return Response.json({
      code: 0,
      data: {
        page: { count: 42 },
        replies: [
          {
            rpid_str: "9001",
            ctime: 1700000000,
            like: 15,
            action: 1,
            member: { mid: 88, uname: "听众甲", avatar: "//i0.hdslb.com/bfs/face/a.jpg" },
            content: { message: "好听 &amp; 单曲循环" },
          },
        ],
      },
    });
  }
  if (u.pathname === "/x/v2/reply/add") {
    return Response.json({
      code: 0,
      data: {
        reply: {
          rpid_str: "9002",
          ctime: 1700000100,
          like: 0,
          action: 0,
          member: { mid: 1, uname: "我", avatar: "https://i0.hdslb.com/bfs/face/me.jpg" },
          content: { message: "回复内容" },
        },
      },
    });
  }
  if (u.pathname === "/x/v2/reply/action") return Response.json({ code: 0, data: null });
  throw new Error(`unexpected ${url}`);
};

const { api } = await load({ fetch: fakeFetch, storage: signedIn() });

const hotPage = plain(await api.comments({ id: "BV1xx411c7mD", sort: "hot", offset: 0 }));
assert.equal(asked.at(-1).q.sort, "1");
assert.equal(hotPage.total, 42);
assert.equal(hotPage.more, true);
assert.deepEqual(hotPage.comments[0], {
  id: "9001",
  text: "好听 & 单曲循环",
  user: { id: "88", name: "听众甲", imageUrl: "https://i0.hdslb.com/bfs/face/a.jpg@120w_120h_1c.jpg" },
  time: 1700000000000,
  likes: 15,
  liked: true,
});

await api.comments({ id: "BV1xx411c7mD", sort: "new", offset: 20 });
assert.equal(asked.at(-1).q.sort, "0");
assert.equal(asked.at(-1).q.pn, "2");

const posted = plain(await api.postComment({ id: "BV1xx411c7mD", text: "回复内容", replyTo: "9001" }));
assert.equal(posted.id, "9002");
assert.equal(posted.user.name, "我");
assert.equal(posts.at(-1).pathname, "/x/v2/reply/add");
assert.equal(posts.at(-1).body.root, "9001");
assert.equal(posts.at(-1).body.parent, "9001");
assert.equal(posts.at(-1).body.message, "回复内容");

await api.likeComment({ id: "BV1xx411c7mD", commentId: "9001", on: true });
assert.equal(posts.at(-1).pathname, "/x/v2/reply/action");
assert.equal(posts.at(-1).body.rpid, "9001");
assert.equal(posts.at(-1).body.action, "1");

console.log("comments tests passed");
