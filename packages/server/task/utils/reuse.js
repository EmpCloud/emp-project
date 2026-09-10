import config from 'config';
import { normalizeTenantId, tenantCollectionNames } from './tenantCollections.js';

class Reuse {
    constructor(req) {
        const organization = normalizeTenantId(req?.verified?.userData?.userData?.orgId);
        this.tenant = Object.freeze({ organization, filter: Object.freeze({ orgId: organization }) });
        this.collectionName = tenantCollectionNames(organization);
        this.userObj = {
            _id: 1,
            firstName: 1,
            lastName: 1,
            email: 1,
            role: 1,
            permission: 1,
            isSuspended: 1,
            profilePic: 1,
            isAdmin: 1,
            verified: 1,
            orgId: 1,
            createdAt: 1,
        };
        this.skip = +req?.query?.skip || config.get('skip');
        this.limit = +req?.query?.limit || config.get('limit');
        this.sort = req?.query?.sort || 'asc';
        this.orderby = req?.query?.order;
        this.result = req?.verified;
    }
}

export default Reuse;
