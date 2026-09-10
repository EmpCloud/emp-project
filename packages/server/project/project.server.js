// Load .env BEFORE any other imports so every module (including userSync,
// jwt.service, notification.client) sees MODULE_SYNC_API_KEY, EMPCLOUD_API_KEY,
// EMPCLOUD_API_URL, JWT_ACCESS_TOKEN_SECRET, CRYPTO_PASSWORD etc. at load time.
import 'dotenv/config';

import express from 'express';
import config from 'config';
import path from 'path';
import fs from 'fs';
import swaggerUi from 'swagger-ui-express';
import Helmet from 'helmet';
import Compression from 'compression';
import cookieParser from 'cookie-parser';
import fileStreamRotator from 'file-stream-rotator';
import morgan from 'morgan';
import Server from 'http';
import MongoConnect from './resources/database/mongo.database.js';
import Routes from './resources/routes/public.routes.js';
import Logger from './resources/logs/logger.log.js';
import SockJsClient from './utils/notification.client.js';
import { cronJobActivity } from './cronJobs/cronSchedule.js'; 
import {auth, swaggerAuthLogger} from './resources/views/swaggerAuth.js';
import { secureAuthResponses } from './utils/authCookie.js';
import { registerRequestMiddleware } from './middleware/http.middleware.js';
import { validateRuntimeConfig } from './utils/runtime.config.js';


const mongoConnect = new MongoConnect();
const app = express();
const server = Server.Server(app);
const runtimeConfig = validateRuntimeConfig();

registerRequestMiddleware(app, runtimeConfig);
app.use(Helmet(), Compression());
app.use(express.static('./resources/logs/responselogs'));
app.use(express.static('./public'));
app.use(cookieParser());
app.use(secureAuthResponses);

if (process.env.IS_DEBUGGING) console.log(__filename);
const swaggerFile = JSON.parse(fs.readFileSync('./resources/views/swagger-api-view.json', 'utf-8'));

const __dirname = path.resolve();
const logDir = `${__dirname}/resources/logs/responselogs`;
// Stream information for log name and frequency
const stream = fileStreamRotator.getStream({
    filename: path.join(logDir, '%DATE%-logs.log'),
    frequency: 'daily',
    verbose: false,
    datePattern: 'YYYY-MM-DD',
    max_logs: '7d',
    size: '100M',
});

app.use(morgan('tiny', { stream: Logger.stream }));

if (app.get('env') !== 'local') {
    app.use(morgan('dev'));
    morgan.token('url', (req, res) => req.path);
    app.use(
        morgan(':method :url :status :res[content-length] :response-time ms', {
            stream,
        })
    );
}

// Set response header
app.use((req, res, next) => {
    res.set({
        // compress: true,
        Conenction: 'keep-alive',
        'Keep-Alive': 'timeout=300',
    });
    // res.on("finish", function () {
    //   console.log("after", res);
    //   recent-visited(req, res)
    // });
    next();
});

process
    .on('unhandledRejection', (reason, promise) => {
        console.log('Unhandled Rejection: ', reason, 'Promise', promise);
        Logger.error(`: ---- : unhandledRejection : ---- : ${reason} : ---- : Unhandled Rejection at Promise : ---- : ${promise} : ---- :`);
    })
    .on('warning', (reason, promise) => {
        Logger.error(`: ---- :warning : ---- : ${reason} : ---- : warning message : ---- : ${promise} : ---- :`);
    })
    .on('uncaughtException', err => {
        console.log('Uncaught Exception:', err);
        Logger.error(`: ---- : uncaughtException : ---- : ${err} : ---- : Uncaught Exception thrown : ---- :`);
        process.exit(1);
    });

app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'emp-project', version: '1.0.0', timestamp: new Date().toISOString() });
});

app.get('/',(req,res,next)=>{
    res.send("Working.......!");
})
app.use('/explorer',auth, swaggerAuthLogger, swaggerUi.serve, swaggerUi.setup(swaggerFile));
// app.get('/', (req, res) => res.redirect('/explorer'));

const startServer = () =>
    new Promise((resolve, reject) => {
        const port = config.get('project.port');
        server.once('error', reject);
        server.listen(port, () => {
            server.removeListener('error', reject);
            Logger.info(`service listening on ${config.get('project.host_url')} with ${process.env.NODE_ENV} Environment!`);
            console.log(`service listening on ${config.get('project.host_url')} with ${process.env.NODE_ENV} Environment!`);
            resolve(true);
        });
    });

let SockClient;

const bootstrap = async () => {
    await mongoConnect.initialize();
    new Routes(app);
    cronJobActivity.initializeCronJobs();
    await startServer();
    SockClient = new SockJsClient(config.get('notification_server_url'));
};

bootstrap().catch(error => {
        console.log(`Error: ${error}`);
        Logger.error(error?.message || error);
        process.exitCode = 1;
    });

export { SockClient as default };
