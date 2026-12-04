import { Task } from "./tasks";

export type TestSummary = {
    id: string;
    name: string;
    description: string,
    numberOfTasks: number;
};

// export const TESTS: TestSummary[] = [
//     {
//         id: "history",
//         name: "Historia",
//         description: "Rzym, Grecja i wszystko pomiędzy",
//         numberOfTasks: 5,
//         tasks: [
//             {
//                 question: "W którym roku miał miejsce tradycyjny upadek cesarstwa zachodniorzymskiego?",
//                 duration: 20,
//                 answers: [
//                     { content: "476 r. n.e.", isCorrect: true },
//                     { content: "1453 r. n.e.", isCorrect: false },
//                     { content: "395 r. n.e.", isCorrect: false },
//                     { content: "44 r. p.n.e.", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Który wódz kartagiński przekroczył Alpy ze słoniami bojowymi podczas II wojny punickiej?",
//                 duration: 25,
//                 answers: [
//                     { content: "Hannibal Barkas", isCorrect: true },
//                     { content: "Hamilkar Barkas", isCorrect: false },
//                     { content: "Scypion Afrykański", isCorrect: false },
//                     { content: "Aleksander Wielki", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Jak nazywała się słynna bitwa z 480 r. p.n.e., w której 300 Spartan pod wodzą Leonidasa stawiło opór Persom?",
//                 duration: 20,
//                 answers: [
//                     { content: "Bitwa pod Termopilami", isCorrect: true },
//                     { content: "Bitwa pod Maratonem", isCorrect: false },
//                     { content: "Bitwa pod Salaminą", isCorrect: false },
//                     { content: "Bitwa pod Cheroneą", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Kto był pierwszym cesarzem rzymskim?",
//                 duration: 20,
//                 answers: [
//                     { content: "Oktawian August", isCorrect: true },
//                     { content: "Juliusz Cezar", isCorrect: false },
//                     { content: "Neron", isCorrect: false },
//                     { content: "Marek Aureliusz", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Które greckie polis słynęło z wprowadzenia ustroju demokratycznego w V w. p.n.e.?",
//                 duration: 20,
//                 answers: [
//                     { content: "Ateny", isCorrect: true },
//                     { content: "Sparta", isCorrect: false },
//                     { content: "Korynt", isCorrect: false },
//                     { content: "Teby", isCorrect: false }
//                 ]
//             }
//         ]
//     },
//     {
//         id: "geography",
//         name: "Geografia",
//         description: "Stolice, rzeki i szczyty",
//         numberOfTasks: 5,
//         tasks: [
//             {
//                 question: "Jaka jest stolica Australii?",
//                 duration: 20,
//                 answers: [
//                     { content: "Canberra", isCorrect: true },
//                     { content: "Sydney", isCorrect: false },
//                     { content: "Melbourne", isCorrect: false },
//                     { content: "Perth", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Która rzeka jest uznawana za najdłuższą w Europie?",
//                 duration: 25,
//                 answers: [
//                     { content: "Wołga", isCorrect: true },
//                     { content: "Dunaj", isCorrect: false },
//                     { content: "Ren", isCorrect: false },
//                     { content: "Dniepr", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Jaki jest najwyższy szczyt Ameryki Południowej?",
//                 duration: 25,
//                 answers: [
//                     { content: "Aconcagua", isCorrect: true },
//                     { content: "Denali", isCorrect: false },
//                     { content: "Kilimandżaro", isCorrect: false },
//                     { content: "Ojos del Salado", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Przez ile państw przepływa Dunaj?",
//                 duration: 30,
//                 answers: [
//                     { content: "10", isCorrect: true },
//                     { content: "7", isCorrect: false },
//                     { content: "8", isCorrect: false },
//                     { content: "12", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Które państwo ma swoją stolicę w Reykjavíku?",
//                 duration: 15,
//                 answers: [
//                     { content: "Islandia", isCorrect: true },
//                     { content: "Norwegia", isCorrect: false },
//                     { content: "Finlandia", isCorrect: false },
//                     { content: "Grenlandia", isCorrect: false }
//                 ]
//             }
//         ]
//     },
//     {
//         id: "cs",
//         name: "Informatyka",
//         description: "Sieci, systemy i języki",
//         numberOfTasks: 5,
//         tasks: [
//             {
//                 question: "Który protokół odpowiada za tłumaczenie nazw domenowych na adresy IP?",
//                 duration: 20,
//                 answers: [
//                     { content: "DNS", isCorrect: true },
//                     { content: "DHCP", isCorrect: false },
//                     { content: "HTTP", isCorrect: false },
//                     { content: "FTP", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Ile warstw liczy model odniesienia ISO/OSI?",
//                 duration: 20,
//                 answers: [
//                     { content: "7", isCorrect: true },
//                     { content: "4", isCorrect: false },
//                     { content: "5", isCorrect: false },
//                     { content: "6", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Które polecenie w systemie Linux służy do zmiany uprawnień do pliku lub katalogu?",
//                 duration: 25,
//                 answers: [
//                     { content: "chmod", isCorrect: true },
//                     { content: "chown", isCorrect: false },
//                     { content: "chgrp", isCorrect: false },
//                     { content: "ls -la", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Który z poniższych języków programowania jest językiem silnie typowanym i kompilowanym?",
//                 duration: 25,
//                 answers: [
//                     { content: "Rust", isCorrect: true },
//                     { content: "Python", isCorrect: false },
//                     { content: "JavaScript", isCorrect: false },
//                     { content: "PHP", isCorrect: false }
//                 ]
//             },
//             {
//                 question: "Jaki domyślny numer portu wykorzystuje protokół HTTPS?",
//                 duration: 20,
//                 answers: [
//                     { content: "443", isCorrect: true },
//                     { content: "80", isCorrect: false },
//                     { content: "22", isCorrect: false },
//                     { content: "8080", isCorrect: false }
//                 ]
//             }
//         ]
//     }
// ];

// export const findTest = (id: string): TestSummary | undefined => {
//     return TESTS.find((test) => test.id === id);
// }