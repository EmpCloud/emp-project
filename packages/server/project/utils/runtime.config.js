import config from 'config';

const SECRET_MIN_LENGTH = 32;
const MAX_BODY_SIZE_MB = 10;

const readConfig = path => (config.has(path) ? config.get(path) : undefined);

const requiredSecret = (name, value, errors) => {
    if (typeof value !== 'string' || value.length < SECRET_MIN_LENGTH) {
        errors.push(`${name} must contain at least ${SECRET_MIN_LENGTH} characters`);
    }
};

export const parseAllowedOrigins = (value, isProduction = process.env.NODE_ENV === 'production') => {
    const origins = (value || (isProduction ? '' : 'http://localhost:3000'))
        .split(',')
        .map(origin => origin.trim())
        .filter(Boolean);

    if (!origins.length) throw new Error('CLIENT_ORIGINS must define at least one trusted origin');
    if (origins.includes('*')) throw new Error('CLIENT_ORIGINS cannot contain a wildcard when credentials are enabled');
    origins.forEach(origin => {
        const parsed = new URL(origin);
        if (!['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin) {
            throw new Error(`CLIENT_ORIGINS contains an invalid origin: ${origin}`);
        }
    });
    return origins;
};

export const parseBodyLimit = (value = '2mb') => {
    const match = /^(\d+)(kb|mb)$/i.exec(value);
    if (!match) throw new Error('REQUEST_BODY_LIMIT must use the format <number>kb or <number>mb');
    const sizeInMb = Number(match[1]) * (match[2].toLowerCase() === 'kb' ? 1 / 1024 : 1);
    if (sizeInMb <= 0 || sizeInMb > MAX_BODY_SIZE_MB) {
        throw new Error(`REQUEST_BODY_LIMIT must not exceed ${MAX_BODY_SIZE_MB}mb`);
    }
    return value.toLowerCase();
};

export const validateRuntimeConfig = () => {
    const errors = [];
    const mongoAtlasEnabled = readConfig('mongo_atlas_enabled') === true;
    const mongo = readConfig('mongo');

    if (mongoAtlasEnabled) {
        if (!readConfig('mongo_atlas_url')) errors.push('mongo_atlas_url is required when Mongo Atlas is enabled');
    } else if (!mongo?.host || !mongo?.db_name) {
        errors.push('mongo.host and mongo.db_name are required');
    }

    requiredSecret('token_secret', readConfig('token_secret'), errors);
    requiredSecret('user_token_secret', readConfig('user_token_secret'), errors);
    requiredSecret('encryptionKey', readConfig('encryptionKey') || process.env.CRYPTO_PASSWORD, errors);
    requiredSecret('JWT_ACCESS_TOKEN_SECRET', process.env.JWT_ACCESS_TOKEN_SECRET, errors);
    requiredSecret('CRYPTO_PASSWORD', process.env.CRYPTO_PASSWORD, errors);

    let allowedOrigins;
    let bodyLimit;
    try {
        allowedOrigins = parseAllowedOrigins(process.env.CLIENT_ORIGINS);
        bodyLimit = parseBodyLimit(process.env.REQUEST_BODY_LIMIT);
    } catch (error) {
        errors.push(error.message);
    }

    if (errors.length) throw new Error(`Invalid runtime configuration:\n- ${errors.join('\n- ')}`);
    return { allowedOrigins, bodyLimit };
};
