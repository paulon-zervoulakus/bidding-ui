import { useEffect, useMemo, useState } from "react";
import { AuctionRoomDTO, RoomProductDTO } from "@/dto/auctionRoom";
import { ProductDTO } from "@/dto/product";
import { RoomStatusEnum, RoomVisibilityEnum, CategoryDTO } from "@/dto/common";
import { PointType } from "@/dto/wallet";
import { CreateAuctionRoom, GetManageAuctionRooms } from "@/hooks/useAuctionRooms";
import { GetAvailableProductsByUser, GetProductCategories } from "@/hooks/useProducts";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { setAuctionRooms } from "@/store/bidding/biddingSlice";
import { emptyRoomForm, inputClass, visibilityLabels, statusBadge, toInput, fromInput, Message } from "@/helper/account"
import { AuctionRoomFormModal } from "./AuctionRoomFormModal";

export const AuctionRoomTab: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { rooms } = useSelector((state: RootState) => state.bidding);

    const [categoriesOptions, setCategoriesOptions] = useState<CategoryDTO[]>([]);
    const [manageProducts, setManageProducts] = useState<ProductDTO[]>([]);
    const [roomForm, setRoomForm] = useState<AuctionRoomDTO>(emptyRoomForm);
    const [editingRoom, setEditingRoom] = useState<AuctionRoomDTO | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [search, setSearch] = useState("");

    const refreshRooms = () =>
        GetManageAuctionRooms(async (data) => {
            dispatch(setAuctionRooms(data));
        });

    useEffect(() => {
        refreshRooms();
    }, []);

    useEffect(() => {
        GetAvailableProductsByUser((data) => setManageProducts(data));
        GetProductCategories().then((cats) => setCategoriesOptions(cats));
    }, []);

    useEffect(() => {
        if (!message) return;
        const t = setTimeout(() => setMessage(null), 4000);
        return () => clearTimeout(t);
    }, [message]);

    const filteredRooms = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return rooms || [];
        return (rooms || []).filter(
            (r) => r.title?.toLowerCase().includes(q) || r.groupName?.toLowerCase().includes(q)
        );
    }, [rooms, search]);

    const openCreate = () => {
        setEditingRoom(null);
        setRoomForm(emptyRoomForm);
        setIsModalOpen(true);
    };

    const openEdit = (room: AuctionRoomDTO) => {
        setEditingRoom(room);
        setRoomForm({ ...room, roomProducts: room.roomProducts ?? [] });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingRoom(null);
        setRoomForm(emptyRoomForm);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);

        try {
            const payload: AuctionRoomDTO = {
                id: roomForm.id,
                groupName: roomForm.groupName,
                title: roomForm.title,
                description: roomForm.description,
                status: roomForm.status,
                visibility: roomForm.visibility,
                bondPointType: roomForm.bondPointType,
                bondAmount: roomForm.bondAmount,
                roomProducts: roomForm.roomProducts?.map((rp) => ({
                    productId: rp.productDetails?.id ?? 0,
                    startingBidPrice: rp.startingBidPrice,
                    lastBidPrice: rp.lastBidPrice,
                    minimumBidIncrement: rp.minimumBidIncrement,
                    startingBidTime: rp.startingBidTime,
                    endBidTime: rp.endBidTime,
                    productDetails: rp.productDetails
                })),
            };

            const success = await CreateAuctionRoom(payload);
            if (success) {
                refreshRooms();
                setMessage({
                    type: "success",
                    text: editingRoom ? "Auction room updated successfully" : "Auction room created successfully",
                });
                closeModal();
            } else {
                setMessage({ type: "error", text: "Failed to save auction room. Please try again." });
            }
        } catch (err) {
            console.error("Auction room CRUD error", err);
            setMessage({ type: "error", text: "Failed to process auction room request." });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (roomId: number) => {
        if (!window.confirm("Are you sure you want to delete this auction room?")) return;
        setIsLoading(true);
        try {
            const res = await fetch(`${__API_URL__}/api/AuctionRooms/delete/${roomId}`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            });
            if (!res.ok) throw new Error("Delete failed");

            refreshRooms();
            setMessage({ type: "success", text: "Auction room deleted successfully" });
        } catch (err) {
            console.error("Auction room delete error", err);
            setMessage({ type: "error", text: "Failed to delete auction room." });
        } finally {
            setIsLoading(false);
        }
    };

    const pickableProducts = useMemo(() => {
        const taken = new Set(
            roomForm.roomProducts?.map((rp) => rp.productId).filter((productId): productId is number => productId !== undefined)
        );
        return manageProducts?.filter((p) => p.id !== undefined && !taken.has(p?.id)) ?? [];
    }, [manageProducts, roomForm.roomProducts]);

    const productTitle = (productId: number) =>
        manageProducts?.find((p) => p.id === productId)?.title ?? `Product #${productId}`;

    const renderBond = (room: AuctionRoomDTO) => {
        if (!room.bondPointType) return <span className="text-gray-400 text-xs">None</span>;
        const isCash = room.bondPointType === PointType.Cash;
        const amount = room.bondAmount ?? 0;
        const formatted = amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return (
            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20">
                {isCash ? "₱" : "M"}{formatted}
            </span>
        );
    };

    const addRoomProduct = (p: ProductDTO) => {
        const now = new Date();
        const item: RoomProductDTO = {
            id: 0,
            productId: Number(p.id),
            lastBidPrice: Number(p.price),
            startingBidPrice: Number(p.price),
            minimumBidIncrement: 1,
            startingBidTime: now.toISOString(),
            endBidTime: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
            productDetails: p
        };
        setRoomForm((prev) => ({ ...prev, roomProducts: [...(prev.roomProducts ?? []), item] }));
    };

    const updateRoomProduct = (
        productId: number,
        patch: Partial<RoomProductDTO>
    ) => {
        setRoomForm((prev) => ({
            ...prev,
            roomProducts: (prev.roomProducts ?? []).map((rp) =>
                rp.productId === productId
                    ? { ...rp, ...patch }
                    : rp
            ),
        }));
    };

    const removeRoomProduct = (productId: number) => {
        setRoomForm((prev) => ({
            ...prev,
            roomProducts: (prev.roomProducts ?? []).filter((rp) => rp.productId !== productId),
        }));
    };

    const validateRoomProducts = (): string | null => {
        for (const rp of roomForm.roomProducts ?? []) {
            const name = productTitle(rp.productId);
            if (!(rp.startingBidPrice > 0)) return `${name}: starting bid must be greater than 0.`;
            if (!(rp.minimumBidIncrement > 0)) return `${name}: minimum bid must be greater than 0.`;
            const start = new Date(rp.startingBidTime).getTime();
            const end = new Date(rp.endBidTime).getTime();
            if (isNaN(start) || isNaN(end)) return `${name}: set a start and end time.`;
            if (end <= start) return `${name}: end time must be after the start time.`;
        }
        return null;
    };

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {/* Page header */}
            <div className="sm:flex sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Auction Rooms</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage your auction rooms and products.</p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:mt-0"
                >
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
                    </svg>
                    New Auction Room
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
                        placeholder="Search by title or group name"
                        className={`${inputClass} max-w-xs`}
                    />
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span>{filteredRooms.length} items</span>
                    </div>
                </div>

                {filteredRooms.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <p className="text-sm font-medium text-gray-900">
                            {search ? "No matching auction rooms" : "No auction rooms yet"}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            {search ? "Try a different search term." : "Create your first auction room to get started."}
                        </p>
                        {!search && (
                            <button
                                type="button"
                                onClick={openCreate}
                                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                            >
                                New Auction Room
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] text-left text-sm">
                            <thead className="bg-gray-50 text-xs font-medium text-gray-500">
                                <tr>
                                    <th className="px-4 py-3">Room</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Visibility</th>
                                    <th className="px-4 py-3">Bond</th>
                                    <th className="px-4 py-3">Products</th>
                                    <th className="px-4 py-3">Members</th>
                                    <th className="px-4 py-3">Created</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredRooms.map((room) => (
                                    <tr key={room.id} className="transition-colors hover:bg-gray-50">
                                        <td className="max-w-xs px-4 py-3">
                                            <div className="font-medium text-gray-900">{room.title}</div>
                                            <div className="truncate text-gray-500 text-xs">{room.groupName}</div>
                                            {room.description && (
                                                <div className="truncate text-gray-400 text-xs mt-1">{room.description}</div>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${statusBadge[room.status] || "bg-gray-50 text-gray-700 ring-gray-600/20"
                                                    }}`}
                                            >
                                                {RoomStatusEnum[room.status]}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${room.visibility === RoomVisibilityEnum.public
                                                    ? "bg-sky-50 text-sky-700 ring-sky-600/20"
                                                    : "bg-gray-50 text-gray-700 ring-gray-600/20"
                                                    }}`}
                                            >
                                                {visibilityLabels[room.visibility]}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {renderBond(room)}
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">{room.roomProducts?.length ?? 0}</td>
                                        <td className="px-4 py-3 text-gray-600">{room.memberCount ?? 0}</td>
                                        <td className="px-4 py-3 text-gray-600">
                                            {room.createdAt ? new Date(room.createdAt).toLocaleDateString() : "—"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(room)}
                                                    className="rounded-md px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(room.id!)}
                                                    className="rounded-md px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <AuctionRoomFormModal
                open={isModalOpen}
                isEdit={!!editingRoom}
                roomForm={roomForm}
                setRoomForm={setRoomForm}
                categoriesOptions={categoriesOptions}
                manageProducts={manageProducts}
                pickableProducts={pickableProducts}
                isLoading={isLoading}
                onClose={closeModal}
                onSubmit={handleSubmit}
                addRoomProduct={addRoomProduct}
                updateRoomProduct={updateRoomProduct}
                removeRoomProduct={removeRoomProduct}
                validateRoomProducts={validateRoomProducts}
                productTitle={productTitle}
                toInput={toInput}
                fromInput={fromInput}
            />
        </div>
    );
};


export default AuctionRoomTab;