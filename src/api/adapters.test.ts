import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    ShapeError,
    toAnswerList,
    toAnswerSummary,
    toTaskList,
    toTaskSummary,
    toTestList,
    toTestSummary,
} from './adapters.ts';

test('_id is accepted where id is expected', () => {
    assert.equal(toTestSummary({_id: 'xyz', name: 'Test'}).id, 'xyz')
})

test('title is accepted where id name expected', () => {
    assert.equal(toTestSummary({_id: 'xyz', title: 'Test'}).name, 'Test')
})

test('nrOfTasks is accepted where numberOfTasks is expected', () => {
    assert.equal(toTestSummary({_id: 'xyz', name: 'Test', nrOfTasks: 30}).numberOfTasks, 30)
})

test('total is accepted where numberOfTasks is expected', () => {
    assert.equal(toTestSummary({_id: 'xyz', name: 'Test', total: 30}).numberOfTasks, 30)
})

test('numberOfTasks gets default value if key is not presented', () => {
    assert.equal(toTestSummary({_id: 'xyz', name: 'Test'}).numberOfTasks, 0)
})

test('ShapeError is throwed when id is not presented', () => {
    assert.throws(() => toTestSummary({name: 'Test'}), { name: 'Error'})
})

test('ShapeError is throwed when name is not presented', () => {
    assert.throws(() => toTestSummary({id: 'xyz'}), { name: 'Error'})
})

test('description gets default value if not presented', () => {
    assert.equal(toTestSummary({_id: 'xyz', name: "Test"}).description, '')
})

test('one broken entry does not take the whole list down', () => {
    const list = toTestList([
        {id: 'a', name: 'First'},
        {id: 'b'},
        { id: 'c', name: 'Third' }
    ]);
    assert.equal(list.length, 2);
})

test('toAnswerSummary maps valid answer', () => {
    assert.deepEqual(
        toAnswerSummary({ content: 'Warsaw', isCorrect: true }),
        { content: 'Warsaw', isCorrect: true }
    );
    assert.deepEqual(
        toAnswerSummary({ content: 'Krakow', isCorrect: false }),
        { content: 'Krakow', isCorrect: false }
    );
})

test('toAnswerSummary throws ShapeError when input is not an object', () => {
    assert.throws(() => toAnswerSummary(null), ShapeError);
    assert.throws(() => toAnswerSummary('answer'), ShapeError);
})

test('toAnswerSummary throws ShapeError when content is missing or not a string', () => {
    assert.throws(() => toAnswerSummary({ isCorrect: true }), ShapeError);
    assert.throws(() => toAnswerSummary({ content: 123, isCorrect: true }), ShapeError);
})

test('toAnswerSummary throws ShapeError when isCorrect is missing or not a boolean', () => {
    assert.throws(() => toAnswerSummary({ content: 'Warsaw' }), ShapeError);
    assert.throws(() => toAnswerSummary({ content: 'Warsaw', isCorrect: 'true' }), ShapeError);
})

test('toAnswerList filters out broken entries', () => {
    const list = toAnswerList([
        { content: 'A', isCorrect: true },
        { content: 'B' },
        null,
        { content: 'C', isCorrect: false }
    ]);
    assert.deepEqual(list, [
        { content: 'A', isCorrect: true },
        { content: 'C', isCorrect: false }
    ]);
})

test('toTaskSummary maps valid task', () => {
    const task = toTaskSummary({
        question: 'Capital of Poland?',
        answers: [
            { content: 'Warsaw', isCorrect: true },
            { content: 'Gdansk', isCorrect: false }
        ],
        duration: 45
    });
    assert.deepEqual(task, {
        question: 'Capital of Poland?',
        answers: [
            { content: 'Warsaw', isCorrect: true },
            { content: 'Gdansk', isCorrect: false }
        ],
        duration: 45
    });
})

test('toTaskSummary sets default duration (30) when duration is missing or not a number', () => {
    const taskMissing = toTaskSummary({
        question: 'Question?',
        answers: []
    });
    assert.equal(taskMissing.duration, 30);

    const taskWrongType = toTaskSummary({
        question: 'Question?',
        answers: [],
        duration: '45'
    });
    assert.equal(taskWrongType.duration, 30);
})

test('toTaskSummary throws ShapeError when input is not an object', () => {
    assert.throws(() => toTaskSummary(null), ShapeError);
    assert.throws(() => toTaskSummary(42), ShapeError);
})

test('toTaskSummary throws ShapeError when question is missing or not a string', () => {
    assert.throws(() => toTaskSummary({ answers: [], duration: 30 }), ShapeError);
    assert.throws(() => toTaskSummary({ question: 123, answers: [], duration: 30 }), ShapeError);
})

test('toTaskSummary throws ShapeError when answers is missing or not an array', () => {
    assert.throws(() => toTaskSummary({ question: 'Question?', duration: 30 }), ShapeError);
    assert.throws(() => toTaskSummary({ question: 'Question?', answers: 'none', duration: 30 }), ShapeError);
})

test('toTaskSummary skips broken answers inside answers array', () => {
    const task = toTaskSummary({
        question: 'Capital of Poland?',
        answers: [
            { content: 'Warsaw', isCorrect: true },
            { content: 'Broken' },
            { content: 'Krakow', isCorrect: false }
        ],
        duration: 20
    });
    assert.deepEqual(task.answers, [
        { content: 'Warsaw', isCorrect: true },
        { content: 'Krakow', isCorrect: false }
    ]);
})

test('toTaskList filters out broken entries', () => {
    const list = toTaskList([
        {
            question: 'Q1',
            answers: [{ content: 'A1', isCorrect: true }],
            duration: 15
        },
        { question: 'Broken without answers' },
        null,
        {
            question: 'Q2',
            answers: [{ content: 'A2', isCorrect: false }]
        }
    ]);
    assert.equal(list.length, 2);
    assert.equal(list[0].question, 'Q1');
    assert.equal(list[1].question, 'Q2');
    assert.equal(list[1].duration, 30);
})