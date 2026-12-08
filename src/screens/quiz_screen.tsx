import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { TestSummary } from "../data/tests";
import { HomeNavigation, HomeStackParamList } from "../navigation/types";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useTests } from "../provider/test_provider";
import { Task } from "../data/tasks";
import { request } from "../api/client";
import { toTasks } from "../api/adapters";

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

const QuizScreen = ({ route }: Props) => {
    const context = useTests();
    const test: TestSummary | undefined = context?.findTest(route.params.testId);
    const navigation = useNavigation<HomeNavigation>();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [points, setPoints] = useState(0);
    const [remaining, setRemaining] = useState(0);

    useEffect(() => {
        if (!test) return;

        let isMounted = true;
        setLoading(true);
        setCurrentQuestion(0);
        setPoints(0);

        request(`${process.env.EXPO_PUBLIC_API_URL}/test/${test.id}`)
            .then(res => res.json())
            .then(toTasks)
            .then(fetchedTasks => {
                if (!isMounted) return;
                setTasks(fetchedTasks);
                if (fetchedTasks.length > 0) {
                    setRemaining(fetchedTasks[0].duration);
                }
            })
            .catch(err => {
                console.error(err);
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [test?.id]);

    useEffect(() => {
        if (loading || tasks.length === 0) return;

        const timer = setInterval(() => {
            setRemaining(left => (left <= 0 ? 0 : left - 1));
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
                <Text style={styles.metaText}>{remaining} s</Text>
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