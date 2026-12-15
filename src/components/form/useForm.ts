import { useCallback, useRef, useState } from "react";
import type { FieldValidator, FormContextValue } from "./FormContext";

export interface UseFormOptions<
    TValues extends Record<string, unknown> = Record<string, unknown>,
> {
    initialValues?: TValues;
    onSubmit?: (values: TValues) => void | Promise<void>;
}

export default function useForm<
    TValues extends Record<string, unknown> = Record<string, unknown>,
>({
    initialValues = {} as TValues,
    onSubmit,
}: UseFormOptions<TValues> = {}): FormContextValue<TValues> {
    const [values, setValuesState] = useState<TValues>(initialValues);
    const [errors, setErrors] = useState<Record<string, string | undefined>>(
        {}
    );
    const [submitted, setSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validators = useRef<Map<string, FieldValidator>>(new Map());
    const valuesRef = useRef<TValues>(initialValues);
    const onSubmitRef = useRef(onSubmit);

    onSubmitRef.current = onSubmit;

    const setValues = useCallback((newValues: Partial<TValues>) => {
        const nextValues = {
            ...valuesRef.current,
            ...newValues,
        };

        valuesRef.current = nextValues;
        setValuesState(nextValues);
    }, []);

    const setValue = useCallback(
        (name: string, value: unknown) => {
            const nextValues = {
                ...valuesRef.current,
                [name]: value,
            } as TValues;

            valuesRef.current = nextValues;
            setValuesState(nextValues);

            if (submitted) {
                const validator = validators.current.get(name);
                const error = validator ? validator(value) : null;

                setErrors((previous) => {
                    const next = { ...previous };

                    if (error) {
                        next[name] = error;
                    } else {
                        delete next[name];
                    }

                    return next;
                });
            }
        },
        [submitted]
    );

    const registerField = useCallback(
        (name: string, validateFn: FieldValidator) => {
            validators.current.set(name, validateFn);

            return () => {
                if (validators.current.get(name) === validateFn) {
                    validators.current.delete(name);
                }
            };
        },
        []
    );

    const validate = useCallback((): boolean => {
        const nextErrors: Record<string, string | undefined> = {};

        for (const [name, validator] of validators.current) {
            const error = validator(valuesRef.current[name]);

            if (error) {
                nextErrors[name] = error;
            }
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    }, []);

    const submit = useCallback(async (): Promise<boolean> => {
        setSubmitted(true);

        if (!validate()) {
            return false;
        }

        setIsSubmitting(true);

        try {
            await onSubmitRef.current?.({
                ...valuesRef.current,
            });

            return true;
        } finally {
            setIsSubmitting(false);
        }
    }, [validate]);

    const reset = useCallback(
        (nextValues: TValues = initialValues) => {
            valuesRef.current = { ...nextValues };
            setValuesState(valuesRef.current);

            setErrors({});
            setSubmitted(false);
            setIsSubmitting(false);
        },
        [initialValues]
    );

    return {
        values,
        errors,
        isSubmitting,
        isSubmitted: submitted,
        isValid: Object.keys(errors).length === 0,
        setValue,
        setValues,
        validate,
        submit,
        reset,
        registerField,
    };
}
