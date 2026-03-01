import express, { json } from "express";
import dotenv from "dotenv";
import cloudinary from "cloudinary";
import cors from "cors";
import { sql } from "./config/db.js";
import adminRoutes from "./route.js";
import redis from "redis";


const app= express();
dotenv.config();
app.use(cors());
app.use(express.json());



// export const redisClient = redis.createClient({
//     password:process.env.REDIS_PASSWORD,
//     socket:{
//         host:"redis-15970.c212.ap-south-1-1.ec2.cloud.redislabs.com",
//         port:15970
//     }
// });

// redisClient.connect().then(()=>console.log("connected to redis")).catch(console.error);



export const redisClient = redis.createClient({
    password:process.env.REDIS_PASSWORD,
    socket: {
        host: "redis-15970.c212.ap-south-1-1.ec2.cloud.redislabs.com",
        port: 15970,
        reconnectStrategy: (retries) => {
            console.log("Redis reconnect attempt:", retries);
            return Math.min(retries * 100, 3000); // retry delay
        }
    }
});

// ✅ VERY IMPORTANT
   redisClient.on("connect", () => {
    console.log("🔌 Redis Connected");
    });

    redisClient.on("ready", () => {
    console.log("✅ Redis Ready");
    });

    redisClient.on("reconnecting", () => {
    console.log("♻️ Redis Reconnecting...");
    });

    redisClient.on("end", () => {
    console.log("❌ Redis Connection Closed");
    });

    redisClient.on("error", (err) => {
    console.error("Redis Error:", err.message);
    });

redisClient.connect().then(()=>console.log("connected to redis")).catch(console.error);



cloudinary.v2.config({
    cloud_name:process.env.CLOUD_NAME,
    api_key:process.env.CLOUD_API_KEY,
    api_secret:process.env.CLOUD_API_SECRET,
});


async function initDB(){
    try {
        await sql`
        CREATE TABLE IF NOT EXISTS albums(
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description VARCHAR(255) NOT NULL,
          thumbnail VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;

        await sql`
          CREATE TABLE IF NOT EXISTS songs(
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description VARCHAR(255) NOT NULL,
          thumbnail VARCHAR(255),
          audio VARCHAR(255) NOT NULL,
          album_id INTEGER REFERENCES albums(id) ON DELETE SET NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;

        console.log("Database initialized successfully");

    } catch (error) {
        console.log("Error initDb", error);
    }
}


app.use("/api/v1",adminRoutes);


const port=process.env.PORT;

initDB().then(()=>{
    app.listen(port,()=>{
    console.log(`server is running on port ${port}`);
    })
});


