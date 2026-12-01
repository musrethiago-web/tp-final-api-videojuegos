import mongoose from "mongoose";
import Game from "../models/Game.js";

export const getGames = async (req, res) => {
    try {
        const games = await Game.find()
            .populate("createdBy", "username")
            .sort({ createdAt: -1 });
        res.json(games);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener el catalogo" });
    }
};

export const getGameById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "ID de juego invalido" });
        }

        const game = await Game.findById(req.params.id).populate("createdBy", "username");
        if (!game) {
            return res.status(404).json({ message: "Juego no encontrado" });
        }

        res.json(game);
    } catch (error) {
        res.status(500).json({ message: "Error al buscar el juego" });
    }
};

export const createGame = async (req, res) => {
    try {
        const { title, genre, platform, releaseYear, price } = req.body;

        const newGame = await Game.create({
            title,
            genre,
            platform,
            releaseYear,
            price,
            createdBy: req.user.id,
        });

        const populated = await newGame.populate("createdBy", "username");
        res.status(201).json(populated);
    } catch (error) {
        if (error.name === "ValidationError") {
            const msg = Object.values(error.errors).map((e) => e.message).join(", ");
            return res.status(400).json({ message: msg });
        }
        res.status(500).json({ message: "Error al registrar el juego" });
    }
};

export const updateGame = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "ID de juego invalido" });
        }

        const game = await Game.findById(req.params.id);
        if (!game) {
            return res.status(404).json({ message: "Juego no encontrado" });
        }

        if (game.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: "No tienes permiso para editar este registro" });
        }

        const updated = await Game.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate("createdBy", "username");

        res.json(updated);
    } catch (error) {
        if (error.name === "ValidationError") {
            const msg = Object.values(error.errors).map((e) => e.message).join(", ");
            return res.status(400).json({ message: msg });
        }
        res.status(500).json({ message: "Error al actualizar el juego" });
    }
};

export const deleteGame = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "ID de juego invalido" });
        }

        const game = await Game.findById(req.params.id);
        if (!game) {
            return res.status(404).json({ message: "Juego no encontrado" });
        }

        if (game.createdBy.toString() !== req.user.id) {
            return res.status(403).json({ message: "No tienes permiso para eliminar este registro" });
        }

        await game.deleteOne();
        res.json({ message: "Juego eliminado del catalogo" });
    } catch (error) {
        res.status(500).json({ message: "Error al eliminar el juego" });
    }
};