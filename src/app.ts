
// import express from "express";
// import { pool } from "./db/pool";

const express = require("express");

const { pool} =require("./db/pool");
const { connectRedis ,redisclient}= require("./config/redis")
const app = express();
connectRedis();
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

    await redisclient.del("event:all");
    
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

    const cache_events= await redisclient.get("event:all");

    if(cache_events){
      return res.status(200).json({
        source:"redis",
        data:JSON.parse(cache_events)
      })
    }

    const db_events=  await pool.query(" select * from events");

    if(db_events.rows.length == 0){
      return res.status(401).json({
        message:" no events is found"
      })
    }

    await redisclient.set("event:all",
      JSON.stringify(db_events.rows),
    { EX:60});

    return res.status(200).json({
      source:"db_pg",
      data: db_events.rows
    });
    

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

app.post("/events/:id/seats",async(req,res)=>{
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

app.post("/bookings",async(req,res)=>{
  try{
    await pool.query("BEGIN");
    const availableseat = await pool.query("SELECT * FROM seats WHERE seat_id= $1 AND status='available' FOR UPDATE",[req.body.seat_id]);

    if(availableseat.rows.length === 0){
      await pool.query("ROLLBACK");
      return res.status(400).json({
        message: "Seat is not available"
      })
    }
    const seat= availableseat.rows[0];
    const create_booking= await pool.query("INSERT INTO bookings(user_id,seat_id,event_id) VALUES($1,$2,$3)",[req.body.user_id,req.body.seat_id,seat.event_id]);
    const update_seat = await pool.query("UPDATE seats SET status='booked' Where seat_id=$1",[req.body.seat_id]);
    await pool.query("COMMIT");
    res.status(201).json({
      message: "Booking created successfully"
    });

  }catch(error){
    await pool.query("ROLLBACK");
    res.status(500).json({
      message: "Error creating booking"
    });
  }
})

app.get("/debug/slow-query", async (req, res) => {
  try {
    await pool.query("SELECT pg_sleep(3)");

    res.json({
      message: "Query completed"
    });
  } catch (error) {
    res.status(500).json({
      message: "Query failed"
    });
  }
});

// export default app;
module.exports = app;
