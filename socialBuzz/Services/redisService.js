
const Redis = require('ioredis');

class RedisService {
    constructor() {
        this.redis = null;
        this.isConnected = false;
        this.initialize();
    }

    initialize() {
        try {
            const redisConfig = {
                host: process.env.REDIS_HOST || 'localhost',
                port: process.env.REDIS_PORT || 6379,
                password: process.env.REDIS_PASSWORD || null,
                db: process.env.REDIS_DB || 0,
                retryDelayOnFailover: 100,
                enableReadyCheck: true,
                maxRetriesPerRequest: 3,
                lazyConnect: true,
                keepAlive: 30000,
                connectTimeout: 10000,
                commandTimeout: 5000
            };

            this.redis = new Redis(redisConfig);

            this.redis.on('connect', () => {
                console.log('✅ Redis connected successfully');
                this.isConnected = true;
            });

            this.redis.on('error', (err) => {
                console.error('❌ Redis connection error:', err.message);
                this.isConnected = false;
            });

            this.redis.on('close', () => {
                console.log('🔌 Redis connection closed');
                this.isConnected = false;
            });

            this.redis.on('reconnecting', () => {
                console.log('🔄 Redis reconnecting...');
            });

            this.redis.connect().catch(err => {
                console.error('Failed to connect to Redis:', err.message);
            });

        } catch (error) {
            console.error('Redis initialization error:', error.message);
            throw error;
        }
    }

    async storeSession(key, sessionData, ttl = 3600) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis not connected');
            }

            const serializedData = JSON.stringify({
                ...sessionData,
                createdAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + ttl * 1000).toISOString()
            });

            await this.redis.setex(key, ttl, serializedData);
            console.log(`📝 Session stored: ${key} (TTL: ${ttl}s)`);
            return true;
        } catch (error) {
            console.error('Error storing session:', error.message);
            return false;
        }
    }

    async getSession(key) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis not connected');
            }

            const data = await this.redis.get(key);
            if (!data) {
                return null;
            }

            const sessionData = JSON.parse(data);
            console.log(`📖 Session retrieved: ${key}`);
            return sessionData;
        } catch (error) {
            console.error('Error retrieving session:', error.message);
            return null;
        }
    }

    async deleteSession(key) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis not connected');
            }

            const result = await this.redis.del(key);
            if (result > 0) {
                console.log(`🗑️ Session deleted: ${key}`);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error deleting session:', error.message);
            return false;
        }
    }

    async isSessionValid(key) {
        try {
            if (!this.isConnected) {
                return false;
            }

            const ttl = await this.redis.ttl(key);
            return ttl > 0;
        } catch (error) {
            console.error('Error checking session validity:', error.message);
            return false;
        }
    }

    async getSessionTTL(key) {
        try {
            if (!this.isConnected) {
                return -2;
            }

            return await this.redis.ttl(key);
        } catch (error) {
            console.error('Error getting session TTL:', error.message);
            return -2;
        }
    }

    async storeStatus(key, status, ttl = 3600) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis not connected');
            }

            const statusData = {
                status,
                updatedAt: new Date().toISOString()
            };

            await this.redis.setex(key, ttl, JSON.stringify(statusData));
            console.log(`📊 Status stored: ${key} = ${status}`);
            return true;
        } catch (error) {
            console.error('Error storing status:', error.message);
            return false;
        }
    }

    async getStatus(key) {
        try {
            if (!this.isConnected) {
                return 'unknown';
            }

            const data = await this.redis.get(key);
            if (!data) {
                return 'expired';
            }

            const statusData = JSON.parse(data);
            return statusData.status || 'unknown';
        } catch (error) {
            console.error('Error getting status:', error.message);
            return 'unknown';
        }
    }

    async close() {
        try {
            if (this.redis) {
                await this.redis.quit();
                console.log('Redis connection closed gracefully');
            }
        } catch (error) {
            console.error('Error closing Redis connection:', error.message);
        }
    }

    getConnectionStatus() {
        return this.isConnected;
    }

    async ping() {
        try {
            if (!this.redis) {
                return false;
            }
            const result = await this.redis.ping();
            return result === 'PONG';
        } catch (error) {
            console.error('Redis ping error:', error.message);
            return false;
        }
    }
}

module.exports = new RedisService();
