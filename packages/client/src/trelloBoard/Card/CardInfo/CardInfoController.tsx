import { AiOutlineLeft } from "react-icons/ai"; 
import { AiOutlineRight } from "react-icons/ai"; 
import { MdTitle } from "react-icons/md"; 
import QRCode from 'qrcode.react';
/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState, useRef ,useMemo} from 'react';
import { Calendar, CheckSquare, List, Tag, Trash, Type, ExternalLink, PlusCircle, User, Framer ,Clock} from 'react-feather';
import Modal from '../../Modal/Modal';
import ShareModal from '../../Modal/ShareModal';
import CustomInput from '../../CustomInput/CustomInput';
import DeleteConformation from '@COMPONENTS/DeleteConformation';
import ToolTip from '@COMPONENTS/ToolTip';
import Chip from '../../Common/Chip';
import { colorsList } from '../../Helper/Util';
import { BiCloudUpload, BiEditAlt, BiSolidShareAlt } from 'react-icons/bi';
import { ICard, ILabel, ITask } from '../../Interfaces/Kanban';
import { deleteSubTask, deleteSubTaskById } from 'src/trelloBoard/Helper/api/delete';
import toast from '../../../../src/components/Toster';
import TinnySpinner from '../../../components/TinnySpinner';
import DropDownWithTick from '../../../components/DropDownWithTick';
import { UpdateSubTaskStatusById, updateSubTask, updateTaskStatus } from 'src/trelloBoard/Helper/api/put';
import { createSubtaskApi, uploadFilesInGCB } from 'src/trelloBoard/Helper/api/post';
import AssignedMembers from './AssignedMembers';
import { getActivity, getAllStages, getAllTask, getAllTaskType, getAllUsers, getTaskById } from 'src/trelloBoard/Helper/api/get';
import { ImCross } from 'react-icons/im';
import { RxActivityLog } from 'react-icons/rx';
import Cookies from 'js-cookie';
import { AiOutlineDelete } from 'react-icons/ai';
import { commentSchema } from '@HELPER/schema';
import validate from 'validate.js';
import NewToolTip from '../../../components/NewToolTip';
import { LiaCommentSlashSolid } from 'react-icons/lia';
import { GoComment, GoCommentDiscussion } from 'react-icons/go';
import { VscCommentUnresolved } from 'react-icons/vsc';
import InputEmoji from '@COMPONENTS/InputEmoji';
import { AiOutlineSend } from 'react-icons/ai';
import { capitalizeString, displayErrorMessage, openUpgradePlan } from '../../../../src/helper/function';
import { getCommentsApi } from '@WORKFORCE_MODULES/task/api/get';
import { createCommentApi, createReplyCommentApi } from '@WORKFORCE_MODULES/task/api/post';
import { deleteCommentApi, deleteReplyCommentApi } from '@WORKFORCE_MODULES/task/api/delete';
import { updateCommentApi } from '@WORKFORCE_MODULES/task/api/put';
import { MdDelete } from 'react-icons/md';
import TextArea from './../../CustomInput/TextArea';
import { fetchProfile } from '@WORKFORCE_MODULES/admin/api/get';
import { X } from 'react-feather';
import { FloatingOnlySelectfield } from '@COMPONENTS/FloatingOnlySelectfield';
import NoSsr from '@COMPONENTS/NoSsr';
import dynamic from 'next/dynamic';

interface CardInfoProps {
    [key: string]: any;
    onClose: () => void;
    tasks?: ICard;
    boardId?: number;
    updateCard: (boardId: number, cardId: number, tasks: ICard, subTasks?: ICard) => void;
}
export const useCardInfoController = (props: CardInfoProps) => {
    const { onClose, boardId, updateCard, tasks, fetchData, projectId, projects, projectNames, performDataFetch, urlId, type, cardValue } = props;
    const [selectedColor, setSelectedColor] = useState<any>('');
    const [tinySpinner, setTinySpinner] = useState<any>(false);
    const [uploadedData, setUploadedData] = useState<any>(null);
    const [showModal, setShowModal] = useState<any>(false);
    const [taskTypeDetails, setTaskTypeDetails] = useState<any>(null);
    const [stageDetails, setStageDetails] = useState<any>(null);
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<any>(false);
    const [activityData, setActivityData] = useState<any>([]);
    const [showComments, setshowComments] = useState<any>(true);
    const [taskDetail, setTaskDetail] = useState<any>(null);
    const [commentsFilter, setcommentsFilter] = useState<any>(false);
    const [userName, setuserName] = useState<any>([]);
    const [isEditing, setIsEditing] = useState<any>(false);
    const [taskId, setTaskId] = useState<any>(tasks?._id);
    const [shareLinks, setCopyLink] = useState<any>(false);
    const [permission, setPermission] = useState<any>(null);
    const [showInput, setShowInput] = useState<any>(null);

    // useEffect(() => {
    //     if (urlId !== null) {
    //         setTaskId(urlId);
    //     }
    // }, [urlId]);
    const handleProfileData = () => {
        fetchProfile().then(response => {
            if (response.data?.body.status === 'success') {
                setPermission(response.data.body.data.permissionConfig);
                
            }
        });
    };
    const DynamicCustomInput =useMemo(()=> dynamic(()=>import('./DescriptionField'), { ssr: false }),[]);

    const handleGetTaskById = (condition = ' ') => {
        getTaskById(condition)
            .then(response => {
                if (response.data.body.status === 'success') {
                    setTaskDetail(response.data.body.data);
                }
            })
            .catch(function (e) {
                //   stopLoading();
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.body.message : 'you are not in this Organization to proceed',
                });
            });
    };
    useEffect(() => {
        handleGetTaskById('?Id=' + taskId);
    }, [taskId]);
    const [cardValues, setCardValues] = useState<ICard>({ ...tasks });
    // useEffect(()=>{
    //     if(cardValue!==null)
    //     setCardValues(cardValue)

    // },[cardValue])

    const handleGetTaskByUrlId = (condition = ' ') => {
        setTaskId(urlId);
        getTaskById(condition)
            .then(response => {
                if (response.data.body.status === 'success') {
                    setCardValues(response.data.body.data[0]);
                }
            handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');

            })
            .catch(function (e) {
                //   stopLoading();
                // toast({
                //     type: 'error',
                //     message: e.response ? e.response.data.body.message : 'you are not in this Organization to proceed!',
                // });
            });
    };
    useEffect(() => {
        if (type !== 'card' && urlId !== null) {
            handleGetTaskByUrlId(`?Id=${urlId}`);
        }
    }, [urlId, type]);

    const [ShowOrHide, setShowOrHide] = useState<any>(true);

    const updateCardValues = () => {
        getAllTask(`Id=${taskId}`).then(response => {
            setCardValues(response?.data?.body?.data[0]);
        });
        performDataFetch();
    };

    const updateTitle = (value: string) => {
        if (!value) {
            toast({
                type: 'info',
                message: 'user have no access to change',
            });
            return;
        }
        let datas = JSON.stringify({
            taskTitle: value,
        });
        (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
            if (response.data.body.status === 'success') {
                toast({
                    type: 'success',
                    message: response ? response.data.body.message : 'Try again !',
                });
                updateCardValues();
                handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
            } else {
                toast({
                    type: 'error',
                    message: response ? response.data.body.message : 'Try again !',
                });
                updateCardValues();
            }
        });
        // setCardValues({ ...cardValues, taskTitle: value });
    };
    const updateDesc = (value: string) => {
        if (!value) {
            toast({
                type: 'info',
                message: 'user have no access to change',
            });
            return;
        }
        let datas = JSON.stringify({
            taskDetails: value,
        });
        (updateTaskStatus as any)(datas, taskId, performDataFetch)
            .then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    updateCardValues();
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    updateCardValues();
                }
            })
            .catch(e => {});
    };

    const handleFileUploadInPublic = event => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            setTinySpinner(true);
            const category = 'Task';
            event.persist();
            let formdata = new FormData();
            let maxSizePerFile;
            const files = event.target.files;

            // Define maximum file size based on file type
            const maxSizeForVideo = 500 * 1024 * 1024; // 500MB for video files
            const maxSizeForOther = 500 * 1024 * 1024; // 500MB for other files

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                // Check if the file is a video
                if (file.type.includes('video')) {
                    maxSizePerFile = maxSizeForVideo;
                } else {
                    maxSizePerFile = maxSizeForOther;
                }

                if (file.size <= maxSizePerFile) {
                    formdata.append('files', file);
                } else {
                    toast({
                        type: 'warning',
                        message: file.type.includes('video') ? 'Video file size should be less than 50MB!' : 'File size should be less than 10MB!',
                    });
                    setTinySpinner(false);
                    return; // Stop processing if any file exceeds size limit
                }
            }

            if (formdata.getAll('files').length > 0) {
                uploadFilesInGCB(formdata, category, taskId)
                    .then(response => {
                        if (response.data.code === 200) {
                            const uploadedUrls = response.data.data.filesUrls.map(fileUrl => fileUrl.url);
                            let existingAttachment = cardValues?.attachment?.length ? cardValues?.attachment : [];
                            setUploadedData([...uploadedUrls, ...existingAttachment]);

                            let datas = JSON.stringify({
                                attachment: [...uploadedUrls, ...existingAttachment],
                            });

                            (updateTaskStatus as any)(datas, taskId, performDataFetch)
                                .then(response => {
                                    if (response.data.body.status === 'success') {
                                        toast({
                                            type: 'success',
                                            message: response ? response.data.body.message : 'Try again !',
                                        });
                                        handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');

                                        updateCardValues();
                                    } else {
                                        toast({
                                            type: 'error',
                                            message: response ? response.data.body.message : 'Try again !',
                                        });
                                        updateCardValues();
                                    }
                                })
                                .catch(error => {
                                    toast({
                                        type: 'error',
                                        message: error ? error.data.body.error : 'Try again !',
                                    });
                                });
                            setTinySpinner(false);
                        } else {
                            toast({
                                type: 'error',
                                message: response ? response.data.body.message : 'Try again !',
                            });
                            setTinySpinner(false);
                        }
                    })
                    .catch(error => {
                        toast({
                            type: 'error',
                            message: error ? error?.data?.body?.message : 'Try again !',
                        });
                        setTinySpinner(false);
                    });
            }
        }
    };

    const removeLabel = (label: string) => {
        const tempLabels = cardValues.labels.filter(item => item.text !== (label as any).text);
        setCardValues({
            ...cardValues,
            labels: tempLabels,
        });
    };
    const addTask = (statusCode: string, value: string) => {
        const currentDate = new Date();
        currentDate.setDate(currentDate.getDate() + 1);
        let data = JSON.stringify({
            taskId: taskId,
            subTaskTitle: value,
            subTaskDetails: 'subTaskDetails',
            estimationDate: currentDate,
            subTaskStatus: 'Todo',
            estimationTime: '8:00',
            subTaskType: 'Default',
            subTaskCategory: 'Default',
            subTaskStageName: 'Default',
            priority: 'Low',
        });
        createSubtaskApi(data)
            .then(function (result) {
                if (result.data && result.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: result ? result.data.body.message : 'Try again !',
                    });
            handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Created');
            updateCardValues();
                } else {
                    toast({
                        type: 'error',
                        message: result ? result.data.body.message : 'Something went wrong, Try again !',
                    });
                    updateCardValues();
                }
            })
            .catch(function ({ response }) {
                if (response.status === 429) {
                    openUpgradePlan();
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Something went wrong, Try again !',
                    });
                }
            });
    };
    const handleDeleteSubTaskById = deleteSubTaskId => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            deleteSubTaskById(deleteSubTaskId, updateCardValues)
                .then(function (result) {
                    if (result.data.body.status == 'success') {
                        toast({
                            type: 'success',
                            message: result ? result.data.body.message : 'Try again !',
                        });
                        updateCardValues();
                        handleGetAllActivity('?ActivityType=SubTask' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Deleted');

                    } else {
                        toast({
                            type: 'error',
                            message: result ? result.data.body.message : 'Error',
                        });
                        updateCardValues();
                    }
                })
                .catch(function (e) {
                    toast({
                        type: 'error',
                        message: e.response ? e.response.data.body.message : 'Something went wrong, Try again !',
                    });
                });
        }
    };
    const handleDeleteSubTask = deleteSubTaskId => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            deleteSubTask(`?taskId=${taskId}`, updateCardValues)
                .then(function (result) {
                    if (result.data.body.status == 'success') {
                        toast({
                            type: 'success',
                            message: result ? result.data.body.message : 'Try again !',
                        });
                        updateCardValues();
                        handleGetAllActivity('?ActivityType=SubTask' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=Deleted&sort=desc&category=Created');
                        setShowDeleteConfirmation(false);
                    } else {
                        toast({
                            type: 'error',
                            message: result ? result.data.body.message : 'Error',
                        });
                        updateCardValues();
                        setShowDeleteConfirmation(false);
                    }
                })
                .catch(function (e) {
                     toast({
                        type: 'error',
                        message: e.response ? e.response.data.body.message : 'Something went wrong, Try again !',
                    });
                    setShowDeleteConfirmation(false);
                });
        }
    };
    const removeTask = (id: number) => {
        const tasks = [...cardValues.subTasks];
        const tempTasks = tasks?.filter(item => item._id !== id);
        handleDeleteSubTaskById(id);
        updateCardValues();
        // setCardValues({
        //     ...cardValues,
        //     subTasks: tempTasks,
        // });
    };
    const handleUpdateSubTaskStatusById = (id, data) => {
        if (!data) {
            toast({
                type: 'info',
                message: 'user have no access to change',
            });
            return;
        }
        UpdateSubTaskStatusById(data, id, updateCardValues).then(response => {
            if (response?.body?.status === 'success') {
                handleGetAllActivity('?ActivityType=SubTask' + '&ActivityTypeId=' + id+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
                
                updateCardValues();
            }else{
                toast({
                    type: 'error',
                    message: response ? response?.body?.message : 'Try again !',
                });
                updateCardValues();

            }
        });
    };
    const updateTask = (id: number, value: boolean) => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            const updatedTasks = [...cardValues.subTasks];
            const index = updatedTasks.findIndex(item => item._id === id);
            if (index < 0) return;
            updatedTasks[index].subTaskStatus = Boolean(value) === true ? 'Done' : 'Todo';
            handleUpdateSubTaskStatusById(id, Boolean(value) === true ? 'Done' : 'Todo');
            // setCardValues({
            //     ...cardValues,
            //     updatedTasks,
            // });
        }
    };

    const calculatePercent = () => {
        if (!cardValues?.subTasks?.length) return 0;

        return cardValues?.progress;
    };
    const updateDate = (dueDate: string, type) => {
        if (type === 'dueDate') {
            if (!dueDate) return;
            if (!dueDate) {
                toast({
                    type: 'info',
                    message: 'user have no access to change',
                });
                return;
            }
            let datas = JSON.stringify({
                dueDate: dueDate,
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    performDataFetch();
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');

                }
            });
            setCardValues({
                ...cardValues,
                dueDate,
            });
        } else if(type==='estimationDate'){
            if (!dueDate) return;
            if (!dueDate) {
                toast({
                    type: 'info',
                    message: 'user have no access to change',
                });
                return;
            }
            let datas = JSON.stringify({
                estimationDate: dueDate,
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
                    performDataFetch();
                }
            });
            setCardValues({
                ...cardValues,
                dueDate,
            });
        }else {
            if (!dueDate) return;
            if (!dueDate) {
                toast({
                    type: 'info',
                    message: 'user have no access to change',
                });
                return;
            }
            let datas = JSON.stringify({
                estimationTime: dueDate,
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
                    performDataFetch();
                }
            });
        }
    };

    const calculatedPercent = calculatePercent();
    const priorityData = [{ priority: 'Low' }, { priority: 'Medium' }, { priority: 'High' }];
    const handlePriority = prioritys => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            const priority = prioritys.value;
            if (!priority) {
                toast({
                    type: 'info',
                    message: 'user have no access to change',
                });
                return;
            }
            let datas = JSON.stringify({
                priority: priority,
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
                    performDataFetch();
                    
                }
            });
            setCardValues({
                ...cardValues,
                priority,
            });
            performDataFetch();
        }
    };
    const handleGetAllTaskType = () => {
        getAllTaskType().then(response => {
            if (response.data?.body.status === 'success') {
                setTaskTypeDetails(
                    response.data?.body.data.data.map(d => {
                        return { name: d.taskType, value: d.taskType };
                    })
                );
            }
        });
    };
    const handleTaskType = taskTypes => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            const taskType = taskTypes.value;
            if (!taskType) {
                toast({
                    type: 'info',
                    message: 'user have no access to change',
                });
                return;
            }
            let datas = JSON.stringify({
                taskType: taskType,
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
                    performDataFetch();
                }
            });
            setCardValues({
                ...cardValues,
                taskType,
            });
            performDataFetch();
        }
    };
    const handleGetAllStages = () => {
        getAllStages().then(response => {
            if (response.data?.body.status === 'success') {
                setStageDetails(
                    response.data?.body.data.stage.map(d => {
                        return { name: d.taskStage, value: d.taskStage };
                    })
                );
            }
        });
    };
    const handleStage = stages => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            const stageName = stages.value;
            if (!stageName) {
                toast({
                    type: 'info',
                    message: 'user have no access to change',
                });
                return;
            }
            let datas = JSON.stringify({
                stageName: stageName,
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');
                    performDataFetch();
                }
            });

            setCardValues({
                ...cardValues,
                stageName,
            });
            performDataFetch();
        }
    };
    useEffect(() => {
        handleGetAllTaskType();
        handleGetAllStages();
        handleProfileData();
    }, []);
    const handleDeleteTaskAttachment = data => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            const attachment = cardValues.attachment.filter(obj => data !== obj);
            let datas = JSON.stringify({
                attachment: [...attachment],
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=Deleted&sort=desc&category=Created');
                    setUploadedData(null);
                    updateCardValues();
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    setUploadedData(null);
                    updateCardValues();
                }
            });
        }
    };
    const [selectedOption, setSelectedOption] = useState<any>("");
    const activityList = [
      { text: "Project", value: "Project" },
      { text: "Task", value: "Task" },
      { text: "TaskStatus", value: "TaskStatus" },
      { text: "TaskType", value: "TaskType" },
      { text: "TaskStage", value: "TaskStage" },
      { text: "TaskCategory", value: "TaskCategory" },
      { text: "SubTask", value: "SubTask" },
      { text: "User", value: "User" },
      { text: "Permission", value: "Permission" },
      { text: "Config", value: "Config" },
      { text: "Plan", value: "Plan" },
      // {text: "Admin", value: "Admin"},
      { text: "Roles", value: "Roles" },
      { text: "Group", value: "Group" },
    ];
    // const handleGetActivity = (activityType) => {
    //     getActivity(
    //       "?ActivityType=" + activityType + "&limit=" + sortTable.limit
    //     ).then((response) => {
    //       if (response.data.body.status === "success") {
    //         setActivity(response.data.body.data.activity);
    //         setActivityCount(response.data.body.data.totalActivityCount);
    //       } else {
    //         setActivity(null);
    //       }
    //     });
    //   };
    const handleGetAllActivity = (condition = '') => {
        getActivity(condition).then(Response => {
            if (Response.data.body.status == 'success') {
                setActivityData(
                    Response.data.body.data.activity.map(data => {
                        return {
                            name: data?.userDetails?.name,
                            activityDetailes: data?.activity,
                            activityDate: data?.createdAt,
                            profilePic: data?.userDetails?.profilePic,
                        };
                    })
                );
            }
        });
    };
    const PrmissionToUpdateDueDate = (event, type) => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            updateDate(event.target.value, 'dueDate');
        }
    };
    const PrmissionToUpdateEstimationDate = (event, type) => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            updateDate(event.target.value, 'estimationDate');
        }
    };
    const PrmissionToUpdateEstimationTime = (event, type) => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            updateDate(event.target.value, 'estimationTime');
        }
    };

    const handleProject = async e => {
        if (permission?.task?.edit === true || Cookies.get('isAdmin') === 'true') {
            const projectname = e.value;
            if (!projectname) {
                toast({
                    type: 'info',
                    message: 'user have no access to change',
                });
                return;
            }
            let filteredArray = projects.filter(obj => obj.projectName === projectname);
            let datas = JSON.stringify({
                projectId: filteredArray[0]?._id,
            });
            (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                if (response.data.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc&category=Updated');

                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Try again !',
                    });
                    updateCardValues();
                }
            });

            performDataFetch();
        }
    };

    const initialState = {
        isValid: false,
        values: {
            taskDetails: null,
            projectName: null,
            projectManager: null,
            manager: null,
            category: null,
            startDate: null,
            subTask: null,
            endDate: null,
            actualBudget: null,
            plannedBudget: null,
            projectSponsor: null,
        },
        touched: {},
        errors: {
            taskDetails: null,
            projectName: null,
            projectManager: null,
            manager: null,
            category: null,
            subTask: null,
            startDate: null,
            endDate: null,
            actualBudget: null,
            plannedBudget: null,
            projectSponsor: null,
        },
    };
    const [formState, setFormState] = useState<any>({ ...initialState });
    const [sortTable, setSortTable] = useState<any>({
        skip: 10,
        limit: 10,
        pageNo: 1,
    });
    const IncreaseLimit = () => {
        setSortTable({
            ...sortTable,
            limit: sortTable.limit + 10,
        });
    };
    const DecreaseLimit = () => {
        setSortTable({
            ...sortTable,
            limit: sortTable.limit - 10,
        });
    };

    const initialValues = {
        isValid: false,
        values: {
            comment: ' ',
            reply: '',
        },
        touched: {},
        errors: {
            comment: null,
        },
    };
    const schema = {
        comment: commentSchema,
    };

    const [commentData, setcommentData] = useState<any>({ ...initialValues });
    const [fetchComments, setfetchComments] = useState<any>([]);
    useEffect(() => {
        // document.querySelector('body').classList.add('bg-slate-50');
    });
    const [searchSuggestions, setsearchSuggestions] = useState<any>([]);
    const hasErrors = field => !!(commentData.touched[field] && commentData.errors[field]);
    const handleGetAllUser = condition => {
        getAllUsers(condition).then(response => {
            if (response.data?.body.status === 'success') {
                setuserName(
                    response.data?.body.data.users.map(data => {
                        return { name: data?.firstName + '_' + data?.lastName, profilPic: data?.profilePic, user_name: data?.userName };
                    })
                );
            }
        });
    };

    const handleUserName = taskDetail => {
        if (taskDetail) {
            handleGetAllUser('?limit=5000&invitationStatus=1&suspensionStatus=false');
        }
    };
    useEffect(() => {
        handleUserName(taskDetail);
    }, [taskDetail]);
    const searchMention = async text => {
        let value = [];
        if (text) {
            userName.map((key, index) => {
                let userValue = {};
                userValue['image'] = key.profilPic;
                userValue['name'] = key.user_name?.replace(/@/g, '');
                userValue['id'] = key.user_name;
                value.push(userValue);
            });
        }

        let result = value.filter(function (ele) {
            return ele?.id?.toLowerCase().indexOf(text?.toLowerCase()) >= 0;
        });
        const reResult = result.map(({ id, ...rest }) => ({ ...rest }));
        
        
        return reResult;
    };

    useEffect(() => {
        searchMention(commentData.values.comment);
    }, [commentData.values.comment]);
    // Now you can use the searchMention function
    const handleChangeComment = data => {
        const errors = validate(formState.values, schema);
        setcommentData(commentData => ({
            ...commentData,
            values: {
                comment: data,
            },
            isValid: !errors,
            errors: errors || {},
        }));
    };
    const handleChangeCommentReply = data => {
        const errors = validate(formState.values, schema);
        setcommentData(commentData => ({
            ...commentData,
            values: {
                reply: data,
            },
            isValid: !errors,
            errors: errors || {},
        }));
    };
    const handleGetallComments = (condition = ' ') => {
        getCommentsApi(condition)
            .then(function (response) {
                
                if (response.body.status === "success") {
                        setfetchComments(
                            response.body.data.map(data => {
                                return {
                                    commentId: data._id,
                                    name: data.commentCreator.creatorName,
                                    comment: data.comment,
                                    createdDate: data.createdAt,
                                    is_edited: data.is_edited,
                                    reply: data?.reply
                                };
                            })
                        );

                }else {
                    
                    setfetchComments([]);  
                }
            })
            .catch(function (e) {
                // stopLoading();
                
                toast({
                    type: 'error',
                    message: e.response ? e.response.body.message : 'Something went wrong, Try again !',
                });
            });
    };
    const [isReplying, setIsReplying] = useState<any>(new Array(fetchComments?.length).fill(false));
    useEffect(() => {
        if (taskId) {
                if(commentsFilter===false){
                handleGetallComments('?task_id=' + taskId + '&limit=' + sortTable.limit+'&orderBy=createdAt&sort=desc');
                }else{
                handleGetallComments('?task_id=' + taskId + '&limit=' + sortTable.limit+'&orderBy=updatedAt&sort=desc');
                }
            handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + taskId+'&limit=100&orderBy=createdAt&sort=desc');
        }

       
    }, [taskId, sortTable.limit,commentsFilter]);
    const handleAddComments = () => {
        let comment = commentData.values.comment;

        let realComment = comment.replace(/\[/g, '');
        let com = realComment.replace(/\]\(userId:undefined\)/g, ' ');
        let userName = com.match(/@[\w-]+/g) || [];
        if(com===''||com===' '){
            toast({
              type: 'warn',
              message:  'Comment cannot be Empty!!',
            });
            return
          }

        createCommentApi({ comment: com, userName: userName }, taskId)
            .then(function (response) {
                if (response.body.status === 'success') {
                    handleGetallComments('?task_id=' + taskId + '&limit=' + sortTable.limit);
                    toast({
                        type: 'success',
                        message: response ? response.body.message : 'Try again !',
                    });
                    setcommentData(initialValues);
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.body.message : 'Something went wrong, Try again !',
                    });
                }
            })
            .catch(error => {
                toast({
                    type: 'error',
                    message: error.response ? error.response.body.message : 'Something went wrong, Try again  !',
                });
            });
    };
    const handleReplyComments = replyId => {
        let comment = commentData.values.reply;
        let realComment = comment.replace(/\[/g, '');
        let com = realComment.replace(/\]\(userId:undefined\)/g, ' ');
        let userName = com.match(/@[\w-]+/g) || [];
        if(com===''){
            toast({
              type: 'warn',
              message:  'Reply cannot be Empty!!',
            });
            return
          }
        createReplyCommentApi({ comment: com, userName: userName }, `?commentId=${replyId}`)
            .then(function (response) {
                if (response.body.status === 'success') {
                    handleGetallComments('?task_id=' + taskId + '&limit=' + sortTable.limit);
                    toast({
                        type: 'success',
                        message: response ? response.body.message : 'Try again !',
                    });
                    setcommentData(initialValues);
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.body.message : 'Something went wrong, Try again !',
                    });
                }
            })
            .catch(error => {
                toast({
                    type: 'error',
                    message: error.response ? error.response.body.message : 'Something went wrong, Try again !',
                });
            });
    };

    const handleUpdateComment = (id, data) => {
        if (data === null) {
            toast({
                type: 'info',
                message: 'user have no access to change',
            });
            return;
        }

        updateCommentApi(id, data)
            .then(function (result) {
                if (result.body.status === 'success') {
                    toast({
                        type: 'success',
                        message: result ? result.body.message : 'Try again !',
                    });
                    setShowModal(false);
                } else {
                    toast({
                        type: 'error',
                        message: result ? result.body.error : 'Try again !',
                    });
                }
                setIsEditing(false);
            })
            .catch(function (e) {
                toast({
                    type: 'error',
                    message: e.result ? e.result.body.error : 'Something went wrong, Try again !',
                });
            });
    };
    const [deleteMessage, setDeleteMessage] = useState<any>('');
    const [deleteTaskId, setDeleteTaskId] = useState<any>('');
    const [openDeleteModel, setOpenDeleteModel] = useState<any>(false);
    const [replyDeleteComment, setDeleteReplyComment] = useState<any>(false);

    const handleDeleteComment = () => {
        if (replyDeleteComment === false) {
            deleteCommentApi(deleteTaskId)
                .then(function (response) {
                    if (response.body.status === "success") {
                        toast({
                            type: 'success',
                            message: response ? response.body.message : 'Try again !',
                        });
                        handleGetallComments('?task_id=' + taskId + '&limit=' + sortTable.limit);
                        
                    } else {
                        toast({
                            type: 'error',
                            message: response ? response.body.message : 'Error',
                        });
                    }
                })
                .catch(function (e) {
                    toast({
                        type: 'error',
                        message: e.response ? e.response.body.message : 'Something went wrong, Try again !',
                    });
                });
        } else {
            deleteReplyCommentApi(deleteTaskId)
                .then(function (response) {
                    if (response.body.status == 'success') {
                        toast({
                            type: 'success',
                            message: response ? response.body.message : 'Try again !',
                        });
                        handleGetallComments('?task_id=' + taskId + '&limit=' + sortTable.limit);
                        setDeleteReplyComment(false);
                    } else {
                        toast({
                            type: 'error',
                            message: response ? response.body.message : 'Error',
                        });
                    }
                })
                .catch(function (e) {
                    toast({
                        type: 'error',
                        message: e.response ? e.response.body.message : 'Something went wrong, Try again !',
                    });
                });
            // handleGetallComments('?task_id=' + taskId + '&limit=' + sortTable.limit);
            setDeleteReplyComment(false);
        }
    };

    function handleReset() {
        setcommentData({ ...initialValues });
        // setIsOpen(false);
    }

    const [showCardUrl, setShowCardUrl] = useState<any>(false);

    const handleGenerateUrlClick = () => {
        setShowCardUrl(true);
    };
    const urlLabelRef = useRef(null);
    const handleUrlLabelClick = () => {
        if (urlLabelRef.current) {
            const range = document.createRange();
            range.selectNodeContents(urlLabelRef.current);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
        }
    };

    const [isShareModalOpen, setIsShareModalOpen] = useState<any>(false);

    const openShareModal = () => {
        setIsShareModalOpen(true);
    };

    const closeShareModal = () => {
        setIsShareModalOpen(false);
    };
    function truncateLink(url) {
        if (url.length > 20) {
            return url.slice(0, 50) + '....';
        } else {
            return url;
        }
    }

    const removeTaskEpicLink = item => {

        if ((cardValues as any)?.epicLink.includes(item)) {
            const isLink = value => {
                const urlPattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
                return urlPattern.test(value);
            };

            if (isLink(item)) {
                if (!item) {
                    toast({
                        type: 'info',
                        message: 'user have no access to change',
                    });
                    return;
                }
                let newLinkList = [];
                const index = (cardValues as any)?.epicLink?.indexOf(item);
                if (index > -1) {
                    newLinkList = (cardValues as any)?.epicLink?.slice();
                    newLinkList.splice(index, 1);
                }

                let datas = JSON.stringify({
                    epicLink: [...newLinkList],
                });

                (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                    if (response.data.body.status === 'success') {
                        toast({
                            type: 'success',
                            message: response ? response.data.body.message : 'Try again !',
                        });
                        updateCardValues();
                    } else {
                        toast({
                            type: 'error',
                            message: response ? response.data.body.message : 'Try again !',
                        });
                        updateCardValues();
                    }
                });
            } else {
                toast({
                    type: 'error',
                    message: 'Not a Valid Link !',
                });
            }
        } else {
            toast({
                type: 'error',
                message: 'Link Already Deleted!',
            });
        }
    };
    const AddTaskLink = (value: string) => {
        if ((cardValues as any)?.epicLink?.includes(value)) {
            toast({
                type: 'error',
                message: 'Link Already Added!',
            });
        } else {
            const isLink = value => {
                const urlPattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
                return urlPattern.test(value);
            };

            if (isLink(value)) {
                if (!value) {
                    toast({
                        type: 'info',
                        message: 'user have no access to change',
                    });
                    return;
                }
                let ExistingData = (cardValues as any)?.epicLink?.length > 0 ? (cardValues as any)?.epicLink : [];
                let datas = JSON.stringify({
                    epicLink: [...ExistingData, value],
                });

                (updateTaskStatus as any)(datas, taskId, performDataFetch).then(response => {
                    if (response.data.body.status === 'success') {
                        toast({
                            type: 'success',
                            message: response ? response.data.body.message : 'Try again !',
                        });
                        updateCardValues();
                    } else {
                        toast({
                            type: 'error',
                            message: response ? response.data.body.message : 'Try again !',
                        });
                        updateCardValues();
                    }
                });
            } else {
                toast({
                    type: 'error',
                    message: 'Not a Valid Link !',
                });
            }
        }
    };
    const toggleReply = commentIndex => {
        const newReplyOpen = [...isReplying];
        newReplyOpen[commentIndex] = !newReplyOpen[commentIndex];
        setIsReplying(newReplyOpen);
    };
    const formatTime = (time) => {
        const [hours, minutes] = time?.split(':');
        const paddedHours = hours?.padStart(2, '0'); 
        return `${paddedHours}:${minutes}`;
      };
      const [editedSubTaskValue, setEditedSubTaskValue] = useState<any>(null);

      const handleAllEditSubTask = (data) =>{
        setEditedSubTaskValue(data)
      }
      const handleSave = (id) => {

        if (!editedSubTaskValue) {
            toast({
                type: 'info',
                message: 'user have no access to change',
            });
            return;
        }
        let data = JSON.stringify({
                subTaskTitle: editedSubTaskValue,
            });
        updateSubTask(id,data).then(response => {
            
            if (response?.data?.body?.status === 'success') {
                toast({
                    type: 'success',
                    message: response ? response?.data?.body?.message : 'Try again !',
                });
                updateCardValues();
                setShowInput(null)
            }else{
                toast({
                    type: 'error',
                    message: response ? response?.data?.body?.message : 'Try again !',
                });
            }
        });

        
    };
    const [showQRCode, setShowQRCode] = useState<any>(false);
  
    const generateQR = () => {
        setShowQRCode(true);
      };
    
      const closeQR = () => {
        setShowQRCode(false);
      };
      let url=`${process.env.SHARE_LINK + cardValues?._id}`
      const DownloadQR = () => {
        const canvas = document.querySelector('canvas'); // Get the QR code canvas
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = `${cardValues?.taskTitle}.png`; // Set the filename for the download
        a.click();
      };

      const handleEditSubtask=(item)=>{
        if(permission?.subtask?.edit === true || Cookies.get('isAdmin') === 'true'){

        setShowInput(item._id);
        }else{
            ''
        }
      }

    
return { onClose, boardId, updateCard, tasks, fetchData, projectId, projects, projectNames, performDataFetch, urlId, type, cardValue, selectedColor, setSelectedColor, tinySpinner, setTinySpinner, uploadedData, setUploadedData, showModal, setShowModal, taskTypeDetails, setTaskTypeDetails, stageDetails, setStageDetails, showDeleteConfirmation, setShowDeleteConfirmation, activityData, setActivityData, showComments, setshowComments, taskDetail, setTaskDetail, commentsFilter, setcommentsFilter, userName, setuserName, isEditing, setIsEditing, taskId, setTaskId, shareLinks, setCopyLink, permission, setPermission, showInput, setShowInput, handleProfileData, DynamicCustomInput, handleGetTaskById, cardValues, setCardValues, handleGetTaskByUrlId, ShowOrHide, setShowOrHide, updateCardValues, updateTitle, updateDesc, handleFileUploadInPublic, removeLabel, addTask, handleDeleteSubTaskById, handleDeleteSubTask, removeTask, handleUpdateSubTaskStatusById, updateTask, calculatePercent, updateDate, calculatedPercent, priorityData, handlePriority, handleGetAllTaskType, handleTaskType, handleGetAllStages, handleStage, handleDeleteTaskAttachment, selectedOption, setSelectedOption, activityList, handleGetAllActivity, PrmissionToUpdateDueDate, PrmissionToUpdateEstimationDate, PrmissionToUpdateEstimationTime, handleProject, initialState, formState, setFormState, sortTable, setSortTable, IncreaseLimit, DecreaseLimit, initialValues, schema, commentData, setcommentData, fetchComments, setfetchComments, searchSuggestions, setsearchSuggestions, hasErrors, handleGetAllUser, handleUserName, searchMention, handleChangeComment, handleChangeCommentReply, handleGetallComments, isReplying, setIsReplying, handleAddComments, handleReplyComments, handleUpdateComment, deleteMessage, setDeleteMessage, deleteTaskId, setDeleteTaskId, openDeleteModel, setOpenDeleteModel, replyDeleteComment, setDeleteReplyComment, handleDeleteComment, handleReset, showCardUrl, setShowCardUrl, handleGenerateUrlClick, urlLabelRef, handleUrlLabelClick, isShareModalOpen, setIsShareModalOpen, openShareModal, closeShareModal, truncateLink, removeTaskEpicLink, AddTaskLink, toggleReply, formatTime, editedSubTaskValue, setEditedSubTaskValue, handleAllEditSubTask, handleSave, showQRCode, setShowQRCode, generateQR, closeQR, url, DownloadQR, handleEditSubtask };
};
