// UpdateLobbyAuctionRoomDetails
import * as signalR from "@microsoft/signalr";
import GetCookie from "../helper/account";
import { AuctionRoomDTO, ConnectedUserDTO } from "@/dto/auctionRoom";


const ClientConnection = new signalR.HubConnectionBuilder()
  .withUrl(__API_URL__ + "/subastaHub/account", {
    accessTokenFactory: () => GetCookie("signalr_token") || "",
    withCredentials: true,
    // bitwise OR enables both with fallback ("||" always picked WebSockets only)
    transport:
      signalR.HttpTransportType.WebSockets |
      signalR.HttpTransportType.LongPolling,
  })
  .withAutomaticReconnect()
  .configureLogging(signalR.LogLevel.Information)
  .build();

let startPromise: Promise<void> | null = null;
let consumers = 0;
let stopTimer: ReturnType<typeof setTimeout> | null = null;

const EnsureConnection = async (): Promise<void> => {
  const S = signalR.HubConnectionState;
  for (; ;) {
    if (ClientConnection.state === S.Connected) return;
    if (ClientConnection.state === S.Disconnected) {
      startPromise ??= ClientConnection.start().finally(() => {
        startPromise = null;
      });
      return startPromise;
    }
    if (startPromise) return startPromise;
    // Disconnecting / Reconnecting: wait and re-check
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
};

const retain = () => {
  consumers++;
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = null;
  }
};

const AcquireConnection = (): Promise<void> => {
  retain();
  return EnsureConnection();
};

const ReleaseConnection = (): void => {
  consumers = Math.max(0, consumers - 1);
  if (consumers === 0 && !stopTimer) {
    stopTimer = setTimeout(() => {
      stopTimer = null;
      if (consumers === 0) StopConnection();
    }, 1000);
  }
};

const StartConnection = async (
  setIsConnected: React.Dispatch<React.SetStateAction<boolean>>,
) => {
  retain();
  const connect = () => {
    EnsureConnection()
      .then(() => {
        console.log("SignalR Connected..");
        setIsConnected(true);

      })
      .catch(() => {
        setIsConnected(false);
        // stop retrying once nothing needs the connection any more
        if (consumers > 0) setTimeout(connect, 1000);
      });
  };
  connect();
}
/**
 * Override StopConnection
 */
function StopConnection(): void;
function StopConnection(
  setUsers: React.Dispatch<React.SetStateAction<ConnectedUserDTO[]>>,
  setInputCtrl: React.Dispatch<React.SetStateAction<boolean>>
): void;
function StopConnection(
  setUsers?: React.Dispatch<React.SetStateAction<ConnectedUserDTO[]>>,
  setInputCtrl?: React.Dispatch<React.SetStateAction<boolean>>
): void {
  if (ClientConnection.state !== signalR.HubConnectionState.Disconnected) {
    ClientConnection.stop().catch((err) =>
      console.error("Stopping the failed, Error: ", err)
    );
    if (setUsers) setUsers([]);
    if (setInputCtrl) setInputCtrl(true);
  }
}


const RegisterUpdateAccountAuctionRoomDetails = async (
  onRegisterUpdateAccountAuctionRoom?: (room: AuctionRoomDTO) => void
) => {
  ClientConnection.off("UpdateAccountAuctionRoomDetails");
  ClientConnection.on(
    "UpdateAccountAuctionRoomDetails",
    (room: AuctionRoomDTO) => {
      onRegisterUpdateAccountAuctionRoom?.(room);
    }
  );
}
const UnregisterUpdateAccountAuctionRoomDetails = async () =>
  ClientConnection.off("UpdateAccountAuctionRoomDetails");


/**
 * List of roomIds to Register from Lobby Auction Room
 * @param roomIds
 * @param groupName
 */
const InvokeRegisterAccountAuctionRoomList = async (): Promise<void> => {
  try {
    await EnsureConnection();
    await ClientConnection.invoke("RegisterAccountAuctionRoomList");
  } catch (err) {
    console.error("Failed to invoke RegisterAccountAuctionRoomList:", err);
    throw new Error(String(err));
  }
};

/**
 * List of roomIds to Unregister from Lobby Auction Room
 * @param roomIds
 * @param groupName
 * @returns
 */
const InvokeUnregisterAccountAuctionRoomList = async (): Promise<void> => {
  // Groups die with the connection, so there is nothing to leave if we're not connected
  if (ClientConnection.state !== signalR.HubConnectionState.Connected) return;
  try {
    await ClientConnection.invoke("UnregisterAccountAuctionRoomList");
  } catch (err) {
    throw new Error(String(err));
  }
};
export {
  StopConnection,
  StartConnection,
  AcquireConnection,
  EnsureConnection,
  ReleaseConnection,
  //===== Invoke
  InvokeRegisterAccountAuctionRoomList,
  InvokeUnregisterAccountAuctionRoomList,
  // InvokeSendLobbyMessage,
  // InvokeRegisterLobbyAuctionRoomList,
  // InvokeUnregisterLobbyAuctionRoomList,
  // //===== Broadcast
  // RegisterUpdateLobbyMessage,
  // UnregisterUpdateLobbyMessage,
  RegisterUpdateAccountAuctionRoomDetails,
  UnregisterUpdateAccountAuctionRoomDetails,
  // RegisterUpdateLobbyOnlineUserList
};