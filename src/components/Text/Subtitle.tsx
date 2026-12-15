import React from "react";
import Text, { type TextProps } from "./Text";
import { useTheme } from "theme/useTheme";
import type { ThemeFontKey } from "theme/themes";

const Subtitle: React.FC<TextProps> = ({
    children,
    style,
    font = "default",
    ...props
}) => {
    const { theme } = useTheme();

    const customFont: ThemeFontKey =
        font === "default" ? "semibold" : font;

    const subtitleSize =
        theme.text.subtitleSize ?? theme.text.subheadingSize;

    return (
        <Text
            style={[
                {
                    fontSize: subtitleSize,
                    lineHeight: subtitleSize * 1.3,
                },
                style,
            ]}
            font={customFont}
            {...props}
        >
            {children}
        </Text>
    );
};

export default Subtitle;
