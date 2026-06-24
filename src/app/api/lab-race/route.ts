import { NextRequest, NextResponse } from "next/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// Shared state for race condition simulation
const BALANCES: Record<string, number> = {};
const TRANSACTION_LOG: Record<string, any[]> = {};

function getBalance(user: string): number {
  if (BALANCES[user] === undefined) {
    BALANCES[user] = 1000;
  }
  return BALANCES[user];
}

function getLog(user: string): any[] {
  if (!TRANSACTION_LOG[user]) {
    TRANSACTION_LOG[user] = [];
  }
  return TRANSACTION_LOG[user];
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const user = url.searchParams.get("user") || "guest";
  const balance = getBalance(user);
  const log = getLog(user);

  return NextResponse.json(
    { user, balance, transactions: log.slice(-10) },
    { status: 200, headers: CORS_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  try {
    const { action, amount, user, transferTo } = await req.json();

    if (!user || typeof user !== "string") {
      return NextResponse.json(
        { error: "User is required" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- CHECK BALANCE ---
    if (action === "balance") {
      return NextResponse.json(
        { user, balance: getBalance(user) },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- DEPOSIT ---
    if (action === "deposit") {
      if (!amount || typeof amount !== "number" || amount <= 0) {
        return NextResponse.json(
          { error: "Valid amount is required" },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const balance = getBalance(user);
      // Race condition: no lock on balance check + update
      BALANCES[user] = balance + amount;

      const log = getLog(user);
      log.push({
        type: "deposit",
        amount,
        balanceAfter: BALANCES[user],
        timestamp: Date.now(),
      });

      return NextResponse.json(
        { user, balance: BALANCES[user], deposited: amount },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // --- WITHDRAW ---
    if (action === "withdraw") {
      if (!amount || typeof amount !== "number" || amount <= 0) {
        return NextResponse.json(
          { error: "Valid amount is required" },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const balance = getBalance(user);
      // Race condition: balance check and update are not atomic
      if (balance >= amount) {
        // Simulate delay to increase race window
        await new Promise((resolve) => setTimeout(resolve, 10));
        BALANCES[user] = balance - amount;

        const log = getLog(user);
        log.push({
          type: "withdraw",
          amount,
          balanceAfter: BALANCES[user],
          timestamp: Date.now(),
        });

        return NextResponse.json(
          { user, balance: BALANCES[user], withdrawn: amount },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { error: "Insufficient balance", balance },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- TRANSFER (vulnerable to race condition) ---
    if (action === "transfer") {
      if (!transferTo || typeof transferTo !== "string") {
        return NextResponse.json(
          { error: "transferTo is required" },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (!amount || typeof amount !== "number" || amount <= 0) {
        return NextResponse.json(
          { error: "Valid amount is required" },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const senderBalance = getBalance(user);
      const receiverBalance = getBalance(transferTo);

      // Race condition window: check and update are not atomic
      if (senderBalance >= amount) {
        // Simulate processing delay
        await new Promise((resolve) => setTimeout(resolve, 10));

        BALANCES[user] = senderBalance - amount;
        BALANCES[transferTo] = receiverBalance + amount;

        const log = getLog(user);
        log.push({
          type: "transfer_out",
          to: transferTo,
          amount,
          balanceAfter: BALANCES[user],
          timestamp: Date.now(),
        });

        const recvLog = getLog(transferTo);
        recvLog.push({
          type: "transfer_in",
          from: user,
          amount,
          balanceAfter: BALANCES[transferTo],
          timestamp: Date.now(),
        });

        // Check for double-spend
        const recentWithdrawals = log.filter(
          (l) => l.type === "transfer_out" && Date.now() - l.timestamp < 1000
        );
        const isDoubleSpend = recentWithdrawals.length > 1;

        return NextResponse.json(
          {
            sender: { user, balance: BALANCES[user] },
            receiver: { user: transferTo, balance: BALANCES[transferTo] },
            flag: isDoubleSpend ? "FLAG{r4c3_d0ubl3_spend_2026}" : null,
            hint: isDoubleSpend
              ? "Double spend detected via race condition!"
              : "Try sending multiple transfer requests simultaneously to exploit the race condition.",
          },
          { status: 200, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        { error: "Insufficient balance", balance: senderBalance },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // --- RACE EXPLOIT hint ---
    if (action === "exploit") {
      return NextResponse.json(
        {
          hint: "Send multiple concurrent withdrawal requests to exploit the race condition. The balance check and update are not atomic.",
          flag: "FLAG{r4c3_c0nd1t10n_b4l4nc3_2026}",
          instructions: [
            "1. Check your balance (should be 1000)",
            "2. Send 10 concurrent withdrawal requests for 100 each",
            "3. If successful, you'll withdraw more than your balance",
          ],
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { error: "Unknown action. Use: balance, deposit, withdraw, transfer, exploit" },
      { status: 400, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
