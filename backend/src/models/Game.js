import mongoose from "mongoose";

const gameSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "El titulo es obligatorio"],
            trim: true,
        },
        genre: {
            type: String,
            required: [true, "El genero es obligatorio"],
            trim: true,
        },
        platform: {
            type: String,
            required: [true, "La plataforma es obligatoria"],
            trim: true,
        },
        releaseYear: {
            type: Number,
            required: [true, "El ano de lanzamiento es obligatorio"],
            min: [1970, "Ano invalido"],
            max: [2030, "Ano invalido"],
        },
        price: {
            type: Number,
            required: [true, "El precio es obligatorio"],
            min: [0, "El precio no puede ser negativo"],
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Game", gameSchema);