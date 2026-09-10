import Responses from '../../response/response.js';
import TaskValidation from './task.validate.js';
import Logger from '../../resources/logs/logger.log.js';
import { ObjectId } from 'mongodb';
import { activityOfUser } from '../../utils/activity.utils.js';
import { commonMessage, taskMessage, commentMessage } from '../language/language.translator.js';
import config from 'config';
import GroupSchema from '../schema/group.model.js';
import { configTaskFieldsAdd } from '../../utils/customFields.utils.js';
import Reuse from '../../utils/reuse.js';
import taskComment from './task.comment.js';
import subTaskCommentSchema from '../subTask/subtask.comment.schema.js';
import permissionModel from '../schema/permission.model.js'
import { calculateTaskProgress } from '../../utils/common.utils.js'
import {
    checkCollection,
    insertAndReturnData,
    countAllDocumentsQuery,
    findByIdQuery,
    isItemExists,
    addNewDynamicFields,
    getFieldExist,
    removeObjectNull,
    viewFields,
    subtractAndFormat,
    creatorDetails,
} from '../../utils/common.utils.js';
import stageSchema from '../taskStage/taskStage.model.js'
import statusSchema from '../taskStatus/taskStatus.model.js'
import typeSchema from '../taskType/taskType.model.js'
import NotificationService from '../notifications/notifications.service.js';
import event from '../event/event.emitter.js';
import activityModel from '../schema/activity.model.js';
import { getPermissions } from '../../utils/common.utils.js';
import moment from 'moment';
class TaskServiceOperations {
    async searchTask(req, res, next) {
        const reusable = new Reuse(req);
        const result = req.verified;
        const { language, orgId: organizationId, _id, firstName, profilePic, adminId, lastName, permission } = result?.userData?.userData;
        Logger.info({ "result": result });
        try {
            const { keyword } = req.query;
            const skipValue = reusable.skip;
            const limitValue = reusable.limit;
            const sort = reusable.sort;
            let orderby = reusable.orderby || 'taskTitle';

            const sortBy = {};
            sortBy[orderby] = sort === 'asc' ? 1 : -1;
            let searchQuery = {};
            const searchQuerySubTask = {};
            let standAloneTask = req?.query?.standAloneTask ? req?.query?.standAloneTask : null;
            if (standAloneTask) searchQuery = { $and: [{ 'standAloneTask': JSON.parse(standAloneTask) }] }
            let fieldValue,
                obj = {},
                fields;
            const dynamicCollection = `configviewfieldschemas`;
            const dynamicDataBase = await checkCollection(dynamicCollection);
            const configFields = await dynamicDataBase.collection(dynamicCollection).find({ orgId: organizationId }).toArray();
            configFields.forEach(entry => {
                fields = entry['taskViewFields'];
            });
            let viewAccess = viewFields(configFields, fields, fieldValue, obj);
            const extraAccess = {
                projectName: 1,
                projectCode: 1,
                projectLogo: 1,
                taskCreator: 1,
                progress: 1,
                reason: 1,
                completedDate: 1
            };
            let totalViewAccess = { ...viewAccess, ...extraAccess };
            Logger.info({ "viewAccess": viewAccess });
            let filterData = [];
            filterData = Object.keys(viewAccess);
            // if (orderby != '_id') {
            //     let outIn = filterData.filter(word => orderby.includes(word));
            //     if (outIn.length == 0) {
            //         return res.send(Responses.taskFailResp('Failed to search, please check config Fields'));
            //     }
            // }
            // let keyword = req?.query?.keyword;
            if (keyword) {
                const middleSpecial = /^[.\^\(\)\&$\#]+$/;
                const texts = middleSpecial.test(keyword);
                if (texts == true) {
                    return res.send(Responses.taskFailResp('Failed to search, please check keyword'));
                }
                searchQuery.$or = [
                    { projectName: new RegExp(keyword, 'i') },
                    { taskTitle: new RegExp(keyword, 'i') },
                    { stageName: new RegExp(keyword, 'i') },
                    { taskType: new RegExp(keyword, 'i') },
                    { taskStatus: new RegExp(keyword, 'i') },
                    { priority: new RegExp(keyword, 'i') },
                    { 'assignedTo.lastName': new RegExp(keyword, 'i') },
                    { 'assignedTo.firstName': new RegExp(keyword, 'i') },
                    { 'group.groupId': new RegExp(keyword, 'i') },
                ];
                searchQuerySubTask.$or = [
                    { taskId: new RegExp(keyword, 'i') },
                    { subTaskTitle: new RegExp(keyword, 'i') },
                    { subTaskStageName: new RegExp(keyword, 'i') },
                    { subTaskType: new RegExp(keyword, 'i') },
                    { subTaskStatus: new RegExp(keyword, 'i') },
                    { priority: new RegExp(keyword, 'i') },
                    { 'subTaskAssignedTo.lastName': new RegExp(keyword, 'i') },
                    { 'subTaskAssignedTo.firstName': new RegExp(keyword, 'i') },
                ];
            }
            let resp, taskCount;
            const taskCollectionName = `org_${result?.userData?.userData?.orgId.toLowerCase()}_taskfeatures`;
            const db = await checkCollection(taskCollectionName);
            if (!db) return res.send(Responses.taskFailResp(`Task ${commonMessage['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            const subTaskCol = `org_${result?.userData?.userData?.orgId.toLowerCase()}_subtaskfeatures`;
            const userCollectionName = `org_${result?.userData?.userData?.orgId.toLowerCase()}_users`;
            if (result.type === 'user' && permission != 'admin') {
                resp = await db
                    .collection(taskCollectionName)
                    .aggregate(
                        [
                            {
                                $match: { $and: [searchQuery, { $or: [{ 'taskCreator.id': _id }, { 'assignedTo.id': _id }] }] },
                            },
                            {
                                $addFields: {
                                    taskId: { $toString: '$_id' },
                                },
                            },
                            {
                                $lookup: { from: subTaskCol, localField: 'taskId', foreignField: 'taskId', as: 'subTasks' },
                            },
                            {
                                $project: totalViewAccess,
                            },
                        ],
                        { collation: { locale: "en", numericOrdering: true } }
                    )
                    .sort(sortBy)
                    .skip(skipValue)
                    .limit(limitValue)
                    .toArray();
            } else {
                resp = await db
                    .collection(taskCollectionName)
                    .aggregate(
                        [
                            {
                                $match: searchQuery,
                            },
                            {
                                $addFields: {
                                    taskId: { $toString: '$_id' },
                                },
                            },
                            {
                                $lookup: { from: subTaskCol, localField: 'taskId', foreignField: 'taskId', as: 'subTasks' },
                            },
                            {
                                $project: totalViewAccess,
                            },
                        ],
                        { collation: { locale: "en", numericOrdering: true } }
                    )
                    .sort(sortBy)
                    .skip(skipValue)
                    .limit(limitValue)
                    .toArray();
            }
            if (result.type === 'user' && permission != 'admin') searchQuery['$or'] = [{ 'taskCreator.id': _id }, { 'assignedTo.id': _id }];
            taskCount = await db
                .collection(taskCollectionName)
                .aggregate(
                    [
                        {
                            $match: searchQuery,
                        }
                    ]
                ).toArray();
            await this.fetchCreator(resp, userCollectionName, db);
            resp = await this.user_GroupDetails(resp, db, userCollectionName);

            if (!resp.length) {
                const resp1 = await db.collection(subTaskCol).find(searchQuerySubTask).sort(sortBy).skip(skipValue).limit(limitValue).toArray();

                resp = await db
                    .collection(taskCollectionName)
                    .aggregate(
                        [
                            {
                                $match: { _id: { $in: resp1.map(d => ObjectId(d.taskId)) } },
                            },
                            {
                                $addFields: {
                                    taskId: { $toString: '$_id' },
                                },
                            },
                            {
                                $project: totalViewAccess,
                            },
                        ],
                        { collation: { locale: "en", numericOrdering: true } }
                    )
                    .sort(sortBy)
                    .skip(skipValue)
                    .limit(limitValue)
                    .toArray();

                if (!resp.length) return res.send(Responses.taskFailResp(taskMessage['TASK_NOT_PRESENT'][language ?? 'en']));

                for (let item of resp1) {
                    const index = resp.findIndex(e => e.taskId == item.taskId);
                    if (!resp[index]?.subTasks?.length) resp[index].subTasks = [];
                    resp[index].subTasks.push(item);
                }
                await this.fetchCreator(resp, userCollectionName, db);
                resp = await this.user_GroupDetails(resp, db, userCollectionName);
            }
            let taskActivity = activityOfUser(`${firstName + ' ' + lastName} searched tasks by ${orderby}`, 'Task', firstName, 'Searched', organizationId, _id, profilePic);
            event.emit('activity', taskActivity);
            let data = { taskCount: taskCount?.length, skip: skipValue, resp };
            if (sort == 'asc') {
                if (orderby == 'priority') {
                    const order = ['Low', 'Medium', 'High']
                    data.resp.sort(
                        (x, y) => order.indexOf(x.priority) - order.indexOf(y.priority))

                }
            } else {
                if (orderby == 'priority') {
                    const order = ['High', 'Medium', 'Low']
                    data.resp.sort(
                        (x, y) => order.indexOf(x.priority) - order.indexOf(y.priority))

                }
            }
            Logger.info({ "Data": data });
            return res.send(Responses.taskSuccessResp(commonMessage['SEARCH_SUCCESS'][language ?? 'en'], data));
        } catch (error) {
            Logger.error({ "Error": error });
            return res.send(Responses.taskFailResp(commonMessage['SEARCH FAILED'][language ?? 'en']));
        }
    }

    async filterByKey(req, res, next) {
        const reusable = new Reuse(req);
        const result = req.verified;
        const { language, orgId: organizationId, firstName, _id, profilePic, lastName, adminId, permission } = result?.userData?.userData;
        try {
            let permissions = await getPermissions(organizationId,permission);
            let managerLevelPermission = permissions?.permissionConfig?.otherTask?.view;
            const skipValue = reusable.skip;
            const limitValue = reusable.limit;
            const { keyword } = req.query;
            let sort = reusable.sort;
            let orderby = reusable.orderby || 'taskTitle';
            const sortBy = {};
            sortBy[orderby] = sort.toString() === 'asc' ? 1 : -1;
            let searchQuery = {};
            const searchQuerySubTask = {};
            const obj = await removeObjectNull(req?.body);
            const { projectName, taskTitle, taskCreator, assignedTo, standAloneTask, projectId, taskStatus, taskCategory, taskType, taskStage, createdAt, updatedAt } = obj;
            let fieldValue,
                object = {},
                fields;

            const dynamicCollection = `configviewfieldschemas`;
            const dynamicDataBase = await checkCollection(dynamicCollection);
            const configFields = await dynamicDataBase.collection(dynamicCollection).find({ orgId: organizationId }).toArray();
            configFields.forEach(entry => {
                fields = entry['taskViewFields'];
            });
            let viewAccess = viewFields(configFields, fields, fieldValue, object);
            const extraAccess = {
                projectName: 1,
                projectCode: 1,
                projectLogo: 1,
                progress: 1,
                reason: 1,
                completedDate: 1
            };
            let totalViewAccess = { ...viewAccess, ...extraAccess };
            const projectCollectionName = reusable.collectionName.project;
            const taskCollectionName = reusable.collectionName.task;
            const subTaskCol = reusable.collectionName.subTask;
            const userCollectionName = reusable.collectionName.user;
            const db = await checkCollection(taskCollectionName);
            if (!db) return res.status(400).send(Responses.taskFailResp(`Task ${commonMessage['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            const projectdb = await checkCollection(projectCollectionName);
            if (!projectdb) return res.status(400).send(Responses.taskFailResp(`Project ${commonMessage['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            if (keyword) {
                const middleSpecial = /^[.\^\(\)\&$\#]+$/;
                const texts = middleSpecial.test(keyword);
                if (texts == true) {
                    return res.send(Responses.taskFailResp('Failed to search, please check keyword'));
                }
                searchQuery.$or = [
                    { projectName: new RegExp(keyword, 'i') },
                    { taskTitle: new RegExp(keyword, 'i') },
                    { stageName: new RegExp(keyword, 'i') },
                    { taskType: new RegExp(keyword, 'i') },
                    { taskStatus: new RegExp(keyword, 'i') },
                    { priority: new RegExp(keyword, 'i') },
                    { 'assignedTo.lastName': new RegExp(keyword, 'i') },
                    { 'assignedTo.firstName': new RegExp(keyword, 'i') },
                    { 'group.groupId': new RegExp(keyword, 'i') },
                ];
                searchQuerySubTask.$or = [
                    { taskId: new RegExp(keyword, 'i') },
                    { subTaskTitle: new RegExp(keyword, 'i') },
                    { subTaskStageName: new RegExp(keyword, 'i') },
                    { subTaskType: new RegExp(keyword, 'i') },
                    { subTaskStatus: new RegExp(keyword, 'i') },
                    { priority: new RegExp(keyword, 'i') },
                    { 'subTaskAssignedTo.lastName': new RegExp(keyword, 'i') },
                    { 'subTaskAssignedTo.firstName': new RegExp(keyword, 'i') },
                ];
            }
            let and = [];
            const match = {};

            if (projectName?.trim()) and.push({ projectName: new RegExp(projectName, 'i') });

            if (projectId) and.push({ projectId: projectId });

            if (taskTitle?.trim()) and.push({ taskTitle: new RegExp(taskTitle, 'i') });

            if (taskCreator?.trim()) and.push({ 'taskCreator.id': new RegExp(taskCreator, 'i') });

            if (taskStatus?.trim()) and.push({ taskStatus: new RegExp(taskStatus, 'i') });

            if (taskCategory?.trim()) and.push({ category: new RegExp(taskCategory, 'i') });

            if (taskStage?.trim()) and.push({ stageName: new RegExp(taskStage, 'i') });

            if (taskType?.trim()) and.push({ taskType: new RegExp(taskType, 'i') });

            if (standAloneTask) and.push({ standAloneTask: standAloneTask });

            if (assignedTo) {
                const idsToMatch = assignedTo
                    .filter(ele => ele.id && ele.id !== ' ')
                    .map(ele => ele.id);

                if (idsToMatch.length > 0) {
                    const query = {
                        'assignedTo.id': { $in: idsToMatch }
                    };
                    and.push(query);
                }
            }
            if (createdAt) {
                const { startDate, endDate } = createdAt;
                const filter = {};

                if (startDate) {
                  filter.$gte = moment(startDate).startOf('day').toDate();
                }

                if (endDate) {
                  filter.$lt = moment(endDate).endOf('day').toDate();
                }

                if (Object.keys(filter).length > 0) {
                  and.push({ createdAt: filter });
                }
              }

              if (updatedAt) {
                const { startDate, endDate } = updatedAt;
                const filter = {};

                if (startDate) {
                  filter.$gte = moment(startDate).startOf('day').toDate();
                }

                if (endDate) {
                  filter.$lt = moment(endDate).endOf('day').toDate();
                }

                if (Object.keys(filter).length > 0) {
                  and.push({ updatedAt: filter });
                }
              }

            if (and.length) match['$and'] = and;

            let totalCount = await db
                .collection(taskCollectionName)
                .aggregate([
                    {
                        $match: { $and: [searchQuery, match] },
                    },
                ]).toArray();
            let query = {}

            if (result.type === 'user' && permission != 'admin') {
                if (managerLevelPermission===false) {
                  query.$or = [{ 'taskCreator.id': _id }, { 'assignedTo.id': _id }];
                }
              } else {
                query.$or = [
                  { 'taskCreator.id': adminId },
                  { 'taskCreator.id': { $ne: adminId } }
                ];
              }


            let resp = await db
                .collection(taskCollectionName)
                .aggregate([
                    {
                        $match: { $and: [searchQuery, query, match] }
                    },
                    { $addFields: { taskId: { $toString: '$_id' } } },
                    {
                        $lookup: { from: projectCollectionName, localField: 'projectId', foreignField: '_id', as: 'project' },
                    },
                    {
                        $lookup: { from: subTaskCol, localField: 'taskId', foreignField: 'taskId', as: 'subTasks' },
                    },
                    {
                        $project: totalViewAccess,
                    },
                ],
                    { collation: { locale: "en", numericOrdering: true } }
                )
                .sort(sortBy)
                .skip(skipValue)
                .limit(limitValue)
                .toArray();
            await this.fetchCreator(resp, userCollectionName, db);
            let taskActivity = activityOfUser(`${firstName + ' ' + lastName} filtered tasks`, 'Task', firstName, 'Filtered', organizationId, _id, profilePic);
            event.emit('activity', taskActivity);
            resp = await this.user_GroupDetails(resp, db, userCollectionName);

            resp.length
                ? res.send(Responses.taskSuccessResp(commonMessage['SEARCH_SUCCESS'][language ?? 'en'], { totalCount: totalCount.length, resp }))
                : res.send(Responses.taskSuccessResp(commonMessage['SEARCH_SUCCESS'][language ?? 'en'], { resp }))
        } catch (error) {
            Logger.error({ "Error": error });
            return res.send(Responses.taskFailResp('Failed to search'));
        }
    }
    async searchTaskDefaultValue(req, res, next) {
        const reusable = new Reuse(req);
        const result = req.verified;
        Logger.info({ "result": result });
        const { language, _id, orgId, profilePic, firstName, lastName,adminId } = result.userData?.userData;
        try {
            let skipValue = reusable.skip;
            let limitValue = reusable.limit;
            let searchQuery = {};
            let searchCategory = req?.query?.category;
            let keyword = req?.query?.keyword;
            let sort = reusable.sort || 'asc';
            const sortBy = {};
            let orderby;
            sortBy[orderby] = sort === 'asc' ? 1 : -1;


            let collectionName;
            switch (searchCategory) {
                case 'types':
                    if (keyword) {
                        searchQuery.$or = [{ taskType: new RegExp(keyword, 'i') }];
                    }
                    orderby = req?.query?.order || 'taskType';
                    collectionName = `tasktypes`;
                    break;
                case 'status':
                    if (keyword) {
                        searchQuery.$or = [{ taskStatus: new RegExp(keyword, 'i') }];
                    }
                    orderby = req?.query?.order || 'taskStatus';
                    collectionName = `taskstatuses`;
                    break;
                case 'category':
                    if (keyword) {
                        searchQuery.$or = [{ taskCategory: new RegExp(keyword, 'i') }];
                    }
                    orderby = req?.query?.order || 'taskCategory';
                    collectionName = `taskcategories`;
                    break;
                case 'stage':
                    if (keyword) {
                        searchQuery.$or = [{ taskStage: new RegExp(keyword, 'i') }];
                    }
                    orderby = req?.query?.order || 'taskStage';
                    collectionName = `taskstages`;
                    break;
            }

            const db = await checkCollection(collectionName);
            if (!db) return res.status(400).send(Responses.taskFailResp(`${collectionName} ${commonMessage['COLLECTION_NOT_PRESENT'][language ?? 'en']}`));

            let count = await db.collection(collectionName).find().toArray();

            searchQuery.adminId=adminId;

            let resp = await db
                .collection(collectionName)
                .aggregate(
                    [
                        {
                            $match: searchQuery,
                        },
                    ],
                    { collation: { locale: 'en' } }
                )
                .sort(sortBy)
                .skip(skipValue)
                .limit(limitValue)
                .toArray();

            let taskActivity = activityOfUser(`${firstName + ' ' + lastName} searched tasks default ${searchCategory} values`, 'Task', firstName, 'Searched', orgId, _id, profilePic);
            event.emit('activity', taskActivity);
            let data = { Count: count.length, skip: skipValue, resp };
            Logger.info({ "Data": data });
            return res.send(Responses.taskSuccessResp(commonMessage['SEARCH_SUCCESS'][language ?? 'en'], data));
        } catch (error) {
            Logger.error({ "Error": error });
            return res.send(Responses.taskFailResp(commonMessage['SEARCH FAILED'][language ?? 'en']));
        }
    }
    async postComment(req, res, next) {
        const reusable = new Reuse(req);
        const result = req.verified;
        const { language, user, orgId } = result?.userData?.userData;
        Logger.info({ "result": result });
        try {
            const taskId = req.params.id;
            const comment = req.body.comment;
            const userNameInput = req.body.userName;
            const { value, error } = TaskValidation.postCommentValidation({ comment });
            if (error) return res.send(Responses.validationfailResp(commonMessage['VALIDATION_FAILED'][language ?? 'en'], error));
            if (comment == 'null') { return res.send(Responses.taskFailResp("Comment is not allowed to be empty")); }
            const adminId = result?.userData?.userData?._id;
            let taskCreatorName = result?.userData?.userData?.firstName;
            let taskCreatorProfilePic = result?.userData?.userData?.profilePic;
            const user = result?.userData?.userData;
            const name = `${user.firstName} ${user.lastName}`;
            const taskCollectionName = reusable.collectionName.task;
            const temp = await checkCollection(taskCollectionName);
            if (!temp) return res.send(Responses.taskFailResp(`Task ${commonMessage['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            let task = await temp.collection(taskCollectionName).findOne({ _id: ObjectId(taskId) });
            if (!task) { res.send(Responses.taskSuccessResp("Failed to add comment,task id not present")) }
            let projectId = task.projectId;
            let userName = userNameInput;
            let commentCreator = {
                creatorId: adminId,
                creatorName: taskCreatorName,
                creatorProfilePic: taskCreatorProfilePic,
            };
            let results = { taskId, projectId, comment, adminId, userName, commentCreator, isEdited: false, orgId: orgId };
            results.createdAt = new Date();
            results.updatedAt = new Date();
            let response = await taskComment.create(results);
            Logger.info({ "comment": response });
            if (response) {
                if (result.type === 'user') {
                    // To Admin
                    const message = `${name} commented on ${task.taskTitle} task`;
                    await NotificationService.adminCommentNotification(message, user.adminId, response.commentCreator.creatorId, { collection: 'TaskComment', id: response._id });
                } else {
                    // To user
                    const message = `${name} commented on ${task.taskTitle} task`;
                    await NotificationService.adminCommentNotification(message, user._id, response.commentCreator.creatorId, { collection: 'TaskComment', id: response._id });
                }
                const adminModel = `adminschemas`
                const userCollection = `org_${result?.userData?.userData?.orgId.toLowerCase()}_users`;
                const db = await checkCollection(userCollection);
                if (response.userName) {
                    userNameInput?.map(async (ele) => {
                        const userDetails = await db.collection(userCollection).findOne({ userName: ele })
                       let projectId=null;
                        if (userDetails) {
                            const message = (userDetails._id == response.commentCreator.creatorId) ? `You tagged your name on the comment` : `${user.firstName + ' ' + user.lastName} tagged you on the comment`;;
                            await NotificationService.UserCommentNotification(message, response.commentCreator.creatorId, userDetails._id.toString(),taskId,projectId, { collection: 'ProjectComment', id: response._id });
                        }
                        const adminDetails = await db.collection(adminModel).findOne({ userName: ele })
                        if (adminDetails) {
                            const message = (adminDetails._id == response.commentCreator.creatorId) ? `You tagged your name on the comment` : `${user.firstName + ' ' + user.lastName} tagged you on the comment`;
                            await NotificationService.adminCommentNotification(message, adminDetails._id, response.commentCreator.creatorId,taskId,projectId, { collection: 'ProjectComment', id: response._id });
                        }

                    })
                }
            }
            response
                ? res.send(Responses.taskSuccessResp(commentMessage['COMMENT_ADDED'][language ?? 'en'], response))
                : res.send(Responses.taskFailResp(commentMessage['COMMENT_ADDED_FAILED'][language ?? 'en'], null));
        } catch (err) {
            Logger.error({ "err": err });
            return res.send(Responses.taskFailResp(commentMessage['COMMENT_ADDED_FAILED_INVALID_TASK-ID'][language ?? 'en'], err));
        }
    }
    async updateComment(req, res, next) {
        const reusable = new Reuse(req);
        const result = req.verified;
        const { language, firstName, lastName, adminId, _id } = result?.userData?.userData;
        Logger.info({ "result": result });
        try {
            const comment_id = req.params.id;
            const comment = req.body;
            const userNameInput = req.body.userName;
            const taskCreatorId = result?.userData?.userData?._id.toString();
            const { value, error } = TaskValidation.updateCommentValidaton(req.body);
            if (comment == 'null') { return res.send(Responses.taskFailResp("Comment is not allowed to be empty")); }
            if (error) return res.send(Responses.validationfailResp(commonMessage['VALIDATION_FAILED'][language ?? 'en'], error));
            const isExist = await taskComment.findOne({ _id: comment_id })
            if (!isExist) { return res.send(Responses.taskFailResp("Invalid comment Id")) }
            let response = await taskComment.findOneAndUpdate({ _id: ObjectId(comment_id) }, { $set: value }, { returnDocument: 'after' });
            Logger.info({ "updateComment": response });
            if (result.type === 'user') {
                // To Admin
                const message = `${firstName + ' ' + lastName} updated comment`;
                await NotificationService.adminCommentNotification(message, adminId, isExist.commentCreator.creatorId, { collection: 'TaskComment', id: isExist._id });
            } else {
                // To user
                const message = `you updated comment`;
                await NotificationService.adminCommentNotification(message, _id, isExist.commentCreator.creatorId, { collection: 'TaskComment', id: isExist._id });
            }
            const adminModel = `adminschemas`
            const userCollection = `org_${result?.userData?.userData?.orgId.toLowerCase()}_users`;
            const db = await checkCollection(userCollection);
            let task;
            if (response) {
                task = await db.collection(reusable.collectionName.task).findOne({ _id: ObjectId(response.taskId) });
            }
            if (response.userName) {
                userNameInput?.map(async (ele) => {
                    const userDetails = await db.collection(userCollection).findOne({ userName: ele });
                    let projectId=null;
                    if (userDetails) {
                        const message = (userDetails._id == response.commentCreator.creatorId) ? `You tagged your name on the comment` : `${firstName + ' ' + lastName} tagged you on the comment`;;
                        await NotificationService.UserCommentNotification(message, response.commentCreator.creatorId, userDetails._id,response.taskId,projectId, { collection: 'TaskComment', id: isExist._id });
                    }
                    const adminDetails = await db.collection(adminModel).findOne({ userName: ele })
                    if (adminDetails) {
                        const message = (adminDetails._id == response.commentCreator.creatorId) ? `You tagged your name on the comment` : `${firstName + ' ' + lastName} tagged you on the comment`;
                        await NotificationService.adminCommentNotification(message, adminDetails._id, response.commentCreator.creatorId,response.taskId,projectId, { collection: 'TaskComment', id: isExist._id });
                    }

                })
            }
            return res.send(Responses.taskSuccessResp(commentMessage['COMMENT_UPDATED'][language ?? 'en'], response))

        } catch (err) {
            Logger.error({ "err": err });
            return res.send(Responses.taskFailResp(commentMessage['COMMENT_UPDATE_FAILED'][language ?? 'en']));
        }
    }
    async getComments(req, res, next) {
        const reusable = new Reuse(req);
        const result = req.verified;
        const { language, orgId } = result?.userData?.userData;
        Logger.info({ "result": result });
        try {
            const task_id = req.query.task_id;
            const comment_id = req.query.comment_id;
            const skipValue = reusable.skip;
            const limitValue = reusable.limit;
            const sortBy = {};
            sortBy[reusable.orderby || 'createdAt'] = reusable.sort.toString() === 'desc' ? -1 : 1;
            const { value, error } = TaskValidation.commentValidation({ task_id, comment_id });
            if (error) return res.send(Responses.validationfailResp(commonMessage['VALIDATION_FAILED'][language ?? 'en'], error));
            if (task_id && comment_id) {
                let comments = await taskComment
                    .find({ _id: ObjectId(req.query.comment_id), taskId: req.query.task_id })
                    .skip(skipValue)
                    .limit(limitValue)
                return comments
                    ? res.send(Responses.taskSuccessResp(commentMessage['COMMENT_FETCHED'][language ?? 'en'], comments))
                    : res.send(Responses.taskFailResp(commentMessage['COMMENT_NOT_FETCHED'][language ?? 'en'], null));
            }
            //fetching based on subtask id
            else if (task_id) {
                const value = await taskComment.find({ taskId: task_id, orgId: orgId }).sort(sortBy).skip(skipValue).limit(limitValue)
                return value.length
                    ? res.send(Responses.taskSuccessResp(commentMessage['COMMENT_FETCHED'][language ?? 'en'], value))
                    : res.send(Responses.taskFailResp(commentMessage['COMMENT_NOT_FETCHED'][language ?? 'en'], null));
            } else {
                //fetching based on comment id
                let response = await taskComment.findOne({ _id: ObjectId(comment_id) });
                return response
                    ? res.send(Responses.taskSuccessResp(commentMessage['COMMENT_FETCHED'][language ?? 'en'], response))
                    : res.send(Responses.taskFailResp(commentMessage['COMMENT_NOT_FETCHED'][language ?? 'en'], null));
            }
        } catch (err) {
            Logger.error({ "err": err });
            return res.send(Responses.taskFailResp(commentMessage['COMMENT_NOT_FETCHED_INVALID_TASK-ID'][language ?? 'en'], err));
        }
    }

    async deleteComment(req, res, next) {
        const reusable = new Reuse(req);
        const result = req.verified;
        const { language } = result?.userData?.userData;
        Logger.info({ "result": result });
        try {
            const taskId = req?.query?.task_id || null;
            const commentId = req?.query?.comment_id || null;
            const { value, error } = TaskValidation.commentValidation(req.query);
            if (error) return res.send(Responses.validationfailResp(commonMessage['VALIDATION_FAILED'][language ?? 'en'], error));
            let response;
            if (commentId && !taskId) response = await taskComment.deleteOne({ _id: ObjectId(commentId) });
            else if (commentId && taskId) response = await taskComment.deleteMany({ taskId: taskId, _id: ObjectId(commentId) });
            else response = await taskComment.deleteMany({ taskId: taskId });
            response.deletedCount > 0
                ? res.send(Responses.taskSuccessResp(commentMessage['COMMENT_DELETED'][language ?? 'en']))
                : res.send(Responses.commentSuccessResp(commentMessage['COMMENT_NOT_FETCHED'][language ?? 'en']));
        } catch (err) {
            Logger.error({ "err": err });
            return res.send(Responses.taskFailResp(commentMessage['COMMENT_NOT_DELETED_INVALID_TASK-ID'][language ?? 'en'], err));
        }
    }

    async deleteMultipleTask(req, res) {
        const result = req.verified;
        const reusable = new Reuse(req);
        const { firstName: userName, adminId: Id, _id: userId, profilePic: userProfilePic, orgId: organizationId, language } = result.userData?.userData;
        try {
            const data = req?.body;
            const TaskId = data.TaskId;
            const { value, error } = TaskValidation.deleteMultiple(data);
            if (error) {
                Logger.error(error);
                return res.send(Responses.validationfailResp(commonMessage['VALIDATION_FAILED'][language ?? 'en'], error));
            }
            const taskCollectionName = reusable.collectionName.task;
            const subTaskCollection = reusable.collectionName.subTask;
            const db = await checkCollection(taskCollectionName);
            if (!db) return res.status(400).send(Responses.taskFailResp(`${taskCollectionName} ${commonMessage['COLLECTION_NOT_PRESENT'][language ?? 'en']}`));

            let exist = [];
            let notExist = [];

            for (const ele of TaskId) {
                const userData = await db
                    .collection(taskCollectionName)
                    .aggregate([{ $match: { _id: ObjectId(ele.id), taskStatus: { $eq: 'Done' } } }])
                    .toArray();
                userData.length == 0 ? notExist.push({ id: ele.id }) : exist.push({ id: ele.id });
            }
            if (notExist.length > 0 && exist.length == 0) {
                return res.status(400).send(Responses.taskFailResp('Task is not present/Incomplete for the given Id, please check the ID', notExist));
            }
            if (notExist.length == 0 && exist.length == 0) {
                return res.status(400).send(Responses.taskFailResp('Please provide valid Task Id'));
            }
            let response = 0;
            if (exist.length > 0) {
                for (const ele of exist) {
                    let count = await db.collection(taskCollectionName).deleteMany({ _id: ObjectId(ele.id) });
                    await db.collection(subTaskCollection).deleteMany({ taskId: ele.id.toString() });
                    await subTaskCommentSchema.deleteMany({ task_id: ele.id.toString() });
                    await db.collection(commentCollectionName).deleteMany({ task_id: ele.id.toString() });
                    if (count.deletedCount) {
                        response++;
                    }
                }
            }
            return res.send(Responses.taskSuccessResp(taskMessage['TASK_DELETED'][language ?? 'en'], { deletedCount: response, deletedTasks: exist }));
        } catch (err) {
            Logger.error({ "err": err });
            return res.send(Responses.taskFailResp(taskMessage['TASK_DELETE_FAILED'][language ?? 'en']));
        }
    }
    async fetchaTaskByuserId(req, res) {
        const result = req.verified;
        const reusable = new Reuse(req);
        let { } = result?.userData?.userData;
        try {
            const userId = req.body;
            const taskCollectionName = reusable.collectionName.task;
            const db = await checkCollection(taskCollectionName);
            if (!db) return res.status(400).send(Responses.taskFailResp(`${taskCollectionName} ${commonMessage['COLLECTION_NOT_PRESENT'][language ?? 'en']}`));
            const subDb = await checkCollection(reusable.collectionName.subTask);
            if (!subDb) return res.send(Response.projectFailResp(`SubTask ${commonMessage['COLLECTION_NOT_PRESENT'][language ?? 'en']}`));
            const userCollection = `org_${result?.userData?.userData?.orgId.toLowerCase()}_users`;
            const userDb = await checkCollection(userCollection);
            if (!userDb) return res.status(400).send(Responses.taskFailResp(`${userCollection} ${commonMessage['COLLECTION_NOT_PRESENT'][language ?? 'en']}`));
            let alluserValid = [];
            userId.map(ele => {
                alluserValid.push(ObjectId(ele.userId))
            })
            const isValid = await userDb.collection(userCollection).find({
                $and: [
                    { _id: { $in: alluserValid } },
                    // Add additional conditions here, if needed
                ]
            }).toArray();
            if (isValid.length != alluserValid.length) {
                return res.send(Responses.taskFailResp("Invalid user Id,plaese check"));
            } else {
                let alluserIds = [];
                userId.map(ele => {
                    alluserIds.push(ele.userId)
                })
                const allTask = await db.collection(taskCollectionName).aggregate([
                    {
                        $match: {
                            $and: [
                                { assignedTo: { $elemMatch: { id: { $in: alluserIds } } } },
                            ]
                        }
                    },

                ]).toArray();
                let alltasksWithSubtasks = await Promise.all(allTask.map(async ele => {
                    const allSubtask = await subDb.collection(reusable.collectionName.subTask)
                        .aggregate([
                            { $match: { $and: [{ taskId: ele._id.toString() }, { subTaskAssignedTo: { $elemMatch: { id: { $in: alluserIds } } } }] } },
                        ])
                        .toArray();
                    ele.subTasks = allSubtask;

                    return ele;
                }));
                alltasksWithSubtasks = await this.user_GroupDetails(alltasksWithSubtasks, db, userCollection);
                let allTaskAndSubTasks = {
                    taskCount: allTask.length,
                    tasks: alltasksWithSubtasks,
                }
                return res.send(Responses.taskSuccessResp("Successfully fetched all Task and Subtask assingend to user", allTaskAndSubTasks));
            }
        } catch (err) {
            return res.send(Responses.taskFailResp("Failed to fetch task and subTask", err.message));
        }

    }
    async fetchCreator(tasks, collectionName, db) {
        for (const task of tasks) {
            task.taskCreator = await creatorDetails(task.taskCreator, collectionName, db);
            if (task?.project?.length) {
                task.project[0].projectCreatedBy = await creatorDetails(task.project[0].projectCreatedBy, collectionName, db);
            }
            if (task?.subTasks?.length) {
                for (const subtask of task.subTasks) {
                    subtask.subTaskCreator = await creatorDetails(subtask.subTaskCreator, collectionName, db);
                }
            }
        }
    }
    async getReports(req, res) {
        const reusable = new Reuse(req);
        const result = req.verified;
        const { _id: Id, language, orgId, adminId, permission } = result?.userData?.userData;
        const skipValue = reusable.skip;
        const limitValue = reusable.limit;
        try {

            let startDate = req.query.startDate;
            let endDate = req.query.endDate;
            let fieldValue,
                obj = {},
                fields;
            const dynamicCollection = `configviewfieldschemas`;
            const dynamicDataBase = await checkCollection(dynamicCollection);
            const configFields = await dynamicDataBase.collection(dynamicCollection).find({ orgId: orgId }).toArray();
            configFields.forEach(entry => {
                fields = entry['taskViewFields'];
            });
            let viewAccess = viewFields(configFields, fields, fieldValue, obj);
            const extraAccess = {
                projectName: 1,
                projectCode: 1,
                projectLogo: 1,
                progress: 1,
                completedDate: 1,
                reason: 1,
            };
            let totalViewAccess = { ...viewAccess, ...extraAccess };
            Logger.info({ "viewAccess": viewAccess });
            const taskCollectionName = reusable.collectionName.task;
            const subTaskCol = reusable.collectionName.subTask;
            const db = await checkCollection(taskCollectionName);
            if (!db) return res.status(400).send(Responses.taskFailResp(`Task ${commonMessage['FEATURE_NOT_ENABLED'][language ?? 'en']}`));
            const userCollection = `org_${result?.userData?.userData?.orgId.toLowerCase()}_users`;
            let completedOnTime = 0, exceededTimeCount = 0;
            let assignedMembers = [];
            let query = {};
            if (startDate && endDate) {
                query.$and = [{
                    createdAt: {
                        $gte: new Date(startDate),
                        $lt: new Date(new Date(endDate).setHours(23, 59, 59, 999))
                    }
                }]

            }
            result.type === 'user' && !permission == 'admin' ? query.$or = [{ 'taskCreator.id': Id }, { 'assignedTo.id': Id }] : query.$or = [{ 'taskCreator.id': adminId }, { 'taskCreator.id': { $ne: adminId } }];

            let totalCount = await db
                .collection(taskCollectionName)
                .find({}).toArray();

            let allTasks = await db
                .collection(taskCollectionName)
                .aggregate(
                    [
                        {
                            $addFields: {
                                taskId: { $toString: '$_id' },
                            },
                        },
                        {
                            $match: query,
                        },
                        {
                            $lookup: { from: subTaskCol, localField: 'taskId', foreignField: 'taskId', as: 'subTasks' },
                        },
                        {
                            $project: totalViewAccess,
                        },
                    ],
                )
                .toArray();
            await this.fetchCreator(allTasks, reusable.collectionName.user, db);
            allTasks = await this.calculateProgressForTask(db, allTasks, subTaskCol, result, permission, Id);
            allTasks = await this.user_GroupDetails(allTasks, db, userCollection);

            allTasks.filter(item => {
                let completedDate, dueDate;
                if (item.dueDate) dueDate = new Date(item.dueDate).toISOString().slice(0, 10);

                if (item.completedDate) completedDate = new Date(item.completedDate).toISOString().slice(0, 10);

                if (dueDate === completedDate && item.taskStatus == 'Done' || dueDate > completedDate && item.taskStatus == 'Done') {
                    completedOnTime++;
                    item.assignedTo.forEach(mem => {
                        const fullName = mem.firstName + mem.lastName;
                        assignedMembers.push(fullName)
                    })
                }
                else if (dueDate < completedDate && item.taskStatus == 'Done' || dueDate > new Date() && item.taskStatus !== 'Done') {
                    exceededTimeCount++;
                }
            });
            const uniqueMembers = [...new Set(assignedMembers)];

            let data = { totalCount: totalCount.length, newlyAdded: allTasks.length, onTimeSubmittedTasks: completedOnTime, exceededDueDate: exceededTimeCount, pendingTasks: (allTasks.length - (completedOnTime + exceededTimeCount)), ontimeCompletedMembers: uniqueMembers, tasks: allTasks };
            res.send(Responses.taskSuccessResp(taskMessage['TASK_FETCHED'][language ?? 'en'], data));

        }
        catch (err) {
            return res.send(Responses.taskFailResp("Failed to fetch task details", err.message));
        }

    }}

export default TaskServiceOperations;
