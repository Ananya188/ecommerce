import logger from '../config/logger.js';
import Category from '../models/categoryModels.js';


// 🟢 Create a new category
export const createCategory = async (req, res) => {
    try {
        const { name, description, isActive, subcategories } = req.body;

        const category = new Category({
            name,
            description,
            isActive,
            subcategories: subcategories || [],
        });

        const savedCategory = await category.save();
        logger.info(`Category created: ${savedCategory._id}`);

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: savedCategory,
        });
    } catch (error) {
        logger.error('Failed to create category', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create category',
            error: error.message,
        });
    }
};


// 🔹 Get all categories with optional parent filter
export const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });

        logger.info(`Fetched ${categories.length} categories`);
        res.json({
            success: true,
            count: categories.length,
            data: categories,
        });
    } catch (error) {
        logger.error('Failed to fetch categories', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🔹 Get single category by ID
export const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id).populate('subcategories');

        if (!category) {
            logger.warn(`Category not found: ${req.params.id}`);
            return res.status(404).json({ message: 'Category not found' });
        }

        logger.info(`Fetched category: ${category._id}`);
        res.json(category);
    } catch (error) {
        logger.error(`Failed to fetch category: ${req.params.id}`, error);
        res.status(500).json({ message: error.message });
    }
};

// 🟡 Update a category
export const updateCategory = async (req, res) => {
    try {
        const { name, description, isActive } = req.body;

        const category = await Category.findById(req.params.id);
        if (!category) {
            logger.warn(`Category not found: ${req.params.id}`);
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        category.name = name || category.name;
        category.description = description || category.description;
        if (isActive !== undefined) category.isActive = isActive;

        const updated = await category.save();

        logger.info(`Updated category: ${updated._id}`);
        res.json({ success: true, message: 'Category updated successfully', data: updated });
    } catch (error) {
        logger.error(`Failed to update category: ${req.params.id}`, error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🟢 Add a new subcategory inside a category
export const addSubcategory = async (req, res) => {
    try {
        const { name, description, isActive } = req.body;
        const category = await Category.findById(req.params.id);

        if (!category) {
            logger.warn(`Category not found: ${req.params.id}`);
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        const newSub = {
            name,
            description,
            isActive: isActive !== undefined ? isActive : true,
        };

        category.subcategories.push(newSub);
        await category.save();

        logger.info(`Subcategory added under category: ${category._id}`);
        res.status(201).json({
            success: true,
            message: 'Subcategory added successfully',
            data: category,
        });
    } catch (error) {
        logger.error(`Failed to add subcategory to category: ${req.params.id}`, error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🟡 Update a specific subcategory inside a category
export const updateSubcategory = async (req, res) => {
    try {
        const { subcategoryId } = req.params;
        const { name, description, isActive } = req.body;

        const category = await Category.findOne({ 'subcategories._id': subcategoryId });
        if (!category) {
            logger.warn(`Subcategory not found: ${subcategoryId}`);
            return res.status(404).json({ success: false, message: 'Subcategory not found' });
        }

        const sub = category.subcategories.id(subcategoryId);
        if (!sub) return res.status(404).json({ success: false, message: 'Subcategory not found' });

        sub.name = name || sub.name;
        sub.description = description || sub.description;
        if (isActive !== undefined) sub.isActive = isActive;

        await category.save();

        logger.info(`Updated subcategory: ${subcategoryId}`);
        res.json({ success: true, message: 'Subcategory updated successfully', data: category });
    } catch (error) {
        logger.error(`Failed to update subcategory: ${req.params.subcategoryId}`, error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🔴 Delete a subcategory inside a category
export const deleteSubcategory = async (req, res) => {
    try {
        const { subcategoryId } = req.params;
        const category = await Category.findOne({ 'subcategories._id': subcategoryId });

        if (!category) {
            logger.warn(`Subcategory not found: ${subcategoryId}`);
            return res.status(404).json({ success: false, message: 'Subcategory not found' });
        }

        category.subcategories = category.subcategories.filter(
            (subcat) => subcat._id.toString() !== subcategoryId
        );
        await category.save();

        logger.info(`Deleted subcategory: ${subcategoryId}`);
        res.json({ success: true, message: 'Subcategory deleted successfully', data: category });
    } catch (error) {
        logger.error(`Failed to delete subcategory: ${req.params.subcategoryId}`, error);
        res.status(500).json({ success: false, message: error.message });
    }
};



// 🔴 Delete a category
export const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            logger.warn(`Category not found: ${req.params.id}`);
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        await category.deleteOne();
        logger.info(`Deleted category: ${category._id}`);
        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        logger.error(`Failed to delete category: ${req.params.id}`, error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// 🔍 Search categories by text
export const searchCategories = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);

        const categories = await Category.find(
            { $text: { $search: q } },
            { score: { $meta: 'textScore' } }
        ).sort({ score: { $meta: 'textScore' } });

        logger.info(`Search query: "${q}", results: ${categories.length}`);
        res.json(categories);
    } catch (error) {
        logger.error('Failed to search categories', error);
        res.status(500).json({ message: error.message });
    }
};
