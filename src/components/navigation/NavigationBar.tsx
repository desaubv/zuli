import React, { useState, useEffect, useRef, type ReactNode } from "react";
import {
    View,
    StyleSheet,
    useWindowDimensions,
    ScrollView,
    Pressable,
    type TextStyle,
} from "react-native";
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    Easing,
} from "react-native-reanimated";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react-native";
import { usePathname, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "theme/useTheme";
import type { Theme } from "theme/themes";
import Button from "components/ui/Button";
import Logo from "components/ui/Logo";
import Text from "components/Text/Text";

export interface NavigationLayoutInfo {
    expanded: boolean;
    mobile: boolean;
    width: number;
    height: number;
    sidebarWidth: number;
    navbarHeight: number;
}

export interface NavigationBarProps {
    children?: ReactNode;
    onLayoutChange?: (layout: NavigationLayoutInfo) => void;
}

export interface NavigationItemProps {
    label?: string;
    href?: Href | string;
    icon?: LucideIcon;

    collapsed?: boolean;
    mobile?: boolean;
    mobileItemWidth?: number;

    disabled?: boolean;
    onPress?: () => void;
}

const NavigationBar: React.FC<NavigationBarProps> = ({
    children,
    onLayoutChange,
}) => {
    const { theme } = useTheme();
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();

    const isMobile = width < 768;

    const [expanded, setExpanded] = useState(false);

    const sidebarWidth = expanded ? 225 : 55;
    const navbarHeight = 82;

    const visibleItems = width < 420 ? 4 : 5;

    const mobileItemWidth = Math.min(
        68,
        Math.max(
            48,
            (width - 10 - theme.spacing.sm * 2 - 56) / visibleItems
        )
    );

    const animatedWidth = useSharedValue(55);

    const animatedNavbarStyle = useAnimatedStyle(() => ({
        width: isMobile ? undefined : animatedWidth.value,
    }));

    useEffect(() => {
        animatedWidth.value = withTiming(expanded ? 225 : 55, {
            duration: 300,
            easing: Easing.out(Easing.cubic),
        });
    }, [expanded, isMobile, animatedWidth]);

    useEffect(() => {
        onLayoutChange?.({
            expanded,
            mobile: isMobile,
            width: isMobile ? width : sidebarWidth,
            height: isMobile ? navbarHeight : height,
            sidebarWidth: isMobile ? 0 : sidebarWidth + 10,
            navbarHeight: isMobile ? navbarHeight + 10 : 0,
        });
    }, [expanded, isMobile, width, height, sidebarWidth, onLayoutChange]);

    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleExpand = () => {
        if (isMobile) return;
        if (timer.current) return;

        timer.current = setTimeout(() => {
            setExpanded(true);
            timer.current = null;
        }, 500);
    };

    const handleUnexpand = () => {
        if (isMobile) return;

        if (timer.current) {
            clearTimeout(timer.current);
            timer.current = null;
        }

        setExpanded(false);
    };

    useEffect(() => {
        return () => {
            if (timer.current) {
                clearTimeout(timer.current);
            }
        };
    }, []);

    const renderChild = (child: ReactNode): ReactNode => {
        if (!React.isValidElement(child)) {
            return child;
        }

        if (child.type === React.Fragment) {
            const fragmentProps = child.props as { children?: ReactNode };
            return React.cloneElement(
                child,
                {},
                React.Children.map(fragmentProps.children, renderChild)
            );
        }

        return React.cloneElement(
            child as React.ReactElement<NavigationItemProps>,
            {
                collapsed: !expanded && !isMobile,
                mobile: isMobile,
                mobileItemWidth,
            }
        );
    };

    const styles = StyleSheet.create({
        navbar: {
            position: "absolute",
            zIndex: 1000,

            margin: 5,

            backgroundColor: theme.colors.surface,

            borderColor: theme.colors.border,
            borderWidth: 1,

            borderRadius: theme.radius.lg,

            ...(isMobile
                ? {
                      bottom: insets.bottom,
                      left: 0,
                      right: 0,
                      height: navbarHeight,
                      flexDirection: "row",
                      alignItems: "center",
                      paddingHorizontal: theme.spacing.xs,
                  }
                : {
                      top: 0,
                      left: 0,
                      bottom: 0,
                      width: sidebarWidth,
                      flexDirection: "column",
                      paddingHorizontal: theme.spacing.md,
                  }),
        },

        items: {
            flex: 1,
            flexDirection: "column",
            gap: theme.spacing.md,
            alignItems: "stretch",
            justifyContent: "flex-start",
            marginVertical: theme.spacing.md,
        },

        logoContainer: {
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: theme.spacing.md,
            marginTop: theme.spacing.sm,
        },

        logoText: {
            color: theme.colors.text.heading,
            fontSize: theme.text.headingSize,
            lineHeight: theme.text.headingSize,
            cursor: "default" as TextStyle["cursor"],
        },
    });

    return (
        <Animated.View
            style={[styles.navbar, animatedNavbarStyle]}
            onPointerEnter={handleExpand}
            onPointerLeave={handleUnexpand}
        >
            {isMobile ? (
                <MobileItemsScroller
                    theme={theme}
                    itemWidth={mobileItemWidth}
                    visibleItems={visibleItems}
                >
                    {React.Children.map(children, renderChild)}
                </MobileItemsScroller>
            ) : (
                <View style={styles.items}>
                    <View style={styles.logoContainer}>
                        <Logo size={25} />

                        {expanded ? (
                            <Text style={styles.logoText}>uli</Text>
                        ) : null}
                    </View>

                    {React.Children.map(children, renderChild)}
                </View>
            )}
        </Animated.View>
    );
};

const flattenChildren = (children: ReactNode): ReactNode[] => {
    return React.Children.toArray(children).flatMap((child) => {
        if (React.isValidElement(child) && child.type === React.Fragment) {
            const fragmentProps = child.props as { children?: ReactNode };
            return flattenChildren(fragmentProps.children);
        }

        return [child];
    });
};

interface MobileItemsScrollerProps {
    children?: ReactNode;
    theme: Theme;
    itemWidth?: number;
    visibleItems?: number;
}

const MobileItemsScroller: React.FC<MobileItemsScrollerProps> = ({
    children,
    theme,
    itemWidth = 68,
    visibleItems = 4,
}) => {
    const items = flattenChildren(children).filter(React.isValidElement);

    const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

    const [offset, setOffset] = useState(0);
    const [contentWidth, setContentWidth] = useState(0);
    const [viewportWidth, setViewportWidth] = useState(0);

    const needsScroll = contentWidth > viewportWidth + 2;
    const canScrollLeft = needsScroll && offset > 2;
    const canScrollRight =
        needsScroll && offset + viewportWidth < contentWidth - 2;

    const scrollBy = (direction: -1 | 1) => {
        const next = Math.max(
            0,
            Math.min(
                contentWidth - viewportWidth,
                offset + direction * itemWidth * 2
            )
        );

        scrollRef.current?.scrollTo({
            x: next,
            animated: true,
        });
    };

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
        },

        arrow: {
            width: 18,
            height: 48,
            justifyContent: "center",
            alignItems: "center",
        },

        scroll: {
            flex: 1,
        },

        content: {
            flexDirection: "row",
            alignItems: "center",
            flexGrow: 1,
            justifyContent:
                items.length <= visibleItems ? "space-around" : "flex-start",
        },
    });

    return (
        <View style={styles.container}>
            <Pressable
                onPress={() => scrollBy(-1)}
                disabled={!canScrollLeft}
                style={[styles.arrow, { opacity: canScrollLeft ? 1 : 0 }]}
                hitSlop={8}
            >
                <ChevronLeft
                    size={20}
                    color={theme.colors.primary}
                    strokeWidth={2.5}
                />
            </Pressable>

            <ScrollView
                ref={scrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                directionalLockEnabled
                onScroll={(event) => {
                    setOffset(event.nativeEvent.contentOffset.x);
                }}
                onContentSizeChange={(w) => {
                    setContentWidth(w);
                }}
                onLayout={(event) => {
                    setViewportWidth(event.nativeEvent.layout.width);
                }}
                scrollEventThrottle={16}
                contentContainerStyle={styles.content}
                style={styles.scroll}
            >
                {items}
            </ScrollView>

            <Pressable
                onPress={() => scrollBy(1)}
                disabled={!canScrollRight}
                style={[styles.arrow, { opacity: canScrollRight ? 1 : 0 }]}
                hitSlop={8}
            >
                <ChevronRight
                    size={20}
                    color={theme.colors.primary}
                    strokeWidth={2.5}
                />
            </Pressable>
        </View>
    );
};

const NavigationItem: React.FC<NavigationItemProps> = ({
    label,
    href,
    icon,

    collapsed = false,
    mobile = false,
    mobileItemWidth = 68,

    disabled = false,
    onPress,
}) => {
    const { theme } = useTheme();
    const pathname = usePathname();

    const normalizePath = (path?: string | Href): string | null => {
        if (typeof path !== "string" || !path.startsWith("/")) {
            return null;
        }

        return path.length > 1 ? path.replace(/\/+$/, "") : "/";
    };

    const currentPath = normalizePath(pathname);
    const targetPath = normalizePath(href);

    const isActive = Boolean(
        currentPath &&
            targetPath &&
            (currentPath === targetPath ||
                (targetPath !== "/" &&
                    currentPath.startsWith(targetPath + "/")))
    );

    const accentColor = theme.colors.accent ?? theme.colors.primary;

    const contentColor = isActive
        ? theme.colors.text.button
        : theme.colors.primary;

    const iconOnly = collapsed;

    const styles = StyleSheet.create({
        container: {
            width: mobile ? mobileItemWidth : "100%",
            justifyContent: "center",
            alignItems: "center",
        },

        button: {
            width: "100%",
            minWidth: 20,
            minHeight: mobile ? 64 : 40,
            paddingHorizontal: collapsed
                ? 0
                : mobile
                    ? 0
                    : theme.spacing.md,
            justifyContent: mobile ? "center" : "flex-start",
            alignItems: "center",
            borderRadius: theme.radius.md,
            backgroundColor: isActive
                ? collapsed
                    ? "transparent"
                    : accentColor
                : "transparent",
        },

        text: {
            textAlign: mobile ? "center" : "left",
            color: contentColor,
        },
    });

    return (
        <View style={styles.container}>
            <Button
                href={href}
                onPress={onPress}
                disabled={disabled}
                variant="ghost"
                icon={iconOnly ? icon : undefined}
                iconLeft={!iconOnly && !mobile ? icon : undefined}
                iconTop={mobile ? icon : undefined}
                contentColor={contentColor}
                style={styles.button}
                iconStrokeWidth={isActive ? 3 : 2}
                iconColor={
                    isActive
                        ? collapsed
                            ? accentColor
                            : styles.text.color
                        : undefined
                }
                textStyle={styles.text}
                fontSize={mobile ? 9 : "default"}
            >
                {iconOnly ? undefined : label}
            </Button>
        </View>
    );
};

export { NavigationBar, NavigationItem };
