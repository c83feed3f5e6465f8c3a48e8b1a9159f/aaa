数据库设计（MySQL, 数据库名：shoppingmall）

核心表

- shoppers：购物用户
- admins：管理员
- categories：分类（type=fixed|custom），内置 8 个固定分类
- products：商品（可多分类）
- product_categories：商品-分类多对多关系
- cart_items：购物车项（用户维度）
- orders / order_items：订单与明细

注意点

- 写死的 8 个固定分类已在 `db/shoppingmall.sql` 中预置。
- 自定义分类仅管理员可新增/删除；固定分类不可删除。
- 查询商品时通过 `product_categories` 进行分类筛选，固定/自定义分类可并存、多选取交集。


