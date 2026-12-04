import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Modal, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import { api, type AccountSnapshot } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { theme } from "@/lib/theme";
import { Button, Card, Field, Input } from "@/components/ui";

interface Bank { name: string; code: string }

export default function Wallet() {
  const [snapshot, setSnapshot] = useState<AccountSnapshot | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<"fund" | "withdraw">("fund");

  // Fund
  const [amount, setAmount] = useState("");
  const [funding, setFunding] = useState(false);
  const [fundMsg, setFundMsg] = useState("");

  // Withdraw
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankPicker, setBankPicker] = useState(false);
  const [bank, setBank] = useState<Bank | null>(null);
  const [acct, setAcct] = useState("");
  const [acctName, setAcctName] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [wAmount, setWAmount] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);
  const [wMsg, setWMsg] = useState("");
  const [wErr, setWErr] = useState("");

  const load = useCallback(async () => {
    try {
      setSnapshot(await api<AccountSnapshot>("/api/account"));
    } catch {
      /* balance stays as-is */
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useEffect(() => {
    api<{ banks: Bank[] }>("/api/wallet/banks").then((r) => setBanks(r.banks)).catch(() => {});
  }, []);

  // Auto-verify the account once a bank + 10 digits are entered.
  useEffect(() => {
    setAcctName("");
    setWErr("");
    if (!bank || acct.length !== 10) return;
    let active = true;
    setVerifying(true);
    api<{ accountName: string }>(`/api/wallet/resolve-account?accountNumber=${acct}&bankCode=${encodeURIComponent(bank.code)}`)
      .then((r) => { if (active) setAcctName(r.accountName); })
      .catch((e) => { if (active) setWErr(e instanceof Error ? e.message : "Couldn't verify the account."); })
      .finally(() => { if (active) setVerifying(false); });
    return () => { active = false; };
  }, [bank, acct]);

  const balance = snapshot?.balance ?? 0;

  const fund = async () => {
    const n = Number(amount);
    if (!Number.isInteger(n) || n < 100) { setFundMsg("Enter a whole amount of at least ₦100."); return; }
    setFunding(true);
    setFundMsg("");
    try {
      const r = await api<{ authorizationUrl?: string; simulated?: boolean }>("/api/wallet/fund", { method: "POST", body: { amountNaira: n } });
      if (r.authorizationUrl) {
        await WebBrowser.openBrowserAsync(r.authorizationUrl);
        await load();
      } else if (r.simulated) {
        setFundMsg("Test deposit credited.");
        await load();
      }
      setAmount("");
    } catch (e) {
      setFundMsg(e instanceof Error ? e.message : "Could not start funding.");
    } finally {
      setFunding(false);
    }
  };

  const withdraw = async () => {
    const n = Number(wAmount);
    setWErr("");
    setWMsg("");
    if (!Number.isInteger(n) || n < 100) { setWErr("Enter a whole amount of at least ₦100."); return; }
    if (n > balance) { setWErr("That's more than your balance."); return; }
    if (!bank || acct.length !== 10) { setWErr("Select a bank and enter a 10-digit account number."); return; }
    if (!acctName) { setWErr("Wait for the account to be verified."); return; }
    setWithdrawing(true);
    try {
      const r = await api<{ reference: string; status: string; manual?: boolean }>("/api/wallet/withdraw", {
        method: "POST",
        body: { amountNaira: n, bankName: bank.name, bankCode: bank.code, accountNumber: acct, accountName: acctName },
      });
      setWMsg(`Withdrawal of ${formatNaira(n)} to ${acctName} received (Ref: ${r.reference}). It's being processed.`);
      setWAmount("");
      await load();
    } catch (e) {
      setWErr(e instanceof Error ? e.message : "Could not process withdrawal.");
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.canvas }} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: 18, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={theme.accent} />}
      >
        <Card style={{ backgroundColor: theme.surfaceRaised }}>
          <Text style={{ fontSize: 12, color: theme.inkFaint, textTransform: "uppercase", letterSpacing: 1 }}>Wallet balance</Text>
          <Text style={{ fontSize: 34, fontWeight: "700", color: theme.ink, marginTop: 4 }}>{formatNaira(balance)}</Text>
        </Card>

        <View style={{ flexDirection: "row", backgroundColor: theme.surface, borderRadius: theme.radius, borderWidth: 1, borderColor: theme.border, padding: 4 }}>
          {(["fund", "withdraw"] as const).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={{ flex: 1, paddingVertical: 10, borderRadius: theme.radius - 4, alignItems: "center", backgroundColor: tab === t ? theme.accent : "transparent" }}>
              <Text style={{ fontWeight: "600", fontSize: 14, color: tab === t ? theme.accentInk : theme.inkMuted }}>{t === "fund" ? "Fund wallet" : "Withdraw"}</Text>
            </Pressable>
          ))}
        </View>

        {tab === "fund" ? (
          <Card style={{ gap: 16 }}>
            <Field label="Amount to fund (NGN)">
              <Input value={amount} onChangeText={(v) => setAmount(v.replace(/\D/g, ""))} placeholder="e.g. 5000" keyboardType="number-pad" />
            </Field>
            {fundMsg ? <Text style={{ color: theme.inkMuted, fontSize: 13 }}>{fundMsg}</Text> : null}
            <Button label="Fund with Paystack" onPress={fund} loading={funding} />
            <Text style={{ fontSize: 11.5, color: theme.inkFaint }}>You'll be taken to Paystack to pay securely. Your balance updates when the payment is confirmed.</Text>
          </Card>
        ) : (
          <Card style={{ gap: 16 }}>
            <Field label="Amount to withdraw (NGN)">
              <Input value={wAmount} onChangeText={(v) => setWAmount(v.replace(/\D/g, ""))} placeholder="e.g. 5000" keyboardType="number-pad" />
            </Field>
            <Field label="Destination bank">
              <Pressable onPress={() => setBankPicker(true)} style={{ height: 50, borderRadius: theme.radius, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surfaceRaised, justifyContent: "center", paddingHorizontal: 14 }}>
                <Text style={{ color: bank ? theme.ink : theme.inkFaint, fontSize: 15 }}>{bank ? bank.name : "Select a bank"}</Text>
              </Pressable>
            </Field>
            <Field label="10-digit account number">
              <Input value={acct} onChangeText={(v) => setAcct(v.replace(/\D/g, "").slice(0, 10))} placeholder="0123456789" keyboardType="number-pad" maxLength={10} />
            </Field>
            {verifying ? <Text style={{ color: theme.inkFaint, fontSize: 12.5 }}>Verifying account…</Text> : null}
            {acctName ? <Text style={{ color: theme.success, fontSize: 13, fontWeight: "600" }}>✓ {acctName}</Text> : null}
            {wErr ? <Text style={{ color: theme.danger, fontSize: 13 }}>{wErr}</Text> : null}
            {wMsg ? <Text style={{ color: theme.success, fontSize: 13 }}>{wMsg}</Text> : null}
            <Button label="Withdraw" onPress={withdraw} loading={withdrawing} disabled={!acctName} />
          </Card>
        )}
      </ScrollView>

      <Modal visible={bankPicker} animationType="slide" transparent onRequestClose={() => setBankPicker(false)}>
        <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)" }} onPress={() => setBankPicker(false)} />
        <View style={{ maxHeight: "70%", backgroundColor: theme.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderTopWidth: 1, borderColor: theme.border }}>
          <Text style={{ padding: 16, fontSize: 16, fontWeight: "600", color: theme.ink }}>Select bank</Text>
          <ScrollView>
            {banks.map((b) => (
              <Pressable key={b.code} onPress={() => { setBank(b); setBankPicker(false); }} style={{ paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: theme.border }}>
                <Text style={{ color: theme.ink, fontSize: 14.5 }}>{b.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
