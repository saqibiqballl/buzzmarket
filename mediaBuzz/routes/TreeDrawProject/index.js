const TDPRouter = require("express").Router();
const multer = require('multer');
const TDPController = require("../../Controllers/TreeDrawProject");
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(xlsx|xls|csv)$/)) {
            return cb(new Error("Only .xlsx, .xls, and .csv files are allowed!"), false);
        }
        cb(null, true);
    }
});

TDPRouter.post("/upload-excel", upload.single('file'), TDPController.drawTDP);

TDPRouter.post("/all", TDPController.getAllTDP)

TDPRouter.post("/save", TDPController.saveTDP)

TDPRouter.delete("/delete", TDPController.deleteTDPS)

module.exports = TDPRouter;