import qrcode from "qrcode-generator";
import { useMemo } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

/** UTF-8 bytes as a byte string: names and places are Cyrillic, and the library keeps only one byte per character. */
function utf8(value: string): string {
  let out = "";
  for (const char of value) {
    const code = char.codePointAt(0) ?? 63;
    if (code < 0x80) out += String.fromCharCode(code);
    else if (code < 0x800) out += String.fromCharCode(0xc0 | (code >> 6), 0x80 | (code & 63));
    else if (code < 0x10000) out += String.fromCharCode(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
    else out += String.fromCharCode(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 63), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
  }
  return out;
}

/** A QR code, always dark on white with a quiet margin so scanners read it in either appearance. */
export function QrCode({ value, size, label }: { value: string; size: number; label: string }) {
  const code = useMemo(() => {
    try {
      const qr = qrcode(0, "M");
      qr.addData(utf8(value), "Byte");
      qr.make();
      const count = qr.getModuleCount();
      let path = "";
      for (let row = 0; row < count; row++) {
        for (let col = 0; col < count; col++) {
          if (qr.isDark(row, col)) path += `M${col} ${row}h1v1h-1z`;
        }
      }
      return { count, path };
    } catch {
      return null;
    }
  }, [value]);
  if (!code) return null;
  const margin = 2;
  const box = code.count + margin * 2;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} className="rounded-card bg-white" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`${-margin} ${-margin} ${box} ${box}`}>
        <Path d={code.path} fill="black" />
      </Svg>
    </View>
  );
}
