import httpClient from '@HELPER/httpClient';
import { apiAuthenticationHeader } from "@HELPER/function";
import Cookies from 'js-cookie';

export const deleteAllTask = async function () {
  try {
    return await httpClient.delete(process.env.TASK_API + "/task/delete",{
      headers: {
          'Content-Type': 'application/json',
          'x-access-token': Cookies.get('token'),
      },
  });
  } catch (error) {
    throw error;
  }
};
export const deleteTaskById = async function (id) {
  try {
    return await httpClient.delete(
      process.env.TASK_API + "/task/delete?id="+id,{
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    }
    );
  } catch (error) {
    throw error;
  }
};

export const deleteSubTaskById = async function (id,updateCardValues) {
  try {
    return await httpClient.delete(
      process.env.TASK_API + "/subtask/delete?subTaskId=" + id,{
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    }
    );
  } catch (error) {
    updateCardValues();
    throw error;

  }
};
export const deleteSubTask = async function (id,updateCardValues) {
  try {
    return await httpClient.delete(
      process.env.TASK_API + "/subtask/delete" +id,{
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    }
    );
  } catch (error) {
    updateCardValues();
    throw error;

  }
};

export const deleteTaskStatusById = async function (id) {
  try {
    return await httpClient.delete(
      process.env.TASK_API + "/task-status/delete?id="+id,{
        headers: {
            'Content-Type': 'application/json',
            'x-access-token': Cookies.get('token'),
        },
    }
    );
  } catch (error) {
    throw error;
  }
};
export const deleteCommentApi=async function (id: any){ 
  let config={
      method: 'delete',
      maxBodyLength: Infinity,
      url: process.env.TASK_API + '/task/comment/delete?comment_id='+id,
      headers: {
          'Content-Type': 'application/json',
          'x-access-token': Cookies.get('token'),
      },
  }
  let response=await httpClient.request(config)
  return response?.data ? response?.data : null 
}
