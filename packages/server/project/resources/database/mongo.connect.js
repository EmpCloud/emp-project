import pkg from 'mongoose';
import config from 'config';

const { connect, set, connection } = pkg;

class MongoConnects {
    constructor() {
        let mongoConfiguration = '';

        Object.defineProperty(this, 'mongoConfiguration', {
            set(mongoInfo) {
                mongoConfiguration = mongoInfo;
            },
            get() {
                return mongoConfiguration;
            },
        });
    }

    async initialize() {
        set('strictQuery', false);
        const mongoAtlasStatus = config.get('mongo_atlas_enabled');
        let mongoUrl;
        if (mongoAtlasStatus === true) {
            mongoUrl = config.get('mongo_atlas_url');
        } else if (this.mongoConfiguration.username !== '' && this.mongoConfiguration.password !== '') {
            mongoUrl = `mongodb://${this.mongoConfiguration.username}:${this.mongoConfiguration.password}@${this.mongoConfiguration.host}/${this.mongoConfiguration.db_name}`;
        } else {
            mongoUrl = `mongodb://${this.mongoConfiguration.host}/${this.mongoConfiguration.db_name}`;
        }
        await connect(mongoUrl, { useNewUrlParser: true, useUnifiedTopology: true });
        return 'Mongodb connected!';
    }
}

export { MongoConnects, connection };
