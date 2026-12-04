import {
  DepositBondRequestDTO,
  BidBondResponseDTO,
  BondStatusResponseDTO,
} from "@/dto/auctionRoom";

const API_URL = __API_URL__;

const authHeaders = {
  "Content-Type": "application/json",
};

export const depositBond = async (
  roomId: number,
  dto: DepositBondRequestDTO
): Promise<BidBondResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/AuctionRooms/${roomId}/bond/deposit`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders,
      body: JSON.stringify(dto),
    });
    if (!res.ok) return null;
    return (await res.json()) as BidBondResponseDTO;
  } catch {
    return null;
  }
};

export const withdrawBond = async (
  roomId: number
): Promise<BidBondResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/AuctionRooms/${roomId}/bond/withdraw`, {
      method: "POST",
      credentials: "include",
      headers: authHeaders,
    });
    if (!res.ok) return null;
    return (await res.json()) as BidBondResponseDTO;
  } catch {
    return null;
  }
};

export const getBondStatus = async (
  roomId: number
): Promise<BondStatusResponseDTO | null> => {
  try {
    const res = await fetch(`${API_URL}/api/AuctionRooms/${roomId}/bond/status`, {
      method: "GET",
      credentials: "include",
      headers: authHeaders,
    });
    if (!res.ok) return null;
    return (await res.json()) as BondStatusResponseDTO;
  } catch {
    return null;
  }
};

export const BOND_STATUS_LABELS: Record<string, string> = {
  Held: "Held",
  Released: "Released",
  Forfeited: "Forfeited",
};

export const REQUIRED_BOND_MIN = 0.01;
