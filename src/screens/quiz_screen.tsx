import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { findTest, TestSummary } from "../data/tests";
import { HomeNavigation, HomeStackParamList } from "../navigation/types";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

const QuizScreen = ({ route }: Props) => {
    const test: TestSummary | undefined = findTest(route.params.testId);
    const navigation = useNavigation<HomeNavigation>();

    if (!test) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nie znaleziono testu.</Text>
            </View>
        );
    }

    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [points, setPoints] = useState(0);
    const [remaining, setReamining] = useState(test?.tasks[0].duration);

    useEffect(() => {
        setCurrentQuestion(0);
        setPoints(0);
        setReamining(test.tasks[0].duration);
    }, [route.params.testId]);

    useEffect(() => {
        const timer = setInterval(() => {
            setReamining((left) => (left <= 0 ? 0 : left - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [currentQuestion, test]);

    useEffect(() => {
        if (remaining === 0) {
            nextQuestion();
        }
    }, [remaining]);

    const checkAnswer = (answerIdx: number) => {
        const currentPoints = test.tasks[currentQuestion].answers[answerIdx].isCorrect ? points + 1 : points;
        setPoints(prev => currentPoints);
        nextQuestion(currentPoints);
    };

    const nextQuestion = (currentPoints: number | undefined = undefined) => {
        if (currentQuestion < test.numberOfTasks - 1) {
            const nextQuestion = currentQuestion + 1;
            setCurrentQuestion(prev => nextQuestion);
            setReamining(test.tasks[nextQuestion].duration);
        } else {
            navigation.replace('Score', {
                testId: test.id,
                score: currentPoints ?? points,
                total: test.numberOfTasks
            });
        }
    };

    return (
        <View style={styles.container} key={route.params.testId}>
            <View style={styles.headerRow}>
                <Text style={styles.metaText}>
                    {test.name} · {currentQuestion + 1} z {test.numberOfTasks}
                </Text>
                <Text style={styles.metaText}>{remaining} s</Text>
            </View>

            <View style={styles.questionContainer}>
                <Text style={styles.questionText}>
                    {test.tasks[currentQuestion].question}
                </Text>
            </View>

            <View style={styles.answersContainer}>
                {test.tasks[currentQuestion].answers.map((answer, idx) => (
                    <TouchableOpacity
                        key={idx}
                        style={styles.answerButton}
                        onPress={() => checkAnswer(idx)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.answerText}>{answer.content}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 24,
        paddingTop: 16,
    },
    emptyContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#64748B',
        fontFamily: 'Barlow_400Regular'
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    metaText: {
        fontSize: 13,
        color: '#64748B',
        fontFamily: 'Barlow_400Regular'
    },
    questionContainer: {
        marginBottom: 24,
    },
    questionText: {
        fontSize: 20,
        lineHeight: 28,
        color: '#1E293B',
        fontFamily: 'ChangaOne_400Regular',
    },
    answersContainer: {
        gap: 12,
    },
    answerButton: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    answerText: {
        fontSize: 16,
        color: '#1E293B',
        fontWeight: '400',
        fontFamily: 'Barlow_400Regular'
    },
});

export default QuizScreen;