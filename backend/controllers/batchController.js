const Batch = require('../models/Batch');

exports.createBatch = async (req, res) => {
  try {
    const { name, description } = req.body;
    const batch = new Batch({ name, description });
    await batch.save();
    res.status(201).json(batch);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getBatches = async (req, res) => {
  try {
    const batches = await Batch.find();
    res.json(batches);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
