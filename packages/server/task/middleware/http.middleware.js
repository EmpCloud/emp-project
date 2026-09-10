import cors from 'cors';
import express from 'express';

export const createCorsOptions = allowedOrigins => ({
    credentials: true,
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin is not allowed by CORS'));
    },
});

export const registerRequestMiddleware = (app, { allowedOrigins, bodyLimit }) => {
    app.use(cors(createCorsOptions(allowedOrigins)));
    app.use(express.urlencoded({ extended: true, limit: bodyLimit }));
    app.use(express.json({ limit: bodyLimit }));
};
