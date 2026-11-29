
import AppContainer from 'components/layout/AppContainer';
import Header from 'components/navigation/Header';
import Text from 'components/Text/Text';
import Button from 'components/ui/Button';
import NoteRepository from 'database/repositories/note';
import { router, useLocalSearchParams } from 'expo-router';
import { Bold, ChevronLeft, Code, Eye, FileBraces, Heading1, Heading2, Heading3, Info, Italic, Link, List, ListOrdered, Minus, Pencil, Quote, Strikethrough, Table } from 'lucide-react-native';
import React, { useEffect, useState, useRef } from 'react';
import Markdown from 'react-native-markdown-display';
import {
    View,
    TextInput,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    useWindowDimensions,
    ScrollView,
    Keyboard,
} from 'react-native';
import { formatDate } from 'services/dates';

import { useTheme } from 'theme/useTheme';
import Line from 'components/layout/Line';
import Modal from 'components/modal/Modal';

const Note = () => {
    const { edit, id_note } = useLocalSearchParams();
    const { width } = useWindowDimensions();
    const { theme } = useTheme();

    const revisionRef = useRef(0);
    const contentInputRef = useRef(null);
    const noteRef = useRef(null);

    const [editMode, setEditMode] = useState(edit === "true" ? true : false);
    const [isDirty, setIsDirty] = useState(false);
    const [note, setNote] = useState(null);

    const [keyboard, setKeyboard] = useState({
        isOpen: false,
        height: 0
    });

    const [selection, setSelection] = useState({
        start: 0,
        end: 0
    });

    const isMobile = width < 768;

    // Quitar edit on ESC y alternar en CTRL + E
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setEditMode(false);
            }

            if (event.key === 'e' && event.ctrlKey) {
                event.preventDefault();
                setEditMode(!editMode);
            }
        };

        if (typeof window !== 'undefined') {
            if (!window.addEventListener) return;
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            if (typeof window !== 'undefined') {
                if (!window.addEventListener) return;
                window.removeEventListener('keydown', handleKeyDown);
            }
        };
    }, [editMode]);

    // Cargar nota
    useEffect(() => {
        const getNote = async () => {
            const result = await NoteRepository.getNoteById(id_note);

            noteRef.current = result;
            setNote(result);
        };

        getNote();
    }, [id_note]);

    // Debounce: guardar después de 2 segundos sin cambios
    useEffect(() => {
        if (!isDirty) return;

        const timeout = setTimeout(() => {
            saveNote().catch(console.error);
        }, 2000);

        return () => clearTimeout(timeout);
    }, [note?.title, note?.content, isDirty]);

    // Actualizar nota localmente
    const handleChange = (property, value) => {
        const updatedNote = {
            ...noteRef.current,
            [property]: value,
        };

        noteRef.current = updatedNote;
        revisionRef.current++;

        setNote(updatedNote);
        setIsDirty(true);
    };

    useEffect(() => {
        const showEvent = Platform.OS === 'ios'
            ? 'keyboardWillShow'
            : 'keyboardDidShow';

        const hideEvent = Platform.OS === 'ios'
            ? 'keyboardWillHide'
            : 'keyboardDidHide';

        const showListener = Keyboard.addListener(showEvent, (event) => {
            console.log("KB Open");

            setKeyboard({
                isOpen: true,
                height: event.endCoordinates.height
            });
        });

        const hideListener = Keyboard.addListener(hideEvent, () => {
            console.log("KB Closed");

            setKeyboard({
                isOpen: false,
                height: 0
            });
        });

        return () => {
            showListener.remove();
            hideListener.remove();
        };
    }, []);


    // Salir guardando cambios pendientes
    const handleBack = async () => {
        try {
            if (isDirty) {
                await saveNote();
            }
        } catch (error) {
            console.error('Error guardando nota:', error);
        }

        router.replace('/notebooks');
    };

    const handleEdit = () => {
        setEditMode(!editMode);
    }

    // Guardar en SQLite
    const saveNote = async () => {
        const currentNote = noteRef.current;

        if (!currentNote) return;

        const revision = revisionRef.current;

        await NoteRepository.updateNoteById(
            id_note,
            currentNote.title,
            currentNote.content
        );

        // No marcar como guardado si hubo nuevos cambios
        if (revision === revisionRef.current) {
            setIsDirty(false);

            // Actualizar fecha local
            const updated_at = new Date().toISOString()
                .replace('T', ' ')
                .slice(0, 19);

            const updatedNote = {
                ...noteRef.current,
                updated_at,
            };

            noteRef.current = updatedNote;
            setNote(updatedNote);
        }
    };

    const insertMarkdown = (before, after = before) => {
        const { start, end } = selection;
        const content = noteRef.current.content;

        const selected = content.substring(start, end);

        const newContent =
            content.substring(0, start) +
            before + selected + after +
            content.substring(end);

        handleChange('content', newContent);

        const newPosition = start + before.length + selected.length;

        requestAnimationFrame(() => {
            setSelection({
                start: newPosition,
                end: newPosition
            });
        });
    };

    const kbEvents = {
        "KeyB": { alt: false, shift: false, chars: ['**'] },
        "KeyI": { alt: false, shift: false, chars: ['*'] },
        "KeyS": { alt: false, shift: false, chars: ['~~'] },
        "Digit1": { alt: false, shift: false, chars: ['# ', ""] },
        "Digit2": { alt: false, shift: false, chars: ['## ', ""] },
        "Digit3": { alt: false, shift: false, chars: ['### ', ""] },
        "Digit7": { alt: false, shift: true, chars: ['- ', ""] },
        "Digit8": { alt: false, shift: true, chars: ['1. ', ""] },
        "KeyQ": { alt: false, shift: true, chars: ['> ', ""] },
        "KeyC": [
            { alt: false, shift: true, chars: ['`'] },
            { alt: true, shift: false, chars: ["```\n", "\n```"] }
        ],
        "keyk": { alt: false, shift: false, chars: ["[", "](Ingrese el link o URL)"] },
        "KeyE": { custom: () => setEditMode(false) }
    }

    // Manejar eventos de teclado
    const keyboardEvent = (event) => {
        if (!event.ctrlKey) return;

        const { code, shiftKey, altKey } = event;
        const kbEvent = kbEvents[code] || null;

        function execEvent(kbEvent) {
            const { shift, alt, chars, custom } = kbEvent;
            if (custom) {
                event.preventDefault();

                custom();
                return;
            }

            if (shift && !shiftKey) return;
            if (alt && !altKey) return;

            event.preventDefault();
            insertMarkdown(chars[0], chars[1]);
        }

        if (kbEvent != null) {
            if (Array.isArray(kbEvent)) {
                kbEvent.forEach((event) => execEvent(event));
                return;
            }

            execEvent(kbEvent);
        }

    }



    const wordCount = note?.content?.trim()
        ? note.content.trim().split(/\s+/).length
        : 0;

    const styles = StyleSheet.create({
        header: {
            width: "100%",
            justifyContent: "space-between",
            alignItems: "center",
            flexDirection: "row",
        },

        container: {
            flex: 1,
        },

        headerTitle: {
            paddingHorizontal: theme.spacing.md,
            width: "100%",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start"
        },

        editor: {
            flex: 1,
        },

        titleInput: {
            width: isMobile ? undefined : "100%",
            fontSize: 30,
            fontFamily: theme.text.fonts.semibold,
            color: theme.text.primary,
            margin: 0,
            padding: 0,

            outlineStyle: 'none',
            outlineWidth: 0,
        },

        divider: {
            height: 1,
            marginHorizontal: theme.spacing.md,
            backgroundColor: theme.border?.primary || theme.colors.surface,
        },

        contentInput: {
            paddingHorizontal: theme.spacing.md,
            backgroundColor: theme.colors.surface + "81",
            borderRadius: theme.radius.md,
            flex: 1,
            fontSize: 16,
            lineHeight: 27,
            color: theme.text.primary,
            fontFamily: theme.text.fonts.mono,
            textAlignVertical: 'top',
            paddingVertical: theme.spacing.md,
            outlineStyle: 'none',
            marginHorizontal: theme.spacing.xs,

            marginBottom: keyboard.isOpen ? keyboard.height * 0.7 + theme.spacing.xl : undefined,
        },

        footer: {
            marginBottom: isMobile ? 0 : theme.spacing.md,
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingTop: 12,
        },

        counter: {
            fontSize: 12,
            fontFamily: theme.text.fonts.regular,
            color: theme.text.secondary,
        },

        saveText: {
            fontSize: 12,
            fontFamily: theme.text.fonts.semibold,
            color: theme.text.secondary,
            left: -theme.spacing.md,
        },

        toolBar: {
            position: isMobile ? "absolute" : undefined,
            maxHeight: theme.spacing.xl * 1.5,
            width: "100%",
            minHeight: 20,
            backgroundColor: theme.colors.surface,

            flexDirection: "row",
            justifyContent: "flex-end",
            alignItems: "center",

            padding: theme.spacing.xs,
            borderRadius: theme.radius.sm,
            bottom: isMobile ? keyboard.height * 0.7 : undefined,
            marginBottom: isMobile ? 0 : theme.spacing.sm,
        },

        toolBarScroll: {
            maxHeight: theme.spacing.xl * 1.5,
            width: "100%",
            height: "100%",

        },
        toolBarContainer: {
            width: "100%",
            height: "100%",
            backgroundColor: theme.colors.surface,

            flexDirection: "row",
            justifyContent: "flex-start",
            alignItems: "center",
            gap: theme.spacing.xs,
        },
        sep: {
            width: 1,
            height: "75%",
            backgroundColor: "#c8cdd4",
            borderRadius: theme.radius.full
        },

        infoButton: {
            marginLeft: "auto",
        }
    });

    const markdownStyles = {
        body: {
            maxWidth: isMobile ? undefined : "90%",
            paddingHorizontal: theme.spacing.md,

            color: theme.text.primary,
            fontSize: theme.text.baseSize,
            fontFamily: theme.text.fonts.regular,
            lineHeight: 27,
        },

        heading1: {
            fontSize: 25,
            fontFamily: theme.text.fonts.bold,
            color: theme.text.primary,
        },

        heading2: {
            fontSize: 22,
            fontFamily: theme.text.fonts.semibold,
            color: theme.text.primary,
        },

        heading3: {
            fontSize: 18,
            fontFamily: theme.text.fonts.semibold,
            color: theme.text.primary,
        },

        paragraph: {
            marginVertical: 8,
            fontFamily: theme.text.fonts.regular,
        },

        code_inline: {
            backgroundColor: theme.colors.surface,
            borderRadius: 8,
            padding: 0,

            fontFamily: theme.text.fonts.code,
        },

        code_block: {
            backgroundColor: theme.colors.surface,
            borderRadius: 8,
            padding: 12,
            marginBottom: theme.spacing.md,

            fontFamily: theme.text.fonts.code,
        },

        fence: {
            backgroundColor: theme.colors.surface,
            borderRadius: 8,
            padding: 12,
            fontFamily: theme.text.fonts.code,
        },

        blockquote: {
            borderLeftColor: theme.colors.primary,
            borderLeftWidth: 4,
            paddingLeft: 12,

            marginVertical: theme.spacing.md,
        },

        link: {
            color: theme.colors.secondary,
        },

        hr: {
            marginBottom: theme.spacing.sm,
            marginTop: theme.spacing.md,
            backgroundColor: theme.colors.border,

            height: 2,
        },

        table: {
            marginVertical: theme.spacing.xs,
            overflow: 'hidden',
        },

        tr: {
            minHeight: theme.spacing.lg - 5
        }

    };

    return note ? (
        <View style={{ flex: 1 }}>
            <View style={styles.header}>
                <Button
                    variant="ghost"
                    icon={ChevronLeft}
                    onPress={handleBack}
                    iconSize={25}
                />
                {
                    isDirty || (
                        <Text style={styles.saveText}>
                            Guardado
                        </Text>
                    )
                }
            </View>

            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.editor}>
                    <View style={styles.headerTitle}>

                        {
                            editMode ? (
                                <TextInput
                                    style={styles.titleInput}
                                    value={note.title}
                                    onChangeText={(value) =>
                                        handleChange('title', value)
                                    }
                                    placeholder="Sin título"
                                    placeholderTextColor={theme.colors.text.secondary}
                                    multiline
                                    maxLength={150}
                                />
                            ) : (
                                <Text style={styles.titleInput}>{note.title || "Sin título"}</Text>
                            )
                        }
                        <Button
                            style={{ margin: 0 }}
                            icon={editMode ? Eye : Pencil}
                            variant="ghost"
                            iconSize={25}
                            onPress={handleEdit}
                        />
                    </View>

                    <Line
                        width={"99%"}
                        bottom={theme.spacing.sm}
                    />

                    {
                        (keyboard.isOpen || !isMobile) && editMode
                            ? (
                                <ToolBar />
                            ) : null
                    }

                    {
                        editMode ? (
                            <TextInput
                                ref={contentInputRef}

                                style={styles.contentInput}
                                value={note.content}
                                onChangeText={(value) =>
                                    handleChange('content', value)
                                }
                                onSelectionChange={(event) => {
                                    setSelection(event.nativeEvent.selection);
                                }}
                                onKeyPress={keyboardEvent}
                                selection={selection}
                                placeholder="Comienza a escribir..."
                                placeholderTextColor={theme.colors.text.secondary}
                                multiline
                                textAlignVertical="top"
                                scrollEnabled
                            />
                        ) : (
                            <ScrollView
                                style={{ flex: 1 }}
                                showsVerticalScrollIndicator={false}
                            >
                                <Markdown
                                    style={markdownStyles}
                                >
                                    {note.content || 'Nota vacía'}
                                </Markdown>
                            </ScrollView>
                        )
                    }

                    <View style={styles.footer}>
                        <Text style={styles.counter}>
                            {isDirty
                                ? 'Cambios pendientes...'
                                : `Última actualización: ${formatDate(note.updated_at)}`}
                        </Text>

                        <Text style={styles.counter}>
                            {wordCount} palabras
                        </Text>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </View>
    ) : null;

    function ToolBar() {
        const [ modalOpen, setModalOpen ] = useState(false);

        const modalStyle = StyleSheet.create({
            modal: {
                justifyContent: "flex-start",
                alignItems: "flex-start",
                paddingVertical: theme.spacing.xl,
                paddingHorizontal: theme.spacing.xl,
            },

            container: {
                width: "100%",
                flexDirection: "row",
                flexWrap: "wrap",
                
                justifyContent: "space-between",
                marginTop: theme.spacing.sm,
            },

            row: {
                width: "45%",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-start",
                
                paddingVertical: theme.spacing.xs,
            }
        })

        return (
            <View style={styles.toolBar}>
                <ScrollView
                    style={styles.toolBarScroll}
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="always"
                    horizontal
                >
                    <View style={styles.toolBarContainer}>
                        <Button
                            icon={Bold}
                            iconStrokeWidth={3}
                            variant="ghost"


                            onPress={() => insertMarkdown('**')}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Italic}
                            variant="ghost"


                            onPress={() => insertMarkdown('*')}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Strikethrough}
                            variant="ghost"

                            onPress={() => insertMarkdown('~~')}

                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Heading1}
                            variant="ghost"

                            onPress={() => insertMarkdown('# ', "")}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Heading2}
                            variant="ghost"

                            onPress={() => insertMarkdown('## ', "")}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Heading3}
                            variant="ghost"

                            onPress={() => insertMarkdown('### ', "")}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={List}
                            variant="ghost"

                            onPress={() => insertMarkdown('- ', "")}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={ListOrdered}
                            variant="ghost"

                            onPress={() => insertMarkdown('1. ', "")}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Quote}
                            variant="ghost"


                            onPress={() => insertMarkdown('> ', "")}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Minus}
                            variant="ghost"

                            onPress={() => insertMarkdown("", "\n---")}

                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Code}
                            variant="ghost"

                            onPress={() => insertMarkdown('`')}

                        />

                        <View style={styles.sep} />


                        <Button
                            icon={FileBraces}
                            variant="ghost"
                            onPress={() => insertMarkdown("```\n", "\n```")}
                        />

                        <View style={styles.sep} />


                        <Button
                            icon={Table}
                            variant="ghost"

                            onPress={() => insertMarkdown("", "|  |  |\n|--|--|\n|  |  |")}
                        />

                        <View style={styles.sep} />

                        <Button
                            icon={Link}
                            variant="ghost"
                            onPress={() => insertMarkdown("[", "](Ingrese el link o URL)")}
                        />
                    </View>
                </ScrollView>

                {
                    !isMobile ? (
                        <Button
                            icon={Info}
                            variant="ghost"
                            style={styles.infoButton}
                            iconColor={theme.colors.text.secondary}
                            onPress={() => setModalOpen(true)}
                        ></Button>
                    ) : null
                }

                <Modal
                    isOpen={modalOpen}
                    setIsOpen={setModalOpen}
                    title="Atajos de teclado"
                    modalStyle={modalStyle.modal}
                >
                    <View style={modalStyle.container}>
                        

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + B</Text>
                                <Text style={{ width: "50%" }}>Negrita</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + 1</Text>
                                <Text style={{ width: "50%" }}>Titulo 1</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + I</Text>
                                <Text style={{ width: "50%" }}>Cursiva</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + 2</Text>
                                <Text style={{ width: "50%" }}>Subtitulo 2</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + S</Text>
                                <Text style={{ width: "50%" }}>Subrayado</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + 3</Text>
                                <Text style={{ width: "50%" }}>Subtitulo 3</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + Q</Text>
                                <Text style={{ width: "50%" }}>Cita</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + 7</Text>
                                <Text style={{ width: "50%" }}>Lista desordenada</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + Shift + C</Text>
                                <Text style={{ width: "50%" }}>Código en linea</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + 8</Text>
                                <Text style={{ width: "50%" }}>Lista ordenada</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + Alt + C</Text>
                                <Text style={{ width: "50%" }}>Bloque de código</Text>
                        </View>

                        <View style={[modalStyle.row]}>
                                <Text font="bold">Ctrl + K</Text>
                                <Text style={{ width: "50%" }}>Enlace</Text>
                        </View>

                        <View style={[modalStyle.row, { gap: 15, width: "90%" }]}>
                                <Text font="bold">Ctrl + E</Text>
                                <Text style={{ width: "75%" }}>Alternar modo edicion/visualización</Text>
                        </View>
                        
                    </View>
                </Modal>
            </View>
        )
    }
};

export default Note;
