import React, { useEffect, useState ,useMemo} from 'react';
import { MdKeyboardArrowLeft, MdKeyboardArrowRight, MdOutlineKeyboardArrowRight } from 'react-icons/md';
import { HiArrowNarrowLeft } from 'react-icons/hi';
import { AiOutlineDelete } from '@react-icons/all-files/ai/AiOutlineDelete';
import { BsPlusSquare, BsPersonPlus, BsListTask, BsTag } from 'react-icons/bs';
import { AiOutlinePlus, AiOutlineSend } from 'react-icons/ai';
import { IoMdTime } from 'react-icons/io';
import { GrAttachment } from 'react-icons/gr';
import { LiaCommentSlashSolid } from 'react-icons/lia';
import { GoComment } from 'react-icons/go';
import { VscCommentUnresolved } from 'react-icons/vsc';
import { GoCommentDiscussion } from 'react-icons/go';
import FloatingTextfield from '../../../../components/FloatingTextfield';
import NewToolTip from '../../../../components/NewToolTip';
import ToolTip from '../../../../components/ToolTip';
import { useRouter } from 'next/router';
import { getAllCategory, getAllStages, getProjectById } from '../api/get';
//import { addTaskCategory, createSubtaskApi } from '../api/post'
import MultiSelectDropDown from '../../../../components/MultiSelectDropDown';
import { getAllUsers, getAllRoles } from '../../members/api/get';
import { getAllTaskType } from '../../config/api/get';
import { getActivity, searchtActivity, getAllTask } from '../../task/api/get';
import { filterActivityApi } from '../../task/api/post';
import { updateTaskStatus, updateSubTaskStatus } from '../../task/api/put';
import { createCommentApi, createReplyCommentApi } from '../api/post';
import { deleteCommentApi, deleteProjectById, deleteReplyCommentApi } from '../api/delete';
import { updateCommentApi, updateDate } from '../api/put';
import { getCommentsApi } from '../api/get';
import DropDownWithTick from '../../../../components/DropDownWithTick';
import { updateProjectStatus, updateProjectassingedTo } from '../api/put';
import { AVTAR_URL, USER_AVTAR_URL } from '../../../../helper/avtar';
import toast from '../../../../components/Toster/index';
import ContentEditable from '../../../../components/ContentEditable';
import SearchInput from '../../../../components/SearchInput';
import Filter from './projectactivityfilter';
import { BiEditAlt, BiHide } from 'react-icons/bi';
import { capitalizeString, handleUserClick } from '../../../../helper/function';
import DeleteConformation from '../../../../components/DeleteConformation';
import InputEmoji from '@COMPONENTS/InputEmoji';
import validate from 'validate.js';
import { commentSchema } from '@HELPER/schema';
import { getAllGroups } from '../../groups/api/get';
import CreateOrEditSubtask from '../../task/components/createOrEditSubtask';
import CreateOrEditTask from '../../task/components/createOrEditTask';
import { getAllProject } from '../../projects/api/get';
import { fetchProfile } from '@WORKFORCE_MODULES/admin/api/get';
import Cookies from 'js-cookie';
import { TextArea } from '@COMPONENTS/TextArea';
import { FaCommentSlash, FaComments } from 'react-icons/fa';
import { TbActivity } from 'react-icons/tb';
import MemberModal from '@COMPONENTS/MemberModal';
import dynamic from 'next/dynamic';
import TinnySpinner from '../../../../components/TinnySpinner';


export const useViewProjectController = ({ stopLoading, startLoading, id }: Record<string, any>) => {
    const router = useRouter();
    const [projectDetail, setprojectDetail] = useState<any>(null);
    const [showModal, setShowModal] = useState<any>(false);
    const [selectedOptions, setSelectedOptions] = useState<any>();
    const [isOpen, setIsOpen] = useState<any>(false);
    const [permission, setPermission] = useState<any>(null);
    const [showActivity, setshowActivity] = useState<any>(true);
    const [showComments, setshowComments] = useState<any>(true);
    const [commentsFilter, setcommentsFilter] = useState<any>(false);
    const [projectList, setprojectList] = useState<any>([]);
    const [isEditing, setIsEditing] = useState<any>(false);


    const [value, setValue] = useState<any>('');
    useEffect(() => {
        document.body.classList.toggle('modal-open', showModal);
    }, [showModal]);
    const [projectDescription,setProjectDescription] = useState<any>(null)

    const handleGetProjectById = (condition = `?id=${id}&limit=${process.env.TOTAL_USERS}&invitationStatus=1`) => {
        getProjectById(condition).then(response => {
            if (response.data.body.status === 'success') {
                setprojectDetail(response.data.body.data);
                setProjectDescription(response.data.body.data.project.description)
                setprojectList([
                    {
                        text: response.data.body.data.project.projectName,
                        value: response.data.body.data.project._id,
                    },
                ]);
            }
        });
    };
    const [openTab, setOpenTab] = React.useState(1);
    useEffect(() => {
        handleGetProjectById();
    }, [id]);
    const [showModal2, setShowModal2] = useState<any>(false);
    useEffect(() => {
        document.body.classList.toggle('modal-open', showModal2);
    }, [showModal2]);
    const initialState = {
        isValid: false,
        values: {
            projectCode: null,
            projectName: null,
            projectManager: null,
            manager: null,
            estimationDate: null,
            startDate: null,
            endDate: null,
            actualBudget: null,
            plannedBudget: null,
            projectSponsor: null,
            description:null,
        },
        touched: {},
        errors: {
            projectCode: null,
            projectName: null,
            projectManager: null,
            manager: null,
            estimationDate: null,
            startDate: null,
            endDate: null,
            actualBudget: null,
            plannedBudget: null,
            projectSponsor: null,
            description:null,
        },
    };
    const [formState, setFormState] = useState<any>({ ...initialState });
    useEffect(() => {}, [formState.values, formState.isValid]);
    useEffect(() => {
        // document.querySelector('body').classList.add('bg-slate-50');
        handleGetAllCategory();
        handleGetAllStage();
    }, []);
    const handleChange = event => {
        event.persist();
        setFormState(formState => ({
            ...formState,
            values: {
                ...formState.values,
                [event.target.name]: event.target.value,
            },
            touched: {
                ...formState.touched,
                [event.target.name]: true,
            },
        }));
    };
    const hasError = field => !!(formState.touched[field] && formState.errors[field]);
    // STATE FOR OPEN AND CLOSE SUBTASK CONTENT
    const [subtask, setSubtask] = useState<any>(false);
    const toggle = () => {
        setSubtask(!subtask);
    };
    const [extrasubtask, extrasetSubtask] = useState<any>(false);
    const togglesub = () => {
        handleGetProjectById('?id=' + id);
        extrasetSubtask(!extrasubtask);
    };
    const [task, settask] = useState<any>(false);
    const toggletask = () => {
        settask(!task);
    };
    const [extratask, setextratask] = useState<any>(false);
    const [taskProgress, settaskProgress] = useState<any>(false);
    const [subTaskProgress, setsubTaskProgress] = useState<any>(false);
    const toggleextrtask = () => {
        setextratask(!extratask);
    };
    const toggelProgress = () => {
        settaskProgress(!taskProgress);
    };
    const togglesubtask = () => {
        setsubTaskProgress(!subTaskProgress);
    };
    //datepicker data
    const inProgress_data = [{ name: 'In Progress' }, { name: 'Progress' }];
    const searchMemberDetails = [{ name: 'James X' }, { name: 'John' }, { name: 'Mac' }, { name: 'Dabshis' }];

    const [showIcon, setShowIcon] = useState<any>(false);
    useEffect(() => {
        // document.querySelector('body').classList.add('bodyBg');
    }, [showIcon]);
    function classNames(...classes) {
        return classes.filter(Boolean).join(' ');
    }
    // Sidebar expand/colla
    const [openSideBar, setOpenSideBar] = useState<any>(true);
    useEffect(() => {
        document.body.classList.toggle('open-sidebar', openSideBar);
    }, [openSideBar]);
    const [searchLabel, setSearchLabel] = useState<any>(false);
    const [createLabel, setCreateLabel] = useState<any>(false);
    const handleOpenCreateLabel = e => {
        e.preventDefault();
        setSearchLabel(false);
        setCreateLabel(true);
    };
    const handleOpenLabel = e => {
        e.preventDefault();
        setSearchLabel(true);
        setCreateLabel(false);
    };
    const colors = ['#F6CE3D', '#52D15F', '#EA663D', '#52A4D1', '#915BC7', '#6D72DF', '#963374', '#EE70C3', '#4E4E4E'];
    const [membersCount, setMembersCount] = useState<any>(false);
    const [addMembers, setAddMembers] = useState<any>(false);
    const [profileData, setprofileData] = useState<any>([]);
    const [commentUpdate, setcommentUpdate] = useState<any>(null);
    const [categoryList, setCategoryList] = useState<any>(null);
    const handleOpenMemberCount = e => {
        e.preventDefault();
        setMembersCount(false);
        setAddMembers(true);
    };
    const handleAddMemberLabel = e => {
        e.preventDefault();
        setMembersCount(true);
        setAddMembers(false);
    };
    const handleProfileData = () => {
        fetchProfile().then(response => {
            if (response.data?.body.status === 'success') {
                setPermission(response.data.body.data.permissionConfig);
            }
        });
    };
    const [taskTypeDetails, setTaskTypeDetails] = useState<any>(null);
    const handleGetAllTaskType = () => {
        getAllTaskType().then(response => {
            if (response.data?.body.status === 'success') {
                setTaskTypeDetails(
                    response.data?.body.data.data.map(ele => {
                        return { text: ele.taskType, value: ele.taskType };
                    })
                );
            }
        });
    };
    const [userObject, setUserObject] = useState<any>([]);

    const handleGetAllUser = (condition = '') => {
        getAllUsers(condition).then(response => {
            if (response.data.body.status === 'success') {
                setUserObject(
                    response?.data?.body?.data?.users.map(data => {
                        return { id: data._id, role: data.role, key: data.firstName + ' ' + data.lastName, value: data };
                    })
                );
            }
        });
    };

    const [users, setUsers] = useState<any>([]);

    const handleGetAllUsers = (condition = `?limit=${process.env.TOTAL_USERS}&invitationStatus=1&suspensionStatus=false`) => {
        getAllUsers(condition).then(response => {
            if (response.data?.body.status === 'success') {
                setUsers(
                    response.data?.body?.data?.users.map(data => {
                        return {
                            id: data._id,
                            role: data.role,
                            key: data.firstName + ' ' + data.lastName,
                            value: data,
                        };
                    })
                );
            }
        });
    };
    const [taskDetails, settaskDetails] = useState<any>(null);
    const [groupList, setGroupList] = useState<any>(null);
    const handleGetAllTask = (condition = '') => {
        getAllTask(condition).then(response => {
            if (response.data?.body.status === 'success') {
                settaskDetails(response.data?.body.data.tasks);
            }
        });
    };
    const handleGetAllGroup = () => {
        getAllGroups("?limit=20").then(response => {
            if (response.data?.body.status === 'success') {
                setGroupList(
                    response.data?.body.data.groupDetails.map(function (item) {
                        return {
                            id: item._id,
                            key: item.groupName,
                            value: item,
                        };
                    })
                );
            }
        });
    };
    useEffect(() => {
        handleGetAllUser('?limit=' + process.env.TOTAL_USERS + '&invitationStatus=1&suspensionStatus=false');
        handleGetAllTask();
        handleGetAllGroup();
        handleGetAllTaskType();
        handleProfileData();
    }, []);
    useEffect(() => {
        if (projectList.length > 0) {
            handleGetAllUsers();
        }
    }, [projectList]);
    const statusDetails = [{ name: 'Todo' }, { name: 'Inprogress' }, { name: 'Pending' }, { name: 'Review' }, { name: 'Done' }];

    const [sortTable, setSortTable] = useState<any>({
        skip: 10,
        limit: 10,
        pageNo: 1,
    });
    const [activityData, setActivityData] = useState<any>([]);
    const [activityCount, setActivityCount] = useState<any>(0);
    const [searchKeyword,setKeyword] = useState<any>('');
    const [type, setType] = useState<any>(null);
    const [filterData, setFilterData] = useState<any>({});

    useEffect(() => {
    if(Object.keys(filterData).length > 0){
        handleGetFilterActivity("?limit="+sortTable.limit )
    }
    },[filterData])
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
                setActivityCount(Response.data.body.data.totalActivityCount);

            }
        });
    };
    useEffect(() => {
        // handleGetAllActivity('?ActivityType=Project' + '&ActivityTypeId=' + id + '&limit=' + sortTable.limit);
        if(type === "search"){
            handleSearchActivity('?keyword=' + searchKeyword + '&limit=' + sortTable.limit)
          }else if(type === "filter"){
            handleGetFilterActivity("?limit=" +sortTable.limit)
          }else{
          handleGetAllActivity('?ActivityType=project' + '&ActivityTypeId=' + id + '&limit=' + sortTable.limit)
          }
    }, [id, sortTable.limit,searchKeyword]);
    const handleSearchActivity = (condition='') => {
        if(searchKeyword == null) return false;
        searchtActivity(condition='').then(Response => {
            if (Response.data.body.status === 'success') {
                setActivityData(
                    Response?.data?.body?.data?.fetchActivity?.map(data => {
                        return {
                            name: data.userDetails.name,
                            activityDetailes: data.activity,
                            activityDate: data.createdAt,
                            profilePic: data.userDetails.profilePic,
                        };
                    })
                );
            }
        });
    };
    const handleGetFilterActivity = (condition) => {
        setType("filter")
        setSortTable({
            skip: 0,
            limit: 10,
            pageNo: 1,
        });
        event.preventDefault();
        filterActivityApi(condition,filterData)
            .then(response => {
                if (response.data.body.status === 'success') {
                    setActivityData(
                        response.data.body.data.map(data => {
                            return {
                                name: data.userDetails.name,
                                activityDetailes: data.activity,
                                activityDate: data.createdAt,
                                profilePic: data.userDetails.profilePic,
                            };
                        })
                    );
                }
            })
            .catch(function (e) {
                stopLoading();
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.body.message : 'Something went wrong, Try again !',
                });
            });
    };
    const handlePaginationGroupActivity = (condition) => {
        

        if(type === "filter"){
            handleGetFilterActivity(condition)
            }else  if(type === "search"){
              
              handleSearchActivity(condition)
        
           
        }else{
        
          
            getActivity(condition).then(Response => {
                if (Response.data.body.status == 'success') {
                    setActivityData(
                        Response.data.body.data.activity.map(data => {
                            return {
                                name: data.userDetails.name,
                                activityDetailes: data.activity,
                                activityDate: data.createdAt,
                                profilePic: data.userDetails.profilePic,
                            };
                        })
                    );
                    setActivityCount(Response.data.body.data.totalActivityCount);
    
                }
            });
          
        }
      };
      const [sortTables, setSortTables] = useState<any>({
        skip: 10,
        limit: 10,
        pageNo: 1,
    });
    const initialValues = {
        isValid: false,
        values: {
            comment: ' ',
            reply:''
        },
        touched: {},
        errors: {
            comment: null,
        },
    };
    const schema = {
        comment: commentSchema,
    };
    const [userName, setuserName] = useState<any>([]);
    const [commentData, setcommentData] = useState<any>({ ...initialValues });
    const [fetchComments, setfetchComments] = useState<any>([]);
    const [replyDeleteComment,setDeleteReplyComment]=useState<any>(false)

    useEffect(() => {
        // document.querySelector('body').classList.add('bg-slate-50');
    });
    const handleGetUsers = (condition) => {
        getAllUsers(condition).then((response) => {
          if (response.data?.body.status === "success") {
            setuserName(
              response?.data?.body?.data?.users.map((data) => {
                return { name: data?.firstName + "_" + data?.lastName, profilPic: data?.profilePic, user_name: data?.userName}
    
              })
            );
          }
        });
      };
    const handleUserName = () => {
        if (projectDetail) {
            handleGetUsers('?limit=5000&invitationStatus=1&suspensionStatus=true&invitationStatus=1&suspensionStatus=false&projectId='+id);
        }
    };
    useEffect(() => {
        handleUserName();
    }, [projectDetail]);
    //const hasErrors = field => !!(commentData.touched[field] && commentData.errors[field]);
    const searchMention = async text => {
        let value = [];
        if (text) {
            userName?.map((key, index) => {
                let userValue = {};
                userValue['image'] = key.profilPic;
                userValue['name'] =(key.user_name)?.replace(/@/g, '');
                userValue['id'] = key.user_name;
                userValue ? value.push(userValue) : value.push({ image: 'https://avatars.dicebear.com/api/bottts/Harishgowda.svg', name: 'Harish_gowda', id: '@Harish_gowda' });
            });
        }
        let result = value.filter(function (ele) {
            return ele?.id?.toLowerCase()?.indexOf(text?.toLowerCase()) >= 0;
        });
        const reResult = result.map(({ id, ...rest }) => ({ ...rest }));
        return reResult;
    };

    useEffect(() => {
        searchMention(commentData.values.comment);
    }, [commentData.values.comment]);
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
    const handleChangeCommentReply = (data) => {
        const errors = validate(formState.values, schema);
        setcommentData(commentData => ({
          ...commentData,
          values: {
            reply: data,
          },
          isValid: !errors,
          errors: errors || {},
        }))
      };
    const handleGetallComments = (condition = ' ') => {
        getCommentsApi(condition)
            .then(function (response) {
                if (response.body.status === "success") {
                    setfetchComments(
                        response?.body?.data?.map(data => {
                            return { commentId: data._id, name: data.commentCreator.creatorName, comment: data.comment, createdDate: data.createdAt, is_edited: data.isEdited,reply:data?.reply };
                        })
                    );
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.body.message : 'Error',
                    });
                }
            })
            .catch(function (e) {
                stopLoading();
                toast({
                    type: 'error',
                    message: e.response ? e.response.body.error : 'Something went wrong, Try again !',
                });
            });
    };
    const [isReplying, setIsReplying] = useState<any>(new Array(fetchComments?.length).fill(false));

    useEffect(() => {
        if(commentsFilter===false){
        handleGetallComments('?projectId=' + id + '&limit=' + sortTables.limit+'&orderBy=createdAt&sort=desc');
        }else{
        handleGetallComments('?projectId=' + id + '&limit=' + sortTables.limit+'&orderBy=updatedAt&sort=desc');
        }
    }, [id, commentsFilter,sortTables.limit]);
    const handleAddComments = () => {
        let comment = commentData.values.comment;
        let realComment = comment.replace(/\[/g, '');
        let com = realComment.replace(/\]\(userId:undefined\)/g, ' ')
        let userName=com.match(/@[\w-]+/g) || [];
        if(com===''||com===' '){
            toast({
              type: 'warn',
              message:  'Comment cannot be Empty!!',
            });
            return
          }
        createCommentApi({ comment: com ,userName:userName}, id)
            .then(function (response) {
                if (response.body.status == 'success') {
                    handleGetallComments('?projectId=' + id + '&limit=' + sortTable.limit);
                    toast({
                        type: 'success',
                        message: response ? response.body.message : 'Try again !',
                    });
                    setcommentData(initialValues);
                }
            })
            .catch(error => {
                toast({
                    type: 'error',
                    message: error.response ? error.response.body.message : 'Something went wrong, Try again !',
                });
            });
    };
    const handleReplyComments = (replyId) =>{
        let comment = commentData.values.reply;
        let realComment = comment.replace(/\[/g, '');
        let com = realComment.replace(/\]\(userId:undefined\)/g, ' ')
        let userName=com.match(/@[\w-]+/g) || [];
        if(com===''){
            toast({
              type: 'warn',
              message:  'Reply cannot be Empty!!',
            });
            return
          }
        createReplyCommentApi({ comment: com ,userName:userName }, `${replyId}`).then(function (response) {
          if (response.body.status === 'success') {
            handleGetallComments('?projectId=' + id + '&limit=' + sortTable.limit);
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
          .catch((error) => {
            toast({
              type: 'error',
              message: error.response ? error.response.body.message : 'Something went wrong, Try again !',
            });
          });
      }
    function handleReset() {
        setcommentData({ ...initialValues });
        setIsOpen(false);
    }
    const handleUpdateComment = (id, data) => {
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
    const handleDeleteComment = () => {
        if(replyDeleteComment===false){
        deleteCommentApi(deleteTaskId)
            .then(function (response) {
                if (response.body.status === "success") {
                    handleGetallComments('?projectId=' + id + '&limit=' + sortTable.limit);
                    toast({
                        type: 'success',
                        message: response ? response.body.message : 'Try again !',
                    });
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
        }else{
            deleteReplyCommentApi(deleteTaskId).then(function (response) {
                if (response.body.status == 'success') {
          
                  toast({
                    type: 'success',
                    message: response ? response.body.message : 'Try again !',
                  });
                  handleGetallComments('?projectId=' + id + '&limit=' + sortTable.limit);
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
                handleGetallComments('?projectId=' + id + '&limit=' + sortTable.limit);
                setDeleteReplyComment(false);
        }
    };
    const [assigned, setassigned] = useState<any>([]);
    const handleChangeMultiSelector = (data, name) => {
        let Ids = data.map(Id => {
            return { id: Id.id };
        });
        updateProjectassingedTo(Ids, id).then(response => {
            if (response.data.body.status == 'success') {
                handleGetProjectById('?id=' + id);
            }
        });
        var finalData = data.map(function (val) {
            return val.value;
        });
        setassigned(finalData);
        let profile = finalData.map(function (pic) {
            return { profile: pic.profilePic, firstName: pic.firstName, lastName: pic.lastName, Id: pic._id, email: pic.email };
        });
        setprofileData(profile);
        setFormState(formState => ({
            ...formState,
            values: {
                ...formState.values,
                [name]: finalData,
            },
            touched: {
                ...formState.touched,
                [name]: true,
            },
        }));
    };

    const handleChangeStatus = (data, id) => {
        if(permission?.project.edit === true || Cookies.get('isAdmin') === 'true'){
        updateProjectStatus({ status: data.name }, id)
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    handleGetProjectById('?id=' + id);
                    // toast({
                    //     type: 'success',
                    //     message: result ? result.data.body.message : 'Try again !',
                    // });
                } else {
                    toast({
                        type: 'error',
                        message: result ? result.data.body.message : 'Error',
                    });
                }
            })
            .catch(function (e) {
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
            }
    };
    const handleChangeTaskStatus = id => {
        let data;
        data = taskProgress === true ? 'InProgress' : 'Done';
        updateTaskStatus({ taskStatus: data }, id).then(function (result) {
            if (result.data.body.status == 'success') {
                handleGetProjectById('?id=' + id);
            }
        });
    };
    const handleChangeSubtaskStatus = _id => {
        let data = subTaskProgress == true ? 'InProgress' : 'Done';
        updateSubTaskStatus({ subTaskStatus: data }, _id).then(function (result) {
            if (result.data.body.status == 'success') {
                handleGetProjectById('?id=' + id);
            }
        });
    };

    const handleUpdateProjectDetails = (id, data) => {
        if(data.project.description===projectDescription){
            toast({
                type: "warn",
                message:  "No Change in the Value!",
              });
            return
        }
        
        updateProjectStatus({ description: data.project.description }, id)
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    handleGetProjectById('?id=' + id);
                                        toast({
                        type: 'success',
                        message: result ? result.data.body.message : 'Try again !',
                    });
                } else {
                    toast({
                        type: 'error',
                        message: result ? result.data.body.message : 'Error',
                    });
                }
            })
            .catch(function (e) {
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.body.message : 'Something went wrong, Try again !',
                });
            });
    };
    const handleDeleteProjectById = id => {
        if(permission?.project?.delete === true || Cookies.get('isAdmin') === 'true'){
        deleteProjectById(id)
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    toast({
                        type: 'success',
                        message: result ? result.data.body.message : 'Try again !',
                    });
                    router.push('/w-m/projects/all');
                } else {
                    toast({
                        type: 'error',
                        message: result ? result.data.body.message : 'Error',
                    });
                }
            })
            .catch(function (e) {
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
        }else{
            toast({
                type: 'warn',
                message: "You don't have the permission to Delete the Project !!!",
            });
        }
    };
    const [roleList, setRoleList] = useState<any>(null);
    const handleGetAllRoles = () => {
        getAllRoles().then(response => {
            if (response.data.body.status === 'success') {
                setRoleList(
                    response.data.body.data.totalRolesData.map(data => {
                        return { text: data.roles, value: data.roles };
                    })
                );
            }
        });
    };
    const handleUpdateDate = event => {
        updateDate(event, id).then(result => {
            if (result.data.body.status === 'success') {
                handleGetProjectById('?id=' + id);
                // toast({
                //     type: 'success',
                //     message: result ? result.data.body.message : 'Try again !',
                // });
            } else {
                toast({
                    type: 'error',
                    message: result ? result.data.body.error : 'Error',
                });
            }
        });
    };
    const toggleReply = (commentIndex) => {
        const newReplyOpen = [...isReplying];
        newReplyOpen[commentIndex] = !newReplyOpen[commentIndex];
        setIsReplying(newReplyOpen);
      };
      const handleGetAllCategory = () => {
        getAllCategory().then(response => {
            if (response.data.body.status === 'success') {
                setCategoryList(
                    response.data.body.data.category.map(d => {
                        return { text: d.taskCategory, value: d.taskCategory };
                    })
                );
            }
        });
    };
    const [stageList, setStageList] = useState<any>(null);

    const handleGetAllStage = () => {
        getAllStages().then(response => {
            if (response.data.body.status === 'success') {
                setStageList(
                    response.data.body.data.stage.map(d => {
                        return { text: d.taskStage, value: d.taskStage };
                    })
                );
            }
        });
    };
const DynamicCustomInput =useMemo(()=> dynamic(()=>import('@COMPONENTS/ReactQuillTextEditor'), { ssr: false }),[]);
const displayValue = () => {
    // Use DOMParser to parse HTML and extract text content
    const parser = new DOMParser();
    const parsedHtml = parser.parseFromString(projectDetail.project.description, 'text/html');
    return parsedHtml.body.textContent || "";
  };
    

  const [showDynamicInput, setShowDynamicInput] = useState<any>(false);

  const handleTextAreaClick = () => {
    setShowDynamicInput(!showDynamicInput);
  };
  
    
return { router, projectDetail, setprojectDetail, showModal, setShowModal, selectedOptions, setSelectedOptions, isOpen, setIsOpen, permission, setPermission, showActivity, setshowActivity, showComments, setshowComments, commentsFilter, setcommentsFilter, projectList, setprojectList, isEditing, setIsEditing, value, setValue, projectDescription, setProjectDescription, handleGetProjectById, openTab, setOpenTab, showModal2, setShowModal2, initialState, formState, setFormState, handleChange, hasError, subtask, setSubtask, toggle, extrasubtask, extrasetSubtask, togglesub, task, settask, toggletask, extratask, setextratask, taskProgress, settaskProgress, subTaskProgress, setsubTaskProgress, toggleextrtask, toggelProgress, togglesubtask, inProgress_data, searchMemberDetails, showIcon, setShowIcon, classNames, openSideBar, setOpenSideBar, searchLabel, setSearchLabel, createLabel, setCreateLabel, handleOpenCreateLabel, handleOpenLabel, colors, membersCount, setMembersCount, addMembers, setAddMembers, profileData, setprofileData, commentUpdate, setcommentUpdate, categoryList, setCategoryList, handleOpenMemberCount, handleAddMemberLabel, handleProfileData, taskTypeDetails, setTaskTypeDetails, handleGetAllTaskType, userObject, setUserObject, handleGetAllUser, users, setUsers, handleGetAllUsers, taskDetails, settaskDetails, groupList, setGroupList, handleGetAllTask, handleGetAllGroup, statusDetails, sortTable, setSortTable, activityData, setActivityData, activityCount, setActivityCount, searchKeyword, setKeyword, type, setType, filterData, setFilterData, handleGetAllActivity, handleSearchActivity, handleGetFilterActivity, handlePaginationGroupActivity, sortTables, setSortTables, initialValues, schema, userName, setuserName, commentData, setcommentData, fetchComments, setfetchComments, replyDeleteComment, setDeleteReplyComment, handleGetUsers, handleUserName, searchMention, handleChangeComment, handleChangeCommentReply, handleGetallComments, isReplying, setIsReplying, handleAddComments, handleReplyComments, handleReset, handleUpdateComment, deleteMessage, setDeleteMessage, deleteTaskId, setDeleteTaskId, openDeleteModel, setOpenDeleteModel, handleDeleteComment, assigned, setassigned, handleChangeMultiSelector, handleChangeStatus, handleChangeTaskStatus, handleChangeSubtaskStatus, handleUpdateProjectDetails, handleDeleteProjectById, roleList, setRoleList, handleGetAllRoles, handleUpdateDate, toggleReply, handleGetAllCategory, stageList, setStageList, handleGetAllStage, DynamicCustomInput, displayValue, showDynamicInput, setShowDynamicInput, handleTextAreaClick };
};
