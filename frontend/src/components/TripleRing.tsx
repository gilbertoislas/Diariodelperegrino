import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";

interface RingProps {
  size?: number;
  thickness?: number;
  gap?: number;
  piedad: number; // 0-1
  estudio: number; // 0-1
  accion: number; // 0-1
  labelTop?: string;
  labelBottom?: string;
}

const C_PIEDAD = "#7B1F2E";
const C_ESTUDIO = "#D9B871";
const C_ACCION = "#3D5A47";

const C_PIEDAD_BG = "rgba(123,31,46,0.16)";
const C_ESTUDIO_BG = "rgba(217,184,113,0.18)";
const C_ACCION_BG = "rgba(61,90,71,0.18)";

/**
 * Apple-Watch-style triple progress ring (Piedad / Estudio / Acción).
 * piedad/estudio/accion are 0-1 values.
 */
export default function TripleRing({ size = 180, thickness = 14, gap = 4, piedad, estudio, accion, labelTop, labelBottom }: RingProps) {
  const cx = size / 2;
  const cy = size / 2;

  // outermost is Piedad, then Estudio, then Acción
  const rOuter = (size - thickness) / 2;
  const rMid = rOuter - thickness - gap;
  const rInner = rMid - thickness - gap;

  const arc = (r: number, pct: number) => {
    const circumference = 2 * Math.PI * r;
    const clipped = Math.max(0, Math.min(1, pct));
    return {
      circumference,
      strokeDasharray: `${circumference} ${circumference}`,
      strokeDashoffset: circumference * (1 - clipped),
    };
  };

  const aP = arc(rOuter, piedad);
  const aE = arc(rMid, estudio);
  const aA = arc(rInner, accion);

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size}>
        {/* Background tracks */}
        <Circle cx={cx} cy={cy} r={rOuter} stroke={C_PIEDAD_BG} strokeWidth={thickness} fill="transparent" />
        <Circle cx={cx} cy={cy} r={rMid} stroke={C_ESTUDIO_BG} strokeWidth={thickness} fill="transparent" />
        <Circle cx={cx} cy={cy} r={rInner} stroke={C_ACCION_BG} strokeWidth={thickness} fill="transparent" />

        {/* Progress arcs — start at top (-90deg) */}
        <Circle
          cx={cx}
          cy={cy}
          r={rOuter}
          stroke={C_PIEDAD}
          strokeWidth={thickness}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={aP.strokeDasharray}
          strokeDashoffset={aP.strokeDashoffset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        <Circle
          cx={cx}
          cy={cy}
          r={rMid}
          stroke={C_ESTUDIO}
          strokeWidth={thickness}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={aE.strokeDasharray}
          strokeDashoffset={aE.strokeDashoffset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        <Circle
          cx={cx}
          cy={cy}
          r={rInner}
          stroke={C_ACCION}
          strokeWidth={thickness}
          fill="transparent"
          strokeLinecap="round"
          strokeDasharray={aA.strokeDasharray}
          strokeDashoffset={aA.strokeDashoffset}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </Svg>

      <View style={[styles.center, { width: size, height: size }]} pointerEvents="none">
        {labelTop ? <Text style={styles.labelTop}>{labelTop}</Text> : null}
        {labelBottom ? <Text style={styles.labelBottom}>{labelBottom}</Text> : null}
      </View>
    </View>
  );
}

export function TripleRingLegend() {
  return (
    <View style={styles.legend}>
      <LegendItem color={C_PIEDAD} label="Piedad" />
      <LegendItem color={C_ESTUDIO} label="Estudio" />
      <LegendItem color={C_ACCION} label="Acción" />
    </View>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { position: "absolute", alignItems: "center", justifyContent: "center" },
  labelTop: { color: "#3A2D2D", fontWeight: "800", fontSize: 28 },
  labelBottom: { color: "#7A6B6B", fontSize: 11, marginTop: 2, fontWeight: "600", letterSpacing: 0.5 },
  legend: { flexDirection: "row", gap: 14, justifyContent: "center", marginTop: 12 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: "#5A4D4D", fontSize: 12, fontWeight: "600" },
});
