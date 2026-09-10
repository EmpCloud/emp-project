import { TwitterApi } from 'twitter-api-v2';

function Twitter(twitter_api) {
    // Assiging twitter_api (twitter config) to this.twitter_api
    this.twitter_api = twitter_api;
    // Making a twitter object with config to hit twitter api

    this.twitterLogin = new TwitterApi({
        appKey: twitter_api.api_key,
        appSecret: twitter_api.secret_key,
    });
}

Twitter.prototype.requestTokenLogin = async function () {
    const { oauth_token: requestToken, oauth_token_secret: requestSecret } = await this.twitterLogin.generateAuthLink(this.twitter_api.redirect_url, {
        linkMode: 'authenticate',
    });
    return { requestToken, requestSecret };
};
Twitter.prototype.addTwitterProfilebyLogin = function (requestToken, requestSecret, verifier) {
    let twitterAccessToken = null;

    return new Promise((resolve, reject) => {
        // Checking whether the input verifier is having value or not
        if (!verifier) {
            reject("Can't get verification code from twitter!");
        } else {
            return this.accessToken(requestToken, requestSecret, verifier)
                .then(response => {
                    twitterAccessToken = response;

                    return this.verifyCredentials(response.accessToken, response.accessSecret);
                })
                .then(userDetails => {
                    const data = {
                        userDetails,
                        token: twitterAccessToken,
                    };

                    resolve(data);
                })
                .catch(error => {
                    reject(error);
                });
        }
    });
};

Twitter.prototype.accessToken = async function (token, secret, verifier) {
    const temporaryClient = new TwitterApi({ appKey: this.twitter_api.api_key, appSecret: this.twitter_api.secret_key, accessToken: token, accessSecret: secret });
    const { accessToken, accessSecret } = await temporaryClient.login(verifier);
    return { accessToken, accessSecret };
};
Twitter.prototype.verifyCredentials = async function (accessToken, accessSecret) {
    const authenticatedClient = new TwitterApi({ appKey: this.twitter_api.api_key, appSecret: this.twitter_api.secret_key, accessToken, accessSecret });
    return authenticatedClient.v1.verifyCredentials({ include_email: true });
};

export default Twitter;
