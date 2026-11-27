import { useEffect, useMemo, useState } from "react";
import { ProductDTO, ProductListDTO, statusOptions } from "@/dto/product";
import { ConditionEnum, CategoryDTO } from "@/dto/common";
import { formatPrice } from "@/helper/auctionRoom";
import { GetAvailableProductsByUser, CreateNewProduct, GetProductCategories, UpdateProduct, DeleteProduct } from "../../../../hooks/useProducts";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { setProducts, setCategories } from "@/store/product/productsSlice";
import { emptyForm, Message, conditionBadge, conditionOptions, inputClass } from "@/helper/account";
import { ProductFormModal } from "./ProductFormModal";

export const ProductPage: React.FC = () => {
	const dispatch = useDispatch<AppDispatch>();
	const { products } = useSelector((state: RootState) => state.product);

	const [categoriesOptions, setCategoriesOptions] = useState<CategoryDTO[]>([]);
	const [productForm, setProductForm] = useState<ProductDTO>(emptyForm);
	const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [message, setMessage] = useState<Message | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [search, setSearch] = useState("");

	const refreshProducts = () =>
		GetAvailableProductsByUser((data: ProductListDTO) => {
			dispatch(setProducts(data.products || []));
		});

	useEffect(() => {
		refreshProducts();
	}, []);

	useEffect(() => {
		GetProductCategories().then((cats) => {
			setCategoriesOptions(cats);
			dispatch(setCategories(cats));
		});
	}, [dispatch]);

	// Auto-dismiss toast
	useEffect(() => {
		if (!message) return;
		const t = setTimeout(() => setMessage(null), 4000);
		return () => clearTimeout(t);
	}, [message]);

	const filteredProducts = useMemo(() => {
		const q = search.trim().toLowerCase();
		if (!q) return products || [];
		return (products || []).filter(
			(p) => p.title?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q)
		);
	}, [products, search]);

	const openCreate = () => {
		setEditingProduct(null);
		setProductForm(emptyForm);
		setIsModalOpen(true);
	};

	const openEdit = (product: ProductDTO) => {
		setEditingProduct(product);
		setProductForm({ ...product });
		setIsModalOpen(true);
	};

	const closeModal = () => {
		setIsModalOpen(false);
		setEditingProduct(null);
		setProductForm(emptyForm);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setMessage(null);

		try {
			if (!productForm.id)
				await CreateNewProduct(editingProduct ? { ...editingProduct, ...productForm } : productForm);
			else
				await UpdateProduct(editingProduct ? { ...editingProduct, ...productForm } : productForm);

			refreshProducts();
			setMessage({
				type: "success",
				text: editingProduct ? "Product updated successfully" : "Product created successfully",
			});
			closeModal();
		} catch (err) {
			console.error("Product CRUD error", err);
			setMessage({ type: "error", text: "Failed to process product request." });
		} finally {
			setIsLoading(false);
		}
	};

	const handleDelete = async (productId: number) => {
		if (!window.confirm("Are you sure you want to delete this product?")) return;
		setIsLoading(true);
		try {
			const data = await DeleteProduct(productId);

			if (!data) throw new Error("Delete failed");

			refreshProducts();
			setMessage({ type: "success", text: "Product deleted successfully" });
		} catch (err) {
			console.error("Product delete error", err);
			setMessage({ type: "error", text: "Failed to delete product." });
		} finally {
			setIsLoading(false);
		}
	};
	return (
		<div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
			{/* Page header */}
			<div className="sm:flex sm:items-center sm:justify-between">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight text-gray-900">Products</h1>
					<p className="mt-1 text-sm text-gray-500">Manage the products you list for auction.</p>
				</div>
				<button
					type="button"
					onClick={openCreate}
					className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:mt-0"
				>
					<svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
						<path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
					</svg>
					New product
				</button>
			</div>

			{/* Toast / alert */}
			{message && (
				<div
					role="status"
					className={`mt-6 flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${message.type === "success"
						? "border-emerald-200 bg-emerald-50 text-emerald-800"
						: "border-red-200 bg-red-50 text-red-800"
						}`}
				>
					<span>{message.text}</span>
					<button
						type="button"
						onClick={() => setMessage(null)}
						className="text-current opacity-60 hover:opacity-100"
						aria-label="Dismiss"
					>
						✕
					</button>
				</div>
			)}

			{/* Table card */}
			<div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
				<div className="flex items-center justify-between gap-4 border-b border-gray-200 px-4 py-3">
					<input
						type="search"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search by title or SKU"
						className={`${inputClass} max-w-xs`}
					/>
					<div className="flex items-center gap-3 text-sm text-gray-500">
						{isLoading && (
							<span
								className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-200 border-t-indigo-600"
								aria-label="Loading"
							/>
						)}
						<span>{filteredProducts.length} items</span>
					</div>
				</div>

				{filteredProducts.length === 0 ? (
					<div className="px-6 py-16 text-center">
						<p className="text-sm font-medium text-gray-900">
							{search ? "No matching products" : "No products yet"}
						</p>
						<p className="mt-1 text-sm text-gray-500">
							{search ? "Try a different search term." : "Create your first product to get started."}
						</p>
						{!search && (
							<button
								type="button"
								onClick={openCreate}
								className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
							>
								New product
							</button>
						)}
					</div>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full min-w-[720px] text-left text-sm">
							<thead className="bg-gray-50 text-xs font-medium text-gray-500">
								<tr>
									<th className="px-4 py-3">Product</th>
									<th className="px-4 py-3">Price</th>
									<th className="px-4 py-3">Qty</th>
									<th className="px-4 py-3">Condition</th>
									<th className="px-4 py-3">SKU</th>
									<th className="px-4 py-3 text-right">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{filteredProducts.map((product) => (
									<tr key={product.id} className="transition-colors hover:bg-gray-50">
										<td className="max-w-xs px-4 py-3">
											<div className="font-medium text-gray-900">{product.title}</div>
											{product.description && (
												<div className="truncate text-gray-500">{product.description}</div>
											)}
										</td>
										<td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
											{formatPrice(Number(product.price))}
										</td>
										<td className="px-4 py-3 text-gray-600">{product.quantity}</td>
										<td className="px-4 py-3">
											<span
												className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${conditionBadge[product.productCondition as ConditionEnum] ||
													"bg-gray-50 text-gray-700 ring-gray-600/20"
													}`}
											>
												{conditionOptions.find((opt) => opt.value === product.productCondition)?.label ||
													product.productCondition}
											</span>
										</td>
										<td className="px-4 py-3 text-gray-600">{product.sku || "—"}</td>
										<td className="px-4 py-3">
											{(statusOptions.find((opt) => opt.value === product.status)?.label == "Deleted") ? (
												<div className="flex justify-end gap-1">
													<span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
														DELETED
													</span>
												</div>
											) : (
												<div className="flex justify-end gap-1">
													<button
														type="button"
														onClick={() => openEdit(product)}
														className="rounded-md px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
													>
														Edit
													</button>
													<button
														type="button"
														onClick={() => handleDelete(product.id!)}
														className="rounded-md px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
													>
														Delete
													</button>
												</div>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>

			<ProductFormModal
				open={isModalOpen}
				isEdit={!!editingProduct}
				productForm={productForm}
				setProductForm={setProductForm}
				categoriesOptions={categoriesOptions}
				isLoading={isLoading}
				onClose={closeModal}
				onSubmit={handleSubmit}
			/>
		</div>
	);
};





