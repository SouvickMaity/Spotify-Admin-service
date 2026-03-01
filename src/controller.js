
import getBuffer from "./config/dataUri.js";
import cloudinary from "cloudinary";
import { sql } from "./config/db.js";
import { redisClient } from "./index.js";


    export const addAlbum = async (req, res) => {
    try {
        if (!req.user || req.user.role !== "admin") {
        return res.status(401).json({ message: "You are not admin" });
        }

        const { title, description } = req.body;
        const file = req.file;

        if (!file) {
        return res.status(400).json({ message: "No file to upload" });
        }

        const fileBuffer = getBuffer(file);

        if (!fileBuffer?.content) {
        return res.status(500).json({
            message: "Failed to generate file buffer",
        });
        }

        const cloud = await cloudinary.v2.uploader.upload(
        fileBuffer.content,
        { folder: "albums" }
        );

        const result = await sql`
        INSERT INTO albums (title, description, thumbnail)
        VALUES (${title}, ${description}, ${cloud.secure_url})
        RETURNING *
        `;

        if (redisClient.isReady) {
        await redisClient.del("albums");
        }

        return res.json({
        message: "Album Created",
        album: result[0],
        });

    } catch (error) {
        console.error("Add Album Error:", error);
        return res.status(500).json({
        message: "Error creating album",
        });
    }
    };



export const addsong = async(req,res)=>{
    try {
        if (!req.user || req.user.role !== "admin") {
        return res.status(401).json({ message: "You are not admin" });
        }

        const { title, description,album } = req.body;
    
        const isAlbum= await sql`SELECT * FROM albums WHERE id = ${album}`
        if(isAlbum.length===0){
            res.status(404).json({
                message:"no album with this id",
            });
            return;
        }
        
        const file = req.file;
        if (!file) {
        return res.status(400).json({ message: "No file to upload" });
        }

        const fileBuffer = getBuffer(file);
        if (!fileBuffer?.content) {
        return res.status(500).json({
            message: "Failed to generate file buffer",
        });
        }

        const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content,{
            folder: "songs",
            resource_type:"video"
        });

        const result= await sql`
        INSERT INTO songs (title, description, audio, album_id) VALUES
        (${title},${description},${cloud.secure_url},${album})
        `;

        if (redisClient.isReady) {
        await redisClient.del("songs");
        console.log("Cache invalidated for songs");
    }

        res.json({
            message:"song added"
        });
        
    
    } catch (error) {
        console.error("Add Song Error:", error);
        return res.status(500).json({
        message: "Error adding song",
        });
    }
}


export const addThumbnail  = async(req,res)=>{
    try {
         if (!req.user || req.user.role !== "admin") {
        return res.status(401).json({ message: "You are not admin" });
        }

        //const { song } = req.body;
    
        const isSong= await sql`SELECT * FROM songs WHERE id = ${req.params.id}`
        if(isSong.length===0){
            res.status(404).json({
                message:"no song with this id",
            });
            return;
        }
         
        const file = req.file;
        if (!file) {
        return res.status(400).json({ message: "No file to upload" });
        }

        const fileBuffer = getBuffer(file);
        if (!fileBuffer?.content) {
        return res.status(500).json({
            message: "Failed to generate file buffer",
        });
        }

        const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content);
        const result= await sql`
        UPDATE songs SET thumbnail = ${cloud.secure_url} WHERE id = ${req.params.id} RETURNING *
        `;

        if (redisClient.isReady) {
        await redisClient.del("songs");
        console.log("Cache invalidated for songs");
    }

        res.json({
            message:"thumbnail added",
            song:result[0],
        });
        
    } catch (error) {
         console.error("Add thumblen Error:", error);
        return res.status(500).json({
        message: "Error adding thumblen",
        });
    }
}



    export const deleteAlbum = async (req, res) => {
    try {
        if (req.user?.role !== "admin") {
        return res.status(401).json({
            message: "You are not admin",
        });
        }

        const { id } = req.params;

        const isAlbum = await sql`SELECT * FROM albums WHERE id = ${id}`;

        if (isAlbum.length === 0) {
        return res.status(404).json({
            message: "No album with this id",
        });
        }

        await sql`DELETE FROM songs WHERE album_id = ${id}`;
        await sql`DELETE FROM albums WHERE id = ${id}`;

        if (redisClient.isReady) {
        await redisClient.del("albums");
        console.log("Cache invalidated for albums");
        }

        if (redisClient.isReady) {
        await redisClient.del("songs");
        console.log("Cache invalidated for songs");
        }

        return res.json({
        message: "Album deleted successfully",
        });

    } catch (error) {
        console.error("Delete Album Error:", error);
        return res.status(500).json({
        message: "Internal Server Error",
        });
    }
    };


    export const deleteSong = async (req, res) => {
    try {
        if (req.user?.role !== "admin") {
        return res.status(401).json({
            message: "You are not admin",
        });
        }

        const { id } = req.params;

        const song = await sql`SELECT * FROM songs WHERE id = ${id}`;

        if (song.length === 0) {
        return res.status(404).json({
            message: "No song with this id",
        });
        }

        await sql`DELETE FROM songs WHERE id = ${id}`;

        if (redisClient.isReady) {
        await redisClient.del("songs");
        console.log("Cache invalidated for songs");
        }

        return res.json({
        message: "Song deleted successfully",
        });

    } catch (error) {
        console.error("Delete Song Error:", error);
        return res.status(500).json({
        message: "Internal Server Error",
        });
    }
    };



