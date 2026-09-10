import Response from '../../response/response.js';
import ProjectValidation from './project.validate.js';
import Logger from '../../resources/logs/logger.log.js';
import {
    checkCollection,
    totalHours,
    fetchRemainingHours,
    fetchActualHours,
    viewFields,
    removeObjectNull,
    addNewDynamicFields,
    subtractAndFormat,
    configSelectFields,
    creatorDetails,
} from '../../utils/project.utils.js';
import { projectMessageNew, CommentMessageNew } from '../language/language.translator.js';
import { ObjectId } from 'mongodb';
import { configViewFieldSchema } from '../customFields/customFields.model.js';
import { activityOfUser } from '../../utils/activity.utils.js';
import { configFieldsAdd } from '../../utils/customFields.utils.js';
import event from '../event/eventEmitter.js';
import NotificationService from '../notifications/notifications.service.js';
import Reuse from '../../utils/reuse.js';
import adminSchema from '../admin/admin.model.js'
import projectComment from './projectComment.schema.js';
import subTaskComment from '../config/defaults/subtaskComment.schema.js';
import taskComment from '../config/defaults/taskComment.schema.js';
import groupSchema from '../groups/group.schema.js';
import moment from 'moment';
import clientModel from '../client/client.model.js';
import companyModel from '../client/company.module.js';
import adminModel from '../admin/admin.model.js';
import permissionModel from '../permissions/permission.model.js';
import { projectObj } from '../customFields/fields.constants.js';
import companyModule from '../client/company.module.js';
import planModel from '../plan/plan.model.js';
import { getPermissions } from '../../utils/project.utils.js';

/*
If there is any code that can are being used at other places, place them in the reuse.js
in the utils folder.

the reuse files have the collection names, limit, skip, sort, etc.

To use them create a new object and then use it
e.g.   const reuse = new Reuse(req)
       \\ for group collection name
       reuse.collectionName.project ==> this will give the collection name
*/

class ProjectServiceOperations {
    async projectStatus(req, res) {
        const reuse = new Reuse(req);
        Logger.info(reuse.result);
        const language = reuse.result.userData?.userData.language;
        if (reuse.result.state === true) {
            try {
                let Todo = 0,
                    Inprogress = 0,
                    Pending = 0,
                    Review = 0,
                    Done = 0;
                const db = await checkCollection(reuse.collectionName.project);
                if (!db) return res.send(Response.projectFailResp(`Project ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
                const projectData = await db.collection(reuse.collectionName.project).find({}).toArray();
                projectData.map(p => {
                    if (p.status == 'Todo') {
                        Todo++;
                    }
                    if (p.status == 'Inprogress') {
                        Inprogress++;
                    }
                    if (p.status == 'Pending') {
                        Pending++;
                    }
                    if (p.status == 'Review') {
                        Review++;
                    }
                    if (p.status == 'Done') {
                        Done++;
                    }
                });
                let response = {
                    Total: projectData?.length ?? 0,
                    Todo: Todo,
                    Inprogress: Inprogress,
                    Onhold: Pending,
                    Inreview: Review,
                    Done: Done,
                };
                res.send(Response.projectSuccessResp('success', response));
            } catch (err) {
                Logger.error(`err ${err}`);
                return res.send(Response.projectFailResp(projectMessageNew['PROJECT_FAIL_EXIST'][language ?? 'en'], err.message));
            }
        }
    }

    async removeMember(req, res) {
        const reuse = new Reuse(req);
        Logger.info(reuse.result);
        if (reuse.result.state === true) {
            const { _id: userId, adminId, language: language, orgId: organizationId, firstName: name, lastName, profilePic: userProfilePic, creatorId } = reuse.result.userData?.userData;
            try {
                const text = req.body;
                let exist = [];
                let notExist = [];
                const db = await checkCollection(reuse.collectionName.project);
                const isProjectExist = await db.collection(reuse.collectionName.project).findOne({ _id: ObjectId(req.params.id) });
                if (!isProjectExist) {
                    Logger.error('Please check Project Id');
                    return res.send(Response.projectFailResp(projectMessageNew['PROJECT_NOT_EXIST'][language ?? 'en']));
                } else {
                    if (text?.userAssigned?.length) {
                        for (const ele of text?.userAssigned) {
                            let userExist = await db
                                .collection(reuse.collectionName.project)
                                .find({ 'userAssigned.id': ele.id, _id: ObjectId(req.params.id) })
                                .toArray();
                            userExist.length == 0 ? notExist.push(ele.id) : exist.push(ele.id);
                        }
                    }
                    if (exist.length > 0) {
                        const data = await db
                            .collection(reuse.collectionName.project)
                            .findOneAndUpdate({ _id: ObjectId(req.params.id) }, { $pull: { userAssigned: { id: { $in: exist } } } }, { returnDocument: 'after' });
                        const removedUsers = [];
                        const removedUserIds = [];
                        for (const id of exist) {
                            const removed = await db.collection(reuse.collectionName.user).findOne({ _id: ObjectId(id) });
                            removedUsers.push(removed.firstName);
                            removedUserIds.push(removed._id.toString());
                        }
                        Logger.info(`success ${data}`);
                        let activityDetails = activityOfUser(
                            `${name} removed ${removedUsers} from project ${data?.value?.projectName}`,
                            'Project',
                            name,
                            'Deleted',
                            organizationId,
                            userId,
                            userProfilePic
                        );
                        Logger.info(activityDetails);
                        event.emit('activity', activityDetails);
                        // Notification
                        if (reuse.result.type === 'user') {
                            // To Admin
                            const message = `${name + lastName} Removed ${removedUsers} from project ${data?.value?.projectName}`;
                            await NotificationService.adminNotification(message, adminId, userId, { collection: 'project', id: data?.value?._id.toString() });
                            if (adminId != creatorId && userId != creatorId) {
                                await NotificationService.userNotification(message, creatorId, userId, { collection: 'project', id: data?.value?._id.toString() });
                            }
                        }
                        // To Users
                        if (removedUserIds?.length) {
                            for (const user of removedUserIds) {
                                const message = `${name + lastName} Removed you from project ${data?.value?.projectName}`;
                                await NotificationService.userNotification(message, userId, user, { collection: 'project', id: data?.value?._id.toString() });
                            }
                        }
                        if (data.value) res.send(Response.projectSuccessResp(projectMessageNew['MEMBER_REMOVE_SUCCESS'][language ?? 'en'], data.value));
                    } else if (notExist.length > 0 && exist.length == 0) {
                        return res.status(400).send(Response.projectFailResp(`${notExist} ${projectMessageNew['USER_NOT_FOUND'][language ?? 'en']}`));
                    }
                }
            } catch (err) {
                Logger.error(`err ${err}`);
                return res.send(Response.projectFailResp(projectMessageNew['PROJECT_FETCH_FAIL'][language ?? 'en']));
            }
        } else {
            res.send(reuse.result);
        }
    }

    //-------------Time calculation for completed task,project and subTask------------------ */
    async timeCalculate(req, res) {
        const reuse = new Reuse(req);
        if (reuse?.result?.state == true) {
            try {
                if (!req?.query?.projectId && !req?.query?.taskId && !req?.query?.subTaskId) {
                    res.send(Response.projectFailResp('Please enter any one Id to check time.'));
                }
                const { projectId, taskId, subTaskId } = req?.query;
                const projectDb = await checkCollection(reuse.collectionName.project);
                if (!projectDb) return res.send(Response.projectFailResp(`Project ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
                const taskDb = await checkCollection(reuse.collectionName.task);
                if (!taskDb) return res.send(Response.projectFailResp(`Task ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
                const subTaskDb = await checkCollection(reuse.collectionName.subTask);
                if (!subTaskDb) return res.send(Response.projectFailResp(`subTask ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
                if (projectId) {
                    const isPresent = await projectDb.collection(reuse.collectionName.project).findOne({ _id: ObjectId(projectId) });
                    if (!isPresent) {
                        return res.send(Response.projectFailResp('Project is not present for the given Id, please check the ID'));
                    }
                    if (isPresent.remainingHours == 0) {
                        const isTaskPresent = await taskDb.collection(reuse.collectionName.task).find({ projectId: projectId }).toArray();
                        let totalTaskHours;
                        if (isTaskPresent.length > 0) {
                            const allTime = fetchRemainingHours(isTaskPresent);
                            const totalRemainingHours = totalHours(allTime);
                            const allHours = fetchActualHours(isTaskPresent);
                            totalTaskHours = totalHours(allHours);
                            if (totalRemainingHours == 0) {
                                let promises = isTaskPresent.map(async function (key) {
                                    let totalActualTime = 0;
                                    const isSubTaskPresent = await subTaskDb.collection(reuse.collectionName.subTask).find({ taskId: key._id.toString() }).toArray();
                                    if (isSubTaskPresent.length) {
                                        let allTime = fetchRemainingHours(isSubTaskPresent);
                                        const totalRemainingHours = totalHours(allTime);
                                        if (totalRemainingHours == 0) {
                                            const allHours = fetchActualHours(isSubTaskPresent);
                                            const totalActualHours = totalHours(allHours);
                                            totalActualTime = totalActualTime + totalActualHours;
                                        }
                                    } else {
                                        const isTaskPresent = await taskDb.collection(reuse.collectionName.task).findOne({ _id: ObjectId(key._id.toString()) });
                                        totalActualTime = totalActualTime + isTaskPresent.actualHours;
                                    }
                                    return totalActualTime;
                                });

                                let value = await Promise.all(promises);
                                let totalActualTime = totalHours(value);
                                res.send(Response.projectSuccessResp('project is in progress.', { totalActualTime: totalActualTime }));
                            } else {
                                res.send(Response.projectSuccessResp('project is in progress.', { tillConsumedHours: totalTaskHours }));
                            }
                        }
                        res.send(Response.projectSuccessResp('project is in progress.', { tillConsumedHours: isPresent.actualHours }));
                    } else {
                        res.send(Response.projectSuccessResp('project is in progress.', { tillConsumedHours: isPresent.actualHours }));
                    }
                } else if (taskId) {
                    const isPresent = await taskDb.collection(reuse.collectionName.task).findOne({ _id: ObjectId(taskId) });
                    if (!isPresent) {
                        res.send(Response.projectFailResp('Task is not present for the given Id, please check the ID'));
                    }
                    if (isPresent.remainingHours == 0) {
                        const isSubTaskPresent = await subTaskDb.collection(reuse.collectionName.subTask).find({ taskId: taskId }).toArray();
                        let totalActualHours;
                        if (isSubTaskPresent.length) {
                            let allTime = fetchRemainingHours(isSubTaskPresent);
                            const totalRemainingHours = totalHours(allTime);
                            const allHours = fetchActualHours(isSubTaskPresent);
                            totalActualHours = totalHours(allHours);
                            if (totalRemainingHours == 0) {
                                res.send(Response.projectSuccessResp('Task is completed', { totalHours: totalActualHours }));
                            } else {
                                res.send(Response.projectSuccessResp('Task is in progress', { tillConsumedHours: totalActualHours }));
                            }
                        } else {
                            res.send(Response.projectSuccessResp('Task is in progress', { tillConsumedHours: isPresent.actualHours }));
                        }
                    } else {
                        res.send(Response.projectSuccessResp('Task is in progress', { tillConsumedHours: isPresent.actualHours }));
                    }
                } else if (subTaskId) {
                    const isPresent = await subTaskDb.collection(reuse.collectionName.subTask).findOne({ _id: ObjectId(subTaskId) });
                    if (!isPresent) {
                        res.send(Response.projectFailResp('subTask is not present for the given Id, please check the ID'));
                    }
                    const { actualHours: actualHours, remainingHours: remainingHours } = isPresent;
                    if (remainingHours == 0) {
                        let data = { totalHours: actualHours };
                        res.send(Response.projectSuccessResp('subTask is completed ', data));
                    } else {
                        res.send(Response.projectSuccessResp('subTask is in progress.'));
                    }
                }
            } catch (err) {
                Logger.error(`error ${err}`);
                return res.send(Response.projectFailResp('Failed to find time or status of the project', err));
            }
        } else {
            res.send(reuse.result);
        }
    }

    async userDetails(project, db, userCollectionName) {
        try {
            const userObj = {
                _id: 1,
                firstName: 1,
                lastName: 1,
                email: 1,
                role: 1,
                permission: 1,
                profilePic: 1,
                isAdmin: 1,
                verified: 1,
                orgId: 1,
                createdAt: 1,
                isSuspended: 1
            };

            for (const task of project.taskDetails) {
                let users = [];
                if (task.assignedTo?.length) {
                    for (const user of task.assignedTo) {
                        const userDetails = await db
                            .collection(userCollectionName)
                            .aggregate([
                                {
                                    $match: { _id: ObjectId(user.id), softDeleted: false, isSuspended: false },
                                },
                                {
                                    $project: userObj,
                                },
                            ])
                            .toArray();
                        if (userDetails.length) users.push(userDetails[0]);
                    }
                    task.assignedTo = users;
                }
            }

            if (project?.subTaskDetails?.length) {
                for (const subtask of project.subTaskDetails) {
                    let users = [];
                    if (subtask.subTaskAssignedTo?.length) {
                        for (const user of subtask.subTaskAssignedTo) {
                            const userDetails = await db
                                .collection(userCollectionName)
                                .aggregate([
                                    {
                                        $match: { _id: ObjectId(user.id), softDeleted: false, isSuspended: false },
                                    },
                                    {
                                        $project: userObj,
                                    },
                                ])
                                .toArray();
                            if (userDetails.length) users.push(userDetails[0]);
                        }
                        subtask.subTaskAssignedTo = users;
                    }
                }
            }
        } catch (err) {
            Logger.error(`err in userDetails function ${err}`);
        }
    }
    async fetchCreator(project, collectionName, db) {
        project.projectCreatedBy = await creatorDetails(project?.projectCreatedBy, collectionName, db)
        if (project?.taskDetails) {
            for (const x of project.taskDetails) {
                x.taskCreator = await creatorDetails(x.taskCreator, collectionName, db);
            }
        }
        if (project?.subTaskDetails) {
            for (const x of project.subTaskDetails) {
                x.subTaskCreator = await creatorDetails(x.subTaskCreator, collectionName, db);
            }
        }
    }
    async deleteMultipleProject(req, res) {
        const reuse = new Reuse(req);
        const { firstName: userName, adminId: Id, _id: userId, profilePic: userProfilePic, orgId: organizationId, language: language, planName: planName } = reuse.result.userData?.userData;
        try {
            const data = req?.body;
            const ProjectId = data.ProjectId;
            const { error } = ProjectValidation.deleteMultiple(data);
            if (error) {
                Logger.error(error);
                return res.send(Response.projectFailResp(projectMessageNew['VALIDATION_FAILED'][language ?? 'en'], error));
            }
            const db = await checkCollection(reuse.collectionName.project);
            if (!db) return res.send(Response.projectFailResp(`Project ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            let exist = [];
            let notExist = [];
            for (const ele of ProjectId) {
                const userData = await db
                    .collection(reuse.collectionName.project)
                    .aggregate([{ $match: { _id: ObjectId(ele.id), status: { $eq: 'Done' } } }])
                    .toArray();
                userData.length == 0 ? notExist.push({ id: ele.id }) : exist.push({ id: ele.id });
            }
            if (notExist.length > 0 && exist.length == 0) {
                return res.status(400).send(Response.projectFailResp(notExist, 'Project is not present/Incomplete for the given Id, please check the ID'));
            }
            if (notExist.length == 0 && exist.length == 0) {
                return res.status(400).send(Response.projectFailResp('Please provide valid project Id'));
            }
            let response = 0;
            if (exist.length > 0) {
                if (req.body.planDownGrade === false) {
                    for (const ele of exist) {
                        let count = await db.collection(reuse.collectionName.project).deleteMany({ _id: ObjectId(ele.id) });
                        await projectComment.deleteMany({ project_id: ele.id.toString() });
                        await taskComment.deleteMany({ project_id: ele.id.toString() });
                        await db.collection(reuse.collectionName.task).deleteMany({ projectId: ele.id.toString() });
                        await subTaskComment.deleteMany({ project_id: ele.id.toString() });
                        await db.collection(reuse.collectionName.subTask).deleteMany({ projectId: ele.id.toString() });
                        if (count.deletedCount) {
                            response++;
                        }
                    }
                } else if (req.body.planDownGrade === true) {
                    let downPlanData = await planModel.findOne({ planName: req.body.planName })
                    let upPlanData = await planModel.findOne({ planName: planName });
                    let deleteProject = upPlanData.projectFeatureCount - downPlanData.projectFeatureCount
                    if (ProjectId.length == deleteProject) {

                        for (const ele of exist) {
                            let count = await db.collection(reuse.collectionName.project).deleteMany({ _id: ObjectId(ele.id) });
                            await projectComment.deleteMany({ project_id: ele.id.toString() });
                            await taskComment.deleteMany({ project_id: ele.id.toString() });
                            await db.collection(reuse.collectionName.task).deleteMany({ projectId: ele.id.toString() });
                            await subTaskComment.deleteMany({ project_id: ele.id.toString() });
                            await db.collection(reuse.collectionName.subTask).deleteMany({ projectId: ele.id.toString() });
                            if (count.deletedCount) {
                                response++;
                            }
                        }
                    } else {
                        return res.send(Response.projectSuccessResp("You can't delete fewer or additional projects in selected plan."))
                    }
                }
            }
            return res.send(Response.projectSuccessResp(projectMessageNew['PROJECT_DELETE_SUCCESS'][language ?? 'en'], { deletedCount: response, deletedProject: exist }));
        } catch (err) {
            Logger.error(`error ${err}`);
            return res.send(Response.projectFailResp(projectMessageNew['PROJECT_DELETE_FAIL'][language ?? 'en'], err.message));
        }
    }
    async ProjectUserProgress(req, res) {
        const reuse = new Reuse(req);
        let { language } = reuse?.result?.userData?.userData;
        try {
            let projectId = req.query.projectId;
            const db = await checkCollection(reuse.collectionName.project);
            if (!db) return res.send(Response.projectFailResp(`Project ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            const taskDb = await checkCollection(reuse.collectionName.task);
            if (!taskDb) return res.send(Response.projectFailResp(`Task ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            const subDb = await checkCollection(reuse.collectionName.subTask);
            if (!subDb) return res.send(Response.projectFailResp(`SubTask ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            const userDb = await checkCollection(reuse.collectionName.user);
            if (!subDb) return res.send(Response.projectFailResp(`User ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            const projectOne = await db.collection(reuse.collectionName.project).findOne({ _id: ObjectId(projectId) })
            if (!projectOne) { return res.send(Response.projectSuccessResp("Provided projectId not found,please check project ID")) }
            let allUserDetails = [];
            const promises = projectOne.userAssigned?.map(async (ele) => {
                let userDetails = {};
                const user_details = await userDb.collection(reuse.collectionName.user).findOne({ _id: ObjectId(ele.id) })
                userDetails.userId = ele.id;
                userDetails.Name = user_details.firstName + ' ' + user_details.lastName;
                userDetails.profilePic = user_details.profilePic;
                userDetails.role = user_details.role;
                const alltask = await taskDb.collection(reuse.collectionName.task).find({ projectId: projectId, assignedTo: { $elemMatch: { id: ele.id } } }).toArray();
                let count = 0;
                alltask.map(over => {
                    if (over.taskStatus != "Done" && over.dueDate < new Date()) {
                        count++;
                    }
                })
                userDetails.overDueTasks = count;
                userDetails.totalTaskCount = alltask.length ?? 0;
                const copmletedTask = await taskDb.collection(reuse.collectionName.task).aggregate([{ $match: { $and: [{ projectId: projectId }, { assignedTo: { $elemMatch: { id: ele.id } } }, { taskStatus: 'Done' }] } }]).toArray();
                userDetails.allCompletedTask = copmletedTask.length ?? 0;
                userDetails.pendingTask = alltask.length - copmletedTask.length;
                const allsubtask = await subDb.collection(reuse.collectionName.subTask).aggregate([{ $match: { $and: [{ projectId: projectId }, { subTaskAssignedTo: { $elemMatch: { id: ele.id } } }] } }]).toArray();
                let subtaskCount = 0;
                allsubtask.map(overSub => {
                    if (overSub.subTaskStatus != "Done" && overSub.dueDate < new Date()) {
                        subtaskCount++;
                    }
                })
                userDetails.overDueSubTasks = subtaskCount;
                userDetails.totalSubTask = allsubtask.length ?? 0;
                const completedsubtask = await subDb.collection(reuse.collectionName.subTask).aggregate([{ $match: { $and: [{ projectId: projectId }, { subTaskAssignedTo: { $elemMatch: { id: ele.id } } }, { subTaskStatus: 'Done' }] } }]).toArray();
                userDetails.completedSubtask = completedsubtask.length ?? 0;
                userDetails.remainingSubtask = allsubtask.length - completedsubtask.length;
                let userAllTask = (userDetails.totalTaskCount + userDetails.totalSubTask) ?? 0;
                let UserAllCompletedTask = (userDetails.allCompletedTask + userDetails.completedSubtask) ?? 0;
                let userProgress = Math.round(UserAllCompletedTask / userAllTask * 100);
                if (isNaN(userProgress)) userProgress = 0;
                userDetails.performance = userProgress;
                allUserDetails.push(userDetails);
            }
            )
            await Promise.all(promises)
            return res.send(Response.projectSuccessResp("Successfully fetched user details", allUserDetails));

        } catch (err) {
            Logger.error(`error ${err}`);
            return res.send(Response.projectFailResp("Error while fectching userDetials", err.message))
        }
    }
    async getAnalytics(req, res) {
        const reuse = new Reuse(req);
        let { language } = reuse?.result?.userData?.userData;
        try {
            let projectId = req.query.projectId;
            const db = await checkCollection(reuse.collectionName.project);
            if (!db) return res.send(Response.projectFailResp(`Project ${projectMessageNew['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            let analytics = [];
            const projectData = await db.collection(reuse.collectionName.project).findOne({ _id: ObjectId(projectId) })
            if (!projectData) { return res.send(Response.projectSuccessResp("Invalid ProjectId")) }
            let projectStartDate = new Date(projectData?.startDate);
            let projectEndDate = new Date(projectData?.endDate)
            let currentDate = new Date(projectStartDate);
            if (req.query.basedOn == 'daywise') {
                while (currentDate <= new Date()) {
                    let formattedDate = currentDate.toISOString().split('T')[0];
                    const taskCreated = await db
                        .collection(reuse.collectionName.task)
                        .aggregate([
                            {
                                $match: {
                                    projectId: projectId,
                                    $expr: {
                                        $eq: [
                                            { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                                            formattedDate
                                        ]
                                    }
                                }
                            }
                        ]).toArray()

                    const taskOverdue = await db
                        .collection(reuse.collectionName.task)
                        .find({
                            $or: [
                                {
                                    projectId: projectId,
                                    dueDate: { $lt: new Date(formattedDate) },
                                    createdAt: { $lt: new Date(formattedDate) },
                                    taskStatus: { $not: { $regex: new RegExp('^done', 'i') } }
                                },
                                {
                                    projectId: projectId,
                                    $expr: {
                                        $gt: [
                                            { $dateToString: { format: '%Y-%m-%d', date: '$completedDate' } },
                                            formattedDate
                                        ]
                                    },
                                    dueDate: { $lt: new Date(formattedDate) },
                                    createdAt: { $lt: new Date(formattedDate) }
                                }
                            ]
                        })
                        .toArray();
                    const taskPending = await db
                        .collection(reuse.collectionName.task)
                        .find({
                            $or: [
                                {
                                    projectId: projectId,
                                    dueDate: { $gte: new Date(formattedDate) },
                                    $expr: {
                                        $lte: [
                                            { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                                            formattedDate
                                        ]
                                    },
                                    taskStatus: { $not: { $regex: new RegExp('^done', 'i') } }
                                },
                                {

                                    projectId: projectId,
                                    dueDate: { $gte: new Date(formattedDate) },

                                    $expr: {
                                        $lte: [
                                            { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                                            formattedDate
                                        ]
                                    },
                                    completedDate: { $gt: new Date(formattedDate) },

                                }
                            ]
                        })
                        .toArray();

                    analytics.push({
                        date: formattedDate,
                        totalTaskcreated: taskCreated?.length,
                        totalTaskPending: taskPending?.length,
                        totalTaskOverdue: taskOverdue?.length
                    })
                    currentDate.setDate(currentDate.getDate() + 1);
                }
                return res.send(Response.projectSuccessResp(projectMessageNew['PROJECT_ANALYTICS_FETCHED'][language ?? 'en'], { analytics, projectStartDate: projectStartDate, projectEndDate: projectEndDate }));
            }
            else {
                while (currentDate <= projectEndDate) {
                    const parsedDate = moment(currentDate);

                    const yearMonth = currentDate.toISOString().slice(0, 7);
                    const firstDayOfMonth = parsedDate.clone().startOf('month').format('YYYY-MM-DD');
                    const lastDayOfMonth = parsedDate.clone().endOf('month').add(1, 'day').format('YYYY-MM-DD');
                    const taskCreated = await db
                        .collection(reuse.collectionName.task)
                        .aggregate([
                            {
                                $match: {
                                    projectId: projectId,
                                    createdAt: {
                                        $gte: new Date(firstDayOfMonth),
                                        $lt: new Date(lastDayOfMonth)
                                    }
                                }
                            }
                        ]).toArray()
                    const taskOverdue = await db
                        .collection(reuse.collectionName.task)
                        .find({
                            $or: [{
                                projectId: projectId,
                                dueDate: {
                                    $gte: new Date(firstDayOfMonth),
                                    $lt: new Date(lastDayOfMonth)
                                },
                                taskStatus: {
                                    $ne: { $regex: new RegExp('^done', 'i') }
                                }
                            },
                            {
                                projectId: projectId,
                                dueDate: {
                                    $gte: new Date(firstDayOfMonth),
                                    $lt: new Date(lastDayOfMonth)
                                },
                                completedDate: { $gt: new Date("$dueDate") },
                            },
                            ]
                        })
                        .toArray();
                    const taskPending = await db
                        .collection(reuse.collectionName.task)
                        .find({
                            projectId: projectId,
                            dueDate: {
                                $gt: new Date()
                            },
                            $or: [
                                {
                                    createdAt: { $lt: new Date(firstDayOfMonth) }
                                },
                                {
                                    createdAt: { $lt: new Date(lastDayOfMonth) }
                                }
                            ],
                            taskStatus: {
                                $ne: { $regex: new RegExp('^' + 'done', 'i') }
                            }
                        })
                        .toArray();
                    analytics.push({
                        month: yearMonth,
                        totalTaskcreated: taskCreated?.length,
                        totalTaskPending: taskPending?.length,
                        totalTaskOverdue: taskOverdue?.length

                    })
                    currentDate.setMonth(currentDate.getMonth() + 1);
                }
                return res.send(Response.projectSuccessResp(projectMessageNew['PROJECT_ANALYTICS_FETCHED'][language ?? 'en'], { analytics, projectStartDate: projectStartDate, projectEndDate: projectEndDate }));
            }

        } catch (err) {
            Logger.error(`error ${err}`);
            return res.send(Response.projectFailResp("Error while fectching analytics", err.message))
        }
    }}

export default ProjectServiceOperations;
