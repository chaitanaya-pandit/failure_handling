// import pg from "pg";

import process = require("process");

// import dotenv from "dotenv";
const pg= require("pg");
const dotenv=require("dotenv");

dotenv.config();

const pool= new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max:5
})

pool.on("error",(error)=>{
    console.error("Unexpected error on idle client", error);
})

module.exports={pool};
