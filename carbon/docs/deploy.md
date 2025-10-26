部署说明

1. 准备环境
   - Node.js 18+
   - MySQL 8.x（root/root, 端口 3306）
   - 静态服务器：`http://127.0.0.1:3000` 指向 `C:\\Users\\ThinkPad\\Desktop\\staticrun\\public`

2. 初始化数据库
   - 使用 MySQL 客户端执行 `db/shoppingmall.sql`

3. 配置后端
   - 修改 `backend/config.js` 中的数据库、JWT、上传目录与 URL
   - `npm i && npm run start`

4. 启动前台/后台
   - `frontend-shop/`：`npm i && npm run dev`
   - `admin-dashboard/`：`npm i && npm run dev`

5. CI/CD（参考）
   - 可使用 GitHub Actions：
     - 后端：安装依赖、运行测试、构建 Docker 镜像、推送、部署（PM2 / K8s）
     - 前端：`vite build`产物推送至静态托管（Nginx/OSS）
   - 在 `backend/config.js` 中解耦环境依赖，方便通过环境变量注入。


