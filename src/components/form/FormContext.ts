import { createContext, useContext, useEffect, useMemo } from "react";

export type FieldValidator = (value: unknown) => string | null;

export interface FormContextValue<
    TValues extends Record<string, unknown> = Record<string, unknown>,
> {
    values: TValues;
    errors: Record<string, string | undefined>;
    isSubmitting: boolean;
    isSubmitted: boolean;
    isValid: boolean;
    setValue: (name: string, value: unknown) => void;
    setValues: (newValues: Partial<TValues>) => void;
    validate: () => boolean;
    submit: () => Promise<boolean>;
    reset: (nextValues?: TValues) => void;
    registerField: (name: string, validate: FieldValidator) => () => void;
}

export interface UseFormFieldParams {
    name?: string;
    value?: unknown;
    required?: boolean;
    regex?: RegExp;
    regexMessage?: string;
    requiredMessage?: string;
}

export interface UseFormFieldResult {
    value: unknown;
    onChangeText?: (nextValue: unknown) => void;
    error?: string;
}

export const FormContext = createContext<FormContextValue | null>(null);

export function useFormContext(): FormContextValue {
    const form = useContext(FormContext);

    if (!form) {
        throw new Error("Este componente debe utilizarse dentro de un Form.");
    }

    return form;
}

export function useFormField({
    name,
    required = false,
    regex,
    regexMessage = "El formato no es válido.",
    requiredMessage = "Este campo es obligatorio.",
}: UseFormFieldParams): UseFormFieldResult {
    const form = useContext(FormContext);

    const validator = useMemo<FieldValidator>(
        () => (value: unknown) => {
            const empty =
                value == null ||
                (typeof value === "string" && value.trim() === "");

            if (required && empty) return requiredMessage;
            if (empty) return null;

            if (regex) {
                regex.lastIndex = 0;
                const valid = regex.test(String(value));
                regex.lastIndex = 0;

                if (!valid) return regexMessage;
            }

            return null;
        },
        [required, requiredMessage, regex, regexMessage]
    );

    useEffect(() => {
        if (!form || !name) return;
        return form.registerField(name, validator);
    }, [form, name, validator]);

    if (!form || !name) {
        return {
            value: undefined,
            onChangeText: undefined,
            error: undefined,
        };
    }

    return {
        value: form.values[name] ?? "",
        onChangeText: (nextValue: unknown) => form.setValue(name, nextValue),
        error: form.errors[name],
    };
}
