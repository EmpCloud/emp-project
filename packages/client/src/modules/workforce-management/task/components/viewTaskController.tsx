import { AiOutlineCloudUpload } from "react-icons/ai"; 
import React, { useEffect, useState ,useMemo} from 'react'
import { MdKeyboardArrowLeft, MdKeyboardArrowRight, MdOutlineKeyboardArrowRight } from "react-icons/md";
import { HiArrowNarrowLeft } from "react-icons/hi";
import { AiOutlineDelete } from "@react-icons/all-files/ai/AiOutlineDelete"
import { BsPlusSquare, BsPersonPlus, BsListTask, BsChatDots, BsArrowsAngleExpand, BsTag } from "react-icons/bs";
import { AiOutlineEdit } from "@react-icons/all-files/ai/AiOutlineEdit";
import { AiOutlinePlus, AiOutlineClose } from 'react-icons/ai';
import { IoMdSchool, IoMdTime } from 'react-icons/io';
import validate from 'validate.js';
import FloatingTextfield from '../../../../components/FloatingTextfield';
import NewToolTip from '../../../../components/NewToolTip';
import { GrAttachment, GrFormAttachment } from "react-icons/gr";
import { useRouter } from "next/router";
import { getTaskById, getTaskLables, getAllTask, getAllStages, getAllCategory, getAllRoles } from '../api/get';
import MultiSelectDropDown from '../../../../components/MultiSelectDropDown';
import { getActivity, searchtActivity, getCommentsApi } from '../api/get';
import { getAllUsers } from '../../members/api/get'
import { getAllTaskType } from '../../config/api/get'
import DropDownWithTick from '../../../../components/DropDownWithTick';
import { filterActivityApi, createCommentApi, addTaskCategory ,createReplyCommentApi} from '../api/post'
import { updateTaskStatus, updateTaskassingedTo, updateCommentApi, updateTaskDescription, updateTaskAttachement, updateTaskDate, updateTask } from '../api/put';
import { getAllProject } from '../../projects/api/get'
import toast from "../../../../components/Toster/index";
import ContentEditable from '../../../../components/ContentEditable';
import SearchInput from '../../../../components/SearchInput';
import Filter from './activityfilter';
import { deleteCommentApi, deleteTaskById ,deleteReplyCommentApi} from '../api/delete'
import { taskTableListCookies } from "../../../../helper/tableList";
import { BiEditAlt } from 'react-icons/bi';
import { capitalizeString, displayErrorMessage, handleUserClick } from '../../../../helper/function';
import DeleteConformation from '../../../../components/DeleteConformation';
import { getAllStatus } from '../../config/api/get';
import InputEmoji from '@COMPONENTS/InputEmoji'
import { commentSchema } from '@HELPER/schema';
import ToolTip from '../../../../components/ToolTip';
import { USER_AVTAR_URL } from '../../../../helper/avtar';
import { fetchProfile } from "@WORKFORCE_MODULES/admin/api/get";
import Cookies from "js-cookie";
import CreateOrEditSubtask from './createOrEditSubtask';
import { getAllGroups } from "../../groups/api/get";
import { TextArea } from '@COMPONENTS/TextArea';
import { createSubtaskApi, uploadFilesInGCB } from 'src/trelloBoard/Helper/api/post';
import { BiHide } from 'react-icons/bi';
import { TbActivity } from 'react-icons/tb';
import { VscCommentUnresolved } from 'react-icons/vsc';
import { GoComment, GoCommentDiscussion } from 'react-icons/go';
import { LiaCommentSlashSolid } from 'react-icons/lia';
import { AiOutlineSend } from 'react-icons/ai';
import { FloatingSelectfield } from '@COMPONENTS/FloatingSelectfield';
import MemberModal from '@COMPONENTS/MemberModal';
import dynamic from 'next/dynamic';
import { FloatingOnlySelectfield } from '@COMPONENTS/FloatingOnlySelectfield';

export const useIndexController = ({ stopLoading, startLoading, id }: Record<string, any>) => {
  const router = useRouter();
  const [taskDetail, setTaskDetail] = useState<any>(null);
  const [showModal, setShowModal] = useState<any>(false);
  const [isOpen, setIsOpen] = useState<any>(false)
  const [permission, setPermission] = useState<any>(null);
  const [taskTableList, setTaskTableList] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<any>(false);
  const [showAttachement, setshowAttachement] = useState<any>(null);
  const [showActivity, setshowActivity] = useState<any>(true);
  const [showComments, setshowComments] = useState<any>(true);
  const [commentsFilter, setcommentsFilter] = useState<any>(false)
  const [hideAttachement, sethideAttachement] = useState<any>(false)
  useEffect(() => {
    document.body.classList.toggle('modal-open', showModal);
  }, [showModal]);
  const [userName, setuserName] = useState<any>([])
  const handleGetTaskById = (condition = " ") => {
    getTaskById(condition).then((response) => {
      if (response.data.body.status === 'success') {
        setTaskDetail(response.data.body.data);
      }
    }).catch(function (e) {
      stopLoading();
      toast({
        type: 'error',
        message: e.response ? e.response.data.body.message : 'Something went wrong, Try again !',
      });
    })
  }

  const [openTab, setOpenTab] = React.useState(1);
  useEffect(() => {
    handleGetTaskById('?Id=' + id);
  }, [id]);
  

  const [showModal2, setShowModal2] = useState<any>(false);
  useEffect(() => {
    document.body.classList.toggle('modal-open', showModal2);
  }, [showModal2]);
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
  useEffect(() => {
  }, [formState.values, formState.isValid]);
  useEffect(() => {
    // document.querySelector("body").classList.add("bg-slate-50");
    handleGetAllCategory();
    handleGetAllStage();
  }, []);
  const handleChange = (event) => {
    event.persist();
    setFormState((formState) => ({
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
  const hasError = (field) =>
    !!(formState.touched[field] && formState.errors[field]);
  // STATE FOR OPEN AND CLOSE SUBTASK CONTENT
  const [subtask, setSubtask] = useState<any>(false);
  const toggle = () => { setSubtask(!subtask) }
  const [extrasubtask, extrasetSubtask] = useState<any>(false);
  const [users, setUsers] = useState<any>([]);
  const togglesub = () => {
    extrasetSubtask(!extrasubtask)
  }
  //datepicker data
  const inProgress_data = [
    { name: 'In Progress' },
    { name: 'Progress' },
  ]
  const searchMemberDetails = [
    { name: 'James X' },
    { name: 'John' },
    { name: 'Mac' },
    { name: 'Dabshis' }
  ]
  const [labelDetails, setlabelDetails] = useState<any>([]);
  const handleLables = () => {
    getTaskLables().then((response) => {
      if (response.data.body.status == 'success') {
        setlabelDetails(response.data.body.data.category.map((data) => {
          return data.taskCategory;
        }))
      }

    })
  }
  useEffect(() => {
    handleLables()
  }, [])
  const handleChangeCategory = (data, id) => {
    updateTaskStatus({ category: data }, id).then((result) => {
      if (result.data.body.status == "success") {
        handleGetTaskById('?Id=' + id);
        toast({
          type: "success",
          message: result ? result.data.body.message : "Try again !",
        });
      } else {
        toast({
          type: "error",
          message: result ? result.data.body.message : "Error",
        });
      }
    })
      .catch(function (e) {
        toast({
          type: "error",
          message: e.response
            ? e.response.data.message
            : "Something went wrong, Try again !",
        });
      });
  }
  const handleAddCategory = () => {
    addTaskCategory({ taskCategory: formState.values.category }).then((result) => {
      if (result.body.status == "success") {
        handleLables();
        toast({
          type: "success",
          message: result ? result.body.message : "Try again !",
        });
      } else {
        toast({
          type: "error",
          message: result ? result.body.message : "Error",
        });
      }
    })
      .catch(function (e) {
        toast({
          type: "error",
          message: e.response
            ? e.response.body.message
            : "Something went wrong, Try again !",
        });
      });
  }
  const [showIcon, setShowIcon] = useState<any>(false);
  useEffect(() => {
    // document.querySelector("body").classList.add("bodyBg");
  }, [showIcon]);
  function classNames(...classes) {
    return classes.filter(Boolean).join(' ')
  }
  // Sidebar expand/colla
  const [openSideBar, setOpenSideBar] = useState<any>(true)
  useEffect(() => {
    document.body.classList.toggle('open-sidebar', openSideBar);
  }, [openSideBar]);
  const [searchLabel, setSearchLabel] = useState<any>(false)
  const [createLabel, setCreateLabel] = useState<any>(false)
  const handleOpenCreateLabel = (e) => {
    e.preventDefault();
    setSearchLabel(false);
    setCreateLabel(true)
  }
  const handleOpenLabel = (e) => {
    e.preventDefault();
    setSearchLabel(true);
    setCreateLabel(false)
  }
  const colors = ['#F6CE3D', '#52D15F', '#EA663D', '#52A4D1', '#915BC7', '#6D72DF', '#963374', '#EE70C3', '#4E4E4E']
  const [membersCount, setMembersCount] = useState<any>(false)
  const [addMembers, setAddMembers] = useState<any>(false)
  const [profileData, setprofileData] = useState<any>([]);
  const handleOpenMemberCount = (e) => {
    e.preventDefault();
    setMembersCount(false);
    setAddMembers(true)
  }
  const handleAddMemberLabel = (e) => {
    setMembersCount(false);
    setAddMembers(false)
  }
  const [userObject, setUserObject] = useState<any>([]);

  const [statusDetails, setStatusDetails] = useState<any>([]);
  const handleGetAllStatus = () => {
    getAllStatus().then(response => {
      if (response.data.body.status === 'success') {
        setStatusDetails(response.data.body.data.data);
      }
    });
  };
  useEffect(() => {
    handleGetAllStatus()
    handleGetAllRoles()
  }, [])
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

const handleFiterData = (data) =>{
  
  setFilterData(data);
  setSortTable({
      skip: 0,
      limit: 10,
      pageNo: 1,
  });
  setType("filter")
}

  const handleGetAllActivity = (condition = '') => {
    getActivity(condition).then((Response) => {
      if (Response.data.body.status == 'success') {
        setActivityData(Response.data.body.data.activity.map((data) => {
          return {
            name: data?.userDetails?.name, activityDetailes: data?.activity, activityDate: data?.createdAt, profilePic: data?.userDetails?.profilePic
          }
        }))
        setActivityCount(Response?.data?.body?.data?.totalActivityCount);
        
      }
    })
  }
  useEffect(() => {

    if(type === "search"){
      handleSearchActivity('?keyword=' + searchKeyword + '&limit=' + sortTable.limit)
    }else if(type === "filter"){
      handleGetFilterActivity("?limit=" +sortTable.limit + '&limit=' + sortTable.limit)
    }else{
    handleGetAllActivity('?ActivityType=Task' + '&ActivityTypeId=' + id + '&limit=' + sortTable.limit)
    }
    
  }, [id, sortTable.limit,searchKeyword])
  const handleSearchActivity = (condition='') => {
    if(searchKeyword == null) return false;
    searchtActivity(condition='').then(Response => {
      if (Response.data.body.status === 'success') {
        setActivityData(Response?.data?.body.data?.fetchActivity?.map((data) => {
          return {
            name: data.userDetails.name, activityDetailes: data.activity, activityDate: data.createdAt, profilePic: data.userDetails.profilePic
          }
        }))
      }
    })
  };

  const handleGetFilterActivity = (condition) => {
    setSortTable({
      skip: 0,
      limit: 10,
      pageNo: 1,
  });
    event.preventDefault();
    filterActivityApi(condition,filterData)
      .then(response => {
        if (response.data.body.status === 'success') {
          setActivityData(response.data.body.data.map((data) => {
            return {
              name: data.userDetails.name, activityDetailes: data.activity, activityDate: data.createdAt, profilePic: data.userDetails.profilePic
            }
          }))
          setType("filter")
        } else {
          toast({
            type: 'error',
            message: response ? response.data.body.message : 'Something went wrong, Try again !',
          });
        }
      })
      .catch(function (e) {
        stopLoading();
        toast({
          type: 'error',
          message: e.response ? e.response.data.body.message : 'Something went wrong, Try again !',
        });
      });
  }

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
      reply:null
    }
  }
  const schema = {
    comment: commentSchema,
    reply:commentSchema
  }
  const [commentData, setcommentData] = useState<any>({ ...initialValues })
  const [fetchComments, setfetchComments] = useState<any>([])
  useEffect(() => {
    // document.querySelector('body').classList.add('bg-slate-50');
  });
  const [searchSuggestions, setsearchSuggestions] = useState<any>([])
  const hasErrors = field => !!(commentData.touched[field] && commentData.errors[field]);
  const handleGetAllUser = (condition) => {
    getAllUsers(condition).then((response) => {
      if (response.data?.body?.status === "success") {
        setuserName(
          response?.data?.body?.data?.users.map((data) => {
            return {
              id: data?._id,
              role: data?.role,
              key: data?.firstName + " " + data?.lastName,
              value: data,
            };

          })
        );
      }
    });
  };
 

  const handleUserName = (taskDetail) => {
    
    if (taskDetail) {
      handleGetAllUser('?limit=5000&invitationStatus=1&suspensionStatus=false')
    }
  }
  useEffect(() => {
    if(taskDetails){

      handleUserName(taskDetail)
    }
  }, [taskDetail])
  const searchMention = async (text) => {
    let value = [];
    if (text) {
      userName?.map((key, index) => {
        let userValue = {}
        userValue['image'] = key.profilPic
        userValue['name'] = (key.user_name)?.replace(/@/g, '')
        userValue['id'] = key.user_name
        value.push(userValue)
      })
    }
    let result = value.filter(function (ele) {
      return ele?.id?.toLowerCase().indexOf(text?.toLowerCase()) >= 0;
    });
    const reResult = result.map(({ id, ...rest }) => ({ ...rest }))
    
    return reResult
  }

  useEffect(() => {
    searchMention(commentData.values.comment)
  }, [commentData.values.comment])
  // Now you can use the searchMention function
  const handleChangeComment = (data) => {
    const errors = validate(formState.values, schema);
    setcommentData(commentData => ({
      ...commentData,
      values: {
        comment: data,
      },
      isValid: !errors,
      errors: errors || {},
    }))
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
  const handleGetallComments = (condition = " ") => {
    condition = condition + '&orderBy=' + 'createdAt' + '&sort=desc' 
    getCommentsApi(condition).then(function (response) {
      if (response.body.status === "success") {
        
        setfetchComments(response.body.data.map((data) => {
          return { commentId: data._id, name: data.commentCreator.creatorName, comment: data.comment, createdDate: data.createdAt, is_edited: data.is_edited ,reply:data?.reply}
        }))
       }else {
                    
        setfetchComments([]);  
    }
    })
      .catch(function (e) {
        stopLoading();
        toast({
          type: 'error',
          message: e.response ? e.response.body.message : 'Something went wrong, Try again !',
        });
      });
  }
  const [isReplying, setIsReplying] = useState<any>(new Array(fetchComments?.length).fill(false));
  useEffect(() => {
    if(commentsFilter===false){
      handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit+'&orderBy=createdAt&sort=desc');
      }else{
      handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit+'&orderBy=updatedAt&sort=desc');
      }
  }, [id,sortTables.limit,commentsFilter])
    ;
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

    createCommentApi({ comment: com ,userName:userName}, id).then(function (response) {
      if (response.body.status === 'success') {
        handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit);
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
    createReplyCommentApi({ comment: com ,userName:userName}, `?commentId=${replyId}`).then(function (response) {
      if (response.body.status === 'success') {
        handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit);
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

  const handleUpdateComment = (id, data) => {
    if (data===null) {
      toast({
          type: 'info',
          message: 'No change in value!',
      });
      return;
  }

    updateCommentApi(id, data).then(function (result) {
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
  }
  const [deleteMessage, setDeleteMessage] = useState<any>('');
  const [deleteTaskId, setDeleteTaskId] = useState<any>('');
  const [openDeleteModel, setOpenDeleteModel] = useState<any>(false);
  const [stageList, setStageList] = useState<any>(null);
  const [categoryList, setCategoryList] = useState<any>(null);
  const [replyDeleteComment,setDeleteReplyComment]=useState<any>(false)
  const handleDeleteComment = () => {
    if(replyDeleteComment===false){
    deleteCommentApi(deleteTaskId).then(function (response) {
      if (response.body.status == "success") {

        toast({
          type: 'success',
          message: response ? response.body.message : 'Try again !',
        });
      handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit);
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
    // handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit);
  }else{
    deleteReplyCommentApi(deleteTaskId).then(function (response) {
      if (response.body.status == 'success') {

        toast({
          type: 'success',
          message: response ? response.body.message : 'Try again !',
        });
      handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit);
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
    // handleGetallComments('?task_id=' + id + '&limit=' + sortTable.limit);
    setDeleteReplyComment(false);
  }
}

  function handleReset() {
    setcommentData({ ...initialValues });
    setIsOpen(false);
  }
  const [assigned, setassigned] = useState<any>([]);
  const handleChangeMultiSelector = (data, name) => {
    let Ids = data.map(Id => {
      return { id: Id.id }
    })
    updateTaskassingedTo(Ids, id).then(response => {
      if (response.data.body.status === 'success') {
        
        handleGetTaskById('?Id=' + id);

      }
    })
    var finalData = data.map(function (val) {
      return val.value;
    });
    setassigned(finalData)
    let profile = finalData.map(function (pic) {
      return { profile: pic.profilePic, firstName: pic.firstName, lastName: pic.lastName, Id: pic._id, email: pic.email };
    })
    setprofileData(profile)
    setFormState((formState) => ({
      ...formState,
      values: {
        ...formState.values,
        [name]: finalData
      },
      touched: {
        ...formState.touched,
        [name]: true,
      },
    }));

  }
  const handleChangeStatus = (data, id,t,type) => {
   
    let apiData = null
    if(type==='status'){
      apiData ={taskStatus: data.value}
    }else{
      apiData ={priority: data.value}

    }
    
    if(permission?.project.edit === true || Cookies.get('isAdmin') === 'true'){
      updateTask(id,apiData)
      .then(function (result) {
        if (result.data.body.status == "success") {
          handleGetTaskById('?Id=' + id);
          toast({
            type: "success",
            message: result ? result.data.body.message : "Try again !",
          });
        } else {
          toast({
            type: "error",
            message: result ? result.data.body.message : "Error",
          });
        }
      })
      .catch(function (e) {
        toast({
          type: "error",
          message: e.response
            ? e.response.data.message
            : "Something went wrong, Try again !",
        });
      });
    }
  };
  const handleUpdateTaskDetails = (id, data) => {
    if(data[0].taskDetails===description){
      toast({
        type: "warn",
        message:  "No Change in the Value!",
      });
      return
    }
    if(permission?.task?.edit === true || Cookies.get('isAdmin') === 'true'){
    updateTaskDescription({ taskDetails: description }, id).then(function (result) {
      if (result.data.body.status == "success") {
        handleGetTaskById('?Id=' + id);
        toast({
          type: "success",
          message: result ? result.data.body.message : "Try again !",
        });
      } else {
        toast({
          type: "error",
          message: result ? result.data.body.message : "Error",
        });
      }
    })
      .catch(function (e) {
        toast({
          type: "error",
          message: e.response
            ? e.response.data.message
            : "Something went wrong, Try again !",
        });
      });
    }
  }
  const handleRemoveAttachements = (id, data) => {
    if(permission?.upload?.delete === true || Cookies.get('isAdmin') === 'true' ){
    let filteredArr = taskDetail[0].attachment?.filter(obj => data != obj);
    updateTaskAttachement({ attachment: filteredArr }, id).then(function (result) {
      if (result.data.body.status == "success") {
        handleGetTaskById('?Id=' + id);
        toast({
          type: "success",
          message: result ? "Successfully deleted attachment" : "Try again !",
        });
      }
    })
      .catch(function (e) {
        toast({
          type: "error",
          message: e.response
            ? e.response.data.message
            : "Something went wrong, Try again !",
        });
      });
    }else{
      toast({
        type: "warn",
        message: "You don't have the Permission to Delete the Attachment !!",
      });
    }
  }
  const handleDeleteTask = (condition = " ") => {
    if(permission?.task?.delete === true || Cookies.get('isAdmin') === 'true'){
    deleteTaskById(condition).then(function (result) {
      if (result.data.body.status == "success") {
        // handleGetTaskById('?Id=' + id);
        toast({
          type: "success",
          message: result ? result.data.body.message : "Try again !",
        });
      } else {
        toast({
          type: "error",
          message: result ? result.data.body.message : "Error",
        });
      }
    })
      .catch(function (e) {
        toast({
          type: "error",
          message: e.response
            ? e.response.data.message
            : "Something went wrong, Try again !",
        });
      });
    }else{
      toast({
        type: "warn",
        message: `You don't have the permission to Delete the Task!! `,
      });
    }
  }
  const handleProfileData = () => {
    fetchProfile().then(response => {
      if (response.data?.body.status === 'success') {
        setPermission(response.data.body.data.permissionConfig);
      }
    });
  };
  const [taskTypeDetails, setTaskTypeDetails] = useState<any>(null);
  const handleGetAllTaskType = () => {
    getAllTaskType().then((response) => {
      if (response.data?.body.status === "success") {
        setTaskTypeDetails(response.data?.body.data.data.map(ele => {
          return { text: ele.taskType, value: ele.taskType }
        }));
      }
    });
  };

  const handleGetAllUsers = (condition = "") => {
    getAllUsers(condition).then((response) => {
      if (response.data?.body.status === "success") {
        setUsers(
          response?.data?.body?.data?.users.map((data) => {
            return {
              id: data?._id,
              role: data?.role,
              key: data?.firstName + " " + data?.lastName,
              value: data,
            };
          })
        );
      }
    });
  };
  const [taskDetails, settaskDetails] = useState<any>([])
  const handleGetAllTask = (condition = "?limit=" + sortTable.limit) => {
    getAllTask(condition).then((response) => {
      if (response.data?.body.status === "success") {
        settaskDetails(response.data?.body.data.tasks)

      }
    });
  };
  const [projectList, setProjectList] = useState<any>(null)
  const [groupList, setGroupList] = useState<any>(null)
  useEffect(() => {
    handleGetAllStatus();
    getAllProject().then((response) => {
      if (response.data?.body.status === "success") {
        var projectList = response.data?.body.data.project.map(function (
          project
        ) {
          return {
            text: project.projectName,
            value: project._id,
          };
        });
        setProjectList(projectList);
      }
    });
  }, []);
  const handleGetAllGroup = () => {
    getAllGroups("?limit=20").then((response) => {
      if (response.data?.body.status === "success") {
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
    handleGetAllTaskType();
    handleGetAllUsers('?limit='+process.env.TOTAL_USERS+'&invitationStatus=1&suspensionStatus=true&taskId='+id);
    handleGetAllGroup();

    if (Cookies.get("isAdmin") === 'false') {
      handleProfileData();
    }
    let { projectId } = router.query;
    handleGetAllTask(projectId ? "?projectId=" + projectId : "");

    if (!Cookies.get("taskTableListCookies")) {
      Cookies.set("taskTableListCookies", JSON.stringify(taskTableListCookies));
    }
    setTaskTableList(JSON.parse(Cookies.get("taskTableListCookies")));
  }, [router.query]);
  const [tinySpinner, setTinySpinner] = useState<any>(false);
  const [uploadedData, setUploadedData] = useState<any>(null);
 
  const handleFileUploadInPublic = event => {
    setTinySpinner(true);
    const category = 'SubTask';
    event.persist();
    let formdata = new FormData();
    let maxSizePerFile;
    let files = event.target.files;
    // Define maximum file size based on file type
    const maxSizeForVideo = 500 * 1024 * 1024; // 500MB for video files
    const maxSizeForOther = 500 * 1024 * 1024; // 500MB for other files


    for (let i = 0; i < files.length; i++) {
        let file = files[i];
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
        uploadFilesInGCB(formdata, category, id)
            .then(response => {
                if (response?.data?.code === 200) {
                    const uploadedUrls = response.data.data.filesUrls.map(fileUrl => fileUrl.url);
                    

                    // setFormState(formState => ({
                    //     ...formState,
                    //     values: {
                    //         ...formState?.values,
                    //         attachment: [...uploadedUrls, ...taskDetail[0]?.attachment],
                    //     },
                    //     touched: {
                    //         ...formState?.touched,
                    //         attachment: true,
                    //     },
                    // }));
                    updateTaskAttachement({attachment: [...uploadedUrls, ...(taskDetail[0].attachment || [])]}, id).then(response => {
                      if (response.data.body.status === 'success') {
                        handleGetTaskById('?Id=' + id);
                        toast({
                          type: 'success',
                          message: response ? response.data.body.message : 'Try again !',
                        });
            
                      } else {
                        toast({
                          type: 'error',
                          message: response ? response.data.body.message : 'Try again !',
                        });
                      }
                    });
                    setTinySpinner(false);
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.error : 'Try again !',
                    });
                    setTinySpinner(false);
                }
            })
            .catch(error => {
                toast({
                    type: 'error',
                    message: error ? error.data.body.error : 'Try again !',
                });
                setTinySpinner(false);
            });
    }
};
  const handleUpdateDate = (event) => {
    updateTaskDate(event, id).then(function (response) {

      if (response.data.body.status === 'success') {
        handleGetTaskById('?Id=' + id);
        toast({
          type: 'success',
          message: response ? response.data.body.message : 'Try again !',
        });

      } else {
        toast({
          type: 'error',
          message: response ? response.data.body.message : 'Try again !',
        });
      }
    });
  }

  const [selectedOption, setSelectedOption] = useState<any>('');
  useEffect(()=>{
    if(taskDetail?.length>0){
      setSelectedOption(taskDetail[0].category)
    }
  },[taskDetail])
  const [isEditing, setIsEditing] = useState<any>(false);
  const handleEditClick = () => {
    setIsEditing(true);
  };
 
  const toggleReply = (commentIndex) => {
    const newReplyOpen = [...isReplying];
    newReplyOpen[commentIndex] = !newReplyOpen[commentIndex];
    setIsReplying(newReplyOpen);
  };
  const handleGetAllStage = () => {
    getAllStages().then(response => {
        if (response.data.body.status === 'success') {
            setStageList(
                response.data?.body.data.stage.map(d => {
                    return { text: d.taskStage, value: d.taskStage };
                })
            );
        }
    });
};
const handleGetAllCategory = () => {
    getAllCategory().then(response => {
        if (response.data.body.status === 'success') {
            setCategoryList(
                response.data?.body.data.category.map(d => {
                    return { text: d.taskCategory, value: d.taskCategory };
                })
            );
        }
    });
};
const handleUpdateCategory = (event) =>{
  setSelectedOption(event.target.value);
  if(permission?.task?.edit === true || Cookies.get('isAdmin') === 'true'){
  let datas = JSON.stringify({
    category: event ?.target?.value,
  });
  updateTaskDate(datas, id).then(function (response) {

    if (response.data.body.status === 'success') {
      handleGetTaskById('?Id=' + id);
      toast({
        type: 'success',
        message: response ? response.data.body.message : 'Try again !',
      });

    } else {
      toast({
        type: 'error',
        message: response ? response.data.body.message : 'Try again !',
      });
    }
  });
}
}
// const handleDeleteTaskAttachment = deleteData => {
//   const attachments = formState?.values?.attachment?.filter(obj => deleteData !== obj);
//   updateSubTaskAttachement({ attachment: attachments }, data?._id).then(response => {
//       if (response?.data?.body?.status === 'success') {
//           toast({
//               type: 'success',
//               message: response ? response?.data?.body?.message : 'Try again !',
//           });
//           // setFileAttachment(null);
//           handleGetAllTask(`?limit=10`);
//       } else {
//           toast({
//               type: 'error',
//               message: response ? response?.data?.body?.message : 'Try again !',
//           });
//       }
//   });
// };
const DynamicCustomInput =useMemo(()=> dynamic(()=>import('@COMPONENTS/ReactQuillTextEditor'), { ssr: false }),[]);
const displayValue = () => {
  // Use DOMParser to parse HTML and extract text content
  const parser = new DOMParser();
  const parsedHtml = parser.parseFromString(taskDetail[0].taskDetails, 'text/html');
  return parsedHtml.body.textContent || "";
};
const [description,setDescription]=useState<any>('');
useEffect(()=>{
  if(taskDetail)
  setDescription(taskDetail[0].taskDetails)
},[taskDetail])

const handlePaginationGroupActivity = (condition) => {
 
  
  
    if(type === "filter"){
    handleGetFilterActivity(condition)
    }else  if(type === "search"){
      
      handleSearchActivity(condition)

   
    }else{
    getActivity(condition).then((Response) => {
      if (Response.data.body.status == 'success') {
        setActivityData(Response.data.body.data.activity.map((data) => {
          return {
            name: data?.userDetails?.name, activityDetailes: data?.activity, activityDate: data?.createdAt, profilePic: data?.userDetails?.profilePic
          }
        }))
        setActivityCount(Response.data.body.data.totalActivityCount);
        
      }
    })
  
}
}
const [showDynamicInput, setShowDynamicInput] = useState<any>(false);

  const handleTextAreaClick = () => {
    // Toggle the state to switch between TextArea and DynamicCustomInput
    setShowDynamicInput(!showDynamicInput);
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
const priorityList = [{name:'Low',value:'Low'},{name:'Medium',value:'Medium'},{name:'High',value:'High'}]
  
  
return { router, taskDetail, setTaskDetail, showModal, setShowModal, isOpen, setIsOpen, permission, setPermission, taskTableList, setTaskTableList, selectedImage, setSelectedImage, showAttachement, setshowAttachement, showActivity, setshowActivity, showComments, setshowComments, commentsFilter, setcommentsFilter, hideAttachement, sethideAttachement, userName, setuserName, handleGetTaskById, openTab, setOpenTab, showModal2, setShowModal2, initialState, formState, setFormState, handleChange, hasError, subtask, setSubtask, toggle, extrasubtask, extrasetSubtask, users, setUsers, togglesub, inProgress_data, searchMemberDetails, labelDetails, setlabelDetails, handleLables, handleChangeCategory, handleAddCategory, showIcon, setShowIcon, classNames, openSideBar, setOpenSideBar, searchLabel, setSearchLabel, createLabel, setCreateLabel, handleOpenCreateLabel, handleOpenLabel, colors, membersCount, setMembersCount, addMembers, setAddMembers, profileData, setprofileData, handleOpenMemberCount, handleAddMemberLabel, userObject, setUserObject, statusDetails, setStatusDetails, handleGetAllStatus, sortTable, setSortTable, activityData, setActivityData, activityCount, setActivityCount, searchKeyword, setKeyword, type, setType, filterData, setFilterData, handleFiterData, handleGetAllActivity, handleSearchActivity, handleGetFilterActivity, sortTables, setSortTables, initialValues, schema, commentData, setcommentData, fetchComments, setfetchComments, searchSuggestions, setsearchSuggestions, hasErrors, handleGetAllUser, handleUserName, searchMention, handleChangeComment, handleChangeCommentReply, handleGetallComments, isReplying, setIsReplying, handleAddComments, handleReplyComments, handleUpdateComment, deleteMessage, setDeleteMessage, deleteTaskId, setDeleteTaskId, openDeleteModel, setOpenDeleteModel, stageList, setStageList, categoryList, setCategoryList, replyDeleteComment, setDeleteReplyComment, handleDeleteComment, handleReset, assigned, setassigned, handleChangeMultiSelector, handleChangeStatus, handleUpdateTaskDetails, handleRemoveAttachements, handleDeleteTask, handleProfileData, taskTypeDetails, setTaskTypeDetails, handleGetAllTaskType, handleGetAllUsers, taskDetails, settaskDetails, handleGetAllTask, projectList, setProjectList, groupList, setGroupList, handleGetAllGroup, tinySpinner, setTinySpinner, uploadedData, setUploadedData, handleFileUploadInPublic, handleUpdateDate, selectedOption, setSelectedOption, isEditing, setIsEditing, handleEditClick, toggleReply, handleGetAllStage, handleGetAllCategory, handleUpdateCategory, DynamicCustomInput, displayValue, description, setDescription, handlePaginationGroupActivity, showDynamicInput, setShowDynamicInput, handleTextAreaClick, roleList, setRoleList, handleGetAllRoles, priorityList };
};
