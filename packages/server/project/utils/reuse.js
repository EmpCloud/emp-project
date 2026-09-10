import config from 'config';
import { normalizeTenantId, tenantCollectionNames } from './tenantCollections.js';

class Reuse {
    constructor(req) {
        const organization = normalizeTenantId(req?.verified?.userData?.userData?.orgId);
        this.tenant = Object.freeze({ organization, filter: Object.freeze({ orgId: organization }) });
        this.collectionName = tenantCollectionNames(organization);
        this.skip = +req?.query?.skip || config.get('skip');
        this.limit = +req?.query?.limit || config.get('limit');
        this.sort = req?.query?.sort || 'asc';
        this.orderby = req?.query?.orderBy;
        this.result = req?.verified;
        this.userObj = {
            _id: 1,
            firstName: 1,
            lastName: 1,
            email: 1,
            role: 1,
            isSuspended :1,
            permission: 1,
            profilePic: 1,
            isAdmin: 1,
            verified: 1,
            orgId: 1,
            userName: 1,
            createdAt: 1,
        };
        this.groupObj = {
            _id: 1,
            adminId: 1,
            groupName: 1,
            groupDescription: 1,
            groupLogo: 1,
            assignedMembers: 1,
            createdAt: 1,
        };
        this.subTaskObj = {
            _id: 1,
            projectId: 1,
            subTaskTitle: 1,
            subTaskStatus: 1,
        };
        this.taskObj = {
            _id: 1,
            projectId: 1,
            taskTitle: 1,
            taskStatus: 1,
        };
        this.projectObj = {
            _id: 1,
            projectName: 1,
            status: 1,
        };
    }
}

export default Reuse;
