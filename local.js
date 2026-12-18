import { DatabaseSync } from "node:sqlite"
export const local = new DatabaseSync(":memory:")
export const DB = {prepare(sql){const stmt=local.prepare(sql);return {run:()=>stmt.run(), bind:(...args)=>({run:()=>stmt.run(...args)})}}}
