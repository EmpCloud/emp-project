const COLLECTION_SUFFIXES = Object.freeze({
    project: 'projectfeatures',
    action: 'projectactivityfeatures',
    user: 'users',
    group: 'groups',
    task: 'taskfeatures',
    subTask: 'subtaskfeatures',
    subTaskType: 'subtasktypes',
    subTaskStatus: 'subtaskstatuses',
    taskActivity: 'taskactivityfeatures',
    taskComment: 'taskcommentfeatures',
    subTaskActivity: 'subtaskactivityfeatures',
    taskStage: 'taskstages',
    taskType: 'tasktypes',
    taskStatus: 'taskstatuses',
    taskCategory: 'taskcategories',
    subTaskComment: 'subtaskcommentfeatures',
    projectComment: 'projectcomments',
    planActivity: 'plan_histories',
    permissionActivity: 'permissionactivities',
    userActivity: 'useractivities',
    configActivity: 'configactivitylogs',
    chat: 'chats',
    message: 'messages',
    notification: 'notifications',
    chatChannel: 'chatchannels',
});

export const normalizeTenantId = organization => {
    if (typeof organization !== 'string' || !organization.trim()) {
        throw new Error('A verified organization ID is required');
    }
    return organization.trim().toLowerCase();
};

export const tenantCollectionNames = organization => {
    const tenant = normalizeTenantId(organization);
    return Object.fromEntries(
        Object.entries(COLLECTION_SUFFIXES).map(([name, suffix]) => [name, `org_${tenant}_${suffix}`])
    );
};

export const tenantCollectionSuffixes = Object.freeze([...new Set(Object.values(COLLECTION_SUFFIXES))]);
