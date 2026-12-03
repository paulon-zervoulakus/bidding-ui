import React, { useContext, useEffect } from "react";
import RoomList from "./RoomList";
// import CreateRoomForm from "./CreateRoomForm";
import { AuctionRoomDTO, RoomIndexDTO } from "@/dto/auctionRoom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { GetAuctionRooms, SubscribeAuctionRoom, UnsubscribeAuctionRoom } from "@/hooks/useAuctionRooms";
import { setAuctionRooms, updateAuctionRoom } from "@/store/bidding/biddingSlice";
import {
	AcquireConnection,
	InvokeRegisterLobbyAuctionRoomList,
	InvokeUnregisterLobbyAuctionRoomList,
	ReleaseConnection,
	RegisterUpdateLobbyAuctionRoomDetails,
	// UnregisterUpdateLobbyAuctionRoom,
} from "@/hooks/useSignalRServiceLobby";
import { UserContext } from "@/context/userContextProvider";
import { Link, useNavigate } from "react-router-dom";
import RoomCard from "./RoomCard";

interface FormPopupProps {
	isOpen: boolean;
	isEditting: boolean;
	room?: AuctionRoomDTO | null;
}
// const initFormPopup: FormPopupProps = {
// 	isOpen: false,
// 	isEditting: false,
// 	room: null
// }
// Host/upgrade messaging lives in the sidebar (index.tsx); the create button lives in RoomList.
const AuctionRooms: React.FC = () => {
	const context = useContext(UserContext);
	const user = context?.user;
	const currentUserId = user?.id ?? 0;
	// const [isPopupForm, setIsPopupForm] = useState<FormPopupProps>(initFormPopup);
	// const [incomingRoomUpdate, setIncomingRoomUpdate] = useState<Record<string, AuctionRoomDTO>>({});
	const dispatch = useDispatch<AppDispatch>();
	const navigate = useNavigate();

	const { rooms } = useSelector(
		(state: RootState) => state.bidding
	)

	useEffect(() => {
		let cancelled = false;
		let existingRooms: RoomIndexDTO[] = [];
		// let publicRoomJoined: { id: number; groupName: string }[] = [];

		AcquireConnection().catch(console.error);

		GetAuctionRooms(async (data) => {
			if (cancelled) return;
			dispatch(setAuctionRooms(data));
			existingRooms = data.map((r) => ({
				roomId: r.id,
				groupName: r.groupName
			}));
			await RegisterUpdateLobbyAuctionRoomDetails((updatedRoom: AuctionRoomDTO) => {
				dispatch(updateAuctionRoom({ room: updatedRoom, userId: currentUserId }));
			})
			await InvokeRegisterLobbyAuctionRoomList(existingRooms);
		});

		return () => {
			cancelled = true;
			InvokeUnregisterLobbyAuctionRoomList(existingRooms);
			// UnregisterUpdateLobbyAuctionRoom();
			ReleaseConnection();
		};
	}, [dispatch, currentUserId]);
	const canCreate = user?.role === 4 || user?.role === 8;
	const handleSubscribe = async (roomId: number) => {
		try {
			const room = rooms?.find((r) => r.id === roomId);
			if (room == null) return;
			SubscribeAuctionRoom({ roomId: roomId });
		} catch {
			console.log("handleSubscribe");
		}
	};
	const handleUnsubscribe = async (roomId: number) => {
		try {
			const room = rooms?.find((r) => r.id === roomId);
			if (room == null) return;
			UnsubscribeAuctionRoom({ roomId: roomId });
		} catch {
			console.log("handleUnsubscribe");
		}
	};
	const handleJoin = async (roomId: number) => {
		try {
			const room = rooms ? rooms.find((r) => r.id === roomId) : false;
			if (room) {
				// await SignalRJoinAuctionRoom(roomId, room.groupName);
				navigate(`/room/${roomId}`);
			}
		} catch {
			// SignalR join failed
			console.log("Error handleJoin");
		}
	};
	return (
		<div>
			<div className="space-y-5 sm:space-y-5">
				<div className="flex items-center justify-between gap-3">
					<h2 className="text-lg sm:text-xl font-semibold text-gray-900">Auction Rooms</h2>

					{canCreate && (
						<Link to="/account?tab=auction"
							className="text-indigo-600 hover:text-indigo-800 underline hover:no-underline text-sm font-large sm:text-base"
						>
							+ Create Room
						</Link>
					)}
				</div>

				{rooms?.length === 0 || rooms == null ? (
					<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-12 text-center">
						<p className="text-gray-500">No active auction rooms yet.</p>
					</div>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
						{rooms.map((room) => {
							// TODO: Replace with actual membership check from API
							const isMember = room.members == null ? false : room.members.some(member => member.userId === currentUserId);
							const managedRoom = room.hostId === currentUserId;

							return (
								<RoomCard
									key={room.id}
									room={room}
									currentUserId={currentUserId}
									onJoin={() => handleJoin(room.id)}
									onSubscribe={() => handleSubscribe(room.id)}
									onUnsubscribe={() => handleUnsubscribe(room.id)}
									// onLeave={() => handleLeave(room.id)}
									// onClose={() => handleClose(room.id)}
									onEdit={(room: AuctionRoomDTO) => navigate(`/account?tab=auction&editRoomId=${room.id}`)}
									isMember={isMember}
									canManage={managedRoom}
								/>
							);
						})}
					</div>
				)}
			</div>

			{/* {isPopupForm.isOpen && (
				<CreateRoomForm
					room={isPopupForm?.room}
					onClose={() => setIsPopupForm(initFormPopup)}
					onSuccess={(room: AuctionRoomDTO) => {
						setIsPopupForm({ isOpen: true, isEditting: false, room: room })
					}}
				/>
			)} */}

		</div>
	);
};

export default AuctionRooms;