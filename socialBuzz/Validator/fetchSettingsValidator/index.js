const {body} = require("express-validator")

const fetchSettingsValidator = [
    body("name").not().isEmpty().withMessage("Settings Name cannot be empty"),
    body("andKeywords").not().isEmpty().withMessage("And Keywords cannot be empty"),
    body("orKeywords").not().isEmpty().withMessage("OR Keywords cannot be empty"),
    body("notKeywords").not().isEmpty().withMessage("OR Keywords cannot be empty"),
    body("topics").not().isEmpty().withMessage("Topics cannot be empty"),
    body("iterations").not().isEmpty().withMessage("Iterations cannot be empty")
]

exports.fetchSettingsValidator = fetchSettingsValidator;