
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

// export default app;
module.exports = app;
