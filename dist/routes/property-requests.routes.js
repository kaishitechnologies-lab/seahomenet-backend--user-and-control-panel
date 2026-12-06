"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const property_requests_controller_1 = require("../controllers/property-requests.controller");
const router = (0, express_1.Router)();
// Public routes
router.post('/', property_requests_controller_1.createPropertyRequest);
// Protected routes
router.use(auth_1.authMiddleware);
// User routes
router.get('/user', property_requests_controller_1.getPropertyRequestsByUser);
router.get('/:id', property_requests_controller_1.getPropertyRequestById);
router.put('/:id', property_requests_controller_1.updatePropertyRequest);
router.delete('/:id', property_requests_controller_1.deletePropertyRequest);
// Admin routes
router.get('/', auth_1.isAdmin, property_requests_controller_1.getPropertyRequests);
router.get('/stats', auth_1.isAdmin, property_requests_controller_1.getPropertyRequestStats);
router.put('/:id/assign-agent', auth_1.isAdmin, property_requests_controller_1.assignAgentToRequest);
router.put('/:id/status', auth_1.isAdmin, property_requests_controller_1.updateRequestStatus);
exports.default = router;
