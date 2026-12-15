import React, {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type ReactNode,
} from "react";
import {
    View,
    Animated,
    StyleSheet,
    type StyleProp,
    type ViewStyle,
} from "react-native";
import type { LucideIcon } from "lucide-react-native";

import { useTheme } from "theme/useTheme";
import Button from "components/ui/Button";
import Text from "../Text/Text";

export interface StepProps {
    label?: string;
    icon?: LucideIcon;
    component?: ReactNode;
    check?: boolean | (() => boolean | string | Promise<boolean | string>);
}

export interface StepperRef {
    next: () => Promise<boolean>;
    prev: () => boolean;
    getCurrentStep: () => number;
    goTo: (step: number) => boolean;
}

export interface StepperProps {
    children?: ReactNode;
    initialStep?: number;
    showNavigation?: boolean;
    onStepChange?: (step: number) => void;
    style?: StyleProp<ViewStyle>;
}

const StepItem: React.FC<StepProps> = ({ component }) => (
    <>{component ?? null}</>
);

const StepperBase = forwardRef<StepperRef, StepperProps>(
    ({ children, initialStep = 0, showNavigation = true, onStepChange, style }, ref) => {
        const { theme } = useTheme();

        const steps = React.Children.toArray(children).filter((child) =>
            React.isValidElement<StepProps>(child)
        ) as React.ReactElement<StepProps>[];

        const totalSteps = steps.length;

        const [currentStep, setCurrentStep] = useState(() =>
            Math.min(Math.max(initialStep, 0), Math.max(totalSteps - 1, 0))
        );

        const [isChecking, setIsChecking] = useState(false);
        const [validationMessage, setValidationMessage] = useState("");

        const lineProgress = useRef(new Animated.Value(0)).current;
        const contentOpacity = useRef(new Animated.Value(1)).current;
        const contentTranslateX = useRef(new Animated.Value(0)).current;
        const previousStep = useRef(currentStep);

        useEffect(() => {
            const progress =
                totalSteps > 1 ? currentStep / (totalSteps - 1) : 0;

            const animation = Animated.timing(lineProgress, {
                toValue: progress,
                duration: 350,
                useNativeDriver: false,
            });

            animation.start();

            return () => {
                animation.stop();
            };
        }, [currentStep, totalSteps, lineProgress]);

        useEffect(() => {
            if (previousStep.current === currentStep) return;

            const direction = currentStep > previousStep.current ? 1 : -1;
            previousStep.current = currentStep;

            contentOpacity.setValue(0);
            contentTranslateX.setValue(direction * 20);

            Animated.parallel([
                Animated.timing(contentOpacity, {
                    toValue: 1,
                    duration: 220,
                    useNativeDriver: true,
                }),
                Animated.timing(contentTranslateX, {
                    toValue: 0,
                    duration: 220,
                    useNativeDriver: true,
                }),
            ]).start();
        }, [currentStep, contentOpacity, contentTranslateX]);

        const currentStepElement = steps[currentStep];
        const currentStepProps: StepProps = currentStepElement?.props ?? {};

        const changeStep = (step: number): boolean => {
            if (step < 0 || step >= totalSteps || step === currentStep) {
                return false;
            }

            setCurrentStep(step);
            setValidationMessage("");
            onStepChange?.(step);

            return true;
        };

        const next = async (): Promise<boolean> => {
            if (currentStep >= totalSteps - 1 || isChecking) {
                return false;
            }

            const { check } = currentStepProps;
            setValidationMessage("");

            if (typeof check === "function") {
                setIsChecking(true);

                try {
                    const result = await check();

                    if (result !== true) {
                        setValidationMessage(
                            typeof result === "string"
                                ? result
                                : "Revisa los datos de este paso antes de continuar."
                        );
                        return false;
                    }
                } catch (error) {
                    setValidationMessage(
                        error instanceof Error && error.message
                            ? error.message
                            : "No se pudo validar este paso."
                    );
                    return false;
                } finally {
                    setIsChecking(false);
                }
            } else if (check === false) {
                setValidationMessage(
                    "Revisa los datos de este paso antes de continuar."
                );
                return false;
            }

            return changeStep(currentStep + 1);
        };

        const previous = (): boolean => {
            if (isChecking || currentStep <= 0) {
                return false;
            }

            return changeStep(currentStep - 1);
        };

        useImperativeHandle(ref, () => ({
            next,
            prev: previous,
            getCurrentStep: () => currentStep,
            goTo: (step: number) => {
                if (isChecking) return false;
                return changeStep(step);
            },
        }));

        const styles = StyleSheet.create({
            container: {
                width: "100%",
            },

            stepsContainer: {
                width: "100%",
                flexDirection: "row",
                alignItems: "flex-start",
                position: "relative",
            },

            step: {
                flex: 1,
                minWidth: 0,
                alignItems: "center",
                zIndex: 1,
            },

            stepHeader: {
                width: "100%",
                alignItems: "center",
                justifyContent: "center",
            },

            progressTrack: {
                position: "absolute",
                left: `${50 / Math.max(totalSteps, 1)}%`,
                right: `${50 / Math.max(totalSteps, 1)}%`,
                top: 17,
                height: 2,
                backgroundColor: theme.colors.border,
                overflow: "hidden",
                zIndex: 0,
            },

            progressFill: {
                height: "100%",
                backgroundColor: theme.colors.primary,
            },

            indicator: {
                width: 36,
                height: 36,
                flexShrink: 0,
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 2,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
            },

            indicatorActive: {
                backgroundColor: theme.colors.primary,
                borderColor: theme.colors.primary,
            },

            number: {
                color: theme.colors.border,
                fontSize: theme.text.baseSize,
            },

            numberActive: {
                color: theme.colors.text.button,
            },

            label: {
                marginTop: theme.spacing.sm,
                color: theme.colors.text.secondary,
                fontSize: theme.text.baseSize,
                textAlign: "center",
            },

            labelActive: {
                color: theme.colors.primary,
            },

            content: {
                marginTop: theme.spacing.lg,
            },

            navigation: {
                marginTop: theme.spacing.lg,
                flexDirection: "row",
                justifyContent: "space-between",
            },

            navigationButton: {
                width: "45%",
            },

            validationMessage: {
                marginTop: theme.spacing.sm,
                color: theme.colors.error ?? "#B42318",
                fontSize: theme.text.baseSize,
            },
        });

        if (totalSteps === 0) return null;

        const { component } = currentStepProps;

        return (
            <View style={[styles.container, style]}>
                <View style={styles.stepsContainer}>
                    {totalSteps > 1 && (
                        <View
                            pointerEvents="none"
                            style={styles.progressTrack}
                        >
                            <Animated.View
                                style={[
                                    styles.progressFill,
                                    {
                                        width: lineProgress.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: ["0%", "100%"],
                                        }),
                                    },
                                ]}
                            />
                        </View>
                    )}

                    {steps.map((step, index) => {
                        const { label, icon: Icon } = step.props;

                        const isActive = index === currentStep;
                        const isCompleted = index < currentStep;

                        return (
                            <View key={step.key ?? index} style={styles.step}>
                                <View style={styles.stepHeader}>
                                    <View
                                        style={[
                                            styles.indicator,
                                            (isActive || isCompleted) &&
                                                styles.indicatorActive,
                                        ]}
                                    >
                                        {Icon ? (
                                            <Icon
                                                size={18}
                                                strokeWidth={2}
                                                color={
                                                    isActive || isCompleted
                                                        ? theme.colors.text
                                                              .button
                                                        : theme.colors.text
                                                              .secondary
                                                }
                                            />
                                        ) : (
                                            <Text
                                                style={[
                                                    styles.number,
                                                    (isActive || isCompleted) &&
                                                        styles.numberActive,
                                                ]}
                                            >
                                                {index + 1}
                                            </Text>
                                        )}
                                    </View>
                                </View>

                                {label ? (
                                    <Text
                                        style={[
                                            styles.label,
                                            isActive && styles.labelActive,
                                        ]}
                                    >
                                        {label}
                                    </Text>
                                ) : null}
                            </View>
                        );
                    })}
                </View>

                <Animated.View
                    style={[
                        styles.content,
                        {
                            opacity: contentOpacity,
                            transform: [{ translateX: contentTranslateX }],
                        },
                    ]}
                >
                    {component}

                    {validationMessage ? (
                        <Text
                            accessibilityRole="alert"
                            style={styles.validationMessage}
                        >
                            {validationMessage}
                        </Text>
                    ) : null}
                </Animated.View>

                {showNavigation && (
                    <View style={styles.navigation}>
                        <Button
                            onPress={previous}
                            disabled={currentStep === 0 || isChecking}
                            style={{
                                ...styles.navigationButton,
                                opacity:
                                    currentStep === 0 || isChecking ? 0 : 1,
                            }}
                            variant="secondary"
                        >
                            Anterior
                        </Button>

                        <Button
                            onPress={() => {
                                void next();
                            }}
                            disabled={
                                currentStep === totalSteps - 1 || isChecking
                            }
                            style={styles.navigationButton}
                        >
                            {isChecking ? "Validando..." : "Siguiente"}
                        </Button>
                    </View>
                )}
            </View>
        );
    }
);

type StepperComponent = typeof StepperBase & {
    Step: React.FC<StepProps>;
};

const Stepper = StepperBase as StepperComponent;
Stepper.Step = StepItem;

export default Stepper;
