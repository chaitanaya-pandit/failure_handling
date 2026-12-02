
// import express from "express";
// import { pool } from "./db/pool";

const express = require("express");

const { pool} =require("./db/pool");

const app = express();

app.use(express.json());

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "ok",
      database: "connected"
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      database: "unavailable"
    });
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "SeatRush Backend Engineering Lab"
  });
});
app.post("/events",async (req, res)=>{
  try {
    await pool.query("INSERT INTO events(event_name,city,event_date) VALUES($1,$2,$3)",[req.body.event_name,req.body.city,req.body.event_date]);
    res.status(201).json({
      message: "Event created successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating event"
    });
  }
});
app.get("/events",async(req,res)=>{
  try{
    const result = await pool.query("SELECT * FROM events");
    res.status(200).json(result);

  }catch(error){
    res.status(500).json({
      message: "Error fetching events"
    });
  }
})

app.get("/events/:id",async(req,res)=>{
  try{
    const result= await pool.query("SELECT *FROM events WHERE id=$1", [req.params.id]);
    if(result.rows.length == 0){
      res.status(404).json({
        message: "Event not found"
      })
    }else{
      res.status(200).json(result.rows[0]);
    }
  }catch(error){
    res.status(500).json({
      message: "Error fetching event"
    });
  }
})

app.post("events/:id/seats",async(req,res)=>{
  try{
    await pool.query("INSERT INTO seats(event_id,seat_number,price) VALUES($1,$2,$3)",[req.params.id,req.body.seat_number,req.body.price]);
    res.status(201).json({
      message: "Seat created successfully"
    });
  }catch(error){
    res.status(500).json({
      message: "Error creating seat"
    });
  }
})
app.get("/events/:id/seats",async(req,res)=>{
  try{
    const result = await pool.query("SELECT * FROM seats WHERE event_id=$1",[req.params.id]);
    res.status(200).json(result.rows);

  }catch (error){
    res.status(500).json({
      message: "Error fetching seats"
    });
  }
})

// export default app;
module.exports = app;
