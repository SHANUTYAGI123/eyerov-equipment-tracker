import mongoose, { Schema } from 'mongoose';

interface ICounter {
  _id: string;
  seq: number;
}

const counterSchema = new Schema<ICounter>({
  _id: { type: String, required: true },
  seq: { type: Number, default: 1000 },
});

const Counter = mongoose.model<ICounter>('Counter', counterSchema);

export async function getNextSequence(name: string, startAt = 0): Promise<number> {
  const existing = await Counter.findById(name);
  if (!existing) {
    await Counter.findOneAndUpdate(
      { _id: name },
      { $setOnInsert: { seq: startAt } },
      { upsert: true, new: true }
    );
  }

  const updated = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true }
  );
  return updated!.seq;
}
