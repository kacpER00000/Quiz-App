import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeNavigation, HomeStackParamList } from "../navigation/types"
import { StyleSheet, View, Text, Pressable, TextInput } from "react-native";
import { findTest, TestSummary } from "../data/tests";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";

type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;

const ScoreScreen = ({route}: Props) => {
    const navigation = useNavigation<HomeNavigation>();
    const [nickname, setNickname]=  useState("");
    const [error, setError] = useState(false);
    const {testId, score, total} = route.params;
    const test: TestSummary | undefined = findTest(testId);
    
    if (!test) {
        return (
            <View style={styles.container}>
                <Text>Nie znaleziono testu.</Text>
            </View>
        );
    }
    
    return(
        <View style={styles.container}>
            <Text style={styles.score}>
                {score} / {total}
            </Text>
            <Text style={styles.testName}>
                {test.name}
            </Text>
            <View style={styles.nicknameInput}>
                <TextInput
                    editable
                    onChangeText={setNickname}
                    placeholder="Pseudonim"
                />
            </View>
            {error && 
                <Text style={styles.errorText}>
                    Pole pseudonim nie może być puste
                </Text>
            }
            <Pressable style={styles.saveResult}>
                <Text style={styles.saveResultText}>Zapisz wynik</Text>
            </Pressable>
            <Pressable onPress={() => navigation.replace('Home')}>
                <Text style={styles.returnText}>Wróć do listy testów</Text>
            </Pressable>
        </View>
    )
}

export default ScoreScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 15,
        alignItems: 'center',
        justifyContent: 'center'
    },
    score: {
        fontSize: 50,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    testName: {
        fontSize: 13,
        fontWeight: '400',
    },
    errorText: {
        fontSize: 13,
        fontWeight: '400',
        color: 'red'
    },
    nicknameInput: {
        width: '90%',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        padding: 5
    },
    nicknameIncorrect: {
        borderColor: 'red'
    },
    saveResult: {
        width: '90%',
        backgroundColor: '#0c1244',
        alignItems: 'center',
        padding: 15,
        borderRadius: 10
    },
    saveResultText: {
        color: 'white',
        fontWeight: 'bold'
    },
    returnText: {
        color: '#217788'
    }
})