import jwt from 'jsonwebtoken';
import crypto from "crypto";

function getSecret(envVar) {
    const value = process.env[envVar];
    if (typeof value !== 'string' || value.length < 32) {
        throw new Error(`${envVar} must contain at least 32 characters`);
    }
    return value;
}

class JwtAuth {
    constructor() {
        this.accessTokenSecret = getSecret('JWT_ACCESS_TOKEN_SECRET');
        this.cryptoPassword = getSecret('CRYPTO_PASSWORD');
        this.tokenLife = '10h';
    }

    async verify(token) {
        return new Promise((resolve, reject) => {
            const decryptedToken = this.decrypt(token, this.cryptoPassword);

            if (decryptedToken.error) {
                return reject(decryptedToken.error);
            }
            token = decryptedToken.decoded;

            jwt.verify(token, this.accessTokenSecret, (err, decoded) => {
                if (err) reject(err);
                else {
                    if (decoded.signature) {
                        const decryptedSignature = this.decrypt(decoded.signature, this.cryptoPassword);
                        if (decryptedSignature.error) {
                            return reject(decryptedSignature.error);
                        }
                        resolve(decryptedSignature.decoded);
                    } else {
                        reject({ name: 'AuthorizationError', message: `Invalid Token` });
                    }
                }
            });
        })
    }
    decrypt(text, key) {
        try {
            let textParts = text.split(':')
            let iv = Buffer.from(textParts.shift(), 'hex')
            let encryptedText = Buffer.from(textParts.join(':'), 'hex')
            let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), iv)
            let decrypted = decipher.update(encryptedText)

            decrypted = Buffer.concat([decrypted, decipher.final()])

            return { error: null, decoded: decrypted.toString() }
        } catch (err) {
            return { error: err, decoded: null }
        }
    }
}

export default new JwtAuth();
