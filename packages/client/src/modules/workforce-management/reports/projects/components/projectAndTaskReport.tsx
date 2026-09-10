import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { getAllProject } from '../../../projects/api/get';
import { getAllSubTask, getAllTask } from '../../../task/api/get';
import NoSsr from '@COMPONENTS/NoSsr';
import toast from '../../../../../components/Toster/index';

const Task_grid_XL = dynamic(() => import('./ReportGrids/task_grid_xl'), { ssr: false });
const Activity_grid = dynamic(() => import('./ReportGrids/activity_grid'), { ssr: false });
const Subtask_grid_XL = dynamic(() => import('./ReportGrids/subtask_grid_XL'), { ssr: false });
const Member_Chart = dynamic(() => import('./ReportGrids/member_Chart'), { ssr: false });
const Project_grid_XL = dynamic(() => import('./ReportGrids/project_grid_xl'), { ssr: false });
const Project_task = dynamic(() => import('./ReportGrids/project_task'), { ssr: false });
const Project_budget_grid = dynamic(() => import('./ReportGrids/project_budget_grid'), { ssr: false });
const Project_by_status = dynamic(() => import('./ReportGrids/project_by_status'), { ssr: false });
const Budget_bubble = dynamic(() => import('./ReportGrids/budget_bubble'), { ssr: false });
export const Index = ({ projectSelected }: Record<string, any>) => {
    const [projectDetails, setProjectDetails] = useState<any>(null);
    const [taskList, setTaskList] = useState<any>(null);
    const [projectList, setProjectList] = useState<any>(null);
    const [subtaskCount, setSubtaskCount] = useState<any>(null);
    const [projectCount, setProjectCount] = useState<any>(0);
    const [id, setId] = useState<any>(null);
    const [taskCount, setTotalTaskCount] = useState<any>(null);
    useEffect(() => {
        if (projectSelected !== null) {
            setId(projectSelected?.item?._id);
            setTotalTaskCount(projectSelected?.item?.taskCount);
            setProjectList(projectSelected);
        }
    }, [projectSelected]);

    const handleGetAllProject = () => {
        getAllProject()
            .then(response => {
                if (response && response.data?.body?.status === 'success') {
                    setProjectDetails(response.data?.body?.data?.project);
                    setProjectCount(response.data?.body?.data.projectCount);
                    let projectList = response.data?.body.data.project.map(item => {
                        return {
                            text: item.projectName,
                            value: item._id ? item._id : [],
                            item,
                        };
                    });
                    setProjectList(projectList);
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Error',
                    });
                }
            })
            .catch(function (e) {
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
    };
    useEffect(() => {
        handleGetAllProject();
        handleGetAllTask();
        handleGetAllSubtask();
    }, []);

    const handleGetAllTask = (condition = '') => {
        getAllTask(condition)
            .then(response => {
                if (response.data?.body.status === 'success') {
                    let taskList = response.data?.body.data.tasks.map(item => {
                        return {
                            text: item.taskTitle,
                            value: item._id ? item._id : [],
                            item,
                        };
                    });
                    setTaskList(taskList);
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Error',
                    });
                }
            })
            .catch(function (e) {
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
    };

    const handleGetAllSubtask = () => {
        getAllSubTask()
            .then(response => {
                if (response.data?.body.status === 'success') {
                    setSubtaskCount(response.data?.body.data.subTaskCount);
                } else {
                    toast({
                        type: 'error',
                        message: response ? response.data.body.message : 'Error',
                    });
                }
            })
            .catch(function (e) {
                toast({
                    type: 'error',
                    message: e.response ? e.response.data.message : 'Something went wrong, Try again !',
                });
            });
    };

    return (
        <>
            <div className='w-full flex flex-col gap-5'>
                    <div className='2xl:w-full xl:w-full lg:w-full px-2'><Project_grid_XL  {...{ projectSelected}} /></div>           
                    <div className='2xl:w-full xl:w-full lg:w-full px-2'><Project_by_status {...{projectSelected }} /></div>
            </div>
            <div className='w-full flex gap-5 md:flex-row flex-col justify-between my-5'>
                    <div className='2xl:w-[49%] xl:w-[49%] lg:w-[50%] w-full px-2'><Project_task {...{projectSelected }} /></div>
                    <div className='2xl:w-[49%] xl:w-[49%] lg:w-[50%] w-full px-2'><Project_budget_grid {...{projectSelected }} /></div>
            </div>
            <div className='w-full flex gap-5 md:flex-row flex-col justify-between my-5'>
                    <div className='2xl:w-[49%] xl:w-[49%] lg:w-[50%] w-full px-2'><Budget_bubble {...{projectSelected }} /></div>
                    <div className='2xl:w-[49%] xl:w-[49%] lg:w-[50%] w-full px-2'><Member_Chart {...{projectSelected }} /></div>
            </div>
                <NoSsr>
                    <div className='2xl:w-full xl:w-full lg:w-[full] px-2'><Task_grid_XL {...{ taskCount }} Id={id} {...{projectSelected }}/></div>
                    <div className='2xl:w-full xl:w-full lg:w-[full] px-2'><Subtask_grid_XL Id={id} projectList={projectList} /></div>
                    <div className='2xl:w-full xl:w-full lg:w-[full] px-2'><Activity_grid Id={id} /></div>
                </NoSsr>
                            {/* <div className='w-full flex flex-wrap'>
                                            <Project_timeline  {...{ projectSelected}} />
                                 
                            </div> */}
        </>
    );
};

export default Index;
