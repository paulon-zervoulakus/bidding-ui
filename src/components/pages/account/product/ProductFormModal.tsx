import { useEffect } from "react";
import { ProductDTO } from "../../../../dto/product";
import { CategoryDTO, ConditionEnum } from "../../../../dto/common";
import { Field } from "../component";
import { inputClass, conditionOptions } from "@/helper/account";

interface ProductFormModalProps {
	open: boolean;
	isEdit: boolean;
	productForm: ProductDTO;
	setProductForm: React.Dispatch<React.SetStateAction<ProductDTO>>;
	categoriesOptions: CategoryDTO[];
	isLoading: boolean;
	onClose: () => void;
	onSubmit: (e: React.FormEvent) => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
	open,
	isEdit,
	productForm,
	setProductForm,
	categoriesOptions,
	isLoading,
	onClose,
	onSubmit,
}) => {
	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, onClose]);

	if (!open) return null;

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		if (name === 'productCondition') {
			setProductForm((prev) => ({ ...prev, [name]: Number(value) as ConditionEnum }));
		} else {
			setProductForm((prev) => ({ ...prev, [name]: value }));
		}
	};

	const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const cat = categoriesOptions.find((c) => String(c.id) === e.target.value);
		// Assumes productCategory is CategoryDTO[]; adjust if the API expects a different shape
		setProductForm((prev) => ({ ...prev, productCategory: cat ? [cat] : [] } as ProductDTO));
	};

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4"
			onMouseDown={(e) => e.target === e.currentTarget && onClose()}
		>
			<div
				role="dialog"
				aria-modal="true"
				aria-labelledby="product-modal-title"
				className="flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl"
			>
				<div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
					<h2 id="product-modal-title" className="text-lg font-semibold text-gray-900">
						{isEdit ? "Edit product" : "New product"}
					</h2>
					<button
						type="button"
						onClick={onClose}
						className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
						aria-label="Close"
					>
						✕
					</button>
				</div>

				<form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
					<div className="space-y-4 overflow-y-auto px-6 py-5">
						<input type="hidden" name="id" value={productForm.id || ""} />
						<Field label="Title" htmlFor="title" required>
							<input
								type="text"
								id="title"
								name="title"
								value={productForm.title}
								onChange={handleInputChange}
								className={inputClass}
								required
							/>
						</Field>

						<Field label="Description" htmlFor="description">
							<textarea
								id="description"
								name="description"
								value={productForm.description || ""}
								onChange={handleInputChange}
								className={`${inputClass} resize-none`}
								rows={3}
							/>
						</Field>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
							<Field label="Price (₱)" htmlFor="price" required>
								<input
									type="number"
									id="price"
									name="price"
									value={productForm.price || ""}
									onChange={handleInputChange}
									className={inputClass}
									min={0}
									step="0.01"
									required
								/>
							</Field>
							<Field label="Quantity" htmlFor="quantity">
								<input
									type="number"
									id="quantity"
									name="quantity"
									value={productForm.quantity || "1"}
									onChange={handleInputChange}
									className={inputClass}
									min={1}
								/>
							</Field>
							<Field label="SKU" htmlFor="sku">
								<input
									type="text"
									id="sku"
									name="sku"
									value={productForm.sku || ""}
									onChange={handleInputChange}
									className={inputClass}
								/>
							</Field>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<Field label="Condition" htmlFor="condition" required>
								<select
									id="condition"
									name="productCondition"
									value={productForm.productCondition || ConditionEnum.new}
									onChange={handleInputChange}
									className={inputClass}
								>
									{conditionOptions.map((opt) => (
										<option key={opt.value} value={opt.value}>
											{opt.label}
										</option>
									))}
								</select>
							</Field>
							<Field label="Category" htmlFor="category">
								<select
									id="category"
									name="category"
									value={productForm.productCategory?.[0]?.id || ""}
									onChange={handleCategoryChange}
									className={inputClass}
								>
									<option value="">Select a category</option>
									{categoriesOptions.map((cat) => (
										<option key={cat.id} value={cat.id}>
											{cat.categoryName}
										</option>
									))}
								</select>
							</Field>
						</div>
					</div>

					<div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
						<button
							type="button"
							onClick={onClose}
							className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={isLoading}
							className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
						>
							{isLoading ? "Saving…" : isEdit ? "Save changes" : "Create product"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};