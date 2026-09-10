import { useIndexController } from './allController';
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

const Index = ({ stopLoading, startLoading }: Record<string, any>) => {
const { projectTableList, setProjectTableList, sortTable, setSortTable, checkBoxData, setCheckBoxData, dropHeight, setDropHeight, selectedCheckboxes, setSelectedCheckboxes, selectedProjectCheckboxes, setSelectedProjectCheckboxes, projectDetailsDownload, setProjectDetailsDownload, projectDetails, setProjectDetails, projectCount, setProjectCount, openDeleteModel, setOpenDeleteModel, openDeleteAllModel, setOpenDeleteAllModel, deleteMessage, setDeleteMessage, deleteProjectId, setDeleteProjectId, users, setUsers, groupList, setGroupList, permission, setPermission, statusList, setStatusList, clientDownload, setClientDownlaod, clientDetails, setClientDetails, clientDetailsOne, setclientDetailsOne, isModalOpen, setIsModalOpen, type, setType, searchKeyword, setSearchKeyword, roleList, setRoleList, projectCode, setProjectCode, projectName, setProjectName, isModalOpenDate, setIsModalOpenDate, selectedRange, setSelectedRange, handleOpenModal, handleCloseModal, handleDateChange, handleGetAllRoles, checkVisibility, handleSelectCol, handleReset, handleGetProjectConfig, handleGetAllUsers, handleGetAllGroup, handleGetAllComapnyClient, handleProfileData, handleGetAllProject, handleSearchProject, handlePaginationProject, handleDeleteProjectById, colValue, setcolValue, sortType, setsortType, handleShorting, handleCheckData, handleCheckbox, propertiesToKeep, GroupFilterData, FinalDownloadData, download_data, handleDeleteAllProject, filterData, setFilterData, handleFiterData, handleGetFilterProject, bulkAction, statusDetails, handleAssignRole, makeHttpLinksClickable, customisedProjectList, setCustomisedProjectList, handleGetAllProjectDownload, companyDetails, setCompanyDetails, companyListOne, setCompanyList, selectedCompnay, setSelectedCompnay, compnayName, setCompnayName, companyId, setCompanyId, handleGetAllComapny, filterMember, clientReportDownload, handleCheckboxChange, handleProjectCheckboxChange, exportToCSVTwo, formatToCustomDate, startDate, endDate, data, createDownLoadData, workbook2blob, s2ab, handleExport, addStyle, handleSelectAllChange, selectedKeys, areAllCheckboxesSelected, filteredCompanyDetails, handleSelectAllChangeProject, areAllCheckboxesSelectedProjects, selectedProjectKeys, filteredProjectDetails } = useIndexController({ stopLoading, startLoading });
return (
        <>
        <NoSsr>
            {permission && permission.view === false ? (
                <NoAccessCard />
            ) : (
                <>
                    <div className='flex justify-between flex-wrap mb-2 md:-mt-6'>
                        <h2 id='step1' className='heading-big relative mb-0 heading-big font-semibold text-darkTextColor px-2 py-1'>
                            Projects
                            <span className='absolute top-0 -right-3 inline-flex items-center justify-center mr-2 font-bold leading-none transform translate-x-1/2 -translate-y-1/2 bg-[#0685D7] text-indigo-100 text-sm text-center ml-1 px-2 py-1 rounded-full dark:bg-[#0685D7] border border-[#0685D7]'>
                                {projectCount}
                            </span>
                        </h2>
                        <div className='flex items-center flex-wrap gap-2'>
                            <div className='relative'>
                                <NoSsr>
                                    {(permission && permission?.create === true) || Cookies.get('isAdmin') === 'true' ? (
                                        <CreateOrEditProjectModel
                                            type={undefined}
                                            data={undefined}
                                            {...{
                                                users,
                                                handleGetAllUsers,
                                                handleGetAllGroup,
                                                handleGetAllProject,
                                                startLoading,
                                                stopLoading,
                                                groupList,
                                                sortTable,
                                                setSortTable,
                                                clientDetails,
                                                roleList
                                            }}
                                        />
                                    ) : (
                                        <></>
                                    )}
                                </NoSsr>
                            </div>

                            {/* <Popover className="relative">
                                {({ open }) => (
                                    <>
                                    {Cookies.get('adminPermission') === "true" || Cookies.get('isAdmin') === "true" ? (
                                        <Popover.Button
                                        className={`
                                            ${open ? '' : 'text-opacity-90'}
                                            inline-flex gap-2 h-8 items-center focus:border-none small-button
                                        `}
                                        >
                                        Company wise Download
                                        <ChevronDown
                                            className={`${open ? '' : 'text-opacity-70'}
                                            h-4 w-4 text-orange-300 text-white transition dark:text-[#fff] duration-150 ease-in-out group-hover:text-opacity-80`}
                                            aria-hidden="true"
                                        />
                                        </Popover.Button>
                                    ) : ''}
                                    <Transition as={Fragment}>
                                        <Popover.Panel className="absolute -left-8 text-base z-50 mt-3 max-w-sm px-2 sm:px-0 lg:max-w-3xl">
                                        <div className="py-3 px-2 w-[10rem] flex justify-center flex-col items-start bg-white rounded-lg shadow-lg">
                                            <div>
                                            <button
                                                onClick={handleOpenModal}
                                                className="flex justify-between gap-2 items-center py-1 bg-white hover:bg-slate-200 dark:hover:bg-slate-800 dark:text-[#fff] rounded px-4"
                                            >
                                                <span><VscCalendar className="text-xl" /></span>
                                                Set Duration
                                            </button>
                                            <Modal
                                                isOpen={isModalOpen}
                                                onRequestClose={handleCloseModal}
                                                className="relative flex justify-center items-center h-[100vh] rounded modal-bg"
                                            >
                                                <div className="bg-white px-10 py-6 rounded-xl shadow-md shadow-black">
                                                <DateRangePicker
                                                    onChange={handleDateChange}
                                                    showSelectionPreview={true}
                                                    moveRangeOnFirstSelection={false}
                                                    months={2}
                                                    ranges={selectedRange}
                                                    direction="horizontal"
                                                    className="rounded-xl"
                                                />
                                                <div className="flex justify-center gap-4">
                                                    <button className="small-button h-8 flex items-center" onClick={handleCloseModal}>
                                                    Done
                                                    </button>
                                                    <button
                                                    onClick={handleCloseModal}
                                                    className="px-4 py-1 rounded-full font-bold text-white hover:bg-red-600 bg-red-500 h-8 flex items-center"
                                                    >
                                                    Cancel
                                                    </button>
                                                </div>
                                                </div>
                                            </Modal>
                                            </div>
                                            <div className="py-1 bg-white relative cursor-pointer">
                                            <Popover className="relative">
                                                <Popover.Button>
                                                <button className="gap-2 flex justify-between items-center rounded outline-none focus:hidden hover:bg-slate-200 dark:hover:bg-slate-800 dark:text-[#fff] px-4 py-1">
                                                    <span><BsFiletypeCsv className="text-xl" /></span>
                                                    Download CSV
                                                </button>
                                                </Popover.Button>
                                                <Popover.Panel>
                                                <div className="flex flex-col ps-10 mt-1 dark:text-gray-50 overflow-y-auto h-[10rem]">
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
                                                    {companyListOne && companyListOne.map((d, index) => (
                                                    <label key={index} className="py-1">
                                                        <input
                                                        type="checkbox"
                                                        name={d.name}
                                                        id={`checkbox-${index}`}
                                                        className="border mr-2"
                                                        checked={selectedCheckboxes[d.name] || false}
                                                        onChange={handleCheckboxChange}
                                                        />
                                                        <NewToolTip direction="top" message={d.name}>
                                                        {d.name.length > 10 ? `${d.name.substring(0, 10)}..` : d.name}
                                                        </NewToolTip>
                                                    </label>
                                                    ))}
                                                </div>
                                                <div className="flex justify-center mt-2">
                                                    <button className="small-button h-7 flex justify-center items-center" onClick={createDownLoadData}>
                                                    Download
                                                    </button>
                                                </div>
                                                </Popover.Panel>
                                            </Popover>
                                            </div>
                                            <div className="py-1 bg-white"></div>
                                        </div>
                                        </Popover.Panel>
                                    </Transition>
                                    </>
                                )}
                            </Popover> */}
                            <Modal
                                isOpen={isModalOpenDate}
                                onRequestClose={handleCloseModal}
                                // contentLabel="Date Picker Modal"
                                className=" relative flex justify-center items-center h-screen rounded"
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
                                    <div className=' flex gap-4 justify-center'>
                                        <div className='flex justify-center py-3'>
                                            <button className=' small-button h-9 flex items-center' onClick={handleCloseModal} >
                                                Done
                                            </button>
                                        </div>
                                        <div className=' flex justify-center py-3'>
                                            <button onClick={handleCloseModal} className='px-4 py-1 rounded-full font-bold text-white hover:bg-red-600 bg-red-500 h-9 flex items-center'>  Cancel
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </Modal>

                            {projectDetails && projectDetails.length > 0 && (
                                <div className='relative'>
                                    <NewToolTip direction='top' message={"Download"}>
                                        {/* <DropDown
                                            data={download_data}
                                            name={'projectList'}
                                            downloadData={
                                                projectDetails &&
                                                projectDetails.map(function (project) {
                                                    return project;
                                                })
                                            }
                                            icon={
                                                <span className='text-xl dark:text-[#fff] grey-link border bg-white px-2 py-1 rounded-lg'>
                                                    <BsDownload />
                                                </span>
                                            }
                                            getData={undefined}
                                        /> */}
                                          <Popover className="relative">
                                {({ open }) => (
                                    <>
                                        <Popover.Button
                                            className={`
                ${open ? '' : 'text-opacity-90'}
                 inline-flex gap-2 h-8 items-center focus:border-none small-button  `}
                                        >
                                          Project  Download
                                                 {/* <DropDown
                                            data={download_data}
                                            name={'projectList'}
                                            downloadData={
                                                projectDetails &&
                                                projectDetails.map(function (project) {
                                                    return project;
                                                })
                                            }
                                            icon={
                                                <span className='text-xl dark:text-[#fff] grey-link border bg-white px-2 py-1 rounded-lg'>
                                                    <BsDownload />
                                                </span>
                                            }
                                            getData={undefined}
                                        /> */}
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
                                                        {/* <button onClick={handleOpenModal} className='flex justify-between gap-2 items-center py-1 bg-white  hover:bg-slate-200 dark:hover:bg-slate-800 dark:text-[#fff] rounded px-4'>
                                                        <span><VscCalendar className=' text-xl'/></span>
                                                            Set Duration
                                                        </button> */}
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
                                                            {/* {!isButtonDisabled ?( */}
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
                                                            // checked={areAllCheckboxesSelectedProjects}
                                                            onChange={handleSelectAllChangeProject}
                                                            />
                                                            Select All
                                                        </label>
                                                        {customisedProjectList && customisedProjectList.map((d, index) => (
                                                            <label key={index} className='py-1'>
                                                            <input type="checkbox" name={d.name} id={`checkbox-${index}`} className='border mr-2' checked={selectedProjectCheckboxes[d.name] || false}
                                                                onChange={handleProjectCheckboxChange} />
                                                            {d.name}
                                                            </label>
                                                        ))}
                                                        </div>
                                                        <div className='flex justify-center mt-2'>
                                                        <button className='small-button h-7 flex justify-center items-center' onClick={()=>{ downloadFiles('excel', 'Projects',filteredProjectDetails )}}>Download</button>
                                                        </div>
                                                        </Popover.Panel>
                                                        </Popover>
                                                       
                                                    </div>
                                                    {/* ):null} */}
                                                    {/* {!isButtonDisabled ?( */}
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
                                                            // checked={areAllCheckboxesSelectedProjects}
                                                            onChange={handleSelectAllChangeProject}
                                                            />
                                                            Select All
                                                        </label>
                                                                      {customisedProjectList && customisedProjectList.map((d, index) => (
                                                                    <label key={index}  className='py-1'>
                                                                    <input type="checkbox" name={d.name} id={`checkbox-${index}`} className='border mr-2' checked={selectedProjectCheckboxes[d.name] || false}
                                                                        onChange={handleProjectCheckboxChange} />
                                                                    {d.name}
                                                                    </label>
                                                                    ))}
                                                                    </div>
                                                                    <div className='flex justify-center'>
                                                                    <button className='small-button h-7 flex justify-center items-center' onClick={()=>{ downloadFiles('pdf', 'Projects',filteredProjectDetails )}}>Download</button>
                                                                    </div>
                                                        </Popover.Panel>
                                                        </Popover>
                                                        
                                                    </div>
                                                    {/* ):null} */}
                                                </div>
                                            </Popover.Panel>
                                        </Transition>
                                    </>
                                )}
                            </Popover>
                                    </NewToolTip>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className='rounded-xl shadow-md shadow-gray-200 dark:shadow-gray-950 bg-white py-4 px-4 md:px-7 mb-4 h-fit'>
                        <div className='flex justify-between items-center flex-wrap gap-2'>
                            <h3 className='heading-medium'>
                                <div className='flex items-center'>
                                    <p className='p-0 m-0 text-lightTextColor dark:!text-[#fff] text-base'>Show</p>
                                    <select
                                        value={sortTable.limit}
                                        onChange={event => {
                                            setSortTable({ ...sortTable, limit: event.target.value, pageNo: 1 });
                                        }}
                                        className='border py-1 rounded-md outline-none dark:bg-gray-900 w-16 text-sm px-2 mx-1'>
                                        <option className="dark:text-[#fff]" value={10}>10</option>
                                        <option className="dark:text-[#fff]" value={25}>25</option>
                                        <option className="dark:text-[#fff]" value={50}>50</option>
                                        <option className="dark:text-[#fff]" value={100}>100</option>
                                        <option className="dark:text-[#fff]" value={500}>500</option>
                                    </select>
                                    <p className='p-0 m-0 text-lightTextColor dark:text-[#fff] text-base'>Entries</p>
                                </div>
                            </h3>
                            <div className='flex items-center gap-2'>
                                <div className='flex items-center justify-end  flex-wrap gap-2' id='step2'>
                                    <SearchInput
                                        onChange={(event) => {
                                            setSearchKeyword(event.target.value);
                                            setType("search")
                                            setSortTable({ skip: 0, limit: 10, pageNo: 1 })
                                        }}
                                        placeholder={'Search a project'}
                                        value={searchKeyword}
                                    />
                                    <div className='relative'>
                                        <Filter {...{ users, setType, handleGetAllProject, handleGetAllUsers, handleGetFilterProject, handleFiterData, startLoading, stopLoading ,setProjectName,projectName,projectCode,setProjectCode,setSearchKeyword}} />
                                    </div>
                                    {/* <div className='relative mr-3'>
                                        <Filter type={'reset'} {...{ handleGetAllProject }}  />
                                    </div> */}
                                    <EditTableCol handleReset={handleReset} data={projectTableList} checkVisibility={checkVisibility} {...{ handleSelectCol }} />
                                    <NewToolTip message={"More"}>

                                        <DropDown
                                            data={bulkAction}
                                            defaultValue={''}
                                            icon={
                                                <span className='text-xl dark:text-[#fff] grey-link'>
                                                    <BsThreeDotsVertical />
                                                </span>
                                            }
                                            getData={undefined}
                                        />
                                    </NewToolTip>
                                </div>
                            </div>
                        </div>
                        <div className='mt-5 overflow-x-scroll relative shadow-md min-h[10vh] min-h-[70vh] lg:min-h-[48vh] xl:min-h-[56vh] 2xl:min-h-[70vh] max-h-[70vh] lg:max-h-[40vh] xl:max-h-[40vh] 2xl:max-h-[70vh]'>
                            <table className='table-style w-full'>
                                <thead className='!border-b-0 sticky top-0 z-40'>
                                    <tr className='text-gray-700 uppercase bg-blue-300 dark:bg-gray-700 dark:text-gray-400 rounded-t-lg'>
                                        {projectTableList &&
                                            projectTableList.map(function (
                                                data: {
                                                    isVisible: any;
                                                    sort: string;
                                                    name: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal;
                                                    value: any;
                                                },
                                                key: React.Key
                                            ) {
                                                return (
                                                    <React.Fragment key={key}>
                                                        {data.isVisible && (
                                                            <th
                                                                className={`text-base ${data.name === 'Description' ? 'w-[290px]' : 'w-[190px]'} ${data.sort !== null ? 'cursor-pointer' : ''}`}
                                                                onClick={() => {
                                                                    if (data.sort !== null) {
                                                                        if (data.sort === 'ASC') {
                                                                            handleShorting('desc', data.name, data.value);
                                                                        } else {
                                                                            handleShorting('asc', data.name, data.value);
                                                                        }
                                                                    }
                                                                }}
                                                            >
                                                            {data.name  !== "start Date" && data.name  !== "End Date" && data.name  !== "Updated At"&&data.name  !== "Created At"  && data.name  !== "Completed Date"? (
                                                                <Tooltip className={`max-w-[16rem] ${data.name === "Action" ? "hidden" :"block"} bg-gray-600 dark:text-[#fff] before:absolute before:top-[120%] before:-translate-y-[120%] before:-translate-x-[50%] before:left-[50%] before:transform before:rotate-45 before:border-gray-600 before: before:border-t before:border-[5px]`} content={'Name. A -> Z'}>
                                                                    <div className={`flex items-center justify-center ${(data.name === 'Description' || data.name === 'Project Name') ? '' : 'justify-center'}`}>
                                                                        {data.name}
                                                                        {data.sort && data.sort !== null && (
                                                                            data.sort === 'ASC' ? (
                                                                                <FaArrowDown />
                                                                            ) : (
                                                                                <FaArrowUp />
                                                                            )
                                                                        )}
                                                                    </div>
                                                                </Tooltip>
                                                            ):(
                                                                <Tooltip className={`max-w-[16rem] ${data.name === "Action" ? "hidden" :"block"} bg-gray-600 dark:text-[#fff] before:absolute before:top-[120%] before:-translate-y-[120%] before:-translate-x-[50%] before:left-[50%] before:transform before:rotate-45 before:border-gray-600 before: before:border-t before:border-[5px]`} content={data.sort === 'DESC'?"Sort:Newest to Oldest":"Sort:Oldest to Newest"}>
                                                                    <div className={`flex items-center justify-center ${(data.name === 'Description' || data.name === 'Project Name') ? '' : 'justify-center'}`}>
                                                                        {data.name}
                                                                        {data.sort && data.sort !== null && (
                                                                            data.sort === 'ASC' ? (
                                                                                <FaArrowDown />
                                                                            ) : (
                                                                                <FaArrowUp />
                                                                            )
                                                                        )}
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
                                <tbody className='border-b'>
                                    {projectDetails && projectDetails.length === 0 && (
                                        <tr>
                                            <th colSpan={2}>No data</th>{' '}
                                        </tr>
                                    )}
                                    {!projectDetails && (
                                        <tr>
                                            <th colSpan={10} className='items-center'>
                                                <TinnySpinner />
                                            </th>
                                        </tr>
                                    )}
                                    {projectDetails &&
                                        projectDetails.map(function (project, key) {
                                            return (
                                                <tr className='' key={key}>
                                                    {/* {checkVisibility("type") && <td className={"w-[80px]"}><Image src={AVTAR_URL} alt="Project avtar" width={25} height={15} /></td>} */}
                                                    {checkVisibility('projectName') && (
                                                        <td className={'w-[190px] cursor-pointer text-sm font-medium text-gray-900 hover:text-brandBlue border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='flex items-center justify-start'>
                                                                {/* <Image src={AVTAR_URL + project.projectName + '.svg'} alt='Project avtar' width={30} height={20} /> */}
                                                                <a
                                                                    onClick={event => {
                                                                        router.push('/w-m/projects/' + project._id);
                                                                    }}
                                                                    className='break-words w-[70%] ml-3 '>
                                                                    {' '}
                                                                    {project.projectName}
                                                                </a>
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('projectCode') && (
                                                        <td className={'w-[190px] truncate border-l-[1px] border-[#e5e5e5]'}>
                                                            <span className='flex items-center justify-center text-gray-700 hover:text-gray-900 dark:text-gray-400 dark:hover:text-[#fff] break-words w-[100%]'>
                                                                {project.projectCode}

                                                            </span>
                                                        </td>
                                                    )}
                                                    {checkVisibility('description') && (
                                                        <td className={'w-[290px] border-l-[1px] border-[#e5e5e5] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className=' items-center justify-center break-all'>
                                                                {project?.description?.length > 95 ? (
                                                                    <>
                                                                        {/* {project?.description.slice(0, 95)}... */}

                                                                        <div dangerouslySetInnerHTML={{ __html: project?.description.slice(0, 95) }} />
                                                                    </>
                                                                ) : (
                                                                    <div dangerouslySetInnerHTML={{ __html: project?.description }} /> ?? '------'
                                                                )}
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('startDate') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            {' '}
                                                            <p className='outline-brandBlue border-none flex items-center justify-center break-all w-[100%]'> {formatedDate(project.startDate)} </p>
                                                        </td>
                                                    )}
                                                    {checkVisibility('endDate') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            {' '}
                                                            <p className='outline-brandBlue border-none flex items-center justify-center break-all w-[100%]'> {formatedDate(project.endDate)} </p>{' '}
                                                        </td>
                                                    )}
                                                    {/* {checkVisibility('owner') && (
                                                <td className={'w-[180px]'}>
                                                    <div className='flex mb-5 -space-x-4'>
                                                        {project.userAssigned?.filter(function ({ role }) {
                                                            return role === 'owner';
                                                        }).length == 0 && <>Not Assigned</>}
                                                        {project.userAssigned
                                                            ?.filter(function (d) {
                                                                return d ? d.role === 'owner' : [];
                                                            })
                                                            .map(function (d1: { firstName: any; profilePic: string }) {
                                                                return d1 ? (
                                                                    <ToolTip className='relative w-[38px] bg-white h-[38px] shadow-md rounded-full' message={d1.firstName}>
                                                                        <img
                                                                            src={d1.profilePic??USER_AVTAR_URL + d1.firstName + ".svg"}
                                                                            className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                            alt='-'
                                                                        />
                                                                    </ToolTip>
                                                                ) : (
                                                                    ' '
                                                                );
                                                            })}
                                                    </div>
                                                </td>
                                            )} */}
                                                    {checkVisibility('owner') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='-space-x-4 flex items-center justify-center'>

                                                                {filterOwner(project.userAssigned) && filterOwner(project.userAssigned).length == 0 ? <>Not Assigned</>
                                                                    :
                                                                    <>
                                                                        {filterOwner(project.userAssigned) && filterOwner(project.userAssigned).length <= 1 ?

                                                                            filterOwner(project.userAssigned).map((d) => {


                                                                                return (
                                                                                    <ToolTip className='relative w-[30px] bg-white h-[30px] shadow-md rounded-full' message={d.firstName} key={d.firstName}
                                                                                        userId={d._id} isAdmin={d.isAdmin}

                                                                                    >


                                                                                        <img onClick={()=>handleUserClick(d.isAdmin ,d._id ,d.isSuspended)}
                                                                                            src={d.profilePic ?? USER_AVTAR_URL + d.firstName + ".svg"}
                                                                                            className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                            alt='-'
                                                                                        />
                                                                                    </ToolTip>
                                                                                )

                                                                            })

                                                                            : (
                                                                                <div className='flex items-center justify-center -space-x-4'>
                                                                                    <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group'>
                                                                                        <img
                                                                                            className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                            src={project.userAssigned === undefined ? [] : filterOwner(project.userAssigned)[0].profilePic ?? USER_AVTAR_URL + `${filterOwner(project.userAssigned)[0].firstName}.svg`}
                                                                                            alt=''
                                                                                        />
                                                                                    </div>
                                                                                    {/* <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group' >
                                                                                        <img
                                                                                            className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                            src={project.userAssigned === undefined ? [] : filterOwner(project.userAssigned)[1].profilePic ?? USER_AVTAR_URL + `${filterOwner(project.userAssigned)[1].firstName}.svg`}
                                                                                            alt=''
                                                                                        />
                                                                                    </div> */}
                                                                                    <MemberModal members={project.userAssigned ? filterOwner(project.userAssigned) : ""} remainingCount={filterOwner(project.userAssigned)?.length - 1} />
                                                                                </div>
                                                                            )
                                                                        }
                                                                    </>
                                                                }
                                                            </div>
                                                        </td>
                                                    )}

                                                    {checkVisibility('manager') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='-space-x-4 flex items-center justify-center'>
                                                                {filterManager(project.userAssigned) && filterManager(project.userAssigned).length == 0 ? <>Not Assigned</>
                                                                    :
                                                                    <>
                                                                        {filterManager(project.userAssigned) && filterManager(project.userAssigned).length <= 1 ?

                                                                            filterManager(project.userAssigned).map((d) => {
                                                                                return (
                                                                                    <ToolTip className='relative w-[30px] bg-white h-[30px] shadow-md rounded-full' message={d.firstName} key={d.firstName}

                                                                                    >
                                                                                        <img onClick={()=>handleUserClick(d.isAdmin ,d._id,d.isSuspended)} style={{ cursor: 'pointer' }}
                                                                                            src={d.profilePic ?? USER_AVTAR_URL + d.firstName + ".svg"}
                                                                                            className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                            alt='-'
                                                                                        />
                                                                                    </ToolTip>
                                                                                )

                                                                            })

                                                                            : (
                                                                                <div className='flex items-center -space-x-4'>
                                                                                    <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group'>
                                                                                        <img onClick={()=>handleUserClick(project.userAssigned.isAdmin ,project.userAssigned._id,project.userAssigned.isSuspended)} style={{ cursor: 'pointer' }}
                                                                                            className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                            src={project.userAssigned === undefined ? [] : filterManager(project.userAssigned)[0].profilePic ?? USER_AVTAR_URL + `${filterManager(project.userAssigned)[0].firstName}.svg`}
                                                                                            alt=''
                                                                                        />
                                                                                    </div>
                                                                                    {/* <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group' >
                                                                                        <img
                                                                                            className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                            src={project.userAssigned === undefined ? [] : filterManager(project.userAssigned)[1].profilePic ?? USER_AVTAR_URL + `${filterManager(project.userAssigned)[1].firstName}.svg`}
                                                                                            alt=''
                                                                                        />
                                                                                    </div> */}
                                                                                    <MemberModal members={project.userAssigned ? filterManager(project.userAssigned) : ""} remainingCount={filterManager(project.userAssigned)?.length - 1} />
                                                                                </div>
                                                                            )
                                                                        }
                                                                    </>
                                                                }
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('actualBudget') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='flex items-center justify-center break-all w-[100%]'>
                                                                {project.actualBudget} {project.currencyType}{' '}
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('plannedBudget') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='flex items-center justify-center break-all w-[100%]'>
                                                                {project.plannedBudget} {project.currencyType}{' '}
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('taskCount') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='flex items-center justify-center w-[100%]'>
                                                                <label
                                                                    // onClick={() => {
                                                                    //     router.push('/w-m/tasks/all?projectId=' + project._id);
                                                                    // }}
                                                                    className='cursor-pointer flex justify-center bg-blue-700 text-white text-center rounded text-base px-4  mr-2 max-w-[50px] overflow-hidden w-full text-ellipsis whitespace-nowrap'>
                                                                    {project.taskCount ? project.taskCount : 0}
                                                                </label>
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility("userAssigned") || checkVisibility("members")   && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='-space-x-4 flex items-center justify-center'>
                                                                {filterMembers(project.userAssigned)?.length == 0 && <>Not Assigned</>}

                                                                {filterMembers(project.userAssigned)?.length <= 1 ? (
                                                                    filterMembers(project.userAssigned).map(function (d1) {
                                                                        return d1 ? (
                                                                            <ToolTip className='relative w-[30px] h-[30px] shadow-md rounded-full' message={d1.firstName + ' ' + d1.lastName}

                                                                            >
                                                                                <img onClick={()=>handleUserClick(d1.isAdmin ,d1._id,d1.isSuspended)} style={{ cursor: 'pointer' }}
                                                                                    src={project.profilePic ?? USER_AVTAR_URL + d1.firstName + '.svg'}
                                                                                    className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                    alt='-'
                                                                                />
                                                                            </ToolTip>
                                                                        ) : (
                                                                            ' '
                                                                        );
                                                                    })
                                                                ) : (
                                                                    // <ToolTip
                                                                    //     paddingfortooltip={'w-[30vw]'}
                                                                    //     message={
                                                                    //         project.userAssigned != null
                                                                    //             ? project.userAssigned.map(function (d) {
                                                                    //                 return ' ' + d.firstName + ' ' + d.lastName;
                                                                    //             })
                                                                    //             : ''
                                                                    //     }>
                                                                    <div className='flex items-center -space-x-4'>
                                                                        <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group'>
                                                                            <img
                                                                                className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                src={filterMembers(project.userAssigned) === undefined ? [] : filterMembers(project.userAssigned)[0].profilePic ?? USER_AVTAR_URL + `${filterMembers(project.userAssigned)[0].firstName}.svg`}
                                                                                alt=''
                                                                            />
                                                                        </div>
                                                                        {/* <div className='relative w-[30px] h-[30px] shadow-md rounded-full  flex flex-col items-center group'> */}
                                                                        {/* <img
                                                                                className='bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                                src={filterMembers(project.userAssigned) === undefined ? [] : filterMembers(project.userAssigned)[1].profilePic ?? USER_AVTAR_URL + `${filterMembers(project.userAssigned)[1].firstName}.svg`}
                                                                                alt=''
                                                                            /> */}
                                                                        {/* </div> */}
                                                                        <MemberModal members={project.userAssigned ? filterMembers(project.userAssigned) : ""} remainingCount={filterMembers(project.userAssigned)?.length - 1} />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('progress') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            {project.progress < 40 ? (
                                                                <div className=' flex items-center justify-center'>
                                                                    <span className='flex items-center justify-start text-defaultTextColor text-base w-[15%]'>{(project.progress ? project.progress : 0) + '%'}</span>
                                                                    <div className='flex items-center justify-start ml-2 bg-veryLightGrey h-2 rounded-full dark:bg-veryLightGrey w-[80%] '>
                                                                        <div
                                                                            className='bg-redColor text-[0.5rem] h-2 font-medium text-blue-100 text-center p-0.5 leading-none rounded-full'
                                                                            style={{ width: (project.progress ? project.progress : 0) + '%' }}></div>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className=' flex items-center justify-center'>
                                                                    <span className='flex items-center justify-start text-defaultTextColor text-base w-[15%]'>{(project.progress ? project.progress : 0) + '%'}</span>
                                                                    <div className='flex items-center justify-start ml-2 bg-veryLightGrey h-2 rounded-full dark:bg-veryLightGrey w-[80%] '>
                                                                        <div
                                                                            className='bg-brandBlue text-[0.5rem] h-2 font-medium text-blue-100 text-center p-0.5 leading-none rounded-full'
                                                                            style={{ width: (project.progress ? project.progress : 0) + '%' }}></div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </td>
                                                    )}
                                                    {checkVisibility('status') && (
                                                        <td className='w-[190px] border-l-[1px] border-[#e5e5e5]'>
                                                            <div className='flex items-center justify-center'>
                                                                <DropDownWithTick
                                                                    paddingForDropdown={'py-2'}
                                                                    onChangeValue={handleAssignRole}
                                                                    selectedData={project}
                                                                    data={statusDetails}
                                                                    value={project.status}
                                                                    handle={undefined}
                                                                    className={'relative text-center'}
                                                                />
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('clientName') && <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}><div className='flex items-center justify-center break-all w-[100%]'>{Array.isArray(project.clientCompany) && project.clientCompany.length > 0 ? project?.clientCompany.filter(item => !item.key).map(company => company?.clientName).join(','): 'Not Assigned'}</div></td>}
                                                    {checkVisibility('completedDate') && <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}><div className='flex items-center justify-center break-all w-[100%]'>{formatedDate(project.completedDate ? project.completedDate : 'Not Completed')}</div></td>}
                                                    {checkVisibility('reason') && (<td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}><div className='flex items-center justify-center break-all w-[100%]'>
                                                        {project.reason && project.reason.length > 95 ? (
                                                            <>
                                                                {project.reason.substring(0, 95)}...
                                                            </>
                                                        ) : (
                                                            <NewToolTip message="No Overdue found">
                                                                -----
                                                            </NewToolTip>
                                                        )}
                                                    </div>
                                                    </td>
                                                    )}
                                                    {checkVisibility('clientCompany') && (
                                                            <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                                 <div className='flex items-center justify-center break-all w-[100%]'>
                                                                      {Array.isArray(project.clientCompany) && project.clientCompany.length > 0 ? project?.clientCompany.filter(item => !item.clientName).map(company => company.key).join(', '): 'Not Assigned'}
                                                                 </div>
                                                            </td>
                                                    )}
                                                    {checkVisibility('projectCreatedBy') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='-space-x-4 flex items-center justify-center'>
                                                                {project.projectCreatedBy && (
                                                                    <ToolTip className='relative w-[30px] h-[30px] bg-white shadow-md rounded-full' message={project.projectCreatedBy.firstName} >
                                                                        <img onClick={()=>handleUserClick(project.projectCreatedBy.isAdmin ,project.projectCreatedBy.Id,project.projectCreatedBy.isSuspended)} style={{ cursor: 'pointer' }}
                                                                            src={project.projectCreatedBy.profilePic ?? USER_AVTAR_URL + project?.projectCreatedBy?.firstName + '.svg'}
                                                                            className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full p-1 w-10 h-10 rounded-full'
                                                                            alt='user'
                                                                        />
                                                                    </ToolTip>
                                                                )}
                                                            </div>
                                                        </td>
                                                    )}
                                                    {checkVisibility('createdAt') && <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                        <div className='flex items-center justify-center break-all w-[100%]'>
                                                            {formatedDate(project.createdAt)}
                                                        </div>

                                                    </td>}

                                                    {checkVisibility('updatedAt') && <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                        <div className='flex items-center justify-center break-all w-[100%]'>
                                                            {formatedDate(project.updatedAt ? project.updatedAt : 'Not Updated')}
                                                        </div>

                                                    </td>}

                                                    {checkVisibility('action') && (
                                                        <td className={'w-[190px] border-l-[1px] border-[#e5e5e5]'}>
                                                            <div className='flex items-center justify-center text-xl'>
                                                                <NoSsr>
                                                                    {(permission && permission.edit === true) || Cookies.get('isAdmin') === 'true' ? (
                                                                        <ToolTip message={'Edit/View'}>
                                                                            <CreateOrEditProjectModel
                                                                                type={'edit'}
                                                                                data={project}
                                                                                {...{
                                                                                    users,
                                                                                    handleGetAllProject,
                                                                                    handleGetAllUsers,
                                                                                    handleGetAllGroup,
                                                                                    startLoading,
                                                                                    stopLoading,
                                                                                    groupList,
                                                                                    setSortTable,
                                                                                    clientDetails,
                                                                                    roleList,
                                                                                    sortTable
                                                                                }}
                                                                            />
                                                                        </ToolTip>
                                                                    ) : (
                                                                        <></>
                                                                    )}
                                                                    {(permission && permission.delete === true) || Cookies.get('isAdmin') === 'true' ? (
                                                                        <ToolTip message={'Delete'}>
                                                                            <button
                                                                                className='red-link'
                                                                                onClick={() => {
                                                                                    setDeleteMessage('Delete Project ' + '"' + project.projectName + '"');
                                                                                    setDeleteProjectId(project._id);
                                                                                    setOpenDeleteModel(true);
                                                                                }}>
                                                                                <AiOutlineDelete />
                                                                            </button>
                                                                        </ToolTip>
                                                                    ) : (
                                                                        <></>
                                                                    )}
                                                                </NoSsr>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </div>
                        {projectDetails && projectDetails.length != 0 && (
                            <div className='flex justify-between items-center'>
                                <p className='p-0 m-0 text-lightTextColor dark:text-[#fff] text-base sm:my-4 my-2'>
                                    Showing {sortTable.limit * (sortTable.pageNo - 1) + 1} to {sortTable.limit * sortTable.pageNo < projectCount ? sortTable.limit * sortTable.pageNo : projectCount}
                                    {' '} of {projectCount}
                                </p>
                                <div className='flex items-center '>
                                    <button
                                        disabled={sortTable.pageNo == 1}
                                        onClick={() => {
                                            setSortTable({ ...sortTable, pageNo: sortTable.pageNo - 1, skip: (sortTable.limit * sortTable.pageNo) - (sortTable.limit * 2) });
                                            handlePaginationProject('?skip=' + ((sortTable.limit * sortTable.pageNo) - (sortTable.limit * 2)) + '&limit=' + sortTable.limit);
                                        }}
                                        className='disabled:opacity-25  disabled:cursor-not-allowed  arrow_left border mx-1 bg-veryveryLightGrey cursor-pointer hover:bg-defaultTextColor hover:text-white'>
                                        <MdKeyboardArrowLeft className="dark:text-[#fff]"/>
                                    </button>
                                    <div className='pages'>
                                        <p className='p-0 m-0 text-lightTextColor dark:text-[#fff] text-base sm:my-4 my-2'>
                                            Page <span>{sortTable.pageNo}</span>
                                        </p>
                                    </div>
                                    <button
                                        disabled={sortTable.pageNo === Math.ceil(projectCount / sortTable.limit)}
                                        onClick={() => {
                                            handlePaginationProject('?skip=' + sortTable.limit * sortTable.pageNo + '&limit=' + sortTable.limit);
                                            setSortTable({
                                                ...sortTable, pageNo: sortTable.pageNo + 1,
                                                skip: sortTable.pageNo * sortTable.limit
                                            });
                                        }}
                                        className='disabled:cursor-not-allowed  arrow_right border mx-1 bg-veryveryLightGrey cursor-pointer hover:bg-defaultTextColor hover:text-white'>
                                        <MdKeyboardArrowRight className="dark:text-[#fff]"/>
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
                        onClick={handleDeleteProjectById}
                    />
                    <DeleteConformation
                        open={openDeleteAllModel}
                        close={() => {
                            setOpenDeleteAllModel(!openDeleteAllModel);
                        }}
                        message={'Delete All projects'}
                        onClick={handleDeleteAllProject}
                    />
                </>
            )}
            </NoSsr>
        </>
    );
};
export default Index;
