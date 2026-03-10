/**
 * User routes for profile management, photo upload, and password changes.
 * All routes require authentication. Mounted at `/api/user`.
 * @module user.route
 */
import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authenticate }   from "../middleware/auth.middleware";
import { upload }         from "../middleware/upload.middleware";

const router = Router();
const ctrl   = new UserController();

router.get("/profile",          authenticate, ctrl.getProfile.bind(ctrl));
router.patch("/profile",        authenticate, ctrl.updateProfile.bind(ctrl));
router.post("/upload-photo",    authenticate, upload.single("file"), ctrl.uploadPhoto.bind(ctrl));
router.post("/change-password", authenticate, ctrl.changePassword.bind(ctrl));

export default router;