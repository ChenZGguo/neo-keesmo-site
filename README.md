# Luma Iris 美瞳试戴

美瞳品牌网站原型。当前默认使用 Perfect Corp `eye-color-vto` 接口完成试戴：

- 全屏品牌进入页
- 上传一张正脸照片
- 点击右侧美瞳列表调用 Perfect Corp 生成试戴效果
- 页面底部提供小红书与淘宝官方入口
- API key 只保存在服务端环境变量中，不进入浏览器包

## 运行

```bash
npm install
npm run dev
```

## 测试与构建

```bash
npm test
npm run build
```

## 配置官方链接

复制 `.env.example` 为 `.env.local` 后替换真实链接：

```bash
VITE_XIAOHONGSHU_URL=你的品牌小红书链接
VITE_TAOBAO_URL=你的淘宝店铺链接
```

## Perfect Corp 集成说明

开发服务器内置 Perfect Corp 代理接口，当前主流程会调用 `POST /api/try-on/perfect-corp`。每次成功生成试戴图都会消耗 Perfect Corp API 额度。

- `GET /api/perfect-corp/units`：检查 API key 与剩余 units
- `POST /api/try-on/perfect-corp`：上传自拍和镜片样式，创建 `eye-color-vto` 任务并轮询结果

把 API key 放在 `.env.local`：

```bash
PERFECT_CORP_API_KEY=your-api-key
PERFECT_CORP_API_BASE_URL=https://yce-api-01.makeupar.com
```

不要使用 `VITE_` 前缀保存 API key。带 `VITE_` 的变量会进入浏览器包。
