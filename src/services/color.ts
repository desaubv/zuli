const isLightColor = (hex: string): boolean => {
    const matches = hex.replace("#", "").match(/.{2}/g);
    if (!matches) return false;

    const rgb = matches.map((value) => parseInt(value, 16) / 255);

    const [r, g, b] = rgb.map((value) =>
        value <= 0.04045
            ? value / 12.92
            : Math.pow((value + 0.055) / 1.055, 2.4)
    );

    const luminance =
        0.2126 * r +
        0.7152 * g +
        0.0722 * b;

    return luminance > 0.179;
};

export { isLightColor };
