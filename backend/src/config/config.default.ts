// MidwayJS v3 配置文件
// 注意：MidwayConfig 是 TS 类型，运行时不可用，因此不显式 import

export default (): Record<string, any> => {
  return {
    keys: 'wudong-group3-keys-2026',
    koa: {
      port: 3000,
      globalPrefix: '/api',
    },
    typeorm: {
      dataSource: {
        default: {
          type: 'mysql',
          host: '127.0.0.1',
          port: 3306,
          username: 'root',
          password: '123456',
          database: 'wudong_group3',
          synchronize: false,
          logging: true,
          entities: ['**/entity/*.entity{.ts,.js}'],
        },
      },
    },
    // JWT 密钥配置（通过 app.getConfig() 读取）
    jwt: {
      secret: 'wudong-group3-jwt-secret-key-2026',
      expiresIn: '7d',
    },
  };
};
