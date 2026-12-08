import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { TestSummary } from "../data/tests";
import { HomeNavigation, HomeStackParamList } from "../navigation/types";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { useEffect, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useTests } from "../provider/test_provider";
import { request } from "../api/client";
import { toTasks } from "../api/adapters";
import { useRemote } from "../api/use_remote";

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

const QuizScreen = ({ route }: Props) => {
    const context = useTests();
    const testId = route.params.testId;
    const test: TestSummary | undefined = context?.findTest(testId);
    const navigation = useNavigation<HomeNavigation>();

    const { data, loading, error, reload } = useRemote(() =>
        request(`${process.env.EXPO_PUBLIC_API_URL}/test/${testId}`)
            .then(res => res.json())
            .then(toTasks)
    );
    const tasks = data ?? [];

    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [points, setPoints] = useState(0);
    const [remaining, setRemaining] = useState<number | null>(null);

    const prevTestIdRef = useRef(testId);
    useEffect(() => {
        if (prevTestIdRef.current !== testId) {
            prevTestIdRef.current = testId;
            setRemaining(null);
            reload();
        }
    }, [testId, reload]);

    useEffect(() => {
        if (!data) return;
        setCurrentQuestion(0);
        setPoints(0);
        setRemaining(data.length > 0 ? data[0].duration : null);
    }, [data]);

    useEffect(() => {
        if (loading || tasks.length === 0) return;

        const timer = setInterval(() => {
            setRemaining(left => (left === null || left <= 0 ? left : left - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [currentQuestion, tasks, loading]);

    useEffect(() => {
        if (!loading && tasks.length > 0 && remaining === 0) {
            nextQuestion();
        }
    }, [remaining, loading, tasks.length]);

    if (!test) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nie znaleziono testu.</Text>
            </View>
        );
    }

    if (loading) {
        return (
            <View style={styles.emptyContainer}>
                <ActivityIndicator />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={reload}>
                    <Text style={styles.retryText}>Spróbuj ponownie</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (tasks.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Brak dostępnych pytań dla tego testu.</Text>
            </View>
        );
    }

    const nextQuestion = (updatedPoints?: number) => {
        const finalPoints = updatedPoints ?? points;
        if (currentQuestion < tasks.length - 1) {
            const nextIdx = currentQuestion + 1;
            setCurrentQuestion(nextIdx);
            setRemaining(tasks[nextIdx].duration);
        } else {
            navigation.replace('Score', {
                testId: test.id,
                score: finalPoints,
                total: tasks.length
            });
        }
    };

    const checkAnswer = (answerIdx: number) => {
        const isCorrect = tasks[currentQuestion].answers[answerIdx]?.isCorrect;
        const updatedPoints = isCorrect ? points + 1 : points;
        setPoints(updatedPoints);
        nextQuestion(updatedPoints);
    };

    const activeTask = tasks[currentQuestion];

    return (
        <View style={styles.container} key={route.params.testId}>
            <View style={styles.headerRow}>
                <Text style={styles.metaText}>
                    {test.name} · {currentQuestion + 1} z {tasks.length}
                </Text>
                <Text style={styles.metaText}>{remaining ?? 0} s</Text>
            </View>

            <View style={styles.questionContainer}>
                <Text style={styles.questionText}>
                    {activeTask.question}
                </Text>
            </View>

            <View style={styles.answersContainer}>
                {activeTask.answers.map((answer, idx) => (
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
        fontFamily: 'Barlow_400Regular',
        textAlign: 'center',
    },
    retryButton: {
        marginTop: 12,
        backgroundColor: '#0c1244',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    retryText: {
        color: '#FFFFFF',
        fontFamily: 'Barlow_400Regular',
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