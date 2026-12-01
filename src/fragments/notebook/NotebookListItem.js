import React from 'react';
import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';

import CollapsibleSection from 'components/layout/CollapsibleSection';
import NewNoteItem from './NewNoteItem';
import NoteItem from './NoteItem';

import { useTheme } from 'theme/useTheme';

const NotebookListItem = ({ notebook, handleEdit }) => {
    const { theme } = useTheme();

    const styles = StyleSheet.create({

        container: {
            width: '100%',
            paddingBottom: theme.spacing.md
        },
    });
    return (
        <View style={styles.container}>
            <CollapsibleSection
                title={notebook.title}
                color={notebook.color}
                icon={notebook.icon}

                numOfElements={notebook.notes?.length || 0}
                onLongPress={handleEdit}
            >
                {
                    notebook.notes.map((note, index) =>
                        <NoteItem
                            getNotebooks={() => router.replace("/notebooks")}
                            note={note}
                            key={"note-" + index}
                        />
                    )
                }

                <NewNoteItem
                    idNotebook={notebook.id_notebook}
                />
            </CollapsibleSection>
        </View>
    );
};

export default NotebookListItem;