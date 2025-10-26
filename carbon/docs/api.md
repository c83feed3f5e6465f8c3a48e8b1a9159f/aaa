后端 API 说明（基于 Koa）

鉴权

- 客户登录：POST /api/auth/login
- 客户注册：POST /api/auth/register
- 管理员登录：POST /api/admin/login
- 认证使用 `Authorization: Bearer <token>`，角色：shopper / admin

分类

- GET /api/categories 列表（固定 + 自定义）
- POST /api/categories 新增自定义分类（admin）
- DELETE /api/categories/:id 删除自定义分类（admin）

产品

- GET /api/products?q=&categoryId=&minPrice=&maxPrice=&brand=&page=&pageSize=
- GET /api/products/:id 详情
- POST /api/products 新增（admin）
- PUT /api/products/:id 更新（admin）
- DELETE /api/products/:id 删除（admin）

购物车（shopper）

- GET /api/cart
- POST /api/cart/add { productId, quantity }
- POST /api/cart/remove { productId }

订单（shopper）

- POST /api/orders { address }
- GET /api/orders 我的订单

管理员

- GET /api/admin/stats 概览统计
- GET /api/admin/users 用户列表
- DELETE /api/admin/users/:id 删除用户

上传（admin）

- POST /api/upload form-data: file
- 返回：{ url, filename } （已写入静态服务器目录，文件名为 UUID+扩展名）


