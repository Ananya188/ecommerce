import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/frontend_assets/asset";
import Title from "../components/Title";
import ProductItem from "../components/ProductItem";

const Industry = () => {
    const { products, search, showSearch } = useContext(ShopContext);

    const [filterProducts, setFilterProducts] = useState([]);
    const [sortType, setSortType] = useState("relavent");

    // Only include products with productType === "other"
    const filterByProductType = (items) => {
        return items.filter(item => item.productType?.toLowerCase() === "other");
    };

    // Apply filters
    const applyFilter = () => {
        let filtered = [...products];

        // Product type filter
        filtered = filterByProductType(filtered);

        // Search filter
        if (showSearch && search) {
            filtered = filtered.filter(item =>
                item.name.toLowerCase().includes(search.toLowerCase())
            );
        }

        setFilterProducts(filtered);
    };

    // Sort products
    const sortProducts = () => {
        const fpCopy = [...filterProducts];

        switch (sortType) {
            case "low-high":
                setFilterProducts(fpCopy.sort((a, b) => a.price - b.price));
                break;
            case "high-low":
                setFilterProducts(fpCopy.sort((a, b) => b.price - a.price));
                break;
            case "a-z":
                setFilterProducts(fpCopy.sort((a, b) => a.name.localeCompare(b.name)));
                break;
            case "z-a":
                setFilterProducts(fpCopy.sort((a, b) => b.name.localeCompare(a.name)));
                break;
            case "popular":
                setFilterProducts(fpCopy.sort((a, b) => (b.sales || 0) - (a.sales || 0))); // Requires a 'sales' attribute in product
                break;
            default:
                applyFilter();
                break;
        }
    };

    useEffect(() => {
        applyFilter();
    }, [search, showSearch, products]);

    useEffect(() => {
        sortProducts();
    }, [sortType]);

    return (
        <div className="flex flex-col sm:flex-row gap-1 sm:gap-10 pt-10">
            {/* Right Side - Only visible content now */}
            <div className="flex-1">
                <div className="flex justify-between text-base sm:text-2xl mb-4">
                    <Title text1={"INDUSTRY"} text2={"COLLECTION"} />
                    <select
                        onChange={(e) => setSortType(e.target.value)}
                        className="border border-gray-300 rounded-md text-sm px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-gray-400 cursor-pointer bg-white transition duration-200"
                    >
                        <option value="relavent">Sort by: Relevant</option>
                        <option value="a-z">Sort by: Name (A–Z)</option>
                        <option value="z-a">Sort by: Name (Z–A)</option>
                        <option value="low-high">Sort by: Price (Low to High)</option>
                        <option value="high-low">Sort by: Price (High to Low)</option>
                        <option value="popular">Sort by: Popularity</option>
                    </select>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">
                    {filterProducts.map(item => (
                        <ProductItem
                            key={item._id}
                            id={item._id}
                            name={item.name}
                            price={item.price}
                            images={item.images}
                            productType={item.productType}
                            variants={item.variants}
                            reviews={item.reviews}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Industry;
