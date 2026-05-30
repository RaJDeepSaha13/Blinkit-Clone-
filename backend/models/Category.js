import mongoose from 'mongoose';

const categorySchema = mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    color: { type: String, required: true },
    bg: { type: String, required: true },
  }
);

const Category = mongoose.model('Category', categorySchema);
export default Category;
