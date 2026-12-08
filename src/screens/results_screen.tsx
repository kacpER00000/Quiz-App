import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from "react-native"
import { useEffect, useState } from "react";
import { Result } from "../data/results";
import ResultRow from "../components/result_row";
import { request } from "../api/client";
import { toResultList } from "../api/adapters";

const ResultsScreen = () => {
    const [results, setResults] = useState<Result[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        request(`${process.env.EXPO_PUBLIC_API_URL}/results?last=20`)
            .then(res => res.json())
            .then(toResultList)
            .then(setResults)
            .catch(err => 
                console.log(err)
            )
            .finally(() => 
                setLoading(false)
            );
    }, []);

    const refresh = () => {
        setRefreshing(true);
        request(`${process.env.EXPO_PUBLIC_API_URL}/results?last=20`)
            .then(res => res.json())
            .then(toResultList)
            .then(setResults)
            .catch(err => 
                console.log(err)
            )
            .finally(() => 
                setRefreshing(false)
            );
    }

    if(loading){
        <View style={styles.emptyContainer}>
            <ActivityIndicator/>
        </View>
    }

    return(
        <View style={styles.container}>
            <FlatList
                data={results}
                keyExtractor={(item) => item.id}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={refresh}/>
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
    },
})

export default ResultsScreen;