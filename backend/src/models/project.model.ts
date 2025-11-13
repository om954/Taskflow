import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  name: string;
  description?: string;
  status: "Active" | "Completed" | "On Hold";
  startDate?: Date;
  endDate?: Date;

  owner: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  invitations: mongoose.Types.ObjectId[];
}

const projectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    description: String,
    status: { type: String, enum: ["Active", "Completed", "On Hold"], default: "Active" },

    startDate: Date,
    endDate: Date,

    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },

    members: [{ type: Schema.Types.ObjectId, ref: "User" }],

    invitations: [{ type: Schema.Types.ObjectId, ref: "User" }]
  },
  { timestamps: true }
);

export default mongoose.model<IProject>("Project", projectSchema);
