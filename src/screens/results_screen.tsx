import { View, Text, StyleSheet, FlatList, RefreshControl } from "react-native"
import { getAllQuizResults } from "../storage/storage";
import { useEffect, useState } from "react";
import { Result } from "../data/results";
import ResultRow from "../components/result_row";

const ResultsScreen = () => {
    const [results, setResults] = useState<Result[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        getAllQuizResults().then(setResults);
    }, []);

    const refresh = async () => {
        setRefreshing(prev => true);
        try{
            const newResults: Result[] = await getAllQuizResults();
            setResults(prev => newResults);
        } finally {
            setRefreshing(false);
        }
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
    }
})

export default ResultsScreen;