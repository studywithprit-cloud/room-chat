exports.getRecommendations = async (req, res) => {
  try {
    const { tasks } = req.body || {};
    if (!Array.isArray(tasks) || tasks.length > 100 ||
        tasks.some(t => typeof t !== "string" || t.length > 500)) {
      return res.status(400).json({msg:"Provide up to 100 short task titles."});
    }

    let recommendations = [];

    tasks.forEach((task) => {
      const text = task.toLowerCase();

      // 📚 Study recommendations
      if (text.includes("study")) {
        recommendations.push(
          "Use Pomodoro technique for study sessions."
        );
      }

      // 💪 Fitness recommendations
      if (
        text.includes("gym") ||
        text.includes("workout")
      ) {
        recommendations.push(
          "Track workout consistency weekly."
        );
      }

      // 💻 Coding recommendations
      if (
        text.includes("code") ||
        text.includes("project")
      ) {
        recommendations.push(
          "Break coding tasks into smaller milestones."
        );
      }

      // 😴 Sleep recommendations
      if (
        text.includes("sleep") ||
        text.includes("rest")
      ) {
        recommendations.push(
          "Maintain consistent sleep schedule."
        );
      }
    });

    // Remove duplicates
    recommendations = [...new Set(recommendations)];

    res.json({
      recommendations,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Server error",
    });
  }
};