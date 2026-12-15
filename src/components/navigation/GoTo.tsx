import React from "react";
import { Redirect, type Href } from "expo-router";

export interface GoToProps {
    href: Href;
}

const GoTo: React.FC<GoToProps> = ({ href }) => {
    return <Redirect href={href} />;
};

export default GoTo;
