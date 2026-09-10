import { BiChevronDown } from "react-icons/bi";
/* eslint-disable @next/next/no-img-element */
import { stripHtml } from 'string-strip-html';
import React, { useEffect, useState,Fragment } from 'react';
import Image from 'next/image';
import Modal from 'react-modal';
import 'react-date-range/dist/styles.css'; // main css file
import 'react-date-range/dist/theme/default.css'; // theme css file
import { DateRangePicker } from 'react-date-range';
import { AiOutlineDelete } from '@react-icons/all-files/ai/AiOutlineDelete';
import { BsThreeDotsVertical } from '@react-icons/all-files/bs/BsThreeDotsVertical';
import DeleteConformation from '../../../../components/DeleteConformation';
import DropDown from '../../../../components/DropDown';
import { filterManager, filterMembers, filterOwner, formatedDate } from '../../../../helper/function';
import toast from '../../../../components/Toster/index';
import CreateOrEditProjectModel from './createOrEditProjectModel';
import { deleteAllProject, deleteProjectById } from '../api/delete';
import ToolTip from '../../../../components/ToolTip';
import { getAllProject, getDefaultConfig, searchProject } from '../api/get';
import TinnySpinner from '../../../../components/TinnySpinner';
import { download_data } from '../../../../helper/exportData';
import Filter from './filter';
import EditTableCol from '../../../../components/EditTableCol';
import { BsDownload, BsFiletypeCsv, BsFiletypePdf } from 'react-icons/bs';
import { getAllRoles, getAllUsers, getClientComapny, getClientDetails } from '../../members/api/get';
import SearchInput from '../../../../components/SearchInput';
import { FaArrowDown, FaArrowUp } from 'react-icons/fa';
import { AVTAR_URL, USER_AVTAR_URL } from '../../../../helper/avtar';
import NewToolTip from '../../../../components/NewToolTip';
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from 'react-icons/md';
import router from 'next/router';
import Cookies from 'js-cookie';
import { filterProjectApi } from '../api/post';
import { getAllGroups } from '../../groups/api/get';
import { fetchProfile } from '@WORKFORCE_MODULES/admin/api/get';
import NoSsr from '@COMPONENTS/NoSsr';
import { downloadFiles } from '@HELPER/download';
import { updateScreenConfig } from '../api/put';
import DropDownWithTick from '../../../../components/DropDownWithTick';
// import MemberModal from '../../../../components/MemberModal';
import { updateProjectStatus } from '../api/put';
import NoAccessCard from '@COMPONENTS/NoAccessCard';
import MemberModal from '@COMPONENTS/MemberModal';
import { VscCalendar } from 'react-icons/vsc';
import { ClientReport } from '../api/get';
import { AiFillCloseCircle } from 'react-icons/ai';
import { Popover, Transition } from '@headlessui/react';
import { IoChevronDownCircleOutline } from 'react-icons/io5';
import { Tooltip } from '@COMPONENTS/MaterialTailwind';
// height import removed — was unused and caused build errors with amcharts4 ESM
import { handleUserClick } from "../../../../helper/function";
import { FloatingOnlySelectfield } from "@COMPONENTS/FloatingOnlySelectfield";
import { ChevronDown } from 'react-feather';

export const useIndexController = ({ stopLoading, startLoading }: Record<string, any>) => {
    const [projectTableList, setProjectTableList] = useState<any>(null);
    const [sortTable, setSortTable] = useState<any>({
        skip: 0,
        limit: 10,
        pageNo: 1,
    });
    const [checkBoxData, setCheckBoxData] = useState<any>([]);
    const [dropHeight, setDropHeight] = useState<any>(false)

    const [selectedCheckboxes, setSelectedCheckboxes] = useState<any>({});
    const [selectedProjectCheckboxes, setSelectedProjectCheckboxes] = useState<any>({});
    const [projectDetailsDownload, setProjectDetailsDownload] = useState<any>(null);
    const [projectDetails, setProjectDetails] = useState<any>(null);
    const [projectCount, setProjectCount] = useState<any>(0);
    const [openDeleteModel, setOpenDeleteModel] = useState<any>(false);
    const [openDeleteAllModel, setOpenDeleteAllModel] = useState<any>(false);
    const [deleteMessage, setDeleteMessage] = useState<any>('');
    const [deleteProjectId, setDeleteProjectId] = useState<any>('');
    const [users, setUsers] = useState<any>([]);
    const [groupList, setGroupList] = useState<any>(null);
    const [permission, setPermission] = useState<any>(null);
    const [statusList, setStatusList] = useState<any>(null);
    const [clientDownload, setClientDownlaod] = useState<any>(null);
    const [clientDetails, setClientDetails] = useState<any>(null)
    const [clientDetailsOne, setclientDetailsOne] = useState<any>(null)
    const [isModalOpen, setIsModalOpen] = useState<any>(false);
    const [type, setType] = useState<any>(null)
    const [searchKeyword, setSearchKeyword] = useState<any>(null);
    const [roleList, setRoleList] = useState<any>(null);

    const [projectCode, setProjectCode] = useState<any>(false);
    const [projectName, setProjectName] = useState<any>(false);

    // const handleOpenModal = () => {
    //     setIsModalOpen(true);
    // };

    // const handleCloseModal = () => {
    //     setIsModalOpen(false);
    // };

    // Date Picker
    const [isModalOpenDate, setIsModalOpenDate] = useState<any>(false);
    const [selectedRange, setSelectedRange] = useState<any>([
        {
            startDate: new Date(),
            endDate: new Date(),
            key: 'selection',
        },
    ]);

    const handleOpenModal = () => {
        setIsModalOpenDate(true);
    };

    const handleCloseModal = () => {
        setIsModalOpenDate(false);
    };

    const handleDateChange = (ranges) => {
        // Handle date range selection
        setSelectedRange([ranges.selection]);
    };

    const handleGetAllRoles = () => {
        getAllRoles(`limit=${process.env.TOTAL_USERS}`).then((response) => {
            if (response.data.body.status === "success") {
                setRoleList(
                    response.data.body.data.totalRolesData.map((data) => {
                        return { text: data.roles, value: data.roles };
                    })
                );
            }
        });
    };
    useEffect(() => {
        handleGetAllRoles();
    }, []);


    const checkVisibility = function (type) {
        if (!projectTableList) return false;
        return projectTableList.some(obj => {
            if(obj.value === "userAssigned"){
                obj.value='members'
            }
            if (obj.value === type) {
                return obj.isVisible;
            }
        });
    };
    const handleSelectCol = data => {
        const item = {
            project: [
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
                    handleGetProjectConfig();
                    // toast({
                    //     type: 'success',
                    //     message: result ? result.data.body.message : 'Try again !',
                    // });
                } else {
                    // toast({
                    //     type: 'error',
                    //     message: result ? result.data.body.error : 'Try again !',
                    // });
                    handleGetProjectConfig();
                }
            })
            .catch(function (response) {
                toast({
                    type: 'error',
                    message: response.data ? response.data.body.error : 'Something went wrong, Try again !',
                });
            });
    };

    const handleReset = () => {
        setSearchKeyword('')
        for (const item of projectTableList) {
            let data = {
                project: [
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
        handleGetProjectConfig();
    };

    const handleGetProjectConfig = () => {
        getDefaultConfig().then(response => {
            if (response.data?.body.status === 'success') {
                setProjectTableList(response.data?.body.data.project);
                console.log(response.data?.body.data.project);
                
            }
        });
    };
    const handleGetAllUsers = (condition = '') => {
        getAllUsers(condition).then(response => {
            if (response.data.body.status === 'success') {
                setUsers(
                    response.data.body?.data?.users?.map(data => {
                        return { id: data._id, role: data.role, key: data.firstName + ' ' + data.lastName, value: data };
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
    const handleGetAllComapnyClient = (condition = '') => {
        getClientComapny(condition).then(response => {
            if (response.data.body.status === "success") {
                let clientList = response?.data.body.data.clientDetail.map((d) => {
                    return { text: d.clientCompany, value: d.clientCompany, company: d }
                })
                setClientDetails(clientList);
            }
        })
    }
    useEffect(() => {
        handleGetAllComapnyClient('?limit=' + process.env.TOTAL_USERS);
        handleGetAllProject();
        handleGetAllUsers('?limit=' + process.env.TOTAL_USERS + '&invitationStatus=1'+'&suspensionStatus=false');
        handleGetAllGroup();

        if (Cookies.get('isAdmin') === 'false') {
            handleProfileData();
        }
        handleGetProjectConfig();
    }, []);

    useEffect(() => {
        // document.querySelector('body').classList.add('bodyBg');
    }, [projectTableList]);

    const handleProfileData = () => {
        fetchProfile().then(response => {
            if (response.data?.body.status === 'success') {
                setPermission(response.data.body.data.permissionConfig.project);
            }
        });
    };

    const handleGetAllProject = (condition = '') => {
        getAllProject(condition).then(response => {
            if (response.data?.body.status === 'success') {
                setProjectCount(response.data?.body.data.projectCount);
                setProjectDetails(response.data?.body.data.project);

                if (response.data?.body.status === 'success') {
                    var projectCode = response.data?.body.data.project.map(function (project) {
                        return {
                            text: project.projectCode,
                            value: project.projectCode,
                        };
                    });
                    setProjectCode(projectCode);
                    var projectName = response.data?.body.data.project.map(function (project) {
                        return {
                            text: project.projectName,
                            value: project.projectName,
                        };
                    });
                    setProjectName(projectName);
                }
            }
        });
    };
    const handleSearchProject = (condition = '') => {
        searchProject(condition).then(response => {
            if (response.data.body.status === 'success') {
                setProjectCount(response.data?.body.data.projectCount);
                setProjectDetails(response.data?.body.data.project);
            }
        });
    };
    useEffect(() => {
        if(searchKeyword!==null){
        handleSearchProject('?keyword=' + searchKeyword + '&limit=' + sortTable.limit);
        }
    }, [searchKeyword])

    const handlePaginationProject = condition => {
        // if (type === "search") {
        //     handleSearchProject(condition + '&keyword=' + searchKeyword);
        // } else if (type === "filter") {
        //     handleGetFilterProject(condition)
        // } else {
        //     handleGetAllProject(condition)
        // }



        if (type === "search") {
            if (sortType === 'asc') {
                handleSearchProject(condition +'&keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=asc')
            } else {
                handleSearchProject(condition+'&keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=desc')
            }
        } else if (type === "filter") {
            if (sortType === 'asc') {
                handleGetFilterProject(condition+'&orderBy=' + colValue + '&sort=asc')
            } else {
                handleGetFilterProject(condition+'&orderBy=' + colValue + '&sort=desc')
            }
        } else {
            if (sortType === 'asc') {
                handleGetAllProject(condition+'&orderBy=' + colValue + '&sort=asc')
            } else {
                handleGetAllProject(condition+'&orderBy=' + colValue + '&sort=desc')
            }
        }
    };
    const handleDeleteProjectById = () => {
        deleteProjectById(deleteProjectId)
            .then(function (result) {
                stopLoading();
                if (result.data.body.status == 'success') {
                    toast({
                        type: 'success',
                        message: result ? result.data.body.message : 'Try again !',
                    });
                    if(type === "search"){
                        handleSearchProject('?keyword=' + searchKeyword +'&limit=' + sortTable.limit + "&skip=" + sortTable.skip);
                    }else
                        if(type === "filter"){
                            handleGetFilterProject('?limit=' + sortTable.limit + "&skip=" + sortTable.skip)
                        }else
                            handleGetAllProject('?limit=' + sortTable.limit + "&skip=" + sortTable.skip);                } else {
                    toast({
                        type: 'error',
                        message: result ? result.data.body.message : 'Error',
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
        setOpenDeleteModel(false);
    };
    const [colValue,setcolValue]=useState<any>('');
    const [sortType,setsortType] = useState<any>('asc');
    const handleShorting = (sortType: string, colName: any, colValue: string) => {
        setProjectTableList((current: any[]) =>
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
        setcolValue(colValue);
        setsortType(sortType);
        // if (type === "search") {
        //     if (sortType === 'asc') {
        //         handleSearchProject('?keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=asc')
        //     } else {
        //         handleSearchProject('?keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=desc')
        //     }
        // } else if (type === "filter") {
        //     if (sortType === 'asc') {
        //         handleGetFilterProject('?orderBy=' + colValue + '&sort=asc')
        //     } else {
        //         handleGetFilterProject('?orderBy=' + colValue + '&sort=desc')
        //     }
        // } else {
        //     if (sortType === 'asc') {
        //         handleGetAllProject('?orderBy=' + colValue + '&sort=asc')
        //     } else {
        //         handleGetAllProject('?orderBy=' + colValue + '&sort=desc')
        //     }

        // }

    };
    const handleCheckData = (id: any) => {
        projectDetails &&
            projectDetails.some(({ project }) => {
                if (project._id === id) {
                    return true;
                }
                return false;
            });
    };
    const handleCheckbox = (event: { preventDefault: () => void; target: { value: string; checked: any } }) => {
        event.preventDefault();
        if (event.target.value === 'all') {
            var allIds = projectDetails.map(function ({ project }) {
                return project._id;
            });
        }
        var checkList = [...checkBoxData];
        let updatedList = [];
        if (event.target.checked) {
            updatedList = [...checkList, event.target.value];
        } else {
            updatedList.splice(checkList.indexOf(event.target.value), 1);
        }
        setCheckBoxData(updatedList);
    };

    const propertiesToKeep = [
        'projectName',
        'projectCode',
        'description',
        'startDate',
        'endDate',
        'actualBudget',
        'plannedBudget',
        'taskCount',
        'userAssigned',
        'progress',
        'clientCompany',
        'clientName',
        'currencyType',
        'reason',

    ]; // Add the properties you want to keep here
    const GroupFilterData = projectDetailsDownload?.map(item => {
        const filteredItem = {};
        propertiesToKeep.forEach(property => {
            if (item.hasOwnProperty(property)) {
                filteredItem[property] = item[property];
            }
        });
        return filteredItem;
    });

    let FinalDownloadData = GroupFilterData?.map(data => {
        let managers = data.userAssigned
            ?.filter(function ({ role }) {
                return role === 'manager';
            })
            .map(data => data.firstName + ' ' + data.lastName)
            .join(', ');

        if (!managers) {
            managers = 'Not Assigned';
        }
        let owners = data.userAssigned
            ?.filter(function ({ role }) {
                return role === 'owner';
            })
            .map(data => data.firstName + ' ' + data.lastName)
            .join(', ');

        if (!owners) {
            owners = 'Not Assigned';
        }
        let members = data.userAssigned
            ?.filter(function ({ role }) {
                return role === 'member';
            })
            .map(data => data.firstName + ' ' + data.lastName)
            .join(', ');

                    if (!members) {
            members = 'Not Assigned';
        }

        const maxDescriptionLength = 25;
        const descriptionText = data.description;
        const descriptionChunks = [];
        for (let i = 0; i < descriptionText?.length; i += maxDescriptionLength) {
            descriptionChunks.push(descriptionText?.substring(i, i + maxDescriptionLength));
        }
        const formattedDescription = descriptionChunks.join('\n');
        filterMembers(data.userAssigned)?.filter(function ({ role }) {
            return role === 'member';
        }).length == 0 && <>Not Assigned</>;

        function stripHtml(inputString) {
            // HTML tag pattern to match
            const htmlPattern = /<[^>]*>/g;

            // Remove HTML tags using the pattern
            return inputString.replace(htmlPattern, '');
        }


        function removeEmojis(inputString) {
            const emojiPattern = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2B50}\u{2B06}\u{2934}\u{2935}\u{25AA}\u{25AB}\u{25FE}\u{25FD}\u{25FB}\u{25FC}\u{25B6}\u{25C0}\u{1F004}\u{1F0CF}\u{1F18E}\u{1F191}-\u{1F19A}\u{2B05}\u{2B06}\u{2B07}\u{2B50}\u{2B55}\u{2934}\u{2935}\u{2B05}\u{2B06}\u{2B07}\u{2B50}\u{2B55}\u{3030}\u{303D}\u{3297}\u{3299}]/gu;
            return inputString.replace(emojiPattern, '');
        }
        const descriptionString = String(data.description);

        const sanitizedDescription = stripHtml(descriptionString);

        const finalDescription = removeEmojis(sanitizedDescription);

        const displayText = finalDescription !== null ? finalDescription : '--';
        return {
            'Project Name': data.projectName,
            'Project Code': data.projectCode,
            Description:displayText ,
            'Start Date': formatedDate(data.startDate),
            'End Date': formatedDate(data.endDate),
            Owner: owners,
            ' Manager ': managers,
            'Actual Budget':data.currencyType +' '+ data.actualBudget,
            'Planned Budget':data.currencyType +' '+ data.plannedBudget,
            'Tasks ': data?.taskCount ?? '0',
            'Assign Members': members,
            Progress: data.progress + '%',
            'Client Company': Array.isArray(data.clientCompany) && data.clientCompany.length > 0 ? data.clientCompany.map(company => company.key).join(', '): 'Not Assigned',
            'Client Name':Array.isArray(data.clientCompany) && data.clientCompany.length > 0 ? data?.clientCompany.filter(item => !item.key).map(company => company?.clientName).join(','): 'Not Assigned',
            "Reason":data.reason ? data.reason : '   ---' ,
        };
    });
  

    const download_data = [
        {
            text: 'Download CSV file',
            value: 'excel',
            onClick: () => {
                if (projectDetails.length === 0) {
                    toast({
                        type: 'error',
                        message: 'Please add data before downloading.',
                    });
                } else {
                    downloadFiles('excel', 'Projects',FinalDownloadData );
                }
            },
        },
        {
            text: 'Download PDF file',
            value: 'pdf',
            onClick: () => {
                if (projectDetails.length === 0) {
                    toast({
                        type: 'error',
                        message: 'Please add data before downloading.',
                    });
                } else {
                    downloadFiles('pdf', 'Projects', FinalDownloadData);
                }
            },
        },
    ];

    const handleDeleteAllProject = () => {
        startLoading();
        deleteAllProject()
            .then(function (result) {
                stopLoading();
                if (result.data.body.status == 'success') {
                    handleGetAllProject();
                    setSortTable({
                        skip: 0,
                        limit: 10,
                        pageNo: 1,
                    })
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
                stopLoading();
            })
            .catch(function (e) {
                stopLoading();
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.body.message : 'Something went wrong, Try again !',
                });
            });
        setOpenDeleteAllModel(false);
    };
    const [filterData, setFilterData] = useState<any>(null);

    const handleFiterData = (data) => {
        setFilterData(data);
        setSortTable({
            skip: 0,
            limit: 10,
            pageNo: 1,
        });
    }
    const handleGetFilterProject = (condition = "") => {
        // event.preventDefault();
        if (!filterData) return false;
        const filteredData = {
            ...filterData,
            user: filterData.user.map(d => {
                return { id: d._id };
            }),
            manager: filterData.manager.map(d => {
                return { id: d._id };
            }),
            sponsor: filterData.sponsor.map(d => {
                return { id: d._id };
            }),
            owner: filterData.owner.map(d => {
                return { id: d._id };
            }),
        };
        filterProjectApi(condition, filteredData)
            .then(response => {
                if (response.data.body.status === 'success') {
                    setProjectDetails(response.data?.body.data.project);
                    setProjectCount(response.data?.body.data.projectCount);
                    setType("filter")
                } else {
                    //message
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Try again !',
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
    };
    useEffect(() => {
        // if (type === "search") {
        //     handleSearchProject('?limit=' + sortTable.limit)
        // } else
        //     if (type === "filter") {
        //         handleGetFilterProject('?limit=' + sortTable.limit)
        //     } else{
        //         handleGetAllProject('?limit=' + sortTable.limit);
        //     }



        if (type === "search") {
            if (sortType === 'asc') {
                handleSearchProject('?keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=asc&limit=' + sortTable.limit)
            } else {
                handleSearchProject('?keyword=' + searchKeyword + '&orderBy=' + colValue + '&sort=desc&limit=' + sortTable.limit)
            }
        } else if (type === "filter") {
            if (sortType === 'asc') {
                handleGetFilterProject('?orderBy=' + colValue + '&sort=asc&limit=' + sortTable.limit)
            } else {
                handleGetFilterProject('?orderBy=' + colValue + '&sort=desc&limit=' + sortTable.limit)
            }
        } else {
            if (sortType === 'asc') {
                handleGetAllProject('?orderBy=' + colValue + '&sort=asc&limit=' + sortTable.limit)
            } else {
                handleGetAllProject('?orderBy=' + colValue + '&sort=desc&limit=' + sortTable.limit)
            }
        }





    }, [sortTable.limit,colValue,sortType]);

    useEffect(() => {
        handleGetFilterProject("?limit=10")
    }, [filterData]);

    const bulkAction = [
        {
            text: 'Delete all',
            value: 2,
            onClick: (event, value, data, name) => {
                if (projectDetails.length === 0) {
                    toast({
                        type: 'error',
                        message: 'Please add data before deleting.',
                    });
                } else {
                    setOpenDeleteAllModel(!openDeleteAllModel);
                }
            },
        },
    ];
    const statusDetails = [
        { name: 'Todo', text: 'Todo', value: 'Todo' },
        { name: 'Done', text: 'Todo', value: 'Done' },
        { name: 'Inprogress', text: 'Inprogress', value: 'Inprogress' },
        { name: 'Pending', text: 'Pending', value: 'Pending' },
        { name: 'Review', text: 'Review', value: 'Review' },
    ];
    const handleAssignRole = (e, id, selectedData) => {
        {Cookies.get('isAdmin') === 'true' || permission && permission?.edit === true ?
                updateProjectStatus({ status: e.value }, selectedData._id)
                    .then(response => {
                        if (response.data?.body.status === 'success') {
                            if(type === "search"){
                                handleSearchProject('?keyword=' + searchKeyword +'&limit=' + sortTable.limit + "&skip=" + sortTable.skip);
                            }else
                                if(type === "filter"){
                                    handleGetFilterProject('?limit=' + sortTable.limit + "&skip=" + sortTable.skip)
                                }else
                                    handleGetAllProject('?limit=' + sortTable.limit + "&skip=" + sortTable.skip);
                            toast({
                                type: 'success',
                                message: response.data.body.message,
                            });
                        } else {
                            toast({
                                type: 'error',
                                message: response.data?.body.message,
                            });
                        }
                    }): toast({
                        type: 'error',
                        message: `You don't have the Permission to Change the Status`,
                    })

        }
    };

    function makeHttpLinksClickable(description, maxURLLength = 20) {
        const urlRegex = /(https?:\/\/[^\s/$.?#].[^\s]*)/gi;
        const convertedDescription = description?.replace(urlRegex, url => {
            let truncatedURL = url;
            if (url.length > maxURLLength) {
                truncatedURL = url.substring(0, maxURLLength) + '...';
                const nextCharIndex = maxURLLength + 3;
                if (nextCharIndex < url.length && url.charAt(nextCharIndex) !== ' ') {
                    truncatedURL += ' ';
                }
            }
            return `<a href="${url}" target="_blank" style="color: blue">${truncatedURL}</a>`;
        });

        return convertedDescription;
    }

    const [customisedProjectList , setCustomisedProjectList]=useState<any>(null)
    const handleGetAllProjectDownload = (condition = '?limit=' + process.env.TOTAL_USERS) => {
        getAllProject(condition).then(response => {
            if (response.data?.body.status === 'success') {
                setProjectDetailsDownload(response.data?.body.data.project);
                let customisedProjectList = response.data?.body.data.project.map(item => {
                    return {
                        name: item.projectName,
                        text: item.projectName,
                        value: item._id,
                    };
                });
                setCustomisedProjectList(customisedProjectList);
            }
        });
    };
    useEffect(() => {
        handleGetAllProjectDownload('?limit=' + process.env.TOTAL_USERS);
    }, []);

    const [companyDetails ,setCompanyDetails] =useState<any>(null);

    const [companyListOne ,setCompanyList]=useState<any>(null);
    const [selectedCompnay ,setSelectedCompnay]=useState<any>(null);
    const [compnayName ,setCompnayName]=useState<any>(null);
    const [companyId ,setCompanyId]=useState<any>(null);
    const handleGetAllComapny = (condition = '') =>{
        getClientDetails(condition).then(response =>{
            if(response.data.body.status === "success"){
                setCompanyDetails(response?.data.body.data.companyDetail);
                let projectList = response.data?.body.data.companyDetail.map(item => {
                    return {
                        name: item.clientCompany,
                        text: item.clientCompany,
                        value: item._id,
                    };
                });
                setCompanyList(projectList);
                setSelectedCompnay(projectList[0] ? projectList[0] : []);
                setCompnayName(projectList[0]?.name ? projectList[0]?.name : null);
        
                    }
        })
    }

    const filterMember = _id => {
        if (!companyListOne) return false;
        let taskTemp = companyListOne.filter(item => item.value == _id);
        if (taskTemp.length != 0) {
            setCompanyId(taskTemp[0].value)
        }
    }

    // useEffect(() => {
    //     handleGetAllComapny('?limit=' + process.env.TOTAL_USERS);
    // }, []);


    const clientReportDownload = (condition) => {
        ClientReport(condition).then(response => {
            if (response.data?.body.status === 'success') {
                setClientDownlaod(response.data?.body.data);
            }
        });
    }

    useEffect(() => {
        if (companyId !== null){
            clientReportDownload('?startDate=' + startDate + '&endDate=' + endDate)
        } else {
            if (companyListOne !== null) {
                clientReportDownload('?startDate=' + startDate + '&endDate=' + endDate)
            }
        }
        handleGetAllComapny('?limit=' + process.env.TOTAL_USERS);
    }, [selectedRange, projectDetails, companyId]);

    const handleCheckboxChange = (event) => {
       
        const { name, checked } = event.target;
       
        setSelectedCheckboxes((prevState) => ({
          ...prevState,
          [name]: checked,
        }));
      };

      const handleProjectCheckboxChange = (event) => {
       
        const { name, checked } = event.target;
       
        setSelectedProjectCheckboxes((prevState) => ({
          ...prevState,
          [name]: checked,
        }));
      };

    const exportToCSVTwo = async () => {
        const [{ default: FileSaver }, XLSX] = await Promise.all([import('file-saver'), import('xlsx')]);
        const fileType =
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8";
        const fileExtension = ".xlsx";

        const finalData = [];



        let serialNumber = 1; // Initialize the serial number

        clientDownload.forEach((client) => {
            const clientCompany = client["clientCompany"];
            const projects = client["project"];
            if (projects.length > 0) {
                finalData.push({

                });
                finalData.push({
                    "Sl. No": serialNumber,
                    "Company Name": clientCompany,
                });

                serialNumber++;

                if (projects !== undefined) {
                    projects.forEach((project) => {
                        const projectName = project.project.projectName;
                        const startDate = formatedDate(project.project.startDate);
                        const endData = formatedDate(project.project.startDate);
                        const status = project.project.status;
                        const assignedToField =
                            project.project?.userAssigned?.map(
                                (dataItem) => `${dataItem.firstName} ${dataItem.lastName}`
                            ).join(", ") || "Not Assigned";

                        finalData.push({
                            "Sl. No": "",
                            "Company Name": "",
                            "projectName": projectName,
                            "Start Date": startDate,
                            "End Data": endData,
                            "Status": status,
                            "Assign Members": assignedToField,
                        });
                    });
                }
            }
        });

        // Convert the finalData array to an Excel sheet
        const ws = XLSX.utils.json_to_sheet(finalData);
        const wb = { Sheets: { data: ws }, SheetNames: ["data"] };
        const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        const data = new Blob([excelBuffer], { type: fileType });
        FileSaver.saveAs(data, "download" + fileExtension);
    };
    function formatToCustomDate(inputDate) {
        const originalDate = new Date(inputDate);

        const year = originalDate.getFullYear();
        const month = originalDate.getMonth() + 1; // Months are 0-based, so we add 1
        const day = originalDate.getDate();


        const formattedDate = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        return formattedDate;
    }

    const startDate = formatToCustomDate(selectedRange[0].startDate)
    const endDate = formatToCustomDate(selectedRange[0].endDate)



    const data =[{}]
    const createDownLoadData = () => {
        handleExport().then((url) => {
            const downloadAnchorNode = document.createElement("a");
            downloadAnchorNode.setAttribute("href", url);
            downloadAnchorNode.setAttribute("download", "Company-wise_report.xlsx");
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

        const blob = new Blob([s2ab(wbout)], {
            type: "application/octet-stream",
        });

        return blob;
    };

    const s2ab = (s) => {

        const buf = new ArrayBuffer(s.length);

        const view = new Uint8Array(buf);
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
        const title = [{ A: "Company wise download" +'  from  '+startDate +'  to   ' + endDate }, {}];
      
        let table1: any[] = [
          {
            A: "Sl.No",
            B: "Compnay Names",
            C: "Client Names",
            D: "Project Names",
            E: "Start Date",
            F: "End Data",
            G: "Status",
            H: "Assign Members",
            I: 'Actual Budget',
            J: 'Planned Budget',
          }
        ];

        let serialNumber = 1;
        let previousCompany = null;
    
        data.forEach((row) => {
            filteredCompanyDetails && filteredCompanyDetails.forEach((client) => {
              const clientCompanyNames = Array.isArray(client.clients) && client.clients.length > 0 ? client.clients.map(company => company.clientName).join(', ') : 'Not Assigned';
          
              const projects = client.project;
          
              const clientCompany = clientCompanyNames || 'N/A';
              const clients = client.clientCompany;
          
              if (projects.length > 0) {
                projects.forEach((project) => {
                  const projectName = project.project?.projectName || 'N/A';
                  const startDate = formatedDate(project.project?.startDate || 'N/A');
                  const endData = formatedDate(project.project?.endDate || 'N/A');
                  const status = project.project?.status || 'N/A';
                  const actualBudget = project.project?.currencyType + '  ' + project.project?.actualBudget || 'N/A';
                  const plannedBudget = project.project?.currencyType + '  ' + project.project?.plannedBudget || 'N/A';
                  const assignedToField = project.project?.userAssigned?.map(
                    (dataItem) => `${dataItem.firstName} ${dataItem.lastName}`
                  ).join(", ") || "Not Assigned" || 'N/A';
          
                  if (clients !== previousCompany) {
                    table1.push({
                     A: serialNumber++,
                      B: clients,
                      C: clientCompany,
                      D: projectName,
                      E: startDate,
                      F: endData,
                      G: status,
                      H: assignedToField,
                      I: actualBudget,
                      J: plannedBudget,
                    });
                    previousCompany = clients;
                  } else {
                  
                    table1.push({
                      A: " ",
                      B: " ",
                      C: clientCompany,
                      D: projectName,
                      E: startDate,
                      F: endData,
                      G: status,
                      H: assignedToField,
                      I: actualBudget,
                      J: plannedBudget,
                    });
                  }
                });
              } else {
                table1.push({
                  A: serialNumber++,
                  B: clients,
                  C: clientCompany,
                  D: 'N/A',
                  E: 'N/A',
                  F: 'N/A',
                  G: 'N/A',
                  H: 'N/A',
                  I: 'N/A',
                  J: 'N/A',
                });
                previousCompany = clients;
              }
            });
          });
          
      
        table1 = [{ A: " " }].concat(table1);
           // .concat([""])
        // .concat([{ A: "Project and Task Details" }])
        // .concat(table2);
      
        const finalData = [...title, ...table1];
      
        const wb = XLSX.utils.book_new();
        const sheet = XLSX.utils.json_to_sheet(finalData, {
          skipHeader: true,
        });
        XLSX.utils.book_append_sheet(wb, sheet, "Task_report");
      
        const workbookBlob = workbook2blob(wb, XLSX);
      
        var headerIndexes = [];
        finalData.forEach((data, index) =>
        //   data["A"] === "" ? headerIndexes.push(index) : null
         data["A"] === "Sl.No" ? headerIndexes.push(index) : null
        );
      
        const totalRecords = data.length;
      
        const dataInfo = {
          titleCell: "A2",
          titleRange: "A1:H2",
          tbodyRange: `A3:H${finalData.length}`,
          theadRange:
            headerIndexes?.length >= 1
              ? `A${headerIndexes[0] + 1}:J${headerIndexes[0] + 1}`
              : null,
          theadRange1:
            headerIndexes?.length >= 2
              ? `A${headerIndexes[1] + 1}:I${headerIndexes[1] + 1}`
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

                sheet.column("A").width(10);
                sheet.column("B").width(25);
                sheet.column("C").width(45);
                sheet.column("D").width(45);
                sheet.column("E").width(45);
                sheet.column("F").width(15);
                sheet.column("G").width(55);
                sheet.column("H").width(45);
                sheet.column("I").width(15);
                sheet.column("J").width(15);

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

                //   if (dataInfo.tFirstColumnRange) {
                //     sheet.range(dataInfo.tFirstColumnRange).style({
                //       bold: true,
                //     });
                //   }

                //   if (dataInfo.tLastColumnRange) {
                //     sheet.range(dataInfo.tLastColumnRange).style({
                //       bold: true,
                //     });
                //   }

                //   if (dataInfo.tFirstColumnRange1) {
                //     sheet.range(dataInfo.tFirstColumnRange1).style({
                //       bold: true,
                //     });
                //   }

                //   if (dataInfo.tLastColumnRange1) {
                //     sheet.range(dataInfo.tLastColumnRange1).style({
                //       bold: true,
                //     });
                //   }
            });

            return workbook
                .outputAsync()
                .then((workbookBlob) => URL.createObjectURL(workbookBlob));
        });
    }

    const handleSelectAllChange = (event) => {
        const { checked } = event.target;
        const updatedSelectedCheckboxes = {};

        companyListOne.forEach((d) => {
          updatedSelectedCheckboxes[d.name] = checked;
        });

        setSelectedCheckboxes(updatedSelectedCheckboxes);
    };

    const selectedKeys = Object.keys(selectedCheckboxes).filter((key) => selectedCheckboxes[key]);
    const areAllCheckboxesSelected = Object.values(selectedCheckboxes).every(Boolean);
    const filteredCompanyDetails = clientDownload && clientDownload?.filter(item => selectedKeys?.includes(item?.clientCompany));

    const handleSelectAllChangeProject = (event) => {
        const { checked } = event.target;
        const updatedSelectedCheckboxesProject = {};

        customisedProjectList.forEach((d) => {
            updatedSelectedCheckboxesProject[d.name] = checked;
        });

        setSelectedProjectCheckboxes(updatedSelectedCheckboxesProject);
    };
    const areAllCheckboxesSelectedProjects = Object.values(selectedProjectCheckboxes).every(Boolean);

    const selectedProjectKeys = Object.keys(selectedProjectCheckboxes).filter((key) => selectedProjectCheckboxes[key]);
    // const areAllCheckboxesSelected = Object.values(selectedCheckboxes).every(Boolean);
    const filteredProjectDetails = FinalDownloadData && FinalDownloadData?.filter(item => selectedProjectKeys?.includes( item['Project Name']));
    
return { projectTableList, setProjectTableList, sortTable, setSortTable, checkBoxData, setCheckBoxData, dropHeight, setDropHeight, selectedCheckboxes, setSelectedCheckboxes, selectedProjectCheckboxes, setSelectedProjectCheckboxes, projectDetailsDownload, setProjectDetailsDownload, projectDetails, setProjectDetails, projectCount, setProjectCount, openDeleteModel, setOpenDeleteModel, openDeleteAllModel, setOpenDeleteAllModel, deleteMessage, setDeleteMessage, deleteProjectId, setDeleteProjectId, users, setUsers, groupList, setGroupList, permission, setPermission, statusList, setStatusList, clientDownload, setClientDownlaod, clientDetails, setClientDetails, clientDetailsOne, setclientDetailsOne, isModalOpen, setIsModalOpen, type, setType, searchKeyword, setSearchKeyword, roleList, setRoleList, projectCode, setProjectCode, projectName, setProjectName, isModalOpenDate, setIsModalOpenDate, selectedRange, setSelectedRange, handleOpenModal, handleCloseModal, handleDateChange, handleGetAllRoles, checkVisibility, handleSelectCol, handleReset, handleGetProjectConfig, handleGetAllUsers, handleGetAllGroup, handleGetAllComapnyClient, handleProfileData, handleGetAllProject, handleSearchProject, handlePaginationProject, handleDeleteProjectById, colValue, setcolValue, sortType, setsortType, handleShorting, handleCheckData, handleCheckbox, propertiesToKeep, GroupFilterData, FinalDownloadData, download_data, handleDeleteAllProject, filterData, setFilterData, handleFiterData, handleGetFilterProject, bulkAction, statusDetails, handleAssignRole, makeHttpLinksClickable, customisedProjectList, setCustomisedProjectList, handleGetAllProjectDownload, companyDetails, setCompanyDetails, companyListOne, setCompanyList, selectedCompnay, setSelectedCompnay, compnayName, setCompnayName, companyId, setCompanyId, handleGetAllComapny, filterMember, clientReportDownload, handleCheckboxChange, handleProjectCheckboxChange, exportToCSVTwo, formatToCustomDate, startDate, endDate, data, createDownLoadData, workbook2blob, s2ab, handleExport, addStyle, handleSelectAllChange, selectedKeys, areAllCheckboxesSelected, filteredCompanyDetails, handleSelectAllChangeProject, areAllCheckboxesSelectedProjects, selectedProjectKeys, filteredProjectDetails };
};
