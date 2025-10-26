系统架构概览

前端

- front-end（mobile）：Vue3 + Vant，移动优先自适应；使用 Ant Design Icons
- admin：Vue3 + Element Plus（H+ 布局），使用 Ant Design Icons

后端

- Koa + MySQL（mysql2/promise）
- 鉴权：JWT（角色：shopper / admin）
- 模块：认证、分类、商品、购物车、订单、上传
- 配置集中：`backend/config.js`（数据库、JWT、静态服务器路径/URL）

静态文件

- 由现有静态服务器托管，端口 3000；上传后端将文件写入绝对路径并返回可访问 URL

数据流

1. 用户注册/登录 -> 获取 JWT -> 调用购物、下单接口
2. 管理员登录 -> 维护分类/商品 -> 上传图片 -> 创建/编辑商品 -> 客户端拉取展示
3. 购物车与订单：读写数据库，库存在下单时扣减


