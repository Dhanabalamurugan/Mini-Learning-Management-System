import mongoose, { Document, Schema, Types } from "mongoose";

export interface ILesson extends Document {
  title: string;
  content: string;
  order: number;
  course: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const lessonSchema = new Schema<ILesson>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    order: { type: Number, default: 1 },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  },
  { timestamps: true }
);

export const Lesson = mongoose.model<ILesson>("Lesson", lessonSchema);
