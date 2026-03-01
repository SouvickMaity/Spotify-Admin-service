
import axios from "axios";
import dotenv from "dotenv";
import multer from "multer";

dotenv.config();



    // ================= AUTH MIDDLEWARE =================

    export const isAuth = async (req, res, next) => {
    try {
        const token = req.headers.token;

        if (!token) {
        return res.status(403).json({
            message: "Please Login",
        });
        }

        
        const { data } = await axios.get(
        `${process.env.USER_URL}/api/v1/user/me`,
        {
            headers: {
            token,
            },
        }
        );

        req.user = data;

        next();
    } catch (error) {
        console.error("Auth Error:", error);

        return res.status(403).json({
        message: "Please Login",
        });
    }
    };

    // ================= MULTER SETUP =================

    const storage = multer.memoryStorage();

    const uploadFile = multer({ storage }).single("file");

    export default uploadFile;

