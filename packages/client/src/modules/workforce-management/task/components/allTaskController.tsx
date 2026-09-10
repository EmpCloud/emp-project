import React, { useEffect, useState, Fragment } from 'react';
import Modal from 'react-modal';
import Multiselect from 'multiselect-react-dropdown';
import 'react-date-range/dist/styles.css'; // main css file
import 'react-date-range/dist/theme/default.css'; // theme css file
import { DateRangePicker } from 'react-date-range';
import { AiOutlineDelete } from '@react-icons/all-files/ai/AiOutlineDelete';
import { BsThreeDotsVertical } from '@react-icons/all-files/bs/BsThreeDotsVertical';
import { handleUserClick } from '../../../../helper/function';
import DeleteConformation from '../../../../components/DeleteConformation';
import DropDown from '../../../../components/DropDown';
import { apiIsNotWorking, filterMembers, formatedDate } from '../../../../helper/function';
import { getAllTask, searchTask } from '../api/get';
import CreateTask from './createTask';
import { deleteAllTask, deleteSubTaskById, deleteTaskById as deleteTaskByIdApi } from '../api/delete';
import ToolTip from '../../../../components/ToolTip';
import { updateSubTaskStatus, updateTaskStatus } from '../api/put';
import toast from '../../../../components/Toster/index';
import TinnySpinner from '../../../../components/TinnySpinner';
import DropDownWithTick from '../../../../components/DropDownWithTick';
import { getAllRoles, getAllUsers, searchMember } from '../../members/api/get';
import { getAllGroups } from '../../groups/api/get';
import NewToolTip from '../../../../components/NewToolTip';
import { BsDownload, BsFiletypeCsv, BsFiletypePdf, BsFillCaretDownFill, BsFillCaretUpFill } from 'react-icons/bs';
import EditTableCol from '../../../../components/EditTableCol';
import Filter from './filter';
import SearchInput from '../../../../components/SearchInput';
import Image from 'next/image';
import { getAllProject, getDefaultConfig } from '../../projects/api/get';
import { useRouter } from 'next/router';
import { FaArrowDown, FaArrowUp, FaGalacticSenate } from 'react-icons/fa';
import CreateOrEditTask from './createOrEditTask';
import CreateOrEditSubtask from './createOrEditSubtask';
import { getAllCategory, getAllStages, getAllStatus, getAllTaskType } from '../../config/api/get';
import Cookies from 'js-cookie';
import { AVTAR_URL, USER_AVTAR_URL } from '../../../../helper/avtar';
import { taskTableListCookies } from '../../../../helper/tableList';
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from 'react-icons/md';
import { filterTaskApi } from '../api/post';
import { fetchProfile } from '@WORKFORCE_MODULES/admin/api/get';
import NoSsr from '@COMPONENTS/NoSsr';
import { downloadFiles } from '@HELPER/download';
import { updateScreenConfig } from '@WORKFORCE_MODULES/projects/api/put';
import NoAccessCard from '@COMPONENTS/NoAccessCard';
import { FloatingSelectfield } from '@COMPONENTS/FloatingSelectfield';
import MemberModal from '@COMPONENTS/MemberModal';
import { addDays } from 'date-fns';
import { AiFillCloseCircle } from 'react-icons/ai';
import { Listbox, Menu, Popover, Transition } from '@headlessui/react';
import { IoCalendarSharp, IoChevronDown, IoChevronDownCircleOutline } from 'react-icons/io5';
import { ChevronDown } from 'react-feather';
import { ClientReportTask } from '../api/get';
import { VscCalendar } from 'react-icons/vsc';
import { Tooltip } from '@COMPONENTS/MaterialTailwind';
export const useIndexController = ({ stopLoading, startLoading }: Record<string, any>) => {
    const router = useRouter();
    const [taskTableList, setTaskTableList] = useState<any>(null);
    const [taskDetails, setTaskDetails] = useState<any>(null);
    const [taskList, setTaskList] = useState<any>(null);
    const [openDeleteModel, setOpenDeleteModel] = useState<any>(false);
    const [deleteMessage, setDeleteMessage] = useState<any>('');
    const [deleteTaskId, setDeleteTaskId] = useState<any>('');
    const [deleteSubTaskId, setDeleteSubTaskId] = useState<any>('');
    const [users, setUsers] = useState<any>([]);
    const [expandedRows, setExpandedRows] = useState<any>([]);
    const [expandState, setExpandState] = useState<any>({});
    const [taskCount, setTaskCount] = useState<any>(0);
    const [projectList, setProjectList] = useState<any>(null);
    const [projectid, setProjectId] = useState<any>(
        [ { text:"All" , value: "all"},
        {text: "Independant task", value: "standAlonetask"},]
    );
    const [openDeleteAllModel, setOpenDeleteAllModel] = useState<any>(false);
    const [openDeleteSubtaskModel, setOpenDeleteSubtaskModel] = useState<any>(false);
    const [taskTypeDetails, setTaskTypeDetails] = useState<any>(null);
    const [stageList, setStageList] = useState<any>(null);
    const [categoryList, setCategoryList] = useState<any>(null);
    const [groupList, setGroupList] = useState<any>(null);
    const [statusDetails, setStatusDetails] = useState<any>([]);
    const [permission, setPermission] = useState<any>(null);
    const [roleList, setRoleList] = useState<any>(null);
    const [type, setType] = useState<any>(null);
    const [filterData, setFilterData] = useState<any>({});
    const [sortTable, setSortTable] = useState<any>({
        skip: 0,
        limit: 10,
        pageNo: 1,
    });
    const [selectedCheckboxes, setSelectedCheckboxes] = useState<any>({});
    const [selectedProject, setSelectedProject] = useState<any>("all")
    const [taskDetailsDownload, setTaskDetailsDownload] = useState<any>(null)
    const[summeryData,setSummeryData]=useState<any>(null)

    const handleGetFilterTask = (condition="") => {
        // event.preventDefault();
        
        filterTaskApi(condition,filterData)
            .then(response => {
                if (response.data.body.status === 'success') {
                    setTaskDetails(response.data?.body.data.resp);
                    setTaskCount(response.data.body.data.totalCount?response.data.body.data.totalCount:0);
                    
                }
            })
            .catch(function (response) {
                stopLoading();
                toast({
                    type: 'error',
                    message: response ? response.data?.body.message : 'Something went wrong, Try again !',
                });
            });
    };
    // Handle Calendar
    const [isModalOpen, setIsModalOpen] = useState<any>(false);
    const [selectedRange, setSelectedRange] = useState<any>([
        {
            startDate: new Date(),
            endDate: new Date(),
            key: 'selection',
        },
    ]);

    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    let[Data,setData]=useState<any>(null)

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setData('One');
    };

    const isButtonDisabled = Data !== 'One';

    const handleDateChange = (ranges) => {
        // Handle date range selection
        setSelectedRange([ranges.selection]);
    };
  
    useEffect(() => {
        handleGetFilterTask("?limit="+sortTable.limit + '&keyword=' + searchKeyword)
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
    const handleDeleteAllTask = () => {
        deleteAllTask()
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    handleGetAllTask();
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
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
        setOpenDeleteAllModel(false);
    };
    const handleEpandRow = (event, taskId) => {
        const currentExpandedRows = expandedRows;
        const isRowExpanded = currentExpandedRows.includes(taskId);
        let obj = {};
        isRowExpanded ? (obj[taskId] = false) : (obj[taskId] = true);
        setExpandState(obj);
        const newExpandedRows = isRowExpanded ? currentExpandedRows.filter(id => id !== taskId) : currentExpandedRows.concat(taskId);
        setExpandedRows(newExpandedRows);
    };

    const handleGetAllStatus = () => {
        getAllStatus().then(response => {
            if (response.data?.body.status === 'success') {
                setStatusDetails(response.data?.body.data.data);
            }
        });
    };
    
    useEffect(() => {
        handleGetAllStatus();
        getAllProject(`?limit=${process.env.TOTAL_USERS}&orderBy=createdAt`).then(response => {
            if (response.data?.body.status === 'success') {
                var projectList = response.data?.body.data.project.map(function (project) {
                    return {
                        text: project.projectName,
                        value: project._id,
                    };
                });
                setProjectList(projectList);
                setProjectId([...projectid, ...projectList])
            }
        });
    }, []);

    const handleGetAllUsers = (condition = '') => {
        getAllUsers(condition).then(response => {
            if (response.data?.body.status === 'success') {
                setUsers(
                    response.data?.body.data.users.map(data => {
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

        handleGetAllTaskType();
        handleGetAllUsers('?limit=' + process.env.TOTAL_USERS + '&invitationStatus=1&suspensionStatus=false');
        handleGetAllGroup();

        handleGetTaskConfig();

        if (Cookies.get('isAdmin') === 'false') {
            handleProfileData();
        }
    }, []);

    useEffect(() => {
        // document.querySelector('body').classList.add('bodyBg');
    }, [taskTableList]);

    const handleGetAllTask = (condition = '') => {
        // setSortTable({
        //     limit:10,
        //     skip:10,
        //     pageNo: 1
        // })
        if(selectedProject === "all"){
            getAllTask(condition).then(response => {
                if (response.data?.body.status === 'success') {
                    setTaskCount(response.data?.body.data.taskCount);
                    setTaskDetails(response.data?.body?.data?.tasks);
                }
            });
        }else
            if(selectedProject === "standAlonetask"){
                condition = condition+'&standAloneTask=true'
                getAllTask(condition).then(response => {
                    if (response.data?.body.status === 'success') {
                        setTaskCount(response.data?.body.data.taskCount);
                        setTaskDetails(response.data?.body?.data?.tasks);
                    }
                });
            }else
            {
                let updatedConditions = `${condition}&projectId=${selectedProject}`;
                getAllTask(updatedConditions).then(response => {
                    if (response.data?.body.status === 'success') {
                        setTaskCount(response.data?.body?.data?.taskCount);
                        setTaskDetails(response.data?.body?.data?.tasks);
                    }
                });
            }
    };

useEffect(() =>{
    getAllTask("?limit=5000").then(response => {
        if (response.data?.body.status === 'success') {
            let taskList = response.data?.body?.data?.tasks.map((d)=>{
              return  { text: d.taskTitle, value: d._id}
            })
            setTaskList(taskList);
        }
    });
},[])
    const handleProfileData = () => {
        fetchProfile().then(response => {
            if (response.data?.body.status === 'success') {
                setPermission(response.data.body.data.permissionConfig);
            }
        });
    };

    const handleGetAllTaskType = () => {
        getAllTaskType().then(response => {
            if (response.data?.body.status === 'success') {
                setTaskTypeDetails(
                    response.data?.body.data.data.map(d => {
                        return { text: d.taskType, value: d.taskType };
                    })
                );
            }
        });
    };
    const handleGetTaskConfig = () => {
        getDefaultConfig().then(response => {
            if (response.data?.body.status === 'success') {
                if (permission?.task.view === true || Cookies.get('isAdmin') === 'true') {

                    setTaskTableList(response.data?.body.data.task);
                  
                } else {
                    // const filteredArray = (response.data?.body.data.task).filter((item) => item.name !== "Status");
                    setTaskTableList(response.data?.body.data.task);

                }
            }
        });
    };
 
    const handleDeleteTaskById = () => {
        deleteTaskByIdApi(deleteTaskId)
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    if(type === "search" || type === "filter"){
                        handleGetFilterTask('?limit=' + sortTable.limit + "&skip=" + sortTable.skip + '&keyword=' + searchKeyword)
                    }else
                    handleGetAllTask('?limit=' + sortTable.limit + "&skip=" + sortTable.skip);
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
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
        setOpenDeleteModel(false);
    };
    const handleDeleteSubTaskById = () => {
        deleteSubTaskById(deleteSubTaskId)
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    if(type === "filter" || type === "search"){
                        handleGetFilterTask('?limit=' + sortTable.limit + "&skip=" + sortTable.skip + '&keyword=' + searchKeyword)
                    }else
                    handleGetAllTask('?limit=' + sortTable.limit + "&skip=" + sortTable.skip);
                    toast({
                        type: 'success',
                        message: result ? result.data.body.message : 'Try again !',
                    });
                    setOpenDeleteSubtaskModel(false);
                } else {
                    toast({
                        type: 'error',
                        message: result ? result.data.body.message : 'Error',
                    });
                }
                setOpenDeleteSubtaskModel(false);
            })
            .catch(function (e) {
                setOpenDeleteSubtaskModel(false);
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
        setOpenDeleteModel(false);
    };
    const handleChangeStatus = (data, taskId) => {
                updateTaskStatus(data, taskId)
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    if(type === "filter" || type === "search"){
                        handleGetFilterTask('?limit=' + sortTable.limit + "&skip=" + sortTable.skip+'&keyword=' + searchKeyword)
                    }else
                    handleGetAllTask('?limit=' + sortTable.limit);
                    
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
    const handleGetUpdatedData = () => {
        if (type === 'filter' || type === 'search') {
          handleGetFilterTask(`?limit=${sortTable.limit}&skip=${sortTable.skip}&keyword=${searchKeyword}`);
        } else {
          handleGetAllTask(`?limit=${sortTable.limit}&skip=${sortTable.skip}`);
        }
      };
      
    const handleChangeSubtaskStatus = (data, _id) => {
                updateSubTaskStatus(data, _id)
            .then(function (result) {
                if (result.data.body.status == 'success') {
                    if(type === "filter" || type === "search"){
                        handleGetFilterTask('?limit=' + sortTable.limit + "&skip=" + sortTable.skip+'&keyword=' + searchKeyword)
                    }else
                    handleGetAllTask('?limit=' + sortTable.limit );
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

    const handleSearchTask = (condition='') => {
        if(searchKeyword == null) return false;
        searchTask(condition).then(response => {
            if (response.data.body.status === 'success') {
                setTaskDetails(response.data.body.data.resp);
                setTaskCount(response.data.body.data.taskCount)
                setType("search")
            } else if (response.data.body.status === 'failed' && searchKeyword !== '') {
                setTaskDetails([]);
            }
        });
    };


    const handleReset = () => {
        setSelectedProject("all")
        for (const item of taskTableList) {
            let data = {
                task: [
                    {
                        name: item.name,
                        value: item.value,
                        sort: 'ASC',
                        isDisabled: item.isDisabled,
                        isVisible: true,
                    },
                ],
            };
            updateScreenConfig(data)
                .then(function (result) {
                    if (result.data && result.data.body.status === 'success') {
                    } else {
                        toast({
                            type: 'error',
                            message: result ? result.data.body.error : 'Try again !',
                        });
                    }
                })
                .catch(function (response) {
                    toast({
                        type: 'error',
                        message: response.data ? response.data.body.error : 'Something went wrong, Try again !',
                    });
                });
        }
        handleGetTaskConfig();
    };
    const checkVisibility = function (type) {
        if (!taskTableList) return false;
                return taskTableList.some(obj => {
            if(obj.value === 'members'){
                obj.value='assignedTo'
            }

            if (obj.value === type) {
                return obj.isVisible;
            }
        });
    };
    const handleSelectCol = data => {
        let item = {
            task: [
                {
                    name: data.name,
                    value: data.value,
                    sort: data.sort,
                    isDisabled: data.isDisabled,
                    isVisible: data.isVisible === false ? true : false,
                },
            ],
        };
        updateScreenConfig(item)
            .then(function (result) {
                if (result.data && result.data.body.status === 'success') {
                    handleGetTaskConfig();
                    // toast({
                    //     type: 'success',
                    //     message: result ? result.data.body.message : 'Try again !',
                    // });
                } else {
                    // toast({
                    //     type: 'error',
                    //     message: result ? result.data.body.error : 'Try again !',
                    // });
                }
            })
            .catch(function (response) {
                toast({
                    type: 'error',
                    message: response.data ? response.data.body.error : 'Something went wrong, Try again !',
                });
            });
    };

    const handleShorting = (sortType, colName, colValue) => {
        setTaskTableList(current =>
            current.map(obj => {
                if (obj.name === colName && obj.sort === 'DESC') {
                    return { ...obj, sort: obj.sort === 'DESC' ? 'ASC' : 'DESC' };
                }
                if (obj.name === colName && obj.sort === 'ASC') {
                    return { ...obj, sort: 'DESC' };
                }
                return obj;
            })
        );
        if(type === "search"){
            if (sortType === 'asc') {
                handleSearchTask('?keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=asc')
            } else {
                handleSearchTask('?keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=desc')
            }
        }else 
        if(type === "filter"){
            if (sortType === 'asc') {
                handleGetFilterTask('?order=' + colValue + '&sort=asc')
            } else {
                handleGetFilterTask('?order=' + colValue + '&sort=desc')
            }
        }else{
            if (sortType === 'asc') {
                handleGetAllTask('?order=' + colValue + '&sort=asc')
            } else {
                handleGetAllTask('?order=' + colValue + '&sort=desc')
            }
        }
        
    };

    const[searchKeyword,setKeyword] = useState<any>('');

    useEffect(() => {
        if(type === "filter" || type === "search"){
            handleGetFilterTask('?limit=' + sortTable.limit + '&keyword=' + searchKeyword)
        }else{
            handleGetAllTask('?limit=' + sortTable.limit);
        }
    }, [sortTable.limit, selectedProject,searchKeyword]);



    const handlePaginationTasks = (condition) => {

        if(type === "filter"){
            handleGetFilterTask(condition + "&keyword=" +searchKeyword)
        }else
        {
            handleGetAllTask(condition);
        }
    };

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
    useEffect(() => {

        handleGetAllRoles();
        handleGetAllStage();
        handleGetAllCategory();

    }, []);
    const GroupFilterData = taskDetailsDownload?.map(item => {
        const { actualHours, attachmentassignedTo, epicLink, progress, projectCode, projectId, remainingHours, standAloneTask, taskCreater, taskDetails, _id, updatedAt, ...rest } = item;
        return rest;
    });


    let FinalDownloadData = GroupFilterData?.map(data => {
        const assignedToField = data?.assignedTo?.map(dataItem => `${dataItem.firstName} ${dataItem.lastName}`).join(', ') || ['Not Assigned'];

        let projectData = {
            'Project': data.projectName ? data.projectName : ' Not Assigned ',
            Task: data.taskTitle,
            'Created By': data?.taskCreator.firstName + ' ' + data?.taskCreator.lastName,
            Priority: data.priority,
            'Created At': formatedDate(data.createdAt),
            'Completed Date':formatedDate(data.completedDate),
            'Reason':data.reason,
            'Due date': formatedDate(data.dueDate),
            'Est.Time': data.estimationTime,
            'Est.Date': formatedDate(data.estimationDate),
            'Assigned to': assignedToField,
            'Task type': data.taskType,
            Category: data.category,
            Status: data.taskStatus,
            Stage: data.stageName,
        };
        if (data.subTasks?.length > 0) {
            let subtaskLines = data.subTasks.map(subtask => {
                const assignedToFieldOne = subtask?.subTaskAssignedTo?.map(dataItem =>  `${dataItem.firstName} ${dataItem.lastName}`).join(', ') || ['Not Assigned'];
                  return {
                    'Task': subtask.subTaskTitle + '     [ Sub Task ] ',
                    'Created By': subtask?.subTaskCreator.firstName + ' ' + subtask?.subTaskCreator.lastName,
                    Priority: subtask.priority,
                    'Created At': formatedDate(subtask.createdAt),
                    'Due date': formatedDate(subtask.dueDate),
                    'Est.Time': subtask.estimationTime,
                    'Est.Date': formatedDate(subtask.estimationDate),
                    'Assigned to': assignedToFieldOne,
                    'Task type': subtask.subTaskType,
                    Category: subtask.subTaskCategory,
                    Status: subtask.subTaskStatus,
                    Stage: subtask.subTaskStageName,
                };
            });

            return [
                {
                    ...projectData,
                },
                ...subtaskLines,
            ];
        }
        return {
            ...projectData,
        };
    }).flat();


    // const bulkAction = [
    //     {
    //         text: 'Import tasks',
    //         value: 1,
    //         onClick: (event, value, data, name) => {},
    //     },
        // {
        //     text: 'Delete all',
        //     value: 2,
        //     onClick: (event, value, data, name) => {
        //         if (taskDetails.length === 0) {
        //             toast({
        //                 type: 'error',
        //                 message: 'Please add data before deleting.',
        //             });
        //         } else {
        //             setOpenDeleteAllModel(!openDeleteAllModel);
        //         }
        //     },
        // },
    // ];
    // const download_data = [
    //     {
    //         text: 'Download CSV file',
    //         value: 'excel',
    //         onClick: () => {
    //             if (taskDetails?.length === 0) {
    //                 toast({
    //                     type: 'error',
    //                     message: 'Please add data before downloading.',
    //                 });
    //             } else {
    //                 downloadFiles('excel', 'Task', FinalDownloadData);
    //             }
    //         },
    //     },
    //     {
    //         text: 'Download PDF file',
    //         value: 'pdf',
    //         onClick: () => {
    //             if (taskDetails?.length === 0) {
    //                 toast({
    //                     type: 'error',
    //                     message: 'Please add data before downloading.',
    //                 });
    //             } else {
    //                 downloadFiles('pdf', 'Task', FinalDownloadData);
    //             }
    //         },
    //     },
    // ];
    const handleGetAllTaskDownload = (condition = '') => {
            ClientReportTask(condition).then(response => {
                if (response.data?.body.status === 'success') {
                    // setTaskCount(response.data?.body.data.taskCount);
                    setTaskDetailsDownload(response.data?.body?.data?.tasks);
                    setSummeryData(response.data?.body?.data)
                }
            });
    };

   

   
    function formatToCustomDate(inputDate) {
        const originalDate = new Date(inputDate);
      
        const year = originalDate.getFullYear();
        const month = originalDate.getMonth() + 1; // Months are 0-based, so we add 1
        const day = originalDate.getDate();
      
        const formattedDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        return formattedDate;
      }

const startDate =formatToCustomDate(selectedRange[0].startDate)
const endDate = formatToCustomDate(selectedRange[0].endDate)
const filteredTaskTableList = taskTableList && taskTableList.filter((d) => d.name !== 'Action');

useEffect(()=>{
    handleGetAllTaskDownload('?limit='+process.env.TOTAL_USERS + '&startDate='+ startDate + '&endDate='+endDate)
},[selectedRange ,taskDetails]);

const handleCheckboxChange = (event) => {
    const { name, checked } = event.target;
    setSelectedCheckboxes((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };

  const selectedKeys = Object.keys(selectedCheckboxes).filter(
    (key) => selectedCheckboxes[key] === true
  );


  const filteredDataTwo =FinalDownloadData && FinalDownloadData.map(item => {
    const filteredObject = {};
    selectedKeys.forEach(key => {
      if (item.hasOwnProperty(key)) {
        filteredObject[key] = item[key];
      }
    });
    return filteredObject;
  });
  

  const assignedToField = summeryData?.ontimeCompletedMembers?.map(dataItem => dataItem).join(', ') || ['Not Assigned'];


const datadownloadTwo = async function (type: string, exportFileName: string, collection: any) {
    try {
        const [{ default: JsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
        var headerNames = Object.keys(collection[0]);
        const tableData = collection.map(item =>
            headerNames.map(key => item[key])
        );
        const fileName = exportFileName + '.pdf';

        // Increase the page size - e.g., A4 size (210mm x 297mm)
        const customA4Dimensions = [360, 360]; // Width x Height in millimeters

        const doc = new JsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: customA4Dimensions // Set the custom page size
        });

        // Set the top margin to add space
        const topMargin = 20; // Adjust the value as needed

        const columnWidths = [40, 60, 80];

        // Define the summary columns and data
        const summaryColumns = [
            {key :'Summary for ' + startDate + ' to ' + endDate},
            { key: "Total Task Count", value: summeryData?.newlyAdded || 0 },
            { key: "Total Pending Tasks", value: summeryData?.pendingTasks || 0 },
            { key: "Exceeded Due Date", value: summeryData?.exceededDueDate || 0 },
            { key: "On Time Completed Members", value: assignedToField },
            { key: "On Time Submitted Tasks", value: summeryData?.onTimeSubmittedTasks || 0 },
        ];

        const bodyData = summaryColumns.map((item, index) => {
            return {
                key: {
                    content: item.key,
                    styles: {
                        fontStyle: 'bold',
                        textColor: index === 0 ? [255, 0, 0] : [0, 0, 0], // Red color for the first key, black for the others
                    },
                },
                value: item.value // Regular style for the value
            };
        });

        autoTable(doc, {
            body: bodyData.map(item => [item.key, item.value]),
            margin: { horizontal: 5 },
            bodyStyles: { valign: 'middle' },
            styles: { fontSize: 7, overflow: 'linebreak' },
            theme: 'grid',
        });

        doc.addPage();

        autoTable(doc, {
            head: [headerNames],
            body: tableData,
            margin: { horizontal: 5 },
            bodyStyles: { valign: 'middle' },
            styles: { fontSize: 7, overflow: 'linebreak' },
            theme: 'grid',
        });

        doc.save(fileName);
        return false;
    } catch (error) {
        toast({
            type: 'error',
            message: 'There is no data to download',
        });
    }
}


const handleSelectAllChange = (event) => {
    const { checked } = event.target;
    const updatedSelectedCheckboxes = {};

    filteredTaskTableList.forEach((d) => {
      updatedSelectedCheckboxes[d.name] = checked;
    });

    setSelectedCheckboxes(updatedSelectedCheckboxes);
  };

  const areAllCheckboxesSelected = Object.values(selectedCheckboxes).every(Boolean);


  const data =[{}]
  const createDownLoadData = () => {
    handleExport().then((url) => {
      const downloadAnchorNode = document.createElement("a");
      downloadAnchorNode.setAttribute("href", url);
      downloadAnchorNode.setAttribute("download", "Task_report.xlsx");
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    });
  };

  const workbook2blob = (workbook, XLSX) => {
    const wopts = {
      bookType: "xlsx",
      type: "binary",
    };

    const wbout = XLSX.write(workbook, (wopts as any));

    // The application/octet-stream MIME type is used for unknown binary files.
    // It preserves the file contents, but requires the receiver to determine file type,
    // for example, from the filename extension.
    const blob = new Blob([s2ab(wbout)], {
      type: "application/octet-stream",
    });

    return blob;
  };

  const s2ab = (s) => {
    // The ArrayBuffer() constructor is used to create ArrayBuffer objects.
    // create an ArrayBuffer with a size in bytes
    const buf = new ArrayBuffer(s.length);


    //create a 8 bit integer array
    const view = new Uint8Array(buf);

    //charCodeAt The charCodeAt() method returns an integer between 0 and 65535 representing the UTF-16 code
    for (let i = 0; i !== s.length; ++i) {
      view[i] = s.charCodeAt(i);
    }

    return buf;
  };

  const handleExport = async () => {
    const [XLSX, { default: XlsxPopulate }] = await Promise.all([
      import('xlsx'),
      import('xlsx-populate/browser/xlsx-populate'),
    ]);
    const title = [{ A: "Summery for " + startDate + ' to ' + endDate }, {}];

    let table1: any[] = [
      {
        A: "",
        B: "Total task count",
        C: "On Time Completed Members",
        D: "On Time Submitted Tasks",
        E: "Pending Tasks",
        F: "Exceeded Due Date",
        // G: "Result Status",
      },
    ];

    let table2 = [
      {
        A: "",
        B: "Project",
        C: "Task",
        D: "Created By",
        E: "Created At",
        F: "Priority",
        G :'Assigned To',
        H: "Due date",
        I: "Completed Date ",
        J:"Est.Date",
        K:'Est.Time',
        L :"Reason",
        M:'Stage',
        N:'Status',
        O:'Task type'


      },
    ];

    data.forEach((row) => {
    //   const studentDetails = row.STUDENT_DETAILS;
    //   const marksDetails = row.MARKS;

      table1.push({
        A: '' ,
        B: summeryData?.newlyAdded,
        C:assignedToField ?? '-',
        D:summeryData?.onTimeSubmittedTasks, 
        E:summeryData?.pendingTasks , 
        F:summeryData?.exceededDueDate ?? 0, 
        // F:summeryData.pendingTasks , 
        // G:summeryData.pendingTasks ,
      });

      filteredDataTwo.map(data=>{
        table2.push({
            A: '',
            B:data?.Project ?? 'N/A',
            C:data?.Task ?? 'N/A',
            D: data['Created By'] ?? 'N/A',
            E: data['Created At'] ?? 'N/A',
            F: data?.Priority ?? 'N/A',
            G:data['Assigned to'] ?? 'N/A',
            H:formatedDate(data['Due date']) ?? 'N/A',
            I: data['Completed Date'] ?? 'N/A',
            J: data['Est.Date'] ?? 'N/A',
            K: data['Est.Time'] ?? 'N/A',
            L: data?.Reason ?? 'N/A',
            M: data?.Stage ?? 'N/A',
            N: data?.Status ?? 'N/A',
            O: data['Task type'] ?? 'N/A',
        })
       
      });
    });

    table1 = [{ A: "Summery" }]
      .concat(table1)
      .concat(["" as any])
      .concat([{ A: "Project and Task Details" }])
      .concat(table2);

    const finalData = [...title, ...table1];


    //create a new workbook
    const wb = XLSX.utils.book_new();

    const sheet = XLSX.utils.json_to_sheet(finalData, {
      skipHeader: true,
    });

    XLSX.utils.book_append_sheet(wb, sheet, "Task_report");

    // binary large object
    // Since blobs can store binary data, they can be used to store images or other multimedia files.

    const workbookBlob = workbook2blob(wb, XLSX);

    var headerIndexes = [];
    finalData.forEach((data, index) =>
      data["A"] === "" ? headerIndexes.push(index) : null
    );

    const totalRecords = data.length;

    const dataInfo = {
      titleCell: "A2",
      titleRange: "A1:H2",
      tbodyRange: `A3:H${finalData.length}`,
      theadRange:
        headerIndexes?.length >= 1
          ? `A${headerIndexes[0] + 1}:G${headerIndexes[0] + 1}`
          : null,
      theadRange1:
        headerIndexes?.length >= 2
          ? `A${headerIndexes[1] + 1}:H${headerIndexes[1] + 1}`
          : null,
          theadRange2:
        headerIndexes?.length >= 2
          ? `A${headerIndexes[2] + 1}:O${headerIndexes[2] + 1}`
          : null,
      tFirstColumnRange:
        headerIndexes?.length >= 1
          ? `A${headerIndexes[0] + 1}:A${totalRecords + headerIndexes[0] + 1}`
          : null,
      tLastColumnRange:
        headerIndexes?.length >= 1
          ? `G${headerIndexes[0] + 1}:G${totalRecords + headerIndexes[0] + 1}`
          : null,

      tFirstColumnRange1:
        headerIndexes?.length >= 1
          ? `A${headerIndexes[1] + 1}:A${totalRecords + headerIndexes[1] + 1}`
          : null,
      tLastColumnRange1:
        headerIndexes?.length >= 1
          ? `N${headerIndexes[0] + 1}:N${totalRecords + headerIndexes[1] + 1}`
          : null,
    };

    return addStyle(workbookBlob, dataInfo, XlsxPopulate);
  };

  const addStyle = (workbookBlob, dataInfo, XlsxPopulate) => {
    return XlsxPopulate.fromDataAsync(workbookBlob).then((workbook) => {
      workbook.sheets().forEach((sheet) => {
        sheet.usedRange().style({
          fontFamily: "Arial",
          verticalAlignment: "center",
        });

        sheet.column("A").width(45);
        sheet.column("B").width(15);
        sheet.column("C").width(45);
        sheet.column("D").width(45);
        sheet.column("E").width(45);
        sheet.column("F").width(15);
        sheet.column("G").width(45);
        sheet.column("H").width(15);
        sheet.column("I").width(15);
        sheet.column("J").width(15);
        sheet.column("K").width(15);
        sheet.column("L").width(15);
        sheet.column("M").width(15);
        sheet.column("N").width(45);
      

        sheet.range(dataInfo.titleRange).merged(true).style({
          bold: true,
          horizontalAlignment: "center",
          verticalAlignment: "center",
        });

        if (dataInfo.tbodyRange) {
          sheet.range(dataInfo.tbodyRange).style({
            horizontalAlignment: "left",
          });
        }

        sheet.range(dataInfo.theadRange).style({
          fill: "FFFD04",
          bold: true,
          horizontalAlignment: "center",
        });

        if (dataInfo.theadRange1) {
          sheet.range(dataInfo.theadRange1).style({
            fill: "808080",
            bold: true,
            horizontalAlignment: "center",
            fontColor: "ffffff",
          });
        }
        if (dataInfo.theadRange2) {
            sheet.range(dataInfo.theadRange2).style({
              fill: "808080",
              bold: true,
              horizontalAlignment: "center",
              fontColor: "ffffff",
            });
          }

        if (dataInfo.tFirstColumnRange) {
          sheet.range(dataInfo.tFirstColumnRange).style({
            bold: true,
          });
        }

        if (dataInfo.tLastColumnRange) {
          sheet.range(dataInfo.tLastColumnRange).style({
            bold: true,
          });
        }

        if (dataInfo.tFirstColumnRange1) {
          sheet.range(dataInfo.tFirstColumnRange1).style({
            bold: true,
          });
        }

        if (dataInfo.tLastColumnRange1) {
          sheet.range(dataInfo.tLastColumnRange1).style({
            bold: true,
          });
        }
      });

      return workbook
        .outputAsync()
        .then((workbookBlob) => URL.createObjectURL(workbookBlob));
    });
}

      
return { router, taskTableList, setTaskTableList, taskDetails, setTaskDetails, taskList, setTaskList, openDeleteModel, setOpenDeleteModel, deleteMessage, setDeleteMessage, deleteTaskId, setDeleteTaskId, deleteSubTaskId, setDeleteSubTaskId, users, setUsers, expandedRows, setExpandedRows, expandState, setExpandState, taskCount, setTaskCount, projectList, setProjectList, projectid, setProjectId, openDeleteAllModel, setOpenDeleteAllModel, openDeleteSubtaskModel, setOpenDeleteSubtaskModel, taskTypeDetails, setTaskTypeDetails, stageList, setStageList, categoryList, setCategoryList, groupList, setGroupList, statusDetails, setStatusDetails, permission, setPermission, roleList, setRoleList, type, setType, filterData, setFilterData, sortTable, setSortTable, selectedCheckboxes, setSelectedCheckboxes, selectedProject, setSelectedProject, taskDetailsDownload, setTaskDetailsDownload, summeryData, setSummeryData, handleGetFilterTask, isModalOpen, setIsModalOpen, selectedRange, setSelectedRange, handleOpenModal, Data, setData, handleCloseModal, isButtonDisabled, handleDateChange, handleFiterData, handleDeleteAllTask, handleEpandRow, handleGetAllStatus, handleGetAllUsers, handleGetAllGroup, handleGetAllTask, handleProfileData, handleGetAllTaskType, handleGetTaskConfig, handleDeleteTaskById, handleDeleteSubTaskById, handleChangeStatus, handleGetUpdatedData, handleChangeSubtaskStatus, handleSearchTask, handleReset, checkVisibility, handleSelectCol, handleShorting, searchKeyword, setKeyword, handlePaginationTasks, handleGetAllRoles, handleGetAllStage, handleGetAllCategory, GroupFilterData, FinalDownloadData, handleGetAllTaskDownload, formatToCustomDate, startDate, endDate, filteredTaskTableList, handleCheckboxChange, selectedKeys, filteredDataTwo, assignedToField, datadownloadTwo, handleSelectAllChange, areAllCheckboxesSelected, data, createDownLoadData, workbook2blob, s2ab, handleExport, addStyle };
};
