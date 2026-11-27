import { ConditionEnum, CategoryDTO, SellerDTO } from "./common";
export interface ProductDTO {
	id?: number;
	title: string;
	description: string;
	price: string;
	quantity: string;
	sku: string;
	productCondition: ConditionEnum;
	productCategory?: CategoryDTO[];
	seller?: SellerDTO;
	status?: StatusEnum;
}
export interface ProductListDTO {
	products?: ProductDTO[]
}
export enum StatusEnum {
	Inactive = 0,
	Active = 1,
	Deleted = 2
}
export const statusOptions = [
	{ value: StatusEnum.Active, label: "Active" },
	{ value: StatusEnum.Inactive, label: "Inactive" },
	{ value: StatusEnum.Deleted, label: "Deleted" }
];

