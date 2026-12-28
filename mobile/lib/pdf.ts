import { Platform } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

/** Hands a PDF to the phone's share sheet (save, print or send), or downloads it in the browser build. */
export async function savePdf(base64: string, filename: string): Promise<void> {
  if (Platform.OS === "web") {
    const link = document.createElement("a");
    link.href = `data:application/pdf;base64,${base64}`;
    link.download = filename;
    link.click();
    return;
  }
  // Slips hold personal details, so clear the previous one. Not right after sharing: the other app may still be reading it.
  const folder = `${FileSystem.cacheDirectory}slips/`;
  await FileSystem.deleteAsync(folder, { idempotent: true });
  await FileSystem.makeDirectoryAsync(folder, { intermediates: true });
  const uri = folder + filename;
  await FileSystem.writeAsStringAsync(uri, base64, { encoding: FileSystem.EncodingType.Base64 });
  await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "Save or share slip" });
}
