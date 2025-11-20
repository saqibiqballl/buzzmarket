function getLastWeekRange() {
    const now = new Date();

    // Set to start of current week (Monday)
    const day = now.getDay(); // 0 (Sun) to 6 (Sat)
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const startOfThisWeek = new Date(now);
    startOfThisWeek.setDate(now.getDate() + diffToMonday);
    startOfThisWeek.setHours(0, 0, 0, 0);

    // Start of last week
    const startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

    // End of last week (Sunday)
    const endOfLastWeek = new Date(startOfThisWeek);
    endOfLastWeek.setMilliseconds(-1); // 1 ms before this week's Monday

    return {
        lastWeekStartISO: startOfLastWeek.toISOString(), // format suitable for MongoDB/Elasticsearch
        lastWeekEndISO: endOfLastWeek.toISOString(),
    };
}

function getCurrentWeekRange() {
    const now = new Date();

    // Set to start of current week (Monday)
    const day = now.getDay(); // 0 (Sun) to 6 (Sat)
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() + diffToMonday);
    startOfWeek.setHours(0, 0, 0, 0);

    // Set to end of current week (Sunday)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return {
        currentWeekStartISO: startOfWeek.toISOString(),
        currentWeekEndISO: endOfWeek.toISOString(),
    };
}


module.exports = {
    getLastWeekRange,
    getCurrentWeekRange
}