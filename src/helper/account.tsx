import { RoomStatusEnum, RoomVisibilityEnum } from "../dto/common";
import { ProductDTO } from "../dto/product";
import { ConditionEnum } from "../dto/common";
import { AuctionRoomDTO } from "../dto/auctionRoom";

export const inputClass =
	"block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";
export const conditionOptions = [
	{ value: ConditionEnum.new, label: "New" },
	{ value: ConditionEnum.openBox, label: "Open Box" },
	{ value: ConditionEnum.refurbished, label: "Refurbished" },
	{ value: ConditionEnum.usedLikeNew, label: "Used Like New" },
	{ value: ConditionEnum.usedGood, label: "Used Good" },
	{ value: ConditionEnum.usedAcceptable, label: "Used Acceptable" },
	{ value: ConditionEnum.partsOut, label: "Parts Out" },
];

export const conditionBadge: Partial<Record<ConditionEnum, string>> = {
	[ConditionEnum.new]: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
	[ConditionEnum.openBox]: "bg-sky-50 text-sky-700 ring-sky-600/20",
	[ConditionEnum.refurbished]: "bg-violet-50 text-violet-700 ring-violet-600/20",
	[ConditionEnum.usedLikeNew]: "bg-blue-50 text-blue-700 ring-blue-600/20",
	[ConditionEnum.usedGood]: "bg-blue-50 text-blue-700 ring-blue-600/20",
	[ConditionEnum.usedAcceptable]: "bg-amber-50 text-amber-700 ring-amber-600/20",
	[ConditionEnum.partsOut]: "bg-red-50 text-red-700 ring-red-600/20",
};

export const emptyForm = {
	id: 0,
	title: "",
	description: "",
	price: "",
	quantity: "1",
	sku: "",
	productCondition: ConditionEnum.new,
} as ProductDTO;


export type Message = { type: "success" | "error"; text: string };



export const statusBadge: Partial<Record<RoomStatusEnum, string>> = {
	[RoomStatusEnum.inActive]: "bg-gray-50 text-gray-700 ring-gray-600/20",
	[RoomStatusEnum.active]: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
	[RoomStatusEnum.closed]: "bg-sky-50 text-sky-700 ring-sky-600/20",
	[RoomStatusEnum.cancelled]: "bg-red-50 text-red-700 ring-red-600/20",
	[RoomStatusEnum.ended]: "bg-violet-50 text-violet-700 ring-violet-600/20",
};

export const visibilityLabels: Record<RoomVisibilityEnum, string> = {
	[RoomVisibilityEnum.private]: "Private",
	[RoomVisibilityEnum.public]: "Public",
};

export const emptyRoomForm = {
	id: 0,
	groupName: "",
	title: "",
	description: "",
	status: RoomStatusEnum.active,
	visibility: RoomVisibilityEnum.private,
	createdAt: "",
	memberCount: 0,
	productCount: 0,
	roomProducts: [],
} as AuctionRoomDTO;

// const inputClass =
//     "block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

// type Message = { type: "success" | "error"; text: string };

export const pad = (n: number) => String(n).padStart(2, "0");
export const toInput = (iso: string) => {
	const d = new Date(iso);
	if (!iso || isNaN(d.getTime())) return "";
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const fromInput = (value: string) => {
	const d = new Date(value);
	return !value || isNaN(d.getTime()) ? "" : d.toISOString();
};




const GetCookie = (name: string) => {
	const value = `; ${document.cookie}`;
	// console.log("Document cookie", value);
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) {
		const cookieValue = parts.pop();
		return cookieValue ? cookieValue.split(";").shift() : undefined;
	}
	return undefined;
};

export default GetCookie;
