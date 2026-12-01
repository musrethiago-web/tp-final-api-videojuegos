import { Router } from "express";
import {
    getGames,
    getGameById,
    createGame,
    updateGame,
    deleteGame,
} from "../controllers/game.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", getGames);
router.get("/:id", getGameById);

router.post("/", verifyToken, createGame);
router.put("/:id", verifyToken, updateGame);
router.patch("/:id", verifyToken, updateGame);
router.delete("/:id", verifyToken, deleteGame);

export default router;