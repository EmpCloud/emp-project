import config from 'config';
import { MongoConnects } from './mongo.connect.js';
import logger from '../logs/logger.log.js';

class MongoConnect {
    constructor(MongoConnector = MongoConnects, mongoConfiguration = config.get('mongo')) {
        this.MongoConnector = MongoConnector;
        this.mongoConfiguration = mongoConfiguration;
    }

    async initialize() {
        const mongoConnect = new this.MongoConnector();

        mongoConnect.mongoConfiguration = this.mongoConfiguration;
        try {
            await mongoConnect.initialize();
            logger.info('Mongo Database has been connected.');
            console.log('Mongo Database has been connected.');
        } catch (error) {
            logger.error(`Mongo issues : ${error}`);
            throw error;
        }
    }
}

export default MongoConnect;
