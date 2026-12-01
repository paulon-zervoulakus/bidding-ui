
import React, { useEffect, useState } from "react";
import { AuctionRoomDTO, RoomProductDTO } from "@/dto/auctionRoom";
import { ProductDTO } from "@/dto/product";
import { RoomStatusEnum, RoomVisibilityEnum, CategoryDTO } from "@/dto/common";
import { PointType } from "@/dto/wallet";
import { inputClass } from "@/helper/account";
import { Field } from "../component";

interface AuctionRoomFormModalProps {
  open: boolean;
  isEdit: boolean;
  roomForm: AuctionRoomDTO;
  setRoomForm: React.Dispatch<React.SetStateAction<AuctionRoomDTO>>;
  categoriesOptions: CategoryDTO[];
  manageProducts: ProductDTO[];
  pickableProducts: ProductDTO[];
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  addRoomProduct: (p: ProductDTO) => void;
  updateRoomProduct: (productId: number, patch: Partial<RoomProductDTO>) => void;
  removeRoomProduct: (productId: number) => void;
  validateRoomProducts: () => string | null;
  productTitle: (productId: number) => string;
  toInput: (iso: string) => string;
  fromInput: (value: string) => string;
}

export const AuctionRoomFormModal: React.FC<AuctionRoomFormModalProps> = ({
  open,
  isEdit,
  roomForm,
  setRoomForm,
  manageProducts,
  pickableProducts,
  isLoading,
  onClose,
  onSubmit,
  addRoomProduct,
  updateRoomProduct,
  removeRoomProduct,
  validateRoomProducts,
  toInput,
  fromInput,
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setRoomForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleVisibilityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoomForm((prev) => ({ ...prev, visibility: Number(e.target.value) as RoomVisibilityEnum }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoomForm((prev) => ({ ...prev, status: Number(e.target.value) as RoomStatusEnum }));
  };

  const handleSubmitWrapper = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateRoomProducts();
    if (validationError) {
      setError(validationError);
      return;
    }

    // Bond validation
    if (roomForm.bondPointType && (!roomForm.bondAmount || roomForm.bondAmount <= 0)) {
      setError("Bond amount is required when bond type is Cash or Merit.");
      return;
    }

    // Clear bond amount if type is None
    if (!roomForm.bondPointType) {
      setRoomForm((prev) => ({ ...prev, bondAmount: null }));
    }

    await onSubmit(e);
  };

  const visibilityValues = Object.values(RoomVisibilityEnum).filter(
    (v): v is RoomVisibilityEnum => typeof v === "number"
  );

  const statusValues = Object.values(RoomStatusEnum).filter(
    (v): v is RoomStatusEnum => typeof v === "number"
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="room-modal-title"
        className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 id="room-modal-title" className="text-lg font-semibold text-gray-900">
            {isEdit ? "Edit Auction Room" : "Create Auction Room"}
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

        <form onSubmit={handleSubmitWrapper} className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-4 overflow-y-auto px-6 py-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Group Name (URL slug)" htmlFor="groupName" required>
                <input
                  type="text"
                  id="groupName"
                  name="groupName"
                  value={roomForm.groupName}
                  onChange={handleInputChange}
                  placeholder="e.g. luxury-watches-2024"
                  className={inputClass}
                  required
                />
              </Field>

              <Field label="Title" htmlFor="title" required>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={roomForm.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Vintage Rolex Collection"
                  className={inputClass}
                  required
                />
              </Field>
            </div>

            <Field label="Description" htmlFor="description">
              <textarea
                id="description"
                name="description"
                value={roomForm.description ?? ""}
                onChange={handleInputChange}
                placeholder="Describe the auction room..."
                rows={3}
                className={`${inputClass} resize-none`}
              >
              </textarea>
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Status" htmlFor="status" required>
                <select
                  id="status"
                  name="status"
                  value={roomForm.status}
                  onChange={handleStatusChange}
                  className={inputClass}
                >
                  {statusValues.map((value) => (
                    <option key={value} value={value}>
                      {RoomStatusEnum[value]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Visibility" htmlFor="visibility" required>
                <select
                  id="visibility"
                  name="visibility"
                  value={roomForm.visibility}
                  onChange={handleVisibilityChange}
                  className={inputClass}
                >
                  {visibilityValues.map((value) => (
                    <option key={value} value={value}>
                      {value === RoomVisibilityEnum.private ? "Private" : "Public"}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Bond section */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Bond Type" htmlFor="bondPointType">
                <select
                  id="bondPointType"
                  name="bondPointType"
                  value={roomForm.bondPointType ?? 0}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setRoomForm((prev) => ({ ...prev, bondPointType: val === 0 ? null : val }));
                  }}
                  className={inputClass}
                >
                  <option value={0}>None (No Bond)</option>
                  <option value={PointType.Cash}>Cash Points</option>
                  <option value={PointType.Merit}>Merit Points</option>
                </select>
              </Field>

              <Field label="Bond Amount" htmlFor="bondAmount">
                <input
                  type="number"
                  id="bondAmount"
                  name="bondAmount"
                  step="0.01"
                  min="0.01"
                  value={roomForm.bondPointType ? (roomForm.bondAmount ?? "") : ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRoomForm((prev) => ({ ...prev, bondAmount: val === "" ? null : Number(val) }));
                  }}
                  disabled={!roomForm.bondPointType}
                  className={`${inputClass} ${!roomForm.bondPointType ? "bg-gray-100" : ""}`}
                  placeholder="Enter amount"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Participants must pay this bond to join. Refunded on exit.
                </p>
              </Field>
            </div>
            {/* Room products */}
            <Field label="" htmlFor="roomProducts">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Room Products{" "}
                    <span className="text-gray-400 font-normal">({roomForm.roomProducts?.length})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPickerOpen(true)}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    + Add product
                  </button>
                </div>

                {roomForm.roomProducts?.length === 0 ? (
                  <p className="text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg px-3 py-4 text-center">
                    No products added yet.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {roomForm.roomProducts?.map((rp) => (
                      <li key={rp.productId} className="rounded-lg border border-gray-200 p-3 min-w-0">
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {rp.productDetails.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeRoomProduct(rp.productId)}
                            className="shrink-0 text-sm text-red-600 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="text-xs text-gray-600">
                            Starting bid
                            <input
                              type="number"
                              step="0.01"
                              value={rp.startingBidPrice ?? ""}
                              onChange={(e) => {
                                const value = e.target.value;
                                updateRoomProduct(rp.productId, {
                                  startingBidPrice: value === "" ? 0 : Number(value),
                                  lastBidPrice: value === "" ? 0 : Number(value),
                                });
                              }}
                              className={inputClass}
                            />
                          </label>
                          <label className="text-xs text-gray-600">
                            Min bid increment
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={rp.minimumBidIncrement}
                              onChange={(e) =>
                                updateRoomProduct(rp.productId, { minimumBidIncrement: Number(e.target.value) })
                              }
                              className={inputClass}
                            />
                          </label>
                          <label className="text-xs text-gray-600">
                            Starts
                            <input
                              type="datetime-local"
                              value={toInput(rp.startingBidTime)}
                              onChange={(e) =>
                                updateRoomProduct(rp.productId, { startingBidTime: fromInput(e.target.value) })
                              }
                              className={inputClass}
                            />
                          </label>
                          <label className="text-xs text-gray-600">
                            Ends
                            <input
                              type="datetime-local"
                              value={toInput(rp.endBidTime)}
                              onChange={(e) =>
                                updateRoomProduct(rp.productId, { endBidTime: fromInput(e.target.value) })
                              }
                              className={inputClass}
                            />
                          </label>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Field>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                {error}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Saving…" : isEdit ? "Save changes" : "Create Room"}
            </button>
          </div>
        </form>
      </div >

      {/* Product picker dialog */}
      {
        isPickerOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 sm:p-6">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm sm:max-w-md p-6 max-h-[80vh] flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">Add Products</h3>
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {pickableProducts.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-6">
                  {manageProducts?.length === 0 ? "No available products." : "All available products are already added."}
                </p>
              ) : (
                <ul className="flex-1 overflow-y-auto divide-y divide-gray-100 rounded-lg border border-gray-200">
                  {pickableProducts.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-3 py-2 min-w-0">
                      <div className="min-w-0">
                        <p className="text-sm text-gray-900 truncate">{p.title}</p>
                        <p className="text-xs text-gray-500">${p.price}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addRoomProduct(p)}
                        className="shrink-0 px-3 py-1 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                      >
                        Add
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => window.open("/products/create", "_blank", "noopener,noreferrer")}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  + Create New Product
                </button>
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};
