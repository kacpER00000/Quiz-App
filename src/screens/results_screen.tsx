import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, Pressable } from "react-native"
import ResultRow from "../components/result_row";
import { request } from "../api/client";
import { toResultList } from "../api/adapters";
import { useRemote } from "../api/use_remote";

const ResultsScreen = () => {
    const { data, loading, error, reload } = useRemote(() =>
        request(`${process.env.EXPO_PUBLIC_API_URL}/results?last=20`)
            .then(res => res.json())
            .then(toResultList)
    );

    if (loading && data === null) {
        return (
            <View style={styles.emptyContainer}>
                <ActivityIndicator/>
            </View>
        );
    }

    if (error && data === null) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <Pressable style={styles.retryButton} onPress={reload}>
                    <Text style={styles.retryText}>Spróbuj ponownie</Text>
                </Pressable>
            </View>
        );
    }

    return(
        <View style={styles.container}>
            <FlatList
                data={data ?? []}
                keyExtractor={(item) => item.id}
                refreshControl={
                    <RefreshControl refreshing={loading && data !== null} onRefresh={reload}/>
                }
                ListEmptyComponent={
                    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
                        <Text style={{fontFamily: 'Barlow_400Regular'}}>Nie ma jeszcze żadnych wyników.</Text>
                    </View>
                }
                renderItem={({ item }) => <ResultRow result={item}/>}  
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    emptyContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        gap: 12,
    },
    errorText: {
        color: '#9d0000',
        fontFamily: 'Barlow_400Regular',
        textAlign: 'center',
    },
    retryButton: {
        backgroundColor: '#0c1244',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    retryText: {
        color: 'white',
        fontFamily: 'Barlow_400Regular',
    },
})

export default ResultsScreen;