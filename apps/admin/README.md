# 管理后台启动指南

## 快速启动

```bash
# 1. 进入管理端目录
cd apps/admin

# 2. 安装依赖（如果还没安装）
pnpm install

# 3. 启动开发服务器
pnpm dev
```

## 访问地址

- 管理后台：http://localhost:3001

## 如果遇到问题

### 问题1：显示默认 Nuxt 页面

**解决方案**：
```bash
# 清除缓存
rm -rf .nuxt
rm -rf node_modules/.cache

# 重新启动
pnpm dev
```

### 问题2：Chart.js 报错

**解决方案**：
```bash
# 确保已安装 Chart.js
pnpm add chart.js
```

### 问题3：端口被占用

**解决方案**：
```bash
# 使用其他端口
pnpm dev --port 3002
```

## 页面导航

管理后台包含以下页面：

1. **数据监控** (`/`) - 系统运行状态和关键指标
2. **内容审核** (`/moderation`) - 审核用户生成的内容
3. **系统配置** (`/config`) - 管理系统参数
4. **用户管理** (`/users`) - 管理平台用户
5. **生命体管理** (`/entities`) - 管理所有生命体
6. **系统日志** (`/logs`) - 查看系统日志

## 注意事项

- 管理后台需要连接到主应用的数据库
- 确保 `.env` 文件中的数据库配置正确
- API 路由位于 `apps/web/server/api/admin/`

