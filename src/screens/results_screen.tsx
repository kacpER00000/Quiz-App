import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { View, Text, StyleSheet } from "react-native"
import { HomeStackParamList } from "../navigation/types";

const ResultsScreen = () => {
    return(
        <View style={styles.container}>
            <Text>
                Wyniki
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    }
})

export default ResultsScreen;