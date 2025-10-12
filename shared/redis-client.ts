import { createClient, RedisClientType } from 'redis';

/**
 * Cliente Redis compartido para todos los servicios de ARBITRAGEXPLUS
 * Proporciona funciones de alto nivel para interactuar con Redis
 */

export interface RedisConfig {
  url: string;
  password?: string;
  database?: number;
}

export interface ArbitrageConfig {
  min_tvl: number;
  min_vol: number;
  min_liq: number;
  min_vol7h: number;
  gapA_vs_oracle_pct: number;
  gapB_vs_oracle_pct: number;
  gap_total_min_pct: number;
  slippage_max: number;
  gas_cap_usd: number;
  loan_amount_min_usd: number;
  loan_amount_max_usd: number;
  confidence_min_pct: number;
  max_latency_ms: number;
  max_staleness_sec: number;
  w_sharpe: number;
  w_dgdl: number;
  w_liquidez: number;
  w_fillProb: number;
  w_risk: number;
  enable_interchain: boolean;
  enable_3legs: boolean;
  cooldown_sec: number;
  max_concurrent_routes: number;
  kill_switch: boolean;
}

export interface RouteData {
  route_id: string;
  path: string;
  hops: number;
  chains: string[];
  dexes: string[];
  gap_pct: number;
  roi_neto_pct: number;
  sharpe: number;
  dgdl: number;
  fill_prob_pct: number;
  priority: number;
  estado: string;
}

export interface ServiceStatus {
  name: string;
  state: 'ACTIVO' | 'EN PAUSA' | 'ADVERTENCIA' | 'DETENIDO';
  lastHeartbeat: string;
  latencyMs: number;
}

export interface Alert {
  ts: string;
  severity: 'Crítico' | 'Alto' | 'Medio' | 'Bajo';
  source: string;
  message: string;
  action?: string;
}

export class RedisArbitrageClient {
  private client: RedisClientType;
  private isConnected: boolean = false;

  constructor(config: RedisConfig) {
    this.client = createClient({
      url: config.url,
      password: config.password,
      database: config.database || 0,
    });

    this.client.on('error', (err) => {
      console.error('[Redis] Error:', err);
    });

    this.client.on('connect', () => {
      console.log('[Redis] Conectado');
      this.isConnected = true;
    });

    this.client.on('disconnect', () => {
      console.log('[Redis] Desconectado');
      this.isConnected = false;
    });
  }

  async connect(): Promise<void> {
    if (!this.isConnected) {
      await this.client.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      await this.client.disconnect();
    }
  }

  // ==================== Configuración ====================

  async setConfig(config: ArbitrageConfig): Promise<void> {
    await this.client.set('arbitrage:config', JSON.stringify(config));
    await this.client.set('arbitrage:config:version', Date.now().toString());
  }

  async getConfig(): Promise<ArbitrageConfig | null> {
    const data = await this.client.get('arbitrage:config');
    return data ? JSON.parse(data) : null;
  }

  async getConfigVersion(): Promise<string | null> {
    return await this.client.get('arbitrage:config:version');
  }

  // ==================== Rutas ====================

  async setRoutes(routes: RouteData[]): Promise<void> {
    await this.client.del('arbitrage:routes:final');
    if (routes.length > 0) {
      await this.client.rPush(
        'arbitrage:routes:final',
        routes.map((r) => JSON.stringify(r))
      );
    }
    await this.client.set('arbitrage:routes:updated_at', Date.now().toString());
  }

  async getRoutes(): Promise<RouteData[]> {
    const data = await this.client.lRange('arbitrage:routes:final', 0, -1);
    return data.map((item) => JSON.parse(item));
  }

  async getTopRoutes(limit: number = 10): Promise<RouteData[]> {
    const data = await this.client.lRange('arbitrage:routes:final', 0, limit - 1);
    return data.map((item) => JSON.parse(item));
  }

  async addRoute(route: RouteData): Promise<void> {
    await this.client.rPush('arbitrage:routes:final', JSON.stringify(route));
  }

  async clearRoutes(): Promise<void> {
    await this.client.del('arbitrage:routes:final');
  }

  // ==================== Estado de Servicios ====================

  async setServiceStatus(status: ServiceStatus): Promise<void> {
    await this.client.hSet(
      'arbitrage:status:services',
      status.name,
      JSON.stringify(status)
    );
  }

  async getServiceStatus(serviceName: string): Promise<ServiceStatus | null> {
    const data = await this.client.hGet('arbitrage:status:services', serviceName);
    return data ? JSON.parse(data) : null;
  }

  async getAllServicesStatus(): Promise<ServiceStatus[]> {
    const data = await this.client.hGetAll('arbitrage:status:services');
    return Object.values(data).map((item) => JSON.parse(item));
  }

  async setHeartbeat(serviceName: string): Promise<void> {
    const status = await this.getServiceStatus(serviceName);
    if (status) {
      status.lastHeartbeat = new Date().toISOString();
      await this.setServiceStatus(status);
    } else {
      await this.setServiceStatus({
        name: serviceName,
        state: 'ACTIVO',
        lastHeartbeat: new Date().toISOString(),
        latencyMs: 0,
      });
    }
  }

  // ==================== Alertas ====================

  async addAlert(alert: Alert): Promise<void> {
    await this.client.rPush('arbitrage:alerts', JSON.stringify(alert));
    // Mantener solo las últimas 1000 alertas
    await this.client.lTrim('arbitrage:alerts', -1000, -1);
  }

  async getAlerts(limit: number = 100): Promise<Alert[]> {
    const data = await this.client.lRange('arbitrage:alerts', -limit, -1);
    return data.map((item) => JSON.parse(item)).reverse();
  }

  async clearAlerts(): Promise<void> {
    await this.client.del('arbitrage:alerts');
  }

  // ==================== Cola de Ejecución ====================

  async enqueueExecution(routeId: string): Promise<void> {
    await this.client.rPush('arbitrage:queue', routeId);
  }

  async dequeueExecution(): Promise<string | null> {
    return await this.client.lPop('arbitrage:queue');
  }

  async getQueueLength(): Promise<number> {
    return await this.client.lLen('arbitrage:queue');
  }

  async clearQueue(): Promise<void> {
    await this.client.del('arbitrage:queue');
  }

  // ==================== Pub/Sub ====================

  async publish(channel: string, message: any): Promise<void> {
    await this.client.publish(channel, JSON.stringify(message));
  }

  async subscribe(channel: string, callback: (message: any) => void): Promise<void> {
    const subscriber = this.client.duplicate();
    await subscriber.connect();
    await subscriber.subscribe(channel, (message) => {
      try {
        const data = JSON.parse(message);
        callback(data);
      } catch (err) {
        console.error('[Redis] Error al parsear mensaje:', err);
      }
    });
  }

  // ==================== Utilidades ====================

  async ping(): Promise<string> {
    return await this.client.ping();
  }

  async flushAll(): Promise<void> {
    await this.client.flushAll();
  }

  async keys(pattern: string): Promise<string[]> {
    return await this.client.keys(pattern);
  }

  async get(key: string): Promise<string | null> {
    return await this.client.get(key);
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.setEx(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}

// Singleton para el cliente Redis
let redisClient: RedisArbitrageClient | null = null;

export function getRedisClient(config?: RedisConfig): RedisArbitrageClient {
  if (!redisClient && config) {
    redisClient = new RedisArbitrageClient(config);
  }
  if (!redisClient) {
    throw new Error('Redis client no inicializado. Proporciona una configuración.');
  }
  return redisClient;
}

export async function initRedisClient(config: RedisConfig): Promise<RedisArbitrageClient> {
  const client = getRedisClient(config);
  await client.connect();
  return client;
}

