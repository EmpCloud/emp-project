import config from 'config';
import { MongoClient } from 'mongodb';
import { tenantCollectionSuffixes } from '../utils/tenantCollections.js';

const apply = process.argv.includes('--apply');
const BATCH_SIZE = 500;

const mongoUrl = () => {
    if (config.get('mongo_atlas_enabled')) return config.get('mongo_atlas_url');
    const { host, db_name: database, username, password } = config.get('mongo');
    const credentials = username && password
        ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@`
        : '';
    return `mongodb://${credentials}${host}/${database}`;
};

const identifyTenantCollection = name => {
    if (!name.startsWith('org_')) return null;
    const suffix = tenantCollectionSuffixes
        .filter(candidate => name.endsWith(`_${candidate}`))
        .sort((left, right) => right.length - left.length)[0];
    if (!suffix) return null;

    const organization = name.slice(4, -(suffix.length + 1));
    return organization ? { organization, suffix } : null;
};

const client = new MongoClient(mongoUrl());

try {
    await client.connect();
    const db = client.db(config.get('mongo.db_name'));
    const collections = await db.listCollections({}, { nameOnly: true }).toArray();
    const sources = collections
        .map(({ name }) => ({ name, tenant: identifyTenantCollection(name) }))
        .filter(({ tenant }) => tenant);

    if (!sources.length) {
        console.log('No legacy tenant collections found.');
        process.exitCode = 0;
    }

    for (const { name, tenant } of sources) {
        const source = db.collection(name);
        const targetName = `tenant_${tenant.suffix}`;
        const count = await source.estimatedDocumentCount();
        console.log(`${apply ? 'Migrating' : 'Would migrate'} ${count} documents: ${name} -> ${targetName}`);
        if (!apply || count === 0) continue;

        const cursor = source.find({});
        let operations = [];
        for await (const document of cursor) {
            const { _id, ...fields } = document;
            fields.orgId = tenant.organization;
            operations.push({
                updateOne: {
                    filter: { _id, orgId: tenant.organization },
                    update: { $set: fields, $setOnInsert: { _id } },
                    upsert: true,
                },
            });
            if (operations.length === BATCH_SIZE) {
                await db.collection(targetName).bulkWrite(operations, { ordered: true });
                operations = [];
            }
        }
        if (operations.length) await db.collection(targetName).bulkWrite(operations, { ordered: true });
        await db.collection(targetName).createIndex({ orgId: 1 });
    }

    if (!apply && sources.length) {
        console.log('Dry run only. Re-run with --apply after reviewing the inventory.');
    }
} finally {
    await client.close();
}
