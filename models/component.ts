import mongoose, { type Document, type Model, Schema } from "mongoose"

export interface IComponent extends Document<string> {
  _id: string
  name: string
  code: string
  description?: string
  createdAt: Date
  updatedAt: Date
}

const componentSchema = new Schema<IComponent>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true },
    description: { type: String, trim: true },
  },
  {
    timestamps: true,
    collection: "component",
  }
)

export const Component: Model<IComponent> =
  mongoose.models.Component ||
  mongoose.model<IComponent>("Component", componentSchema, "component")

export default Component
