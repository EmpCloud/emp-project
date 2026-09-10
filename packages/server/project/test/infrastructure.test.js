import assert from 'node:assert/strict';
import test from 'node:test';
import MongoConnect from '../resources/database/mongo.database.js';
import { createCorsOptions } from '../middleware/http.middleware.js';
import { parseAllowedOrigins, parseBodyLimit } from '../utils/runtime.config.js';
import { tenantCollectionNames } from '../utils/tenantCollections.js';

test('Mongo initialization waits for the connector', async () => {
    let connected = false;
    class DelayedConnector {
        async initialize() {
            await new Promise(resolve => setTimeout(resolve, 20));
            connected = true;
        }
    }

    const initialization = new MongoConnect(DelayedConnector, {}).initialize();
    assert.equal(connected, false);
    await initialization;
    assert.equal(connected, true);
});

test('Mongo initialization rejects when the connector rejects', async () => {
    class FailingConnector {
        async initialize() {
            throw new Error('connection failed');
        }
    }
    await assert.rejects(new MongoConnect(FailingConnector, {}).initialize(), /connection failed/);
});

test('credentialed CORS accepts trusted origins and rejects others', async () => {
    const options = createCorsOptions(['https://app.example.com']);
    await new Promise((resolve, reject) => options.origin('https://app.example.com', error => error ? reject(error) : resolve()));
    await assert.rejects(
        new Promise((resolve, reject) => options.origin('https://evil.example.com', error => error ? reject(error) : resolve())),
        /not allowed/
    );
});

test('runtime parsing rejects wildcard origins and oversized bodies', () => {
    assert.throws(() => parseAllowedOrigins('*'), /wildcard/);
    assert.throws(() => parseAllowedOrigins('', true), /trusted origin/);
    assert.equal(parseBodyLimit(), '2mb');
    assert.throws(() => parseBodyLimit('100mb'), /must not exceed 10mb/);
});

test('tenant collection names are normalized and reject missing organizations', () => {
    assert.equal(tenantCollectionNames(' Acme ').task, 'org_acme_taskfeatures');
    assert.throws(() => tenantCollectionNames(), /organization ID/);
});
