import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:4000/api/category"; // Update as needed

const Category = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", isActive: true });
  const [subForm, setSubForm] = useState({ name: "", description: "", isActive: true });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [isEditingSubcategory, setIsEditingSubcategory] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", description: "", isActive: true });
  const [editTarget, setEditTarget] = useState(null);

  const authHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const fetchCategories = async () => {
    const response = await axios.get(`${API}/list`);
    setCategories(response.data.data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const createCategory = async (e) => {
    e.preventDefault();
    await axios.post(`${API}/create`, form, authHeader());
    fetchCategories();
    setForm({ name: "", description: "", isActive: true });
  };

  const addSubcategory = async (e) => {
    e.preventDefault();
    if (!selectedCategory) return alert("Select a category to add subcategory");
    await axios.post(`${API}/${selectedCategory._id}/subcategory`, subForm, authHeader());
    fetchCategories();
    setSubForm({ name: "", description: "", isActive: true });
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Are you sure to delete this category?")) return;
    await axios.delete(`${API}/${id}`, authHeader());
    fetchCategories();
  };

  const deleteSubcategory = async (subId) => {
    if (!window.confirm("Are you sure to delete this subcategory?")) return;
    await axios.delete(`${API}/subcategory/${subId}`, authHeader());
    fetchCategories();
  };

  const search = async () => {
    const { data } = await axios.get(`${API}/subcategory/search?q=${searchQuery}`);
    setSearchResults(data);
  };

  const updateCategory = async (e) => {
    e.preventDefault();
    await axios.put(`${API}/update/${editTarget}`, editForm, authHeader());
    fetchCategories();
    setIsEditingCategory(false);
    setEditForm({ name: "", description: "", isActive: true });
    setEditTarget(null);
  };

  const updateSubcategory = async (e) => {
    e.preventDefault();
    await axios.put(`${API}/subcategory/${editTarget}`, editForm, authHeader());
    fetchCategories();
    setIsEditingSubcategory(false);
    setEditForm({ name: "", description: "", isActive: true });
    setEditTarget(null);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Category & Subcategory Manager</h1>

      {/* 🔍 Search */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Search</h2>
        <div className="flex gap-2">
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-lg"
            placeholder="Search categories or subcategories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            onClick={search}
          >
            Search
          </button>
        </div>
        {searchResults.length > 0 && (
          <div className="mt-4 p-4 bg-white border border-gray-300 rounded-lg">
            <pre className="text-sm">{JSON.stringify(searchResults, null, 2)}</pre>
          </div>
        )}
      </section>

      {/* 🟢 Create Category */}
      <section className="mb-8 bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Create Category</h2>
        <form onSubmit={createCategory} className="space-y-4">
          <input
            type="text"
            placeholder="Category name"
            value={form.name}
            className="w-full p-2 border border-gray-300 rounded-lg"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <textarea
            placeholder="Description"
            value={form.description}
            className="w-full p-2 border border-gray-300 rounded-lg"
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active
          </label>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded-lg"
          >
            Create
          </button>
        </form>
      </section>

      {/* 📃 List Categories */}
      <section className="mb-8 bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Categories</h2>
        <ul className="space-y-4">
          {categories.map((cat) => (
            <li key={cat._id} className="border p-4 rounded-lg">
              <div className="flex justify-between items-center">
                <span
                  className={`font-bold cursor-pointer ${
                    selectedCategory?._id === cat._id ? "text-blue-600" : "text-gray-800"
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat.name} ({cat.isActive ? "Active" : "Inactive"})
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsEditingCategory(true);
                      setEditTarget(cat._id);
                      setEditForm({
                        name: cat.name, description: cat.description, isActive: cat.isActive,
                      });
                    }}
                    className="px-2 py-1 text-sm bg-yellow-500 text-white rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteCategory(cat._id)}
                    className="px-2 py-1 text-sm bg-red-600 text-white rounded"
                  >
                    Delete
                  </button>
                </div>
              </div>
              {cat.subcategories && (
                <ul className="ml-4 mt-2 space-y-2">
                  {cat.subcategories.map((sub) => (
                    <li key={sub._id} className="flex items-center justify-between">
                      <span>
                        {sub.name} ({sub.isActive ? "Active" : "Inactive"})
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setIsEditingSubcategory(true);
                            setEditTarget(sub._id);
                            setEditForm({
                              name: sub.name, description: sub.description, isActive: sub.isActive,
                            });
                          }}
                          className="px-2 py-1 text-sm bg-yellow-500 text-white rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteSubcategory(sub._id)}
                          className="px-2 py-1 text-sm bg-red-500 text-white rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ✏️ Edit Category */}
      {isEditingCategory && (
        <section className="mb-8 bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Edit Category</h2>
          <form onSubmit={updateCategory} className="space-y-4">
            <input
              type="text"
              placeholder="Category name"
              value={editForm.name}
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={editForm.description}
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editForm.isActive}
                onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
              />
              Active
            </label>

            <div className="flex gap-4">
              <button
                type="submit"
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg"
              >
                Update
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-gray-400 text-white rounded-lg"
                onClick={() => {
                  setIsEditingCategory(false);
                  setEditForm({ name: "", description: "", isActive: true });
                  setEditTarget(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ✏️ Edit Subcategory */}
      {isEditingSubcategory && (
        <section className="mb-8 bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Edit Subcategory</h2>
          <form onSubmit={updateSubcategory} className="space-y-4">
            <input
              type="text"
              placeholder="Subcategory name"
              value={editForm.name}
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={editForm.description}
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editForm.isActive}
                onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
              />
              Active
            </label>

            <div className="flex gap-4">
              <button
                type="submit"
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg"
              >
                Update
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-gray-400 text-white rounded-lg"
                onClick={() => {
                  setIsEditingSubcategory(false);
                  setEditForm({ name: "", description: "", isActive: true });
                  setEditTarget(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ➕ Add Subcategory */}
      {selectedCategory && (
        <section className="mb-8 bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold mb-4">
            Add Subcategory to {selectedCategory.name}
          </h2>
          <form onSubmit={addSubcategory} className="space-y-4">
            <input
              type="text"
              placeholder="Subcategory name"
              value={subForm.name}
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={subForm.description}
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setSubForm({ ...subForm, description: e.target.value })}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={subForm.isActive}
                onChange={(e) => setSubForm({ ...subForm, isActive: e.target.checked })}
              />
              Active
            </label>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              Add Subcategory
            </button>
          </form>
        </section>
      )}
    </div>
  );
};

export default Category;
