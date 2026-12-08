import { useNavigation } from "@react-navigation/native";
import { HomeNavigation } from "../navigation/types";
import { StyleSheet, View,Text, Pressable, ActivityIndicator } from "react-native";
import { TestSummary } from "../data/tests";
import { useTests } from "../provider/test_provider";

const HomeScreen = () => {
    const navigation = useNavigation<HomeNavigation>();
    const context = useTests();
    
    return(
        <View style={styles.container}>
            <View style={styles.cards}>
                {context?.loading && <ActivityIndicator />}
                {!context?.loading && context?.error && (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{context.error}</Text>
                        <Pressable style={styles.retryButton} onPress={context.reload}>
                            <Text style={styles.resultsText}>Spróbuj ponownie</Text>
                        </Pressable>
                    </View>
                )}
                {!context?.loading && !context?.error && context?.tests?.map( (test: TestSummary, index: number) => 
                    <Pressable style={styles.quizCard} key={index} onPress={() => navigation.navigate('Quiz', {testId: test.id})}>
                        <Text style={styles.testName}>{test.name}</Text>
                        <Text style={styles.cardContent}>{test.description}</Text>
                        <Text style={styles.cardContent}>{test.numberOfTasks} pytań</Text>
                    </Pressable>
                )}
            </View>
            <Pressable style={styles.resultsButton} onPress={() => navigation.navigate('Results')}>
                <Text style={styles.resultsText}>Wyniki</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    cards: {
        flexDirection: 'column',
        gap:5
    },
    quizCard: {
        padding: 20,
        backgroundColor: '#e7eaf6',
        borderRadius: 10,
        flexDirection: 'column',
        gap: 3
    },
    testName: {
        fontSize: 20,
        color: '#0c1244',
        fontFamily: 'ChangaOne_400Regular',
    },
    cardContent: {
        color:'#3a3838',
        fontWeight: '400',
        fontFamily: 'Barlow_400Regular'
    },
    resultsButton: {
        backgroundColor: '#0c1244',
        alignItems: 'center',
        padding: 10,
        fontFamily: 'Barlow_400Regular'
    },
    resultsText: {
        color: 'white',
        fontFamily: 'Barlow_400Regular'
    },
    errorContainer: {
        alignItems: 'center',
        gap: 12,
        paddingVertical: 20,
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
    }
})

export default HomeScreen;