电商平台设计与部署（Vue3 + Vant / Element Plus + Koa + MySQL）
123
目录结构

- backend/ Koa 后端（JWT、产品/分类/购物车/订单、上传）
- frontend-shop/ 移动端商城（Vue3 + Vant，仿亚马逊 mobile）
- admin-dashboard/ 管理后台（Vue3 + Element Plus，H+ 风格布局）
- db/shoppingmall.sql 数据库脚本（建库/表、固定分类、管理员种子）
- docs/ 设计、API、部署文档

环境要求

- Node.js 18+
- MySQL 8.x（端口 3306，root/root）
- 静态文件服务器已运行，根目录：C:\\Users\\ThinkPad\\Desktop\\staticrun\\public，HTTP：`http://127.0.0.1:3000`

后端配置与启动

1) 按需修改 `backend/config.js`：
   - 数据库、JWT 密钥
   - 上传：`staticBaseUrl` 和 `staticPath`（必须与静态服务器匹配）
2) 初始化数据库：
   - 在 MySQL 执行 `db/shoppingmall.sql`
3) 安装并运行：
```
cd backend
npm i
npm run start
```
默认监听 `http://127.0.0.1:4100`

前台商城启动
```
cd frontend-shop
npm i
npm run dev
```
浏览器打开 `http://127.0.0.1:5174`

后台管理启动
```
cd admin-dashboard
npm i
npm run dev
```
浏览器打开 `http://127.0.0.1:5175`，使用 `admin / admin123` 登录。

上传与访问说明

- 后台调用 `/api/upload` 上传文件，服务端将按 “UUID + 原扩展名” 重命名并写入 `config.upload.staticPath`。
- 前端拿到返回的 `url`，资源即可通过静态服务器 `http://127.0.0.1:3000/文件名` 直接访问。

安全与鉴权

- JWT：登录成功后前台保存 token（客户：`localStorage.token`，后台：`localStorage.admin_token`）。
- 接口使用 Bearer 头：`Authorization: Bearer <token>`。

更多设计、API、数据库与部署细节见 `docs/`。


