const Shift = require('../models/Shift');

const genShiftId = () => 'SH-' + Date.now();

exports.openShift = async (req, res) => {
  try {
    const { storeId, terminalId, openingFloat } = req.body;
    const existing = await Shift.findOne({ staffId: req.staff._id, status: 'open' });
    if (existing) return res.status(400).json({ success: false, message: 'You already have an open shift' });
    const shift = new Shift({ shiftId: genShiftId(), storeId, terminalId, staffId: req.staff._id, openingFloat });
    await shift.save();
    res.status(201).json({ success: true, data: shift });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.closeShift = async (req, res) => {
  try {
    const { shiftId, closingCash } = req.body;
    const shift = await Shift.findOne({ _id: shiftId, status: 'open' });
    if (!shift) return res.status(404).json({ success: false, message: 'Open shift not found' });
    const expectedCash = shift.openingFloat + shift.totalSales;
    shift.closedAt = new Date();
    shift.closingCash = closingCash;
    shift.expectedCash = expectedCash;
    shift.variance = closingCash - expectedCash;
    shift.status = 'closed';
    shift.zReportGenerated = true;
    await shift.save();
    res.json({ success: true, data: shift });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getActiveShifts = async (req, res) => {
  try {
    const shifts = await Shift.find({ status: 'open' }).populate('staffId', 'name role');
    res.json({ success: true, data: shifts });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMyShift = async (req, res) => {
  try {
    const shift = await Shift.findOne({ staffId: req.staff._id, status: 'open' });
    res.json({ success: true, data: shift });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
