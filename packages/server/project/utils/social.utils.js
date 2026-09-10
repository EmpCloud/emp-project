import axios from 'axios';
import config from 'config';
import TwitterHelper from './twitter.utils.js';
const fbVersion = 'v17.0';
import PasswordGenerator from 'generate-password';
import response from '../response/response.js';

class Helper {
    constructor() {
        this.twtConnect = new TwitterHelper(config.get('twitter_api'));
    }
    async getGoogleAccessToken(code, redirectUrl, res) {
        const requestBody = new URLSearchParams({
            code,
            redirect_uri: redirectUrl,
            client_id: config.get('google_api.client_id'),
            client_secret: config.get('google_api.client_secrets'),
            grant_type: 'authorization_code',
        });
        const { data } = await axios.post('https://www.googleapis.com/oauth2/v4/token', requestBody, {
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
        });
        return { access_token: data.access_token, refresh_token: data.refresh_token };
    }
    async getGoogleProfileInformation(tokens) {
        const { data: parsedBody } = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        });
                        const password = PasswordGenerator.generate({ length: 10, numbers: true });
                        return {
                            orgId: parsedBody?.id,
                            email: parsedBody?.email,
                            firstName: parsedBody?.given_name,
                            lastName: parsedBody?.family_name,
                            profilePicUrl: parsedBody?.picture,
                            birthday: parsedBody?.birthday || '',
                            password,
                            profileLink: parsedBody?.link,
                            access_token: tokens.access_token,
                            refresh_token: tokens.refresh_token,
                            orgName: 'GLB',
                            address: '#29 BHIVE MG Road, Mahalakshmi Chambers,MG Road Next to Trinity Metro Station',
                            city: 'Banglore',
                            state: 'karnataka',
                            country: 'India',
                            zipCode: '587291',
                            countryCode: '+91',
                            phoneNumber: '9143567888'
                        };
    }
    async parsedataGoogle(data, tokens) {
        let UserDetails = {
            orgId: data?.orgId,
            firstName: data?.firstName,
            lastName: data?.lastName,
            userName: data?.firstName,
            profilePic: data?.profilePicUrl,
            password: data.password,
            email: data?.email,
            verified: true,
            socialLogin: true,
            socialNetwork: 1,
            orgName: 'GLB',
            address: '#29 BHIVE MG Road, Mahalakshmi Chambers,MG Road Next to Trinity Metro Station',
            city: 'Banglore',
            state: 'karnataka',
            country: 'India',
            zipCode: '587291',
            countryCode: '+91',
            phoneNumber: '9143567888'
            //choose the network Id
        };
        return UserDetails;
    }
    async getTwitterData(requestToken, requestSecret, verifier, res) {
        return this.twtConnect.addTwitterProfilebyLogin(requestToken, requestSecret, verifier).then(profile => {
            let UserDetails = {
                firstName: profile?.userDetails?.name,
                lastName: profile?.userDetails?.lastName ?? '',
                userName: profile?.userDetails?.screen_name,
                profilePic: profile?.userDetails?.profile_image_url_https,
                password: PasswordGenerator.generate({ length: 10, numbers: true }),
                email: profile?.userDetails?.email ?? `${profile?.userDetails?.name}@Twitter.com`, // If mail not found
                verified: true,
                socialLogin: true,
                socialNetwork: 3,
                orgId: profile?.userDetails?.id_str,
                orgName: 'GLB',
                address: '#29 BHIVE MG Road, Mahalakshmi Chambers,MG Road Next to Trinity Metro Station',
                city: 'Banglore',
                state: 'karnataka',
                country: 'India',
                zipCode: '587291',
                countryCode: '+91',
                phoneNumber: '9143567888'
                //choose the network Id
            };
            return UserDetails;
        }).catch(error => {
            res.send(response.projectFailResp("Failed to sign up through Twitter", error));
        });
    }
    async getFbToken(code, res) {
        const { data } = await axios.get(`https://graph.facebook.com/${fbVersion}/oauth/access_token`, {
                params: {
                    client_id: config.get('facebook_api.app_id'),
                    redirect_uri: config.get('facebook_api.redirect_url'),
                    client_secret: config.get('facebook_api.secret_key'),
                    code,
                },
        });
        return data.access_token;
    }
    async getFbUserProfileInfo(accessToken) {
        const { data: parsedBody } = await axios.get(`https://graph.facebook.com/${fbVersion}/me`, {
            params: { fields: 'id,name,email,first_name,last_name,picture,location,hometown', access_token: accessToken },
        });
                    let country = parsedBody.location?.name || '';
                    let countryName = country.split(" ");
                    let UserDetails = {
                        firstName: parsedBody?.first_name,
                        lastName: parsedBody?.last_name,
                        userName: parsedBody?.name,
                        profilePic: parsedBody?.picture.data.url ?? '', //profile pic not getting from API
                        password: PasswordGenerator.generate({ length: 10, numbers: true }),
                        email: decodeURI(parsedBody?.email),
                        verified: true,
                        socialLogin: true,
                        socialNetwork: 2,
                        orgId: parsedBody.id,
                        orgName: 'GLB',
                        address: '#29 BHIVE MG Road, Mahalakshmi Chambers,MG Road Next to Trinity Metro Station',
                        city: countryName[0] ?? 'Banglore',
                        state: country ?? 'karnataka',
                        country: countryName[1] ?? 'India',
                        zipCode: '560001',
                        countryCode: '+91',
                        phoneNumber: '9143567888'
                    };
                    return UserDetails;
    }
}
export default new Helper();
