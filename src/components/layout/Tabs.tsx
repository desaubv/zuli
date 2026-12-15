import React, { createContext, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react-native";

import Screen, { type ScreenLayoutProps } from "./Screen";
import { NavigationBar } from "../navigation/NavigationBar";

export interface TabItemProps {
    label?: string;
    icon?: LucideIcon;
    component?: ReactNode;
    children?: ReactNode;
}

export interface TabsContextValue {
    activeTab: number;
    setActiveTab: React.Dispatch<React.SetStateAction<number>>;
    tabs: React.ReactElement<TabItemProps>[];
}

export interface TabsScreenProps extends Omit<ScreenLayoutProps, "children"> {
    children?: ReactNode;
    initialTab?: number | string;
    scroll?: boolean;
    contentParent?: "default" | "custom";
    position?: "bottom" | "top";
    variant?: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

const Tab: React.FC<TabItemProps> = () => null;

const TabsScreen: React.FC<TabsScreenProps> = ({
    children,
    initialTab = 0,
    scroll = true,
    contentParent = "default",
    position: _position = "bottom",
    variant: _variant = "default",
    ...props
}) => {
    const tabs = React.Children.toArray(children).filter(
        (child): child is React.ReactElement<TabItemProps> =>
            React.isValidElement<TabItemProps>(child) && child.type === Tab
    );

    const [activeTab, setActiveTab] = useState<number>(
        parseInt(String(initialTab), 10) || 0
    );

    const currentTab = tabs[activeTab] ?? tabs[0];

    const contextValue: TabsContextValue = {
        activeTab,
        setActiveTab,
        tabs,
    };

    const content =
        currentTab?.props.component ?? currentTab?.props.children ?? null;

    return (
        <TabsContext.Provider value={contextValue}>
            {contentParent === "default" ? (
                <Screen centered scroll={scroll} {...props}>
                    {currentTab?.props.component}
                </Screen>
            ) : (
                content
            )}

            <NavigationBar />
        </TabsContext.Provider>
    );
};

export { Tab, TabsContext };
export default TabsScreen;
