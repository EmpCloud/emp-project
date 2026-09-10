import { useIndexController } from './allTaskController';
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
const Index = ({ stopLoading, startLoading }: Record<string, any>) => {
const { router, taskTableList, setTaskTableList, taskDetails, setTaskDetails, taskList, setTaskList, openDeleteModel, setOpenDeleteModel, deleteMessage, setDeleteMessage, deleteTaskId, setDeleteTaskId, deleteSubTaskId, setDeleteSubTaskId, users, setUsers, expandedRows, setExpandedRows, expandState, setExpandState, taskCount, setTaskCount, projectList, setProjectList, projectid, setProjectId, openDeleteAllModel, setOpenDeleteAllModel, openDeleteSubtaskModel, setOpenDeleteSubtaskModel, taskTypeDetails, setTaskTypeDetails, stageList, setStageList, categoryList, setCategoryList, groupList, setGroupList, statusDetails, setStatusDetails, permission, setPermission, roleList, setRoleList, type, setType, filterData, setFilterData, sortTable, setSortTable, selectedCheckboxes, setSelectedCheckboxes, selectedProject, setSelectedProject, taskDetailsDownload, setTaskDetailsDownload, summeryData, setSummeryData, handleGetFilterTask, isModalOpen, setIsModalOpen, selectedRange, setSelectedRange, handleOpenModal, Data, setData, handleCloseModal, isButtonDisabled, handleDateChange, handleFiterData, handleDeleteAllTask, handleEpandRow, handleGetAllStatus, handleGetAllUsers, handleGetAllGroup, handleGetAllTask, handleProfileData, handleGetAllTaskType, handleGetTaskConfig, handleDeleteTaskById, handleDeleteSubTaskById, handleChangeStatus, handleGetUpdatedData, handleChangeSubtaskStatus, handleSearchTask, handleReset, checkVisibility, handleSelectCol, handleShorting, searchKeyword, setKeyword, handlePaginationTasks, handleGetAllRoles, handleGetAllStage, handleGetAllCategory, GroupFilterData, FinalDownloadData, handleGetAllTaskDownload, formatToCustomDate, startDate, endDate, filteredTaskTableList, handleCheckboxChange, selectedKeys, filteredDataTwo, assignedToField, datadownloadTwo, handleSelectAllChange, areAllCheckboxesSelected, data, createDownLoadData, workbook2blob, s2ab, handleExport, addStyle } = useIndexController({ stopLoading, startLoading });
return (
        <>
            {permission && permission.task.view === false ? (
                <NoAccessCard />
            ) : (
                <>
                    <div className='flex justify-between flex-wrap -mt-0 md:-mt-6 mb-2 alltask'>
                        <h2 className='heading-big relative font-bold mb-0 heading-big text-darkTextColor px-2 py-1'>Tasks<span className="absolute top-0 -right-3 inline-flex items-center justify-center mr-2 font-bold leading-none transform translate-x-1/2 -translate-y-1/2 bg-[#0685D7] text-indigo-100 text-sm text-center ml-2 px-2 py-1 rounded-full dark:bg-[#0685D7] border border-[#0685D7]">{taskCount}</span></h2>
                        <div className='flex items-center flex-wrap gap-2'>
                            <NoSsr>
                                <div className='relative' id='step1'>
                                    {permission?.task.create === true || Cookies.get('isAdmin') === 'true' ? (
                                        <CreateOrEditTask
                                            type={undefined}
                                            data={undefined}
                                            {...{
                                                handleGetAllTask,
                                                handleGetAllUsers,
                                                handleGetAllGroup,
                                                projectList,
                                                taskTypeDetails,
                                                stageList,
                                                categoryList,
                                                users,
                                                stopLoading,
                                                startLoading,
                                                groupList,
                                                roleList,
                                                permission,
                                                statusDetails,
                                                handleGetUpdatedData
                                            }}
                                        />
                                    ) : (
                                        <></>
                                    )}
                                </div>
                                <div className='relative' id='step2'>
                                    {permission?.subtask.create === true || Cookies.get('isAdmin') === 'true' ? (
                                        <CreateOrEditSubtask
                                            handleGetAllGroup={undefined}
                                            handleGetAllUsers={undefined}
                                            subtaskType={'add'}
                                            data={null}
                                            {...{
                                                taskList,
                                                projectList,
                                                users,
                                                taskTypeDetails,
                                                taskDetails,
                                                handleGetAllTask,
                                                stopLoading,
                                                startLoading,
                                                groupList,
                                                roleList,
                                                stageList,
                                                categoryList,
                                                permission,
                                                searchKeyword,
                                                sortTable,
                                                handleGetFilterTask,
                                                handleSearchTask,
                                                statusDetails
                                                
                                            }}
                                        />
                                    ) : (
                                        <></>
                                    )}
                                </div>
                            </NoSsr>
                            {/* <div className='relative mr-3' id='step3'> */}
                            {/* <NewToolTip direction='left' message={'TaskDownload'}> */}
                            {/* <div className=' flex gap-3'>
                                        {download_data.map((ele,i)=>(
                                            <div key={i} className='flex'>
                                                <button className='small-button h-9 flex items-center' onClick={ele.onClick}>{ele.text}</button>
                                            </div>
                                        ))}
                                    </div> */}
                            <Popover className="relative">
                                {({ open }) => (
                                    <>
                                        <Popover.Button
                                            className={`
                ${open ? '' : 'text-opacity-90'}
                 inline-flex gap-2 h-8 items-center focus:border-none small-button  `}
                                        >
                                            Download
                                            <ChevronDown
                                                className={`${open ? '' : 'text-opacity-70'}
                  h-4 w-4 text-orange-300 text-white transition dark:text-[#fff] duration-150 ease-in-out group-hover:text-opacity-80`}
                                                aria-hidden={true}
                                            />
                                        </Popover.Button>
                                        <Transition
                                            as={Fragment}
                                        //   enter="transition ease-out duration-200"
                                        //   enterFrom="opacity-0 translate-y-1"
                                        //   enterTo="opacity-100 translate-y-0"
                                        //   leave="transition ease-in duration-150"
                                        //   leaveFrom="opacity-100 translate-y-0"
                                        //   leaveTo="opacity-0 translate-y-1"
                                        >
                                            <Popover.Panel className={` absolute -left-8 text-base z-50 mt-3 max-w-sm px-2 sm:px-0 lg:max-w-3xl `}>
                                                <div className="py-3 px-2 w-[10rem] flex justify-center flex-col items-start bg-white rounded-lg shadow-lg">
                                                    <div className=''>
                                                        <button onClick={handleOpenModal} className='flex justify-between gap-2 items-center py-1 bg-white  hover:bg-slate-200 dark:hover:bg-slate-800 dark:text-[#fff] rounded px-4'>
                                                        <span><VscCalendar className=' text-xl'/></span>
                                                            Set Duration
                                                        </button>
                                                        <Modal
                                                            isOpen={isModalOpen}
                                                            onRequestClose={handleCloseModal}
                                                            // contentLabel="Date Picker Modal"
                                                            className=" relative flex justify-center items-center h-[100vh] rounded modal-bg"
                                                        >
                                                            {/* <h2>Date Picker Modal</h2> */}
                                                            <div className=' bg-white px-10 py-6 rounded-xl shadow-md shadow-black'>
                                                            <DateRangePicker
                                                                onChange={handleDateChange}
                                                                showSelectionPreview={true}
                                                                moveRangeOnFirstSelection={false}
                                                                months={2}
                                                                ranges={selectedRange}
                                                                direction="horizontal"
                                                                className=" rounded-xl"
                                                            />
                                                            <div className='flex justify-center gap-4'>
                                                            {/* <div>
                                                            <button className='  small-button h-9 flex items-center'>
                                                                Set
                                                            </button>
                                                            </div> */}
                                                            <div>
                                                            <button className='  small-button h-8 flex items-center' onClick={handleCloseModal}>
                                                                Done
                                                            </button>
                                                            </div>
                                                            <div>
                                                            <button onClick={handleCloseModal} className='px-4 py-1 rounded-full font-bold text-white hover:bg-red-600 bg-red-500 h-8 flex items-center '>
                                                                Cancel
                                                            </button>
                                                            </div>
                                                            </div>
                                                            </div>
                                                        </Modal>
                                                    </div>
                                                            {!isButtonDisabled ?(
                                                    <div className=" py-1 bg-white relative cursor-pointer">
                                                        <Popover className="relative">
                                                        <Popover.Button>
                                                        <button className='gap-2 flex justify-between items-center rounded outline-none focus:hidden hover:bg-slate-200 dark:hover:bg-slate-800 dark:text-[#fff] px-4 py-1'>
                                                            <span><BsFiletypeCsv className=' text-xl'/></span>
                                                            Download CSV
                                                            </button>
                                                        </Popover.Button>
                                                        <Popover.Panel>
                                                          <div className='flex flex-col ps-10 mt-1 dark:text-gray-50 overflow-y-auto h-[10rem]'>
                                                          <label>
                                                            <input
                                                            type="checkbox"
                                                            name="selectAll"
                                                            className="border mr-2"
                                                            // checked={areAllCheckboxesSelected}
                                                            onChange={handleSelectAllChange}
                                                            />
                                                            Select All
                                                        </label>
                                                        {filteredTaskTableList && filteredTaskTableList.map((d, index) => (
                                                            <label key={index} className='py-1'>
                                                            <input type="checkbox" name={d.name} id={`checkbox-${index}`} className='border mr-2' checked={selectedCheckboxes[d.name] || false}
                                                                onChange={handleCheckboxChange} />
                                                            {d.name}
                                                            </label>
                                                        ))}
                                                        </div>
                                                        <div className='flex justify-center mt-2'>
                                                        <button className='small-button h-7 flex justify-center items-center' onClick={createDownLoadData}>Download</button>
                                                        </div>
                                                        </Popover.Panel>
                                                        </Popover>
                                                       
                                                    </div>):null}
                                                    {!isButtonDisabled ?(
                                                    <div className=" py-1 bg-white ">
                                                    
                                                        <Popover className="relative">
                                                        <Popover.Button>
                                                        <button className='gap-2 flex justify-between items-center rounded outline-none focus:hidden hover:bg-slate-200 dark:hover:bg-slate-800 dark:text-[#fff] px-4 py-1'  >
                                                            <span><BsFiletypePdf className=' text-xl'/></span>
                                                            Download PDF</button>
                                                                                                                </Popover.Button>
                                                        <Popover.Panel>
                                                        <div className='flex flex-col ps-10 mt-1 dark:text-gray-50 overflow-y-auto h-[10rem]'>
                                                        <label>
                                                            <input
                                                            type="checkbox"
                                                            name="selectAll"
                                                            className="border mr-2"
                                                            checked={areAllCheckboxesSelected}
                                                            onChange={handleSelectAllChange}
                                                            />
                                                            Select All
                                                        </label>
                                                                      {filteredTaskTableList && filteredTaskTableList.map((d, index) => (
                                                                    <label key={index}  className='py-1'>
                                                                    <input type="checkbox" name={d.name} id={`checkbox-${index}`} className='border mr-2' checked={selectedCheckboxes[d.name] || false}
                                                                        onChange={handleCheckboxChange} />
                                                                    {d.name}
                                                                    </label>
                                                                    ))}
                                                                    </div>
                                                                    <div className='flex justify-center'>
                                                                    <button className='small-button h-7 flex justify-center items-center' onClick={()=> datadownloadTwo('pdf', 'Task', filteredDataTwo)}>Download</button>
                                                                    </div>
                                                        </Popover.Panel>
                                                        </Popover>
                                                        
                                                    </div>
                                                    ):null}
                                                </div>
                                            </Popover.Panel>
                                        </Transition>
                                    </>
                                )}
                            </Popover>
                        </div>
                    </div>
                    <div className='rounded-xl shadow-md shadow-gray-200 dark:shadow-gray-950 bg-white mb-4 py-4 px-7 h-fit'>
                        <div className='flex justify-between items-center flex-wrap gap-2'>
                                <div className='flex items-center '>
                                    <p className='p-0 m-0 text-lightTextColor dark:text-[#fff] text-base'>Show</p>
                                    <select
                                        value={sortTable.limit}
                                        onChange={event => {
                                            setSortTable({ ...sortTable, limit: event.target.value,pageNo: 1 });
                                            // setType(null);

                                        }}
                                        className='border py-1  rounded-md outline-none w-14 text-sm px-2 mx-1'>
                                        <option value={10}>10</option>
                                        <option value={25}>25</option>
                                        <option value={50}>50</option>
                                        <option value={100}>100</option>
                                        <option value={500}>500</option>
                                    </select>
                                    <p className='p-0 m-0 text-lightTextColor dark:!text-[#fff] text-base'>Entries</p>
                                </div>{' '}
                                    <FloatingSelectfield
                                        width={'w-[7rem] pr-8'}
                                        // label={'Select the project '}
                                        optionsGroup={projectid}
                                        name={'projectList'}
                                        value={selectedProject}
                                        onChange={(e)=>{
                                            setSortTable( {skip: 0,
                                                limit: 10,
                                                pageNo: 1,})
                                            setSelectedProject(e.target.value)
                                            setType(null)
                                        }}
                                    />
                                <div className='flex items-center'>
                                    {/* <p className='p-0 m-0 text-lightTextColor text-base'>Filter by Project</p> */}
                                    <div className='relative'>
                                        <SearchInput onChange={(event)=>
                                        {   setKeyword(event.target.value);
                                            setType("search")
                                            setSortTable( { skip: 0, limit: 10, pageNo: 1})
                                            setSelectedProject("all")
                                            }} 
                                            placeholder={'Search a task'} />
                                    </div>
                                    <div className='relative flex items-center gap-2'>
                                        <Filter
                                            type={undefined}
                                            {...{
                                                setKeyword,
                                                users,
                                                statusDetails,
                                                handleFiterData,
                                                handleGetAllTask,
                                                handleGetFilterTask,
                                                taskTypeDetails,
                                                categoryList,
                                                setSelectedProject

                                            }}
                                            setType={setType}
                                        />
                                    <EditTableCol data={taskTableList} checkVisibility={checkVisibility} setType={setType} handleReset={handleReset} setSelectedProject={setSelectedProject} {...{ handleSelectCol}} />
                                    </div>
                                </div>
                                {/* <DropDown
                                    data={bulkAction}
                                    defaultValue={''}
                                    icon={
                                        <span className='text-2xl grey-link'>
                                            <BsThreeDotsVertical />
                                        </span>
                                    }
                                    getData={undefined}
                                    downloadData={undefined}
                                    name={undefined}
                                /> */}
                            
                        </div>
                        <div className='mt-2 overflow-x-auto increase-scroll-h max-h-[70vh] lg:max-h-[50vh] xl:max-h-[48vh] 2xl:max-h-[65vh] lg:min-h-[50vh] xl:min-h-[58vh] 2xl:min-h-[70vh]'>
                            <table className='table-style w-full min-w-[3495px]'>
                                <thead className='!border-b-0 sticky top-0 z-40'>
                                    <tr className='text-gray-700 uppercase bg-blue-300 dark:bg-gray-700 dark:text-gray-400 rounded-t-lg'>
                                        {taskTableList &&
                                            taskTableList.map(function (data, key) {

                                                return (
                                                    <React.Fragment key={key}>
                                                        {data.isVisible && (
                                                            <th
                                                                className={data.sort !== null ? 'w-[190px] text-base cursor-pointer' : 'w-[190px] text-base'}
                                                                onClick={() => {
                                                                    if (data.sort !== null) {
                                                                        // Check if the column is already sorted in descending order
                                                                        if (data.sort === 'DESC') {
                                                                       
                                                                            handleShorting('asc', data.name, data.value);
                                                                        } else {
                                                                          
                                                                            handleShorting('desc', data.name, data.value);

                                                                        }
                                                                    }
                                                                }}>
                                                            {data.name  !== "Est.Date" && data.name  !== "Due date" && data.name  !== "Created At" ? (
                                                                <Tooltip className='max-w-[16rem] bg-gray-600 dark:text-[#fff] before:absolute before:top-[120%] before:-translate-y-[120%] before:-translate-x-[50%] before:left-[50%] before:transform before:rotate-45 before:border-gray-600 before: before:border-t before:border-[5px]' content={data?.sortingOrder ?? 'Aa->Zz'}>
                                                                <div className='flex items-center justify-center'>
                                                                    {data.name}
                                                                    {data.sort && data.sort !== null && data.sort === 'ASC' ? (
                                                                        <FaArrowDown />
                                                                    ) : data.sort && data.sort !== null ? (
                                                                        <FaArrowUp />
                                                                    ) : null}
                                                                </div>
                                                                </Tooltip>):
                                                                (
                                                                    <Tooltip className='max-w-[16rem] bg-gray-600 dark:text-[#fff] before:absolute before:top-[120%] before:-translate-y-[120%] before:-translate-x-[50%] before:left-[50%] before:transform before:rotate-45 before:border-gray-600 before: before:border-t before:border-[5px]' content={ data.sort === 'DESC'?"Sort:Newest to Oldest":"Sort:Oldest to Newest"}>
                                                                <div className='flex items-center justify-center'>
                                                                    {data.name}
                                                                    {data.sort && data.sort !== null && data.sort === 'ASC' ? (
                                                                        <FaArrowDown />
                                                                    ) : data.sort && data.sort !== null ? (
                                                                        <FaArrowUp />
                                                                    ) : null}
                                                                </div>
                                                                </Tooltip>
                                                                )}
                                                            </th>
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                    </tr>
                                </thead>
                                <tbody className=''>
                                    {taskDetails && taskDetails.length === 0 && (
                                            <tr>
                                                <td colSpan={20} style={{ margin: '30px 0px 0px 500px', textAlign: 'center', padding: '30px' }}>No data</td>
                                            </tr>
                                    )}
                                    {!taskDetails && (
                                        <tr>
                                            <th colSpan={2}>
                                                <TinnySpinner />
                                            </th>
                                        </tr>
                                    )}
                                    {taskDetails &&
                                        taskDetails.map(function (data, key) {
                                            return (
                                                <React.Fragment key={key}>
                                                    <tr className=''>
                                                        {/* dropdown icon */}
                                                        {checkVisibility('projectName') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <div className='flex items-center justify-center'>
                                                                    {data.projectId ? (
                                                                        <>
                                                                            <div className='w-[20%] flex items-center justify-center' onClick={event => handleEpandRow(event, data._id)}>
                                                                                {data.subTasks && data.subTasks.length != 0 ? (
                                                                                    expandedRows.includes(data._id) ? (
                                                                                        <BsFillCaretUpFill size={20} />
                                                                                    ) : (
                                                                                        <BsFillCaretDownFill size={20} />
                                                                                    )
                                                                                ) : (
                                                                                    ''
                                                                                )}
                                                                            </div>
                                                                            <div className='w-[60%] break-words'>{data.projectName}</div>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <div className='w-[20%] ' onClick={event => handleEpandRow(event, data._id)}>
                                                                                {data.subTasks && data.subTasks.length != 0 ? (
                                                                                    expandedRows.includes(data._id) ? (
                                                                                        <BsFillCaretUpFill size={20} />
                                                                                    ) : (
                                                                                        <BsFillCaretDownFill size={20} />
                                                                                    )
                                                                                ) : (
                                                                                    ''
                                                                                )}
                                                                            </div>
                                                                            <div className='w-[60%] break-words'>Not Assigned</div>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        )}
                                                        {/* taskTitle name */}
                                                        {checkVisibility('taskTitle') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className=' flex justify-center'>
                                                                    <a
                                                                        onClick={() => {
                                                                            router.push('/w-m/tasks/' + data._id);
                                                                        }}
                                                                        className='cursor-pointer hover:text-brandBlue w-[100px] break-words text-center'>
                                                                        {' '}
                                                                        {data.taskTitle}
                                                                    </a>
                                                                </b>
                                                            </td>
                                                        )}
                                                        {checkVisibility('createdBy') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <div className='flex justify-center -space-x-4'>
                                                                    {data.taskCreator && (
                                                                        <ToolTip key={data.taskCreator.id} className='relative w-[30px] h-[30px] bg-white shadow-md rounded-full' message={data.taskCreator.firstName} >
                                                                             <img onClick={()=>handleUserClick(data.taskCreator.isAdmin ,data.taskCreator.id,data.taskCreator.isSuspended)} style={{ cursor: 'pointer' }}
                                                                                src={data.taskCreator.profilePic ?? USER_AVTAR_URL + data?.taskCreator?.firstName + '.svg'}
                                                                                className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                alt='user'
                                                                            />
                                                                        </ToolTip>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        )}
                                                        {checkVisibility('priority') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className='flex justify-center'>
                                                                    {data.priority === 'High' ? (
                                                                        <p className='max-w-fit mr-[14px] priority-with-bg text-priority1Color bg-priority1bg'>{data.priority}</p>
                                                                    ) : data.priority === 'Medium' ? (
                                                                        <p className='max-w-fit mr-[14px] priority-with-bg text-priority2Color bg-priority2bg'>{data.priority}</p>
                                                                    ) : (
                                                                        <p className='max-w-fit mr-[14px] priority-with-bg text-priority3Color bg-priority3bg'>{data.priority}</p>
                                                                    )}
                                                                </b>
                                                            </td>
                                                        )}
                                                        {checkVisibility('createdAt') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className=' flex justify-center'>{formatedDate(data.createdAt)} </b>
                                                            </td>
                                                        )}
                                                        {/* due date */}
                                                        {checkVisibility('dueDate') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className=' flex justify-center'>{formatedDate(data.dueDate)} </b>
                                                            </td>
                                                        )}
                                                       {checkVisibility('completedDate') && (
                                                        <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                            <b className=' flex justify-center'>{data.completedDate ? formatedDate(data.completedDate) : 'Not Completed'}</b>
                                                        </td>
                                                        )}
                                                       {checkVisibility('reason') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className=' flex justify-center'>

                                                            {data.reason ? (
                                                                <b className='break-all'>{data.reason}</b>
                                                            ) : (
                                                                <ToolTip message="No Overdue found">
                                                                <b>-----</b>
                                                                </ToolTip>
                                                            )}
                                                                </div>
                                                        </td>
                                                        )}
                                                        {checkVisibility('estimationTime') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className='flex justify-center'>{data.estimationTime} </b>
                                                            </td>
                                                        )}
                                                        {checkVisibility('estimationDate') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className=' flex justify-center'>{formatedDate(data.estimationDate)} </b>
                                                            </td>
                                                        )}
                                                        {/* assigned to */}
                                                        {checkVisibility('members') || checkVisibility("assignedTo")  && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <div className='user-profile-img flex justify-center user-img-group items-center cursor-pointer -space-x-4'>
                                                                    {data.assignedTo.length == 0 && <>Not Assigned</>}
                                                                    {data.assignedTo?.length <= 1 ? (
                                                                        data.assignedTo.map(function (d1) {
                                                                            return (
                                                                                <ToolTip key={d1._id} className='relative w-[30px] h-[30px] shadow-md rounded-full' message={d1.firstName + ' ' + d1.lastName} >
                                                                                     <img onClick={()=>handleUserClick(d1.isAdmin ,d1._id,d1.isSuspended)} style={{ cursor: 'pointer' }}
                                                                                        src={d1.profilePic}
                                                                                        className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                        alt='-'
                                                                                    />
                                                                                </ToolTip>
                                                                            )
                                                                        })
                                                                        ) : (
                                                                            <div className='flex items-center justify-center -space-x-4'>
                                                                                <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group'>
                                                                                    <img
                                                                                        className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                        src={data.assignedTo === undefined ? [] : data.assignedTo[0].profilePic ?? USER_AVTAR_URL + `${data.assignedTo[0].firstName}.svg`}
                                                                                        alt=''
                                                                                    />
                                                                                </div>
                                                                                {/* <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group' >
                                                                                    <img
                                                                                        className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                        src={data.assignedTo === undefined ? [] : data.assignedTo[1].profilePic ?? USER_AVTAR_URL + `${data.assignedTo[1].firstName}.svg`}
                                                                                        alt=''
                                                                                    />
                                                                                </div> */}
                                                                                <MemberModal members={data.assignedTo ? data.assignedTo : ""} remainingCount={data.assignedTo?.length - 1}  />
                                                                            </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        )}
                                                        {/* task type  */}
                                                        {checkVisibility('taskType') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className='flex justify-center'>{data.taskType}</b>
                                                            </td>
                                                        )}
                                                        {checkVisibility('category') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className='flex justify-center'>{data.category}</b>
                                                            </td>
                                                        )}
                                                        {/* status */}
                                                        {checkVisibility('taskStatus') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className='flex justify-center'>
                                                                    <DropDownWithTick
                                                                        paddingForDropdown={'py-2'}
                                                                        onChangeValue={handleChangeStatus}
                                                                        data={
                                                                            statusDetails &&
                                                                            statusDetails.map(d => {
                                                                                return {
                                                                                    name: d.taskStatus,
                                                                                    value: d.taskStatus,
                                                                                };
                                                                            })
                                                                        }
                                                                        width={'w-26'}
                                                                        value={data.taskStatus}
                                                                        id={data._id}
                                                                        handle={undefined}
                                                                        selectedData={undefined}
                                                                        icon={undefined}
                                                                        roundedSelect={undefined}
                                                                        className={'relative'}
                                                                        type={undefined}
                                                                    />
                                                                </b>
                                                            </td>
                                                        )}
                                                        {checkVisibility('stageName') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b className='flex justify-center'>{data.stageName}</b>
                                                            </td>
                                                        )}
                                                      
                                                       {checkVisibility('progress') && (
                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                        {/* progressbar */}
                                                        <div className='w-full mx-auto'>
                                                            <span className=' text-defaultTextColor text-sm'>{data.progress ?? 0}%</span>
                                                            <div className='w-full bg-veryLightGrey h-2 rounded-full dark:bg-veryLightGrey'>
                                                                <div
                                                                    className='bg-redColor text-[0.5rem] h-2 font-medium text-blue-100 text-center p-0.5 leading-none rounded-full'
                                                                    style={{ width: `${data.progress ?? 0}%` }} ></div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                )}

                                                        {checkVisibility('action') && (
                                                            <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                <b>
                                                                    <div className='flex justify-center text-xl'>
                                                                        <NoSsr>
                                                                            {permission?.task.edit === true || Cookies.get('isAdmin') === 'true' ? (
                                                                                <ToolTip message={'Edit/View'}>
                                                                                    <CreateOrEditTask
                                                                                        type={'edit'}
                                                                                        data={data}
                                                                                        {...{
                                                                                            projectList,
                                                                                            users,
                                                                                            data,
                                                                                            taskTypeDetails,
                                                                                            stageList,
                                                                                            handleGetAllTask,
                                                                                            handleGetAllUsers,
                                                                                            handleGetAllGroup,
                                                                                            stopLoading,
                                                                                            startLoading,
                                                                                            groupList,
                                                                                            roleList,
                                                                                            categoryList,
                                                                                            statusDetails,
                                                                                            handleGetUpdatedData
                                                                                        }}
                                                                                    />
                                                                                </ToolTip>
                                                                            ) : (
                                                                                <></>
                                                                            )}
                                                                            {permission?.task.delete === true || Cookies.get('isAdmin') === 'true' ? (
                                                                                <ToolTip message={'Delete'}>
                                                                                    <button
                                                                                        className='red-link mr-4'
                                                                                        onClick={() => {
                                                                                            setDeleteMessage('Delete Task ' + '"' + data.taskTitle + '"');
                                                                                            setDeleteTaskId(data._id);
                                                                                            setOpenDeleteModel(true);
                                                                                        }}>
                                                                                        <AiOutlineDelete />
                                                                                    </button>
                                                                                </ToolTip>
                                                                            ) : (
                                                                                <></>
                                                                            )}
                                                                            {permission?.subtask.create === true || Cookies.get('isAdmin') === 'true' ? (
                                                                                <ToolTip message={'Subtask'}>
                                                                                    <CreateOrEditSubtask
                                                                                        subtaskType={''}
                                                                                        data={data}
                                                                                        filterType={type}
                                                                                        {...{
                                                                                            taskList,
                                                                                            projectList,
                                                                                            handleGetAllTask,
                                                                                            handleGetAllUsers,
                                                                                            handleGetAllGroup,
                                                                                            users,
                                                                                            data,
                                                                                            taskDetails,
                                                                                            taskTypeDetails,
                                                                                            stopLoading,
                                                                                            startLoading,
                                                                                            groupList,
                                                                                            roleList,
                                                                                            stageList,
                                                                                            categoryList,
                                                                                            searchKeyword,
                                                                                            sortTable,
                                                                                            handleGetFilterTask,
                                                                                            handleSearchTask,
                                                                                            statusDetails
                                                                                        }}
                                                                                    />
                                                                                </ToolTip>
                                                                            ) : (
                                                                                <></>
                                                                            )}
                                                                        </NoSsr>
                                                                    </div>
                                                                </b>
                                                            </td>
                                                        )}
                                                    </tr>
                                                        {expandedRows.includes(data._id) ? (
                                                        <tr><td colSpan={20} style={{padding: 0}}>
                                                            <table className='bg-[#efefef] dark:bg-gray-900 dark:shadow-gray-950 border border-[#fff] shadow-inner-table-row table-style w-full '>
                                                                <tbody>
                                                                    {data?.subTasks?.map(function (item, key) {
                                                                        return (
                                                                            <tr key={key}>
                                                                                {checkVisibility('projectName') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'></td>}
                                                                                {checkVisibility('taskTitle') && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                        <div className=' flex justify-center '>{item.subTaskTitle}</div>
                                                                                    </td>
                                                                                )}
                                                                                {checkVisibility('createdBy') && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                        <div className='flex justify-center -space-x-4'>
                                                                                            {item.subTaskCreator && (
                                                                                                <ToolTip
                                                                                                    className='relative w-[30px] bg-white h-[30px] shadow-md rounded-full'
                                                                                                    message={item.subTaskCreator.firstName} >
                                                                                                    <img onClick={()=>handleUserClick(item.subTaskCreator.isAdmin ,item.subTaskCreator.id,item.subTaskCreator.isSuspended)} style={{ cursor: 'pointer' }}
                                                                                                        src={USER_AVTAR_URL + item.subTaskCreator.firstName + '.svg'}
                                                                                                        className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                                        alt='-'
                                                                                                    />
                                                                                                </ToolTip>
                                                                                            )}
                                                                                        </div>
                                                                                    </td>
                                                                                )}
                                                                                {checkVisibility('priority') && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                    <div className=' flex justify-center'>
                                                                                        {item.priority === 'High' ? (
                                                                                            <p className='max-w-fit mr-[14px] priority-with-bg text-priority1Color bg-priority1bg'>{item.priority}</p>
                                                                                        ) : item.priority === 'Medium' ? (
                                                                                            <p className='max-w-fit mr-[14px] priority-with-bg text-priority2Color bg-priority2bg'>{item.priority}</p>
                                                                                        ) : (
                                                                                            <p className='max-w-fit mr-[14px] priority-with-bg text-priority3Color bg-priority3bg'>{item.priority}</p>
                                                                                        )}
                                                                                    </div>
                                                                                    </td>
                                                                                )}
                                                                                {checkVisibility('createdAt') && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                        <b className='flex justify-center'>{formatedDate(item.createdAt)} </b>
                                                                                    </td>
                                                                                )}
                                                                                {checkVisibility('dueDate') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                <div className='flex justify-center'>
                                                                                {formatedDate(item.dueDate)}
                                                                                </div>
                                                                                </td>}
                                                                                {checkVisibility('completedDate') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                <div className='flex justify-center'>
                                                                                { item.completedDate ? (
                                                                                    formatedDate(item.completedDate)
                                                                                    ) : (
                                                                                        'Not Completed'
                                                                                    )}
                                                                                </div>
                                                                                </td>
                                                                                }

                                                                                {checkVisibility('reason') && ( <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                                                <div className='flex justify-center'>
                                                                                {item.reason ? (
                                                                                                    formatedDate(item.reason.leght)
                                                                                                ) : (
                                                                                                    <ToolTip message="No Overdue found">
                                                                                                    -----
                                                                                                    </ToolTip>
                                                                                                )}
                                                                                </div>
                                                                                                </td>
                                                                                )}
                                                                                {checkVisibility('estimationTime') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                <div className='flex justify-center'>
                                                                                {formatedDate(item.estimationTime)}
                                                                                </div>
                                                                                </td>}
                                                                                {checkVisibility('estimationDate') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                <div className='flex justify-center'>
                                                                                {formatedDate(item.estimationDate)}
                                                                                </div>
                                                                                </td>}

                                                                                {checkVisibility('members') || checkVisibility("assignedTo") && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                        <b>
                                                                                            <div className='flex justify-center -space-x-4'>
                                                                                                {filterMembers(item.subTaskAssignedTo).length == 0 && <>Not Assigned</>}
                                                                                                {filterMembers(item.subTaskAssignedTo)?.length <= 1 ? (
                                                                                                    filterMembers(item.subTaskAssignedTo).map(function (d1) {
                                                                                                        return (
                                                                                                            <ToolTip key={d1._id} className='relative w-[30px] h-[30px] shadow-md rounded-full' message={d1.firstName + ' ' + d1.lastName}>
                                                                                                                <img onClick={()=>handleUserClick(d1.isAdmin ,d1._id,d1.isSuspended)} style={{ cursor: 'pointer' }}
                                                                                                                    src={d1.profilePic}
                                                                                                                    className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                                                    alt='-'
                                                                                                                />
                                                                                                            </ToolTip>
                                                                                                        )
                                                                                                    })
                                                                                                ) : (
                                                                                                    <div className='flex items-center justify-center -space-x-4'>
                                                                                                        <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group'>
                                                                                                            <img
                                                                                                                className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                                                src={ filterMembers(item.subTaskAssignedTo) === undefined ? [] : filterMembers(item.subTaskAssignedTo)[0].profilePic ?? USER_AVTAR_URL + `${filterMembers(item.subTaskAssignedTo)[0].firstName}.svg`}
                                                                                                                alt=''
                                                                                                            />
                                                                                                        </div>
                                                                                                        {/* <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group' >
                                                                                                            <img
                                                                                                                className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                                                src={filterMembers(item.subTaskAssignedTo) === undefined ? [] : filterMembers(item.subTaskAssignedTo)[1].profilePic ?? USER_AVTAR_URL + `${filterMembers(item.subTaskAssignedTo)[1].firstName}.svg`}
                                                                                                                alt=''
                                                                                                            />
                                                                                                        </div> */}
                                                                                                        <MemberModal members={item.subTaskAssignedTo ? filterMembers(item.subTaskAssignedTo) : ""} remainingCount={filterMembers(item.subTaskAssignedTo)?.length - 1}  />
                                                                                                    </div>
                                                                                                )
                                                                                                }


                                                                                            </div>
                                                                                        </b>
                                                                                    </td>
                                                                                )}
                                                                                {checkVisibility('taskType') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                <div className='flex justify-center'>
                                                                                {item.subTaskType}
                                                                                </div>
                                                                                </td>}
                                                                                {checkVisibility('category') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                <div className='flex justify-center'>
                                                                                {item.subTaskCategory}
                                                                                </div>
                                                                                </td>}
                                                                                {checkVisibility('taskStatus') && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                        <b className=' flex justify-center'>
                                                                                            <DropDownWithTick
                                                                                                paddingForDropdown={'py-2'}
                                                                                                onChangeValue={handleChangeSubtaskStatus}
                                                                                                width={'w-26'}
                                                                                                value={item.subTaskStatus}
                                                                                                id={item._id}
                                                                                                handle={undefined}
                                                                                                selectedData={undefined}
                                                                                                icon={undefined}
                                                                                                roundedSelect={undefined}
                                                                                                className={'relative'}
                                                                                                type={undefined}
                                                                                                data={
                                                                                                    statusDetails &&
                                                                                                    statusDetails.map(d => {
                                                                                                        return {
                                                                                                            name: d.taskStatus,
                                                                                                            value: d.taskStatus,
                                                                                                        }
                                                                                                    })
                                                                                                }
                                                                                            />
                                                                                        </b>
                                                                                    </td>
                                                                                )}
                                                                                {checkVisibility('stageName') && <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                <div className='flex justify-center'>
                                                                                {item.subTaskStageName}
                                                                                </div>
                                                                                </td>}

                                                                                {checkVisibility('progress') && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                        {/* progressbar */}
                                                                                        <div className='w-full mx-auto'>
                                                                                            <span className=' text-defaultTextColor text-sm'>{item.progress ?? 0}%</span>
                                                                                            <div className='w-full bg-veryLightGrey h-2 rounded-full dark:bg-veryLightGrey'>
                                                                                                <div
                                                                                                    className='bg-redColor text-[0.5rem] h-2 font-medium text-blue-100 text-center p-0.5 leading-none rounded-full'
                                                                                                    style={{ width: `${item.progress ?? 0}%` }} ></div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </td>
                                                )}
                                                                                {checkVisibility('action') && (
                                                                                    <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                                                        <b>
                                                                                            <div className='flex justify-center text-xl'>
                                                                                                <NoSsr>
                                                                                                    {permission?.subtask.edit === true || Cookies.get('isAdmin') === 'true' ? (
                                                                                                        <ToolTip message={'Edit'}>
                                                                                                            <CreateOrEditSubtask
                                                                                                                taskTypeDetails={taskTypeDetails}
                                                                                                                subtaskType={'edit'}
                                                                                                                data={item}
                                                                                                                filterType={type}
                                                                                                                {...{
                                                                                                                    taskList,
                                                                                                                    projectList,
                                                                                                                    users,
                                                                                                                    taskDetails,
                                                                                                                    taskTypeDetails,
                                                                                                                    handleGetAllTask,
                                                                                                                    handleGetAllUsers,
                                                                                                                    handleGetAllGroup,
                                                                                                                    stopLoading,
                                                                                                                    startLoading,
                                                                                                                    groupList,
                                                                                                                    roleList,
                                                                                                                    stageList,
                                                                                                                    categoryList,
                                                                                                                    searchKeyword,
                                                                                                                    sortTable,
                                                                                                                    handleGetFilterTask,
                                                                                                                    handleSearchTask,
                                                                                                                    statusDetails
                                                                                                                }}
                                                                                                            />
                                                                                                        </ToolTip>
                                                                                                    ) : (
                                                                                                        <></>
                                                                                                    )}
                                                                                                    {permission?.subtask.delete === true || Cookies.get('isAdmin') === 'true' ? (
                                                                                                         <ToolTip message={'Delete'}>
                                                                                                            <button
                                                                                                                className='red-link mr-4'
                                                                                                                onClick={() => {
                                                                                                                    setDeleteMessage('Delete Task ' + '"' + item.subTaskTitle + '"');
                                                                                                                    setDeleteSubTaskId(item._id);
                                                                                                                    setOpenDeleteSubtaskModel(true);
                                                                                                                }}>
                                                                                                                <AiOutlineDelete />
                                                                                                            </button>
                                                                                                        </ToolTip>
                                                                                                    ) : (
                                                                                                        <></>
                                                                                                    )}
                                                                                                </NoSsr>
                                                                                            </div>
                                                                                        </b>
                                                                                    </td>
                                                                                )}
                                                                            </tr>
                                                                        );
                                                                    })}
                                                                </tbody>
                                                            </table>
                                                        </td></tr>
                                                        ) : null}
                                                </React.Fragment>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </div>
                        {taskDetails && taskDetails.length != 0 && (
                            <div className='flex justify-between items-center'>
                                <p className='p-0 m-0 text-lightTextColor dark:text-[#fff] text-base sm:my-4 my-2'>
                                    Showing {sortTable.limit * (sortTable.pageNo - 1) + 1} to {sortTable.limit * sortTable.pageNo < taskCount ? sortTable.limit * sortTable.pageNo : taskCount} of{' '}
                                    {taskCount}
                                </p>
                                <div className='flex items-center '>
                                    <button
                                        disabled={sortTable.pageNo == 1}
                                        onClick={() => {
                                            handlePaginationTasks('?skip=' + ((sortTable.limit*sortTable.pageNo)-(sortTable.limit*2)) + '&limit=' + sortTable.limit);
                                            setSortTable({ ...sortTable, pageNo: sortTable.pageNo - 1 ,skip: (sortTable.limit*sortTable.pageNo)-(sortTable.limit*2)});
                                        }}
                                        className='disabled:opacity-25  disabled:cursor-not-allowed  arrow_left border mx-1 bg-veryveryLightGrey cursor-pointer hover:bg-defaultTextColor hover:text-white'>
                                        <MdKeyboardArrowLeft className=' dark:text-[#fff]' />
                                    </button>
                                    <div className='pages'>
                                        <p className='p-0 m-0 text-lightTextColor dark:text-[#fff] text-base sm:my-4 my-2'>
                                            Page <span>{sortTable.pageNo}</span>
                                        </p>
                                    </div>
                                    <button
                                        disabled={sortTable.pageNo === Math.ceil(taskCount / sortTable.limit)}
                                        onClick={() => {
                                            handlePaginationTasks('?skip=' + sortTable.limit*sortTable.pageNo + '&limit=' + sortTable.limit);
                                            setSortTable({
                                                ...sortTable,
                                                pageNo: sortTable.pageNo + 1,
                                                skip: sortTable.pageNo * sortTable.limit,
                                            });
                                        }}
                                        className='disabled:cursor-not-allowed  arrow_right border mx-1 bg-veryveryLightGrey cursor-pointer hover:bg-defaultTextColor hover:text-white'>
                                        <MdKeyboardArrowRight className='dark:text-[#fff]'/>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                    <DeleteConformation
                        open={openDeleteModel}
                        close={() => {
                            setOpenDeleteModel(!openDeleteModel);
                        }}
                        message={deleteMessage}
                        onClick={handleDeleteTaskById}
                    />
                    <DeleteConformation
                        open={openDeleteAllModel}
                        close={() => {
                            setOpenDeleteAllModel(!openDeleteAllModel);
                        }}
                        message={'Delete All Tasks'}
                        onClick={handleDeleteAllTask}
                    />
                    <DeleteConformation
                        open={openDeleteSubtaskModel}
                        close={() => {
                            setOpenDeleteSubtaskModel(!openDeleteSubtaskModel);
                        }}
                        message={deleteMessage}
                        onClick={handleDeleteSubTaskById}
                    />
                </>
            )}
        </>
    );
};
export default Index;
