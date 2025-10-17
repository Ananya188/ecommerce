import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { backendUrl } from '../App'
import { assets } from '../assets/assets'

const Add = ({ token }) => {
  const [images, setImages] = useState([false, false, false, false])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState(0)
  const [category, setCategory] = useState('')
  const [subCategory, setSubCategory] = useState('')
  const [bestseller, setBestseller] = useState(false)
  const [sizes, setSizes] = useState([])
  const [tags, setTags] = useState('')
  const [discountType, setDiscountType] = useState('none')
  const [discountValue, setDiscountValue] = useState(0)
  const [active, setActive] = useState(true)
  const [variants, setVariants] = useState([])
  const [bulkFile, setBulkFile] = useState(null)

  const categoryOptions = ['Clothing-Line', 'Grocery', 'Others']
  const subCategoryOptions = {
    'Clothing-Line': ['Storiaa', 'Ananya', 'Jagradti'],
    Grocery: ['Fruits', 'Vegetables', 'Snacks'],
    Others: ['Bag', 'BedSheet', 'Safty-Jackets'],
  }

  // -------- CSV Bulk Upload --------
  const handleBulkUpload = async () => {
    if (!bulkFile) return toast.warn('Please select a CSV file first!')
    const formData = new FormData()
    formData.append('file', bulkFile)

    try {
      const response = await axios.post(`${backendUrl}/api/product/bulk-upload`, formData, {
        headers: { token },
      })
      if (response.data.success) {
        toast.success(`${response.data.count} products uploaded successfully!`)
        setBulkFile(null)
      } else toast.error(response.data.message)
    } catch (err) {
      console.error(err)
      toast.error('Bulk upload failed')
    }
  }

  // -------- Product Submit --------
  const onSubmitHandler = async (e) => {
    e.preventDefault()

    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('description', description)
      formData.append('price', price)
      formData.append('stock', stock)
      formData.append('category', category)
      formData.append('subCategory', subCategory)
      formData.append('bestseller', bestseller)
      formData.append('sizes', JSON.stringify(sizes))
      formData.append('tags', tags)
      formData.append('discountType', discountType)
      formData.append('discountValue', discountValue)
      formData.append('active', active)
      formData.append('variants', JSON.stringify(variants))

      images.forEach((img, i) => img && formData.append(`image${i + 1}`, img))

      const response = await axios.post(`${backendUrl}/api/product/add`, formData, {
        headers: { token },
      })

      if (response.data.success) {
        toast.success(response.data.message)
        resetForm()
      } else toast.error(response.data.message)
    } catch (error) {
      console.error(error)
      toast.error(error.message)
    }
  }

  const resetForm = () => {
    setName('')
    setDescription('')
    setPrice('')
    setStock(0)
    setCategory('')
    setSubCategory('')
    setBestseller(false)
    setSizes([])
    setTags('')
    setDiscountType('none')
    setDiscountValue(0)
    setActive(true)
    setImages([false, false, false, false])
    setVariants([])
  }

  // -------- Variant Management --------
  const addVariant = () => setVariants([...variants, { size: '', color: '', price: 0, stock: 0 }])
  const updateVariant = (index, key, value) => {
    const newVariants = [...variants]
    newVariants[index][key] = value
    setVariants(newVariants)
  }
  const removeVariant = (index) => setVariants(variants.filter((_, i) => i !== index))

  return (
    <form onSubmit={onSubmitHandler} className="flex flex-col w-full items-start gap-3">
      {/* Image Upload */}
      <div>
        <p className="mb-2 font-semibold">Upload Images</p>
        <div className="flex gap-2 flex-wrap">
          {images.map((img, i) => (
            <label key={i} htmlFor={`image${i}`}>
              <img
                className="w-20 h-20 object-cover border rounded"
                src={!img ? assets.upload_area : URL.createObjectURL(img)}
                alt=""
              />
              <input
                type="file"
                id={`image${i}`}
                hidden
                onChange={(e) => {
                  const file = e.target.files[0]
                  if (file) {
                    const newImgs = [...images]
                    newImgs[i] = file
                    setImages(newImgs)
                  }
                }}
              />
            </label>
          ))}
        </div>
      </div>

      {/* Basic Info */}
      <div className="w-full">
        <p className="mb-2">Product Name</p>
        <input
          onChange={(e) => setName(e.target.value)}
          value={name}
          className="w-full max-w-[500px] px-3 py-2 border rounded"
          type="text"
          placeholder="Type here"
          required
        />
      </div>

      <div className="w-full">
        <p className="mb-2">Product Description</p>
        <textarea
          onChange={(e) => setDescription(e.target.value)}
          value={description}
          className="w-full max-w-[500px] px-3 py-2 border rounded"
          placeholder="Write the description"
          required
        />
      </div>

      {/* Category, Subcategory, Price, Stock */}
      <div className="flex flex-wrap gap-4">
        <div>
          <p className="mb-2">Category</p>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setSubCategory('')
            }}
            className="px-3 py-2 border rounded"
            required
          >
            <option value="">-- Select Category --</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {category && (
          <div>
            <p className="mb-2">Sub-category</p>
            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="px-3 py-2 border rounded"
              required
            >
              <option value="">-- Select Sub-category --</option>
              {subCategoryOptions[category].map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <p className="mb-2">Price</p>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="px-3 py-2 border rounded"
            placeholder="25"
            required
          />
        </div>

        <div>
          <p className="mb-2">Stock</p>
          <input
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="px-3 py-2 border rounded"
            placeholder="100"
            required
          />
        </div>
      </div>

      {/* Sizes */}
      {category === 'Clothing-Line' && (
        <div>
          <p className="mb-2">Available Sizes</p>
          <div className="flex gap-3">
            {['S', 'M', 'L', 'XL'].map((size) => (
              <div
                key={size}
                onClick={() =>
                  setSizes((prev) =>
                    prev.includes(size)
                      ? prev.filter((item) => item !== size)
                      : [...prev, size]
                  )
                }
              >
                <p
                  className={`${
                    sizes.includes(size) ? 'bg-pink-200' : 'bg-slate-200'
                  } px-3 py-1 cursor-pointer rounded`}
                >
                  {size}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tags */}
      <div className="w-full">
        <p className="mb-2">Tags (comma separated)</p>
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          className="w-full max-w-[500px] px-3 py-2 border rounded"
          placeholder="e.g. eco, organic, summer"
        />
      </div>

      {/* Discount */}
      <div className="flex gap-4 items-center">
        <div>
          <p className="mb-2">Discount Type</p>
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
            className="px-3 py-2 border rounded"
          >
            <option value="none">None</option>
            <option value="percent">Percent</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>
        {discountType !== 'none' && (
          <div>
            <p className="mb-2">Value</p>
            <input
              type="number"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="px-3 py-2 border rounded w-24"
              placeholder="10"
            />
          </div>
        )}
      </div>

      {/* Variants */}
      <div className="w-full">
        <p className="mb-2 font-semibold">Variants</p>
        {variants.map((v, i) => (
          <div key={i} className="flex gap-3 mb-2">
            <input
              value={v.size}
              onChange={(e) => updateVariant(i, 'size', e.target.value)}
              placeholder="Size"
              className="border rounded px-2 py-1"
            />
            <input
              value={v.color}
              onChange={(e) => updateVariant(i, 'color', e.target.value)}
              placeholder="Color"
              className="border rounded px-2 py-1"
            />
            <input
              type="number"
              value={v.price}
              onChange={(e) => updateVariant(i, 'price', e.target.value)}
              placeholder="Price"
              className="border rounded px-2 py-1 w-20"
            />
            <input
              type="number"
              value={v.stock}
              onChange={(e) => updateVariant(i, 'stock', e.target.value)}
              placeholder="Stock"
              className="border rounded px-2 py-1 w-20"
            />
            <button
              type="button"
              onClick={() => removeVariant(i)}
              className="text-red-500"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addVariant}
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          + Add Variant
        </button>
      </div>

      {/* Visibility */}
      <div className="flex gap-2 mt-2 items-center">
        <input
          type="checkbox"
          checked={active}
          onChange={() => setActive(!active)}
          id="active"
        />
        <label htmlFor="active">Visible on Store</label>
      </div>

      {/* Bestseller */}
      <div className="flex gap-2 mt-2">
        <input
          type="checkbox"
          checked={bestseller}
          onChange={() => setBestseller(!bestseller)}
          id="bestseller"
        />
        <label htmlFor="bestseller">Add to Bestseller</label>
      </div>

      {/* Bulk Upload */}
      <div className="mt-4 flex items-center gap-3">
        <input type="file" accept=".csv" onChange={(e) => setBulkFile(e.target.files[0])} />
        <button
          type="button"
          onClick={handleBulkUpload}
          className="bg-purple-600 text-white px-3 py-2 rounded"
        >
          Bulk Upload
        </button>
      </div>

      <button type="submit" className="w-28 py-3 mt-4 bg-black text-white">
        Add
      </button>
    </form>
  )
}

export default Add
