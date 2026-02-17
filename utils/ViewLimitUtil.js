import UserDetailsModel from "../schema/UserDetailsModel.js"; // Ensure this import is correct

const MAX_VIEWS_PER_DAY = 5;

const getServerDate = () => new Date().toISOString().split('T')[0];

export const getViewLimitStatus = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const details = await UserDetailsModel.findOne({ email: userEmail });
    
    if (!details) {
      return res.status(404).json({ message: "User details not found" });
    }

    const today = getServerDate();

    // Reset logic: If the stored date is not today, the count is effectively 0
    if (details.viewLimit.lastViewDate !== today) {
      return res.json({
        canView: true,
        remaining: MAX_VIEWS_PER_DAY,
        count: 0
      });
    }

    const remaining = Math.max(0, MAX_VIEWS_PER_DAY - details.viewLimit.count);
    res.json({
      canView: remaining > 0,
      remaining: remaining,
      count: details.viewLimit.count
    });
  } catch (error) {
    res.status(500).json({ message: "Error checking view limit", error: error.message });
  }
};


export const incrementViewCount = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const details = await UserDetailsModel.findOne({ email: userEmail });
    
    if (!details) {
      return res.status(404).json({ message: "User details not found" });
    }

    const today = getServerDate();

    if (details.viewLimit.lastViewDate !== today) {
      details.viewLimit.count = 1;
      details.viewLimit.lastViewDate = today;
    } else {
      details.viewLimit.count += 1;
    }

    await details.save();

    const remaining = Math.max(0, MAX_VIEWS_PER_DAY - details.viewLimit.count);
    res.json({
      success: true,
      remaining: remaining,
      canView: remaining > 0
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating view limit", error: error.message });
  }
};