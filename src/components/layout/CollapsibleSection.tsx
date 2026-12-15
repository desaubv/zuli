import React, {
    ComponentRef,
    forwardRef,
    useState,
    type ReactNode,
} from "react";

import {
    Pressable,
    StyleSheet,
    View,
} from "react-native";

import { ChevronDown, ChevronUp } from "lucide-react-native";

import Subtitle from "components/Text/Subtitle";
import Text from "components/Text/Text";
import DynamicIcon from "components/ui/DynamicIcon";
import { isEmpty } from "services/utilities";
import { useTheme } from "theme/useTheme";

export interface CollapsibleSectionProps {
    title: string;
    color?: string;
    icon?: string;
    colorBackground?: boolean;
    numOfElements?: number | false | null;
    noElementsText?: string;
    defaultExpanded?: boolean;
    onLongPress?: () => void;
    children?: ReactNode;
}

const CollapsibleSection = forwardRef<
    ComponentRef<typeof View>,
    CollapsibleSectionProps
>(
    (
        {
            title,
            color,
            icon,
            colorBackground = false,
            numOfElements,
            noElementsText = "Sin elementos",
            defaultExpanded = true,
            onLongPress,
            children,
        },
        ref
    ) => {
        const { theme } = useTheme();
        const [expanded, setExpanded] = useState(defaultExpanded);

        const bgColor = color ?? theme.colors.primary;

        const styles = StyleSheet.create({
            container: {
                ...(colorBackground
                    ? {
                          backgroundColor: bgColor + "20",
                          padding: theme.spacing.md,
                          borderRadius: theme.radius.md,
                      }
                    : {}),

                width: "100%",
                paddingBottom: theme.spacing.md,
            },

            items: {
                width: "100%",
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "flex-start",
                columnGap: "1%",
                rowGap: theme.spacing.sm,
            },

            body: {
                width: "100%",
                gap: theme.spacing.xs,
                marginBottom: theme.spacing.sm,
            },

            title: {
                flexDirection: "row",
                alignItems: "center",
                gap: theme.spacing.sm,
            },

            line: {
                width: "100%",
                height: 3,
                backgroundColor: bgColor,
            },

            icon: {
                marginLeft: "auto",
            },

            auxText: {
                textAlign: "center",
                paddingHorizontal: theme.spacing.md,
                fontFamily: theme.text.fonts.regular,
            },
        });

        return (
            <View
                ref={ref}
                style={styles.container}
            >
                <Pressable
                    style={styles.body}
                    onPress={() => setExpanded(!expanded)}
                    onLongPress={onLongPress}
                >
                    <View style={styles.title}>
                        <DynamicIcon
                            strokeWidth={2.5}
                            name={icon}
                            size={24}
                            color={color ?? theme.colors.primary}
                        />

                        <Subtitle>
                            {title}
                            {numOfElements === undefined ||
                            numOfElements === null ||
                            numOfElements === false
                                ? null
                                : ` (${numOfElements})`}
                        </Subtitle>

                        {expanded ? (
                            <ChevronUp style={styles.icon} />
                        ) : (
                            <ChevronDown style={styles.icon} />
                        )}
                    </View>

                    <View style={styles.line} />
                </Pressable>

                {expanded && (
                    <View style={styles.items}>
                        {children}

                        {isEmpty(children) && (
                            <Text style={styles.auxText}>
                                {noElementsText}
                            </Text>
                        )}
                    </View>
                )}
            </View>
        );
    }
);

CollapsibleSection.displayName = "CollapsibleSection";

export default CollapsibleSection;