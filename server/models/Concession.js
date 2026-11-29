import mongoose from "mongoose";

const concessionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    category: {
      type: String,
      enum: ["combo", "popcorn", "drink", "snack"],
      default: "combo",
    },
    image: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    stock: { type: Number, default: 999 },
  },
  { timestamps: true }
);

const Concession = mongoose.model("Concession", concessionSchema);

export default Concession;
