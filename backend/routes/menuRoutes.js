const express = require("express");
const router = express.Router();
const {protect, authorizeRoles} = require("../middleware/authMiddleware");
const {addMenuItem,getMenuItems,getPublicMenuItems,updateMenuAvailability, UpdatedMenuItem} = require("../controllers/menuController");

router.post("/",protect,authorizeRoles("owner"),addMenuItem);
router.get("/:ownerId",protect,authorizeRoles("owner"),getMenuItems);
router.get("/public/:ownerId",getPublicMenuItems);
router.put("/item/:menuId/availability",protect,authorizeRoles("owner"),updateMenuAvailability);
router.put("/item/:menuId",protect,authorizeRoles("owner"),UpdatedMenuItem);

module.exports = router;
