import mongoose from 'mongoose';
import config from 'config';
import adminSchema from '../core/admin/admin.model.js';
import planModel, { plans } from '../core/plan/plan.model.js';
import { getOrCreateProjectAdminForOrg } from '../core/sso/tenantProvision.js';
import Password from '../utils/passwordEncoderDecoder.js';

const credentials = {
    username: process.env.LOCAL_SEED_USERNAME,
    email: process.env.LOCAL_SEED_EMAIL,
    password: process.env.LOCAL_SEED_PASSWORD,
    orgId: process.env.LOCAL_SEED_ORG_ID,
};

const missingCredentials = Object.entries(credentials)
    .filter(([, value]) => !value)
    .map(([name]) => `LOCAL_SEED_${name === 'orgId' ? 'ORG_ID' : name.toUpperCase()}`);

if (missingCredentials.length) {
    throw new Error(`Missing required seed environment variables: ${missingCredentials.join(', ')}`);
}

function mongoUrl() {
    if (config.get('mongo_atlas_enabled')) return config.get('mongo_atlas_url');

    const mongo = config.get('mongo');
    if (mongo.username && mongo.password) {
        return `mongodb://${mongo.username}:${mongo.password}@${mongo.host}/${mongo.db_name}`;
    }
    return `mongodb://${mongo.host}/${mongo.db_name}`;
}

async function ensureCollection(db, name) {
    const exists = await db.listCollections({ name }, { nameOnly: true }).hasNext();
    if (!exists) await db.createCollection(name);
    return db.collection(name);
}

async function seed() {
    await mongoose.connect(mongoUrl());

    if (await planModel.countDocuments({}) === 0) {
        await planModel.insertMany(plans);
    }

    const { adminData } = await getOrCreateProjectAdminForOrg(
        credentials.orgId,
        credentials.email,
        {
            firstName: 'Demo',
            lastName: 'Admin',
            planName: 'Premium',
            forceEnableAllFeatures: true,
        }
    );

    const encryptedPassword = await Password.encryptText(
        credentials.password,
        config.get('encryptionKey')
    );
    const plan = await planModel.findOne({ planName: 'Premium' });
    const planData = plan ? plan.toJSON() : adminData.planData;
    const planExpireDate = new Date();
    planExpireDate.setFullYear(planExpireDate.getFullYear() + 1);

    const admin = await adminSchema.findByIdAndUpdate(
        adminData._id,
        {
            $set: {
                firstName: 'Demo',
                lastName: 'Admin',
                userName: credentials.username,
                email: credentials.email,
                password: encryptedPassword,
                orgName: 'Demo Organization',
                address: 'Local development',
                city: 'Bengaluru',
                state: 'Karnataka',
                country: 'IN',
                verified: true,
                isAdmin: true,
                isEmpMonitorUser: false,
                isConfigSet: true,
                isDasboardConfigSet: true,
                planName: 'Premium',
                planData,
                planStartDate: new Date(),
                planExpireDate,
                updatedAt: new Date(),
            },
        },
        { new: true }
    );

    const db = mongoose.connection.db;
    const org = credentials.orgId.toLowerCase();
    const users = await ensureCollection(db, `org_${org}_users`);
    const projects = await ensureCollection(db, `org_${org}_projectfeatures`);
    const tasks = await ensureCollection(db, `org_${org}_taskfeatures`);
    await ensureCollection(db, `org_${org}_subtaskfeatures`);
    await ensureCollection(db, `org_${org}_groups`);
    await ensureCollection(db, `org_${org}_notifications`);

    await users.updateOne(
        { email: credentials.email },
        {
            $set: {
                orgId: credentials.orgId,
                adminId: admin._id.toString(),
                firstName: admin.firstName,
                lastName: admin.lastName,
                userName: credentials.username,
                email: credentials.email,
                password: encryptedPassword,
                permission: 'admin',
                role: 'Admin',
                verified: true,
                invitation: 1,
                isAdmin: true,
                isSuspended: false,
                softDeleted: false,
                updatedAt: new Date(),
            },
            $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
    );

    const projectSeeds = [
        {
            seedKey: 'local-website-redesign',
            projectName: 'Website Redesign',
            projectCode: 'WEB-101',
            description: 'Refresh the public website and account onboarding flow.',
            status: 'Inprogress',
            progress: 45,
            priority: 'High',
            plannedBudget: 15000,
            actualBudget: 6200,
        },
        {
            seedKey: 'local-mobile-launch',
            projectName: 'Mobile App Launch',
            projectCode: 'APP-202',
            description: 'Prepare the mobile application for its first release.',
            status: 'Todo',
            progress: 0,
            priority: 'Medium',
            plannedBudget: 24000,
            actualBudget: 0,
        },
        {
            seedKey: 'local-customer-portal',
            projectName: 'Customer Portal',
            projectCode: 'PORTAL-303',
            description: 'Delivered self-service portal for customer accounts.',
            status: 'Done',
            progress: 100,
            priority: 'Low',
            plannedBudget: 12000,
            actualBudget: 11500,
        },
    ];

    const projectIds = {};
    for (const project of projectSeeds) {
        const result = await projects.findOneAndUpdate(
            { seedKey: project.seedKey },
            {
                $set: {
                    ...project,
                    superUserId: admin._id.toString(),
                    adminName: `${admin.firstName} ${admin.lastName}`,
                    projectCreatedBy: { Id: admin._id.toString(), isAdmin: true },
                    userAssigned: [],
                    currencyType: 'INR',
                    softDeleted: false,
                    startDate: new Date('2026-08-01T00:00:00.000Z'),
                    endDate: new Date('2026-12-31T00:00:00.000Z'),
                    updatedAt: new Date(),
                },
                $setOnInsert: { createdAt: new Date() },
            },
            { upsert: true, returnDocument: 'after' }
        );
        const storedProject = result.value || result;
        projectIds[project.seedKey] = storedProject._id.toString();
    }

    const taskSeeds = [
        ['local-design-system', 'Design system audit', 'local-website-redesign', 'Inprogress', 50, 'High'],
        ['local-login-flow', 'Improve login flow', 'local-website-redesign', 'Todo', 0, 'Medium'],
        ['local-release-checklist', 'Prepare release checklist', 'local-mobile-launch', 'Todo', 0, 'High'],
        ['local-portal-qa', 'Complete portal QA', 'local-customer-portal', 'Done', 100, 'Low'],
    ];

    for (const [seedKey, taskTitle, projectSeed, taskStatus, progress, priority] of taskSeeds) {
        await tasks.updateOne(
            { seedKey },
            {
                $set: {
                    seedKey,
                    taskTitle,
                    taskDetails: `Local demo task for ${taskTitle.toLowerCase()}.`,
                    projectId: projectIds[projectSeed],
                    projectName: projectSeeds.find(item => item.seedKey === projectSeed).projectName,
                    standAloneTask: false,
                    stageName: taskStatus === 'Done' ? 'Completed' : 'Development',
                    taskType: 'Feature',
                    taskStatus,
                    category: 'Task',
                    progress,
                    priority,
                    estimationTime: '08:00',
                    actualHours: taskStatus === 'Done' ? '08:00' : '02:00',
                    assignedTo: [],
                    taskCreator: { id: admin._id.toString(), isAdmin: true },
                    dueDate: new Date('2026-12-31T00:00:00.000Z'),
                    updatedAt: new Date(),
                },
                $setOnInsert: { createdAt: new Date() },
            },
            { upsert: true }
        );
    }

    console.log(JSON.stringify({
        seeded: true,
        login: {
            username: credentials.username,
            email: credentials.email,
        },
        organization: credentials.orgId,
        projects: await projects.countDocuments({ seedKey: { $regex: '^local-' } }),
        tasks: await tasks.countDocuments({ seedKey: { $regex: '^local-' } }),
    }, null, 2));
}

seed()
    .catch(error => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
