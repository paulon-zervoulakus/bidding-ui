import React, { useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuctionRoomDTO } from "@/dto/auctionRoom";
import { UserContext } from "@/context/userContextProvider";
import RoomCard from "./RoomCard";
import { SubscribeAuctionRoom, UnsubscribeAuctionRoom } from "@/hooks/useAuctionRooms";


interface RoomListProps {
	rooms?: AuctionRoomDTO[] | null;
	// onCreate?: () => void;
	onEdit?: (room: AuctionRoomDTO) => void;
}

const RoomList: React.FC<RoomListProps> = (RoomListProps) => {
	const context = useContext(UserContext);
	const user = context?.user;
	const currentUserId = user?.id ?? 0;
	const navigate = useNavigate();

	const handleSubscribe = async (roomId: number) => {
		try {
			const room = RoomListProps.rooms?.find((r) => r.id === roomId);
			if (room == null) return;
			SubscribeAuctionRoom({ roomId: roomId });
		} catch {
			console.log("handleSubscribe");
		}
	};
	const handleUnsubscribe = async (roomId: number) => {
		try {
			const room = RoomListProps.rooms?.find((r) => r.id === roomId);
			if (room == null) return;
			UnsubscribeAuctionRoom({ roomId: roomId });
		} catch {
			console.log("handleSubscribe");
		}
	};
	const handleJoin = async (roomId: number) => {
		try {
			const room = RoomListProps?.rooms ? RoomListProps.rooms.find((r) => r.id === roomId) : false;
			if (room) {
				// await SignalRJoinAuctionRoom(roomId, room.groupName);
				navigate(`/room/${roomId}`);
			}
		} catch {
			// SignalR join failed
			console.log("Error handleJoin");
		}
	};

	const canCreate = user?.role === 4 || user?.role === 8;

	return (
		<div>
			<div className="space-y-5 sm:space-y-5 bg-purple-300">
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

				{RoomListProps.rooms?.length === 0 || RoomListProps?.rooms == null ? (
					<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-12 text-center">
						<p className="text-gray-500">No active auction rooms yet.</p>
					</div>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6">
						{RoomListProps?.rooms.map((room) => {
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
									onEdit={(room: AuctionRoomDTO) => RoomListProps.onEdit ? RoomListProps.onEdit(room) : null}
									isMember={isMember}
									canManage={managedRoom}
								/>
							);
						})}
					</div>
				)}
			</div>

		</div>
	);
};

export default RoomList;
