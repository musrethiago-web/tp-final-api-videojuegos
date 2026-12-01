import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, "El nombre de usuario es obligatorio"],
            trim: true,
            minlength: [3, "El usuario debe tener al menos 3 caracteres"],
        },
        email: {
            type: String,
            required: [true, "El email es obligatorio"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, "Formato de email invalido"],
        },
        password: {
            type: String,
            required: [true, "La contrasena es obligatoria"],
            minlength: [6, "La contrasena debe tener al menos 6 caracteres"],
        },
    },
    { timestamps: true }
);

export default mongoose.model("User", userSchema);