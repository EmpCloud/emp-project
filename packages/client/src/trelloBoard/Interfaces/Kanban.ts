import type { Key, ReactNode } from 'react';

export interface ILabel {
  item?:string;
  color: string;
  text?: string;
}
export interface ITask {
  subTaskStatus?: string | boolean;
  subTaskTitle?: ReactNode;
  _id?: Key;
  progress?: unknown;
  id: number;
  completed: boolean;
  text: string;
}
export interface ICard {
  [key: string]: any;
  assignedTo?: any;
  taskDetails?: string;
  attachment?: any;
  progress?: unknown;
  dueDate?: string ;
  subTasks?: ITask[];
  _id?: number;
  id: number;
  title: string;
  labels?: ILabel[];
  date: string;
  tasks: ITask[];
  desc?: string;
  priority?:string;
  subTaskTitle?:string;
  taskTitle?:string;
}
export interface IBoard {
  [key: string]: any;
  isDefault?: any;
  tasks?: ICard[];
  _id?: number;
  subTasks?: any;
  taskStatus?: string;
  id: number;
  title: string;
  cards: ICard[];
}
