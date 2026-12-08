import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    useGetProductDetailsQuery,
    useUpdateProductMutation,
    useUploadProductImageMutation,
} from '../../slices/productsApiSlice';
import Loader from '../../components/Loader';
import Message from '../../components/Message';
import { toast } from 'react-toastify';

const ProductForm = ({ product, productId }) => {
    const navigate = useNavigate();
    const [name, setName] = useState(product.name);
    const [price, setPrice] = useState(product.price);
    const [image, setImage] = useState(product.image);
    const [brand, setBrand] = useState(product.brand);
    const [category, setCategory] = useState(product.category);
    const [countInStock, setCountInStock] = useState(product.countInStock);
    const [description, setDescription] = useState(product.description);

    const [updateProduct, { isLoading: loadingUpdate }] = useUpdateProductMutation();
    const [uploadProductImage, { isLoading: loadingUpload }] = useUploadProductImageMutation();

    const submitHandler = async (e) => {
        e.preventDefault();
        try {
            await updateProduct({
                productId,
                name,
                price,
                image,
                brand,
                category,
                description,
                countInStock,
            }).unwrap();
            toast.success('Product updated');
            navigate('/admin/productlist');
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    const uploadFileHandler = async (e) => {
        const formData = new FormData();
        formData.append('image', e.target.files[0]);
        try {
            const res = await uploadProductImage(formData).unwrap();
            toast.success('Image uploaded');
            setImage(res.image || res);
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    return (
        <>
            {loadingUpdate && <Loader />}
            <form onSubmit={submitHandler}>
                <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Name</label>
                    <input
                        type="text"
                        placeholder="Enter name"
                        className="w-full border rounded p-2"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Price</label>
                    <input
                        type="number"
                        placeholder="Enter price"
                        className="w-full border rounded p-2"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Image</label>
                    <input
                        type="text"
                        placeholder="Enter image url"
                        className="w-full border rounded p-2 mb-2"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                    />
                    <input
                        type="file"
                        className="w-full"
                        onChange={uploadFileHandler}
                        accept="image/*"
                    />
                    {loadingUpload && <Loader />}
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Brand</label>
                    <input
                        type="text"
                        placeholder="Enter brand"
                        className="w-full border rounded p-2"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Count In Stock</label>
                    <input
                        type="number"
                        placeholder="Enter countInStock"
                        className="w-full border rounded p-2"
                        value={countInStock}
                        onChange={(e) => setCountInStock(Number(e.target.value))}
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Category</label>
                    <input
                        type="text"
                        placeholder="Enter category"
                        className="w-full border rounded p-2"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-gray-700 mb-2">Description</label>
                    <textarea
                        placeholder="Enter description"
                        className="w-full border rounded p-2"
                        rows="3"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                </div>

                <button
                    type="submit"
                    className="bg-gray-800 text-white py-2 px-4 rounded hover:bg-gray-700"
                >
                    Update
                </button>
            </form>
        </>
    );
};

const ProductEditScreen = () => {
    const { id: productId } = useParams();
    const { data: product, isLoading, error } = useGetProductDetailsQuery(productId);

    return (
        <div className="max-w-xl mx-auto">
            <Link to="/admin/productlist" className="text-gray-600 hover:text-gray-900 mb-4 inline-block">
                Go Back
            </Link>
            <h1 className="text-2xl font-bold mb-6">Edit Product</h1>
            {isLoading ? (
                <Loader />
            ) : error ? (
                <Message variant="danger">{error?.data?.message || error.error}</Message>
            ) : (
                <ProductForm key={product._id} product={product} productId={productId} />
            )}
        </div>
    );
};

export default ProductEditScreen;
