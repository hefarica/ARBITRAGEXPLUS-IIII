export type Environment = 'development' | 'staging' | 'production';

export interface AppConfig {
  environment: Environment;
  safeMode: boolean;
  apiUrl: string;
  redisUrl: string;
  databaseUrl: string;
  googleSheetsConfig?: {
    clientEmail: string;
    privateKey: string;
    spreadsheetId: string;
  };
  // Añadir más configuraciones específicas de cada entorno aquí
}

const baseConfig = {
  apiUrl: process.env.API_URL || 'http://localhost:3000',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/database',
  safeMode: process.env.SAFE_MODE === 'true',
  googleSheetsConfig: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && process.env.GSHEET_ID ? {
    clientEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    privateKey: process.env.GOOGLE_PRIVATE_KEY,
    spreadsheetId: process.env.GSHEET_ID,
  } : undefined,
};

export const developmentConfig: AppConfig = {
  ...baseConfig,
  environment: 'development',
  // Overrides específicos para desarrollo
};

export const stagingConfig: AppConfig = {
  ...baseConfig,
  environment: 'staging',
  // Overrides específicos para staging
};

export const productionConfig: AppConfig = {
  ...baseConfig,
  environment: 'production',
  // Overrides específicos para producción
};

export function getConfig(env: Environment): AppConfig {
  switch (env) {
    case 'development':
      return developmentConfig;
    case 'staging':
      return stagingConfig;
    case 'production':
      return productionConfig;
    default:
      return developmentConfig; // Default a desarrollo
  }
}

