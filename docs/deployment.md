# 部署指南

tinyfish-mcp 支持多种部署方式，可根据需求选择。

## 部署方式概览

| 方式 | 适用场景 | 协议支持 |
|---|---|---|
| npx 直接运行 | 个人开发，Stdio 模式 | Stdio |
| Node.js 服务 | 自建服务器，团队共享 | HTTP |
| Docker | 容器化部署 | HTTP |
| Vercel | Serverless 部署 | HTTP |

---

## 一、npx 直运行（Stdio 模式）

无需安装，直接在 MCP 客户端配置中使用：

```json
{
  "mcpServers": {
    "tinyfish-search": {
      "command": "npx",
      "args": ["-y", "tinyfish-mcp"],
      "env": {
        "TINYFISH_API_KEY": "<your-api-key>"
      }
    }
  }
}
```

首次运行会自动下载包，后续使用缓存。

---

## 二、Node.js 服务部署（HTTP 模式）

### 2.1 从源码运行

```bash
git clone https://github.com/CaoMeiYouRen/tinyfish-mcp.git
cd tinyfish-mcp
pnpm install
pnpm run build

# 配置环境变量
export TINYFISH_API_KEY=<your-api-key>
export AUTH_TOKEN=<your-auth-token>

# 启动 HTTP 服务
node dist/server.mjs
```

### 2.2 使用 PM2 守护

```bash
npm install -g pm2
pm2 start dist/server.mjs --name tinyfish-mcp
pm2 save
pm2 startup
```

---

## 三、Docker 部署

### 3.1 docker-compose（推荐）

```yaml
# docker-compose.yml
services:
  tinyfish-mcp:
    image: caomeiyouren/tinyfish-mcp
    container_name: tinyfish-mcp
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      TINYFISH_API_KEY: <your-api-key>
      AUTH_TOKEN: <your-auth-token>
      PORT: 3000
    volumes:
      - ./logs:/app/logs
```

```bash
docker-compose up -d
```

### 3.2 Docker CLI

```bash
docker run -d \
  --name tinyfish-mcp \
  --restart unless-stopped \
  -p 3000:3000 \
  -e TINYFISH_API_KEY=<your-api-key> \
  -e AUTH_TOKEN=<your-auth-token> \
  caomeiyouren/tinyfish-mcp
```

### 3.3 自行构建

```bash
docker build -t tinyfish-mcp .
docker run -d -p 3000:3000 \
  -e TINYFISH_API_KEY=<your-api-key> \
  -e AUTH_TOKEN=<your-auth-token> \
  tinyfish-mcp
```

> 未设置 `AUTH_TOKEN` / `AUTH_TOKENS` 时，`/mcp` 会返回 `503`。本地构建时也不要让 `.env` 进入构建上下文；仓库的 `.dockerignore` 已默认排除。

容器化部署后，MCP 客户端配置：

```json
{
  "mcpServers": {
    "tinyfish-search": {
      "url": "http://<host>:3000/mcp",
      "headers": {
        "Authorization": "Bearer <your-auth-token>"
      }
    }
  }
}
```

---

## 四、Vercel 部署

### 4.1 一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/CaoMeiYouRen/tinyfish-mcp)

### 4.2 手动部署

```bash
npm install -g vercel
vercel login
vercel
```

按提示完成部署后，在 Vercel Dashboard 中设置环境变量：

- `TINYFISH_API_KEY`
- `AUTH_TOKEN`
- `TRUST_PROXY=true`（让限流使用平台提供的可信 IP 头）
- 可选：`CORS_ORIGINS`（仅浏览器 MCP 客户端需要）、`MCP_ALLOWED_HOSTS`

### 4.3 CLI 部署并设置环境变量

```bash
vercel --prod \
  -e TINYFISH_API_KEY=<your-api-key> \
  -e AUTH_TOKEN=<your-auth-token>
```

部署完成后 MCP 客户端配置：

```json
{
  "mcpServers": {
    "tinyfish-search": {
      "url": "https://<your-project>.vercel.app/mcp",
      "headers": {
        "Authorization": "Bearer <your-auth-token>"
      }
    }
  }
}
```

---

## 五、Nginx 反向代理

如需将服务暴露到公网，推荐使用 Nginx 反向代理：

```nginx
server {
    listen 80;
    server_name mcp.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        # 覆盖而不是追加，避免客户端伪造 X-Forwarded-For
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 180s;
        proxy_buffering off;
    }
}
```

同时为服务设置 `TRUST_PROXY=true`，限流才会使用 `X-Real-IP` / `X-Forwarded-For` 中的可信地址。

> MCP SSE 连接需要长连接支持，务必设置 `proxy_read_timeout` 和 `proxy_buffering off`。

---

## 已知限制

### Cloudflare Workers

暂不支持部署到 Cloudflare Workers。原因是 `WebStandardStreamableHTTPServerTransport` 的 SSE 长连接与 Workers 的无状态运行模型不兼容，会出现 SSE 500 错误。后续版本会探索基于 WebSocket 或 Queue 的方案。
