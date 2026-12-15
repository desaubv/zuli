import React, { type ReactNode } from "react";
import { View, type ViewProps, type StyleProp, type ViewStyle } from "react-native";
import { FormContext, type FormContextValue } from "./FormContext";

export interface FormProps<
    TValues extends Record<string, unknown> = Record<string, unknown>,
> extends ViewProps {
    children?: ReactNode;
    form: FormContextValue<TValues>;
    style?: StyleProp<ViewStyle>;
}

export default function Form<
    TValues extends Record<string, unknown> = Record<string, unknown>,
>({ children, form, style, ...props }: FormProps<TValues>) {
    if (!form) {
        throw new Error(
            "Debes proporcionar la instancia creada con useForm()."
        );
    }

    return (
        <FormContext.Provider value={form as unknown as FormContextValue}>
            <View style={style} {...props}>
                {children}
            </View>
        </FormContext.Provider>
    );
}
