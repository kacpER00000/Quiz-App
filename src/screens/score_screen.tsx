import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeNavigation, HomeStackParamList } from "../navigation/types"
import { StyleSheet, View, Text, Pressable, TextInput, ToastAndroid } from "react-native";
import { TestSummary } from "../data/tests";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { SaveResult } from "../data/results";
import { useTests } from "../provider/test_provider";
import { request } from "../api/client";

type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;

const ScoreScreen = ({route}: Props) => {
    const navigation = useNavigation<HomeNavigation>();
    const [nickname, setNickname]=  useState("");
    const [error, setError] = useState(false);
    const {testId, score, total} = route.params;
    const context = useTests();
    const test: TestSummary | undefined = context?.findTest(testId);
    
    if (!test) {
        return (
            <View style={styles.container}>
                <Text>Nie znaleziono testu.</Text>
            </View>
        );
    }

    const validate = async () => {
        const isEmpty = nickname.trim().length === 0;
        if(isEmpty){
            setError(isEmpty);
            return;
        }
        await saveResult();
    }

    const saveResult = async () => {
        const result: SaveResult = {
            nick: nickname,
            score: score,
            total: total,
            type: test.name,
        };
        try{
            await request(`${process.env.EXPO_PUBLIC_API_URL}/result`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(result)
            });
            navigation.replace('Home');
        } catch {
            ToastAndroid.show('Nie udało się zapisać twojego wyniku. Sprawdź łączność z internetem', ToastAndroid.SHORT);
        }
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
            <Pressable style={styles.saveResult} onPress={validate}>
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
        color: '#1E293B',
        fontFamily: 'ChangaOne_400Regular',
    },
    testName: {
        fontSize: 13,
        fontWeight: '400',
        fontFamily: 'Barlow_400Regular'
    },
    errorText: {
        fontSize: 13,
        color: '#9d0000',
        fontFamily: 'Barlow_400Regular'
    },
    nicknameInput: {
        width: '90%',
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        padding: 5,
        fontFamily: 'Barlow_400Regular'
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
        fontWeight: 'bold',
        fontFamily: 'Barlow_400Regular'
    },
    returnText: {
        color: '#217788',
        fontFamily: 'Barlow_400Regular'
    }
})