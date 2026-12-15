import React from "react";
import * as LucideIcons from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { useTheme } from "theme/useTheme";

export interface DynamicIconProps {
    name?: string | null;
    size?: number;
    color?: string;
    strokeWidth?: number;
}

const DynamicIcon: React.FC<DynamicIconProps> = ({
    name,
    size = 24,
    color,
    strokeWidth,
}) => {
    const { theme } = useTheme();
    if (!name) return null;

    const Icon = (LucideIcons as unknown as Record<string, LucideIcon | undefined>)[
        name
    ];

    if (!Icon) return null;

    return (
        <Icon
            strokeWidth={strokeWidth}
            size={size}
            color={color ? color : theme.colors.primary}
        />
    );
};

export default DynamicIcon;
