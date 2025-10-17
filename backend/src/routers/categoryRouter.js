import express from 'express';
import { addSubcategory, createCategory, deleteCategory, deleteSubcategory, getCategories, getCategoryById, searchCategories, updateCategory, updateSubcategory } from '../controllers/categoryController.js';
import { logActivity } from '../middleware/activityLogger.js';
import { authorizeRoles, authUser } from '../middleware/auth.js';


const categoryRouter = express.Router();

// 🟢 Create a new category
categoryRouter.post('/create',authUser,authorizeRoles("admin"),logActivity("Create Category"),createCategory);

categoryRouter.post("/:id/subcategory",authUser,authorizeRoles("admin"),logActivity("Add Subcategory"),addSubcategory)
// 🟡 Update a category
categoryRouter.put('/update/:id',authUser,authorizeRoles("admin"),logActivity("Update Category"),updateCategory);

// Update a SubCategory
categoryRouter.put("/subcategory/:subcategoryId",authUser,authorizeRoles("admin"),logActivity("Update Subcategory"),updateSubcategory)

// 🔴 Delete a category
categoryRouter.delete('/:id',authUser,authorizeRoles("admin"),logActivity("Delete Category"),deleteCategory);

// Delete a subcategory
categoryRouter.delete("/subcategory/:subcategoryId",authUser,authorizeRoles("admin"),logActivity("Delete Subcategory"),deleteSubcategory)

// Public
categoryRouter.get('/list',logActivity("Get Category") ,getCategories);

categoryRouter.get('/subcategory/search',logActivity("Search Category") ,searchCategories);

// GET /api/categories/search?q=keyword
categoryRouter.get('/:id',logActivity("Get Category By Id") ,getCategoryById);



export default categoryRouter;
