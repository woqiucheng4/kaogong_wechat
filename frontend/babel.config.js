// babel-preset-taro 已包含所有需要的 babel 插件
// 文档：https://taro-docs.jd.com/docs/use-h5
module.exports = {
  presets: [
    [
      'taro',
      {
        framework: 'react',
        ts: true,
      },
    ],
  ],
}
