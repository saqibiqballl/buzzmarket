const FetchHistoryModel = require("../../Models/fetchHistory/index");

exports.getFetchHistory = async (req, res, next) => {
    try {
        const { pageSize, page, from, to, fetchSettingId } = req.body;

        const limit = parseInt(pageSize, 10);
        const skip = (parseInt(page, 10) - 1) * limit;

        const query = { fetchsettingid: fetchSettingId };

        if (from && to) {
            query.createdAt = {
                $gte: from,
                $lte: to
            };
        }

        try {
            const totalCount = await FetchHistoryModel.countDocuments(query);

            const data = await FetchHistoryModel.find(query)
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 });

            res.status(200).json({
                totalCount,
                currentPage: page,
                pageSize: limit,
                data
            });
        } catch (err) {
            res.status(400).json({
                error: err.message
            });
        }
    } catch (e) {
        next(e);
    }
};


exports.getSingleFetchHistory = async (req, res, next) => {
    try {
        const {
            id
        } = req.body;

        if (id) {
            try {
                FetchHistoryModel.find({
                    _id: `${id}`
                }).exec((err, data) => {
                    if (err) {
                        res.status(400).json({
                            error: err
                        });
                    } else {
                        res.status(200).json({
                            selectData: data
                        });
                    }
                })

            } catch (e) {
                next(e);
            }
        } else {
            res.status(400).json({
                error: "Not fetchSettingId provided" + fetchSettingId
            });
        }
    } catch (e) {
        next(e);
    }

}