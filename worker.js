// 配置项
const CONFIG = {
  MAIN_DOMAIN: "your-domain",
  CF_ZONE_ID: "your-cloudflare-zone-id",
  CF_API_TOKEN: "your-cloudflare-api-token",
  MAX_DOMAINS: 5,
  tglink: "https://t.me/your-telegram-link",
};

// 工具函数
const jsonResponse = (data, status = 200) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
};

const cfAPI = async (endpoint, method = "GET", body = null) => {
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${CONFIG.CF_ZONE_ID}/${endpoint}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${CONFIG.CF_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : null,
      }
    );

    const text = await res.text();
    let json;

    try {
      json = JSON.parse(text);
    } catch {
      console.log("CF 非JSON返回:", text);
      return { success: false, error: "Cloudflare 返回异常" };
    }

    console.log("CF返回:", JSON.stringify(json));
    return json;
  } catch (e) {
    console.log("CF请求异常:", e);
    return { success: false, error: e.toString() };
  }
};

const genRegion = () => {
  const c = "ABCDEFGHJKLMNPQRSTWXYZ23456789";
  let r = "";
  for (let i = 0; i < 8; i++) r += c[Math.floor(Math.random() * c.length)];
  return r;
};

// ------------------------------
// 页面 1：欢迎页
// ------------------------------
const pageWelcome = () => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Zhouyi的免费域名-创建你的二级域名</title>
<link rel="preconnect" href="https://challenges.cloudflare.com" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.min.css">
<script src="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.global.min.js"></script>

<style>
body{background:#fff;margin:0;padding:24px;display:flex;justify-content:center;align-items:center;min-height:100vh;font-family:Roboto,sans-serif}
.box{max-width:440px;width:100%}
.title{font-size:28px;font-weight:400;margin-bottom:20px}
.desc{color:#5f6368;margin-bottom:30px}
mdui-button{width:100%}
</style>
</head>

<body>
<div class="box">
  <div class="title">创建你的二级域名</div>
  <div class="desc">周一的免费域名——免费、简洁、快速，一键获取${CONFIG.MAIN_DOMAIN}子域名</div>

  <mdui-checkbox id="c1" required>我已阅读并同意服务协议</mdui-checkbox>
  <mdui-checkbox id="c2" required>我承诺不搭建违反中国互联网管理相关法规的网站，否则管理员有权删除账号及解析记录</mdui-checkbox>
  <mdui-checkbox id="c3" required>我将合理使用免费资源，不批量注册、不使用脚本自动化滥用服务</mdui-checkbox>

  <div
    class="cf-turnstile"
    data-sitekey="your-turnstile-sitekey"
    data-theme="light"
    data-size="normal"
    data-callback="onSuccess"
  ></div>

  <mdui-button id="startBtn" variant="filled" color="primary" disabled>
    开始创建
  </mdui-button>
  <mdui-button variant="outlined" onclick="location.href='/manage'">管理域名解析</mdui-button>
  <mdui-button variant="tonal" onclick="location.href='${CONFIG.tglink}'">加入Telegram群组</mdui-button>
  <mdui-linear-progress></mdui-linear-progress>
  <mdui-card href="https://github.com/your-github-link" style="width: 100%" target="_blank"><br/><p align="center">项目开源于GitHub，给项目点个Star⭐吧！（点我打开）</p><br/></mdui-card>
</div>

<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>

<script>
let turnstileOk = false;

function checkAll() {
  const c1 = document.getElementById('c1').checked;
  const c2 = document.getElementById('c2').checked;
  const c3 = document.getElementById('c3').checked;

  const btn = document.getElementById('startBtn');
  btn.disabled = !(c1 && c2 && c3 && turnstileOk);
}

document.querySelectorAll('mdui-checkbox').forEach(el => {
  el.addEventListener('change', checkAll);
});

function onSuccess() {
  turnstileOk = true;
  checkAll();
}

document.getElementById('startBtn').addEventListener('click', () => {
  if (!turnstileOk) return;
  location.href = '/step1';
});
</script>

</body>
</html>`;

// ------------------------------
// 页面 2：Step 1 输入前缀
// ------------------------------
const pageStep1 = () => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>设置你的域名</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.min.css">
<script src="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.global.min.js"></script>
<style>
body{background:#fff;margin:0;padding:24px;display:flex;justify-content:center;align-items:center;min-height:100vh}
.box{max-width:440px;width:100%}
.title{font-size:22px;margin-bottom:16px}
.label{color:#5f6368;margin-bottom:8px}
.domain-show{padding:12px 16px;background:#f1f3f4;border-radius:8px;margin:12px 0;color:#202124}
</style>
</head>
<body>
<div class="box">
  <div class="title">设置你的域名</div>
  <div class="label">输入你想要的前缀</div>
  <mdui-text-field id="sub" style="width:100%" placeholder="例如 myname"></mdui-text-field>
  <div class="domain-show" id="show">请输入前缀</div>
  <div style="height:20px"></div>
  <mdui-button color="primary" variant="filled" onclick="next()">下一步</mdui-button>
  <mdui-linear-progress value="0.33"></mdui-linear-progress>
</div>
<script>
const sub = document.getElementById('sub');
const show = document.getElementById('show');
sub.addEventListener('input', ()=>{
  const v = sub.value.trim();
  if(v) show.textContent = v + '.${CONFIG.MAIN_DOMAIN}';
  else show.textContent = '请输入前缀';
});
async function next(){
  const v = sub.value.trim();
  if(!v) return mdui.snackbar({message:'请输入前缀'});
  location.href = '/step2?sub='+encodeURIComponent(v);
}
</script>
</body>
</html>`;

// ------------------------------
// 页面 3：Step 2 输入邮箱
// ------------------------------
const pageStep2 = (sub) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>填写联系邮箱</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.min.css">
<script src="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.global.min.js"></script>
<style>
body{background:#fff;margin:0;padding:24px;display:flex;justify-content:center;align-items:center;min-height:100vh}
.box{max-width:440px;width:100%}
.title{font-size:22px;margin-bottom:16px}
.label{color:#5f6368;margin-bottom:8px}
</style>
</head>
<body>
<div class="box">
  <div class="title">填写联系邮箱</div>
  <div class="label">你的域名：<b>${sub}.${CONFIG.MAIN_DOMAIN}</b></div>
  <mdui-text-field id="email" style="width:100%" type="email" placeholder="your@email.com"></mdui-text-field>
  <div style="height:20px"></div>
  <mdui-button color="primary" variant="filled" onclick="create()">创建完成</mdui-button>
  <mdui-linear-progress value="0.66"></mdui-linear-progress>
</div>
<script>
async function create(){
  const email = document.getElementById('email').value.trim();
  if(!email) return mdui.snackbar({message:'请输入邮箱'});
  const resp = await fetch('/api/create',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({subdomain:'${sub}',email})
  });
  const json = await resp.json();
  if(json.success){
    location.href = '/done?region='+json.region_id+'&domain='+json.domain;
  }else{
    mdui.snackbar({message:json.error});
  }
}
</script>
</body>
</html>`;

// ------------------------------
// 页面 4：完成页
// ------------------------------
const pageDone = (region, domain) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>创建成功</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.min.css">
<script src="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.global.min.js"></script>
<style>
body{background:#fff;margin:0;padding:24px;display:flex;justify-content:center;align-items:center;min-height:100vh}
.box{max-width:440px;width:100%;text-align:center}
.title{font-size:24px;margin-bottom:16px}
.success{color:#1e8e3e;font-size:18px;margin-bottom:20px}
.info{background:#f1f3f4;padding:16px;border-radius:12px;margin-bottom:20px;text-align:left}
</style>
</head>
<body>
<div class="box">
  <div class="title">✅ 创建成功！</div>
  <div class="success">你的域名已生效，就差最后一点————设置解析了！</div>
  <mdui-linear-progress value="0.99"></mdui-linear-progress>
  <div class="info">
    <div>🌍 域名：<b>${domain}</b></div>
    <div>🔑 管理ID：<b>${region}</b></div>
  </div>
    <mdui-card style="color:#666;margin-top:10px">
    <p> </p>
    👉 建议加入 Telegram 交流群：<a href="${CONFIG.tglink}" target="_blank">${CONFIG.tglink}</a>
    <p> </p>
    <p> </p>
  </mdui-card>
  <mdui-button variant="filled" color="primary" onclick="location.href='/manage'">前往管理解析</mdui-button>
</div>
</body>
</html>`;

// ------------------------------
// 页面 5：/manage 解析管理（已升级：多类型输入框 + CF代理开关）
// ------------------------------
const pageManage = () => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>解析管理</title>
<link rel="preconnect" href="https://challenges.cloudflare.com" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.min.css">
<script src="https://cdn.jsdelivr.net/npm/mdui@2.1.4/mdui.global.min.js"></script>
<style>
body{background:#f8f9fa;margin:0;padding:24px;display:flex;justify-content:center;min-height:100vh}
.box{max-width:500px;width:100%}
.card{background:#fff;border-radius:16px;padding:20px;margin-bottom:16px;box-shadow:0 1px 3px rgba(0,0,0,0.1)}
.title{font-size:20px;margin-bottom:16px}
.record{padding:16px;background:#f1f3f4;border-radius:12px;margin-bottom:10px}
.ext-box{margin-top:10px;display:none}
</style>
</head>

<body>
<div class="box">
  <div class="card">
    <div class="title">域名管理</div>
    <mdui-text-field id="region" maxlength="8" style="width:100%" placeholder="输入8位管理ID"></mdui-text-field>
    <div class="cf-turnstile" data-sitekey="your-turnstile-sitekey" data-theme="light" data-size="normal" data-callback="onVerify"></div>
    <mdui-button color="primary" style="width:100%;margin-top:12px" onclick="loadRecords()">管理域名</mdui-button>
  </div>

  <div id="panel" style="display:none">
    <div class="card">
      <div class="title">添加解析</div>

      <select id="type" style="width:100%;padding:12px;border-radius:8px;margin-bottom:12px" onchange="showFields()">
        <option value="A">A (IPv4)</option>
        <option value="AAAA">AAAA (IPv6)</option>
        <option value="CNAME">CNAME</option>
        <option value="TXT">TXT</option>
        <option value="MX">MX</option>
        <option value="NS">NS</option>
        <option value="CAA">CAA</option>
        <option value="SRV">SRV</option>
        <option value="SPF">SPF</option>
      </select>

      <!-- 通用内容 -->
      <mdui-text-field id="content" style="width:100%" placeholder="指向地址/记录值"></mdui-text-field>

      <!-- MX 优先级 -->
      <div class="ext-box" id="mx-box">
        <mdui-text-field id="mx_prio" type="number" placeholder="MX 优先级（默认10）" style="width:100%"></mdui-text-field>
      </div>

      <!-- SRV 专用 -->
      <div class="ext-box" id="srv-box">
        <mdui-text-field id="srv_prio" type="number" placeholder="优先级" style="width:100%;margin-bottom:8px"></mdui-text-field>
        <mdui-text-field id="srv_weight" type="number" placeholder="权重" style="width:100%;margin-bottom:8px"></mdui-text-field>
        <mdui-text-field id="srv_port" type="number" placeholder="端口" style="width:100%"></mdui-text-field>
      </div>

      <!-- CAA 专用 -->
      <div class="ext-box" id="caa-box">
        <mdui-text-field id="caa_flag" type="number" placeholder="CAA Flag（默认0）" style="width:100%"></mdui-text-field>
        <mdui-text-field id="caa_tag" placeholder="CAA Tag（issue/issuewild/iodef）" style="width:100%;margin-top:8px"></mdui-text-field>
      </div>

      <!-- CF 代理开关 -->
      <mdui-checkbox id="proxied" style="margin-top:12px">开启 Cloudflare 代理（仅A/AAAA/CNAME有效）</mdui-checkbox>

      <mdui-button color="primary" style="width:100%;margin-top:12px" onclick="addRecord()">添加解析</mdui-button>
    </div>
    <div id="list"></div>
  </div>
</div>

<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<script>
let verified = false;
let currentRegion = "";

function onVerify() { verified = true; }
function checkVerify() {
  if (!verified) { mdui.snackbar({ message: "请先完成人机验证" }); return false; }
  return true;
}

// 动态显示对应输入框
function showFields() {
  const t = document.getElementById('type').value;
  document.querySelectorAll('.ext-box').forEach(i => i.style.display = 'none');
  if(t === 'MX') document.getElementById('mx-box').style.display = 'block';
  if(t === 'SRV') document.getElementById('srv-box').style.display = 'block';
  if(t === 'CAA') document.getElementById('caa-box').style.display = 'block';
}

// 加载解析
async function loadRecords(){
  if (!checkVerify()) return;
  const r = document.getElementById('region').value.trim();
  if(r.length !== 8) return mdui.snackbar({message:'请输入8位管理ID'});
  currentRegion = r;
  const res = await fetch('/api/list?region='+encodeURIComponent(r));
  const json = await res.json();
  if(!json.success) return mdui.snackbar({message:json.error});
  document.getElementById('panel').style.display='block';
  showFields();

  let html = '';
  json.records.forEach(i=>{
    html += \`<div class="record">
      <div><strong>\${i.type}</strong> \${i.full_domain}</div>
      <div style="color:#5f6368;margin:6px 0">\${i.content}</div>
      <mdui-button color="danger" variant="filled" style="width:100%" onclick="del(\${i.id})">删除</mdui-button>
    </div>\`;
  });
  document.getElementById('list').innerHTML = html;
}

// 添加解析（带类型/代理）
async function addRecord(){
  if (!checkVerify()) return;
  const type = document.getElementById('type').value;
  const content = document.getElementById('content').value.trim();
  const proxied = document.getElementById('proxied').checked;

  if(!content) return mdui.snackbar({message:"内容不能为空"});

  const data = { region_id: currentRegion, type, content, proxied };

  // MX
  if(type === 'MX'){
    data.priority = parseInt(document.getElementById('mx_prio').value) || 10;
  }

  // SRV
  if(type === 'SRV'){
    data.priority = parseInt(document.getElementById('srv_prio').value) || 10;
    data.weight = parseInt(document.getElementById('srv_weight').value) || 5;
    data.port = parseInt(document.getElementById('srv_port').value) || 80;
  }

  // CAA
  if(type === 'CAA'){
    data.flag = parseInt(document.getElementById('caa_flag').value) || 0;
    data.tag = document.getElementById('caa_tag').value.trim() || "issue";
  }

  const res = await fetch('/api/record',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data)
  });

  const json = await res.json();
  mdui.snackbar({message: json.success ? "添加成功" : (json.error || "添加失败")});
  loadRecords();
}

// 删除
async function del(id){
  if (!checkVerify()) return;
  await fetch('/api/record',{
    method:'DELETE',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({record_id:id})
  });
  mdui.snackbar({message:"删除成功"});
  loadRecords();
}
</script>
</body>
</html>`;

// ------------------------------
// 数据库初始化
// ------------------------------
const initDB = async (db) => {
  await db.prepare(`CREATE TABLE IF NOT EXISTS domains (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_id TEXT UNIQUE,
    subdomain TEXT UNIQUE,
    full_domain TEXT UNIQUE,
    email TEXT,
    created_at INTEGER
  )`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_id TEXT,
    domain_id INTEGER,
    type TEXT,
    content TEXT,
    priority INTEGER,
    port INTEGER,
    weight INTEGER,
    flag INTEGER,
    tag TEXT,
    cf_id TEXT,
    created_at INTEGER
  )`).run();
};

// ------------------------------
// API
// ------------------------------
async function apiCreate(db, body) {
  try {
    const { subdomain, email } = body;
    const full = `${subdomain}.${CONFIG.MAIN_DOMAIN}`;
    const exists = await db.prepare("SELECT * FROM domains WHERE subdomain=?").bind(subdomain).first();
    if (exists) return jsonResponse({ success: false, error: "已被占用" });
    const count = await db.prepare("SELECT COUNT(*) c FROM domains WHERE email=?").bind(email).first();
    if (count.c >= CONFIG.MAX_DOMAINS) return jsonResponse({ success: false, error: "已达上限" });
    const region = genRegion();
    await db.prepare("INSERT INTO domains (region_id,subdomain,full_domain,email,created_at) VALUES (?,?,?,?,?)")
      .bind(region, subdomain, full, email, Date.now()).run();
    return jsonResponse({ success: true, region_id: region, domain: full });
  } catch (e) {
    return jsonResponse({ success: false, error: "服务器错误" });
  }
}

async function apiList(db, region) {
  try {
    const domain = await db.prepare("SELECT * FROM domains WHERE region_id=?").bind(region).first();
    if (!domain) return jsonResponse({ success: false, error: "ID不存在" });
    const records = await db.prepare("SELECT * FROM records WHERE region_id=?").bind(region).all();
    return jsonResponse({
      success: true,
      records: records.results.map(r => ({
        id: r.id, type: r.type, content: r.content, full_domain: domain.full_domain
      }))
    });
  } catch (e) {
    return jsonResponse({ success: false, error: "获取失败" });
  }
}

async function apiRecordAdd(db, body) {
  try {
    const { region_id, type, content, proxied, priority, port, weight, flag, tag } = body;
    if (!content) return jsonResponse({ success: false, error: "内容不能为空" });

    const domain = await db.prepare("SELECT * FROM domains WHERE region_id=?").bind(region_id).first();
    if (!domain) return jsonResponse({ success: false, error: "域名不存在" });

    const exists = await db.prepare(
      "SELECT * FROM records WHERE region_id=? AND type=? AND content=?"
    ).bind(region_id, type, content).first();
    if (exists) return jsonResponse({ success: false, error: "记录已存在" });

    // 构造CF请求
    const cfBody = { type, name: domain.full_domain, content, ttl: 60, proxied: !!proxied };

    // MX
    if (type === "MX") cfBody.priority = priority || 10;
    // SRV
    if (type === "SRV") {
      cfBody.data = { priority: priority || 10, weight: weight || 5, port: port || 80, target: content };
    }
    // CAA
    if (type === "CAA") {
      cfBody.data = { flags: flag || 0, tag: tag || "issue", value: content };
    }

    const cf = await cfAPI("dns_records", "POST", cfBody);
    if (!cf.success) {
      return jsonResponse({ success: false, error: cf.errors?.[0]?.message || cf.error || "CF接口错误" });
    }

    // 入库
    await db.prepare(`
      INSERT INTO records (region_id,domain_id,type,content,priority,port,weight,flag,tag,cf_id,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `).bind(
      region_id, domain.id, type, content,
      priority || null, port || null, weight || null, flag || null, tag || null,
      cf.result.id, Date.now()
    ).run();

    return jsonResponse({ success: true });
  } catch (e) {
    console.log("添加解析异常:", e);
    return jsonResponse({ success: false, error: e.toString() });
  }
}

async function apiRecordDel(db, body) {
  try {
    const record = await db.prepare("SELECT * FROM records WHERE id=?").bind(body.record_id).first();
    if (!record) return jsonResponse({ success: false });
    await cfAPI(`dns_records/${record.cf_id}`, "DELETE");
    await db.prepare("DELETE FROM records WHERE id=?").bind(body.record_id).run();
    return jsonResponse({ success: true });
  } catch (e) {
    return jsonResponse({ success: false });
  }
}

// ------------------------------
// 主入口
// ------------------------------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const db = env.DB;
    await initDB(db);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    // 页面路由
    if (url.pathname === "/") return new Response(pageWelcome(), { headers: { "Content-Type": "text/html;charset=utf-8" } });
    if (url.pathname === "/step1") return new Response(pageStep1(), { headers: { "Content-Type": "text/html;charset=utf-8" } });
    if (url.pathname === "/step2") return new Response(pageStep2(url.searchParams.get("sub")), { headers: { "Content-Type": "text/html;charset=utf-8" } });
    if (url.pathname === "/done") return new Response(pageDone(url.searchParams.get("region"), url.searchParams.get("domain")), { headers: { "Content-Type": "text/html;charset=utf-8" } });
    if (url.pathname === "/manage") return new Response(pageManage(), { headers: { "Content-Type": "text/html;charset=utf-8" } });

    // API
    if (url.pathname === "/api/create") return apiCreate(db, await request.json());
    if (url.pathname === "/api/list") return apiList(db, url.searchParams.get("region"));
    if (url.pathname === "/api/record") {
      if (request.method === "POST") return apiRecordAdd(db, await request.json());
      if (request.method === "DELETE") return apiRecordDel(db, await request.json());
    }

    return new Response("404 Not Found", { status: 404 });
  }
};
