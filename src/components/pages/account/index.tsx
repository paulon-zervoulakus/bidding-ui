import { useContext, useState } from "react";
import ProfileForm from "./profile";
import { ProductPage } from "./product/ProductPage";
import { AuctionRoomTab } from "./room/AuctionRoomTab";
import WalletPage from "./wallet/WalletPage";
import { useSearchParams } from "react-router-dom";
import RoleGuard from "@/components/wrapper/RoleGuard";
import { RoleEnum } from "@/dto/account";

const AccountIndex: React.FC = () => {
	const [searchParams] = useSearchParams();
	const initialTab = searchParams.get("tab") as "mybio" | "products" | "auction" | "wallet" | null;
	const [activeTab, setActiveTab] = useState(initialTab ?? "mybio");

	return (
		<main className="flex justify-center">
			<div className="w-full mt-5">
				<h1 className="text-3xl">Account Settings</h1>
				<div className="mt-5">
					<div className="flex flex-col sm:flex-row">
						{/* Left side (Accordion) */}
						<div className="w-full sm:w-60 sm:max-w-60 sm:min-w-60 bg-gray-100 p-0">
							<div className="space-y-2">
								{/* Accordion Item 1 */}
								<div className={`
										${activeTab === 'mybio' ?
										'border-s-4 border-blue-400 bg-blue-200' :
										'hover:bg-blue-200 hover:border-s-4 hover:border-blue-400'
									}
									`}
									onClick={() => { setActiveTab('mybio') }}>
									<button className="w-full text-left p-4 font-bold ">My Bio</button>
								</div>
								{/* Accordion Item 2 */}
								<RoleGuard allowedRoles={[RoleEnum.administrator, RoleEnum.seller]}>
									<div className={`
										${activeTab === 'products' ?
											'border-s-4 border-blue-400 bg-blue-200' :
											'hover:bg-blue-200 hover:border-s-4 hover:border-blue-400'
										}
										`}
										onClick={() => { setActiveTab('products') }}>
										<button className="w-full text-left p-4 font-bold ">Products</button>
									</div>
								</RoleGuard>
								{/* Accordion Item 3 */}
								<RoleGuard allowedRoles={[RoleEnum.administrator, RoleEnum.seller]}>
									<div className={`
										${activeTab === 'auction' ?
											'border-s-4 border-blue-400 bg-blue-200' :
											'hover:bg-blue-200 hover:border-s-4 hover:border-blue-400'
										}
										`}
										onClick={() => { setActiveTab('auction') }}>
										<button className="w-full text-left p-4 font-bold ">Auction</button>
									</div>
								</RoleGuard>
								{/* Accordion Item 4 */}
								<div className={`
										${activeTab === 'wallet' ?
										'border-s-4 border-blue-400 bg-blue-200' :
										'hover:bg-blue-200 hover:border-s-4 hover:border-blue-400'
									}
									`}
									onClick={() => { setActiveTab('wallet') }}>
									<button className="w-full text-left p-4 font-bold ">Wallet</button>
								</div>
							</div>
						</div>

						{/* Right side (Details) */}
						<div className="w-full sm:w-100 bg-white p-6">
							<div id="profile" className={`${activeTab === 'mybio' ? 'active' : 'hidden'}`}>
								<ProfileForm />
							</div>
							<RoleGuard allowedRoles={[RoleEnum.administrator, RoleEnum.seller]}>
								<div id="products" className={`${activeTab === 'products' ? 'active' : 'hidden'}`}>
									<ProductPage />
								</div>
							</RoleGuard>
							<RoleGuard allowedRoles={[RoleEnum.administrator, RoleEnum.seller]}>
								<div id="auction" className={`${activeTab === 'auction' ? 'active' : 'hidden'}`}>
									<AuctionRoomTab />
								</div>
							</RoleGuard>
							<div id="wallet" className={`${activeTab === 'wallet' ? 'active' : 'hidden'}`}>
								<WalletPage />
							</div>
						</div>
					</div>
				</div>
			</div>
		</main>
	)
}
export default AccountIndex;