const { generatNetwork, saveNetwork, getAllNetworks, deleteNetworks } = require("../../Controllers/NetworkVis")
const multer = require('multer');
const NetworkVisRouter = require("express").Router();
const { exportTablesAsText } = require("../../Controllers/NetworkVis/exportTablesAsText")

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

NetworkVisRouter.post("/upload-excel", upload.single('file'), generatNetwork);
NetworkVisRouter.post("/save", saveNetwork)
NetworkVisRouter.post("/all", getAllNetworks)
NetworkVisRouter.delete("/delete", deleteNetworks)
NetworkVisRouter.post("/export-tables-as-text", exportTablesAsText);


module.exports = NetworkVisRouter;