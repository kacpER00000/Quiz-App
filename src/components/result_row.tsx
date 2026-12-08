import { View, Text, StyleSheet } from "react-native";
import { Result } from "../data/results";

type ResultRowProps = {
    result: Result;
}

const ResultRow = ({result}: ResultRowProps) => {
    return(
        <View style={styles.card}>
            <View style={styles.resultInfo}>
                <Text style={styles.nameText}>
                    {result.nick}
                </Text>
                <Text style={styles.testInfo}>
                    {result.type} &middot; {result.createdOn}
                </Text>
            </View>
            <Text style={styles.score}>{result.score} / {result.total}</Text>
        </View>
    );
}

export default ResultRow;

const styles = StyleSheet.create({
    card: {
        flex:1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap:12, 
        padding: 20,
        marginBottom: 10,
        backgroundColor: 'white',
        borderRadius: 10
    },
    resultInfo: {
        gap:3,
        flex:1
    },
    nameText: {
        fontSize: 20,
        color: '#1E293B',
        fontFamily: 'ChangaOne_400Regular',
    },
    testInfo: {
        fontSize: 12,
        fontFamily: 'Barlow_400Regular',
    },
    score: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#1E293B',
        fontFamily: 'Barlow_400Regular'
    },
})