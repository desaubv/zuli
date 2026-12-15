export const FONT_SCALES = {
    small: 0.85,
    normal: 1,
    large: 1.2,
    extraLarge: 1.4,
} as const;

export type FontScaleKey = keyof typeof FONT_SCALES;

export function getFontScale(size: FontScaleKey | string): number {
    return FONT_SCALES[size as FontScaleKey] ?? FONT_SCALES.normal;
}

export function getFontSize(
    baseSize: number,
    size: FontScaleKey = "normal"
): number {
    return Math.round(baseSize * getFontScale(size));
}
