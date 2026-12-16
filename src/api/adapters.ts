import type { Result } from "../data/results";
import type { Answer, Task } from "../data/tasks";
import type { TestSummary } from "../data/tests";

export class ShapeError extends Error{}

const isObject = (raw: unknown): boolean => {
    return raw !== null && typeof raw === 'object';
}

const str = (raw: unknown, ...keys: string[]): string => {
    const obj = raw as Record<string, unknown>;
    for(const key of keys){
        const val = obj[key];
        if(typeof val === 'string'){
            return val;
        }
    }
    throw new ShapeError("Field in object doesn't exists");
}


const num = (raw: unknown, defaultValue: number, ...keys: string[]): number => {
    const obj = raw as Record<string, unknown>;
    for(const key of keys){
        const val = obj[key];
        if (typeof val === 'number') {
            return val;
        }
    }
    return defaultValue;
}

const bool = (raw: unknown, ...keys: string[]): boolean => {
    const obj = raw as Record<string, unknown>
    for(const key of keys){
        const val = obj[key];
        if(typeof val === 'boolean'){
            return val;
        }
    }
    throw new ShapeError("Field in object doesn't exists");
}

const array = (raw: unknown, ...keys: string[]): unknown[] => {
    const obj = raw as Record<string, unknown>;
    for(const key of keys){
        const val = obj[key];
        if(typeof val === 'object' && Array.isArray(val)){
            return val;
        }
    }
    throw new ShapeError("Field in object doesn't exists");
}

export function toTestSummary(raw: unknown): TestSummary{
    if(!isObject(raw)) { throw new ShapeError("A test has be an object."); }
    const rawObj = Object(raw);
    return {
        id: str(raw, 'id', '_id'),
        name: str(raw, 'name', 'title'),
        description: rawObj.description ? rawObj.description : '',
        numberOfTasks: num(raw, 0,'numberOfTasks', 'nrOfTasks', 'total')
    }
}

export function toAnswerSummary(raw: unknown): Answer {
    if(!isObject(raw)) { throw new ShapeError("A test has be an object."); }
    return {
        content: str(raw, 'content'),
        isCorrect: bool(raw, 'isCorrect')
    };
}

export function toAnswerList(raws: unknown[]): Answer[] {
    return raws.map(raw => {
        try{
            return toAnswerSummary(raw);
        } catch {
            return null;
        }
    }).filter(a => a !== null);
}

export function toTaskSummary(raw: unknown): Task {
    if(!isObject(raw)) { throw new ShapeError("A test has be an object."); }
    const rawObj = Object(raw);
    return {
        question: str(raw, "question"),
        answers: toAnswerList(array(raw, "answers")),
        duration: num(raw, 30, "duration")
    }
}

export function toTaskList(raws: unknown[]): Task[] {
    return raws.map(raw => {
        try {
            return toTaskSummary(raw);
        } catch {
            return null;
        }
    }).filter(t => t !== null);
}

export function toTasks(raw: unknown): Task[] {
    if(!isObject(raw)) { throw new ShapeError("A test has be an object."); }
    const rawObj = Object(raw);
    return toTaskList(array(raw,"tasks"));
}

export function toTestList(raws: unknown[]): TestSummary[] {
    return raws.map(raw => {
        try {
            return toTestSummary(raw);
        } catch {
            return null;
        }
    }).filter(t => t !== null);
}

export function toResult(raw: unknown): Result {
    if(!isObject(raw)) { throw new ShapeError("A test has be an object."); }
    const rawObj = Object(raw);
    return {
        nick: str(raw, "nick"),
        score: num(raw, 0, "score"),
        total: num(raw, 5, "total"),
        type: str(raw, "type"),
        createdOn: str(raw, "createdOn"),
        id: str(raw, "id")
    }
}

export function toResultList(raws: unknown[]): Result[] {
    return raws.map(raw => {
        try{
            return toResult(raw)
        } catch {
            return null;
        }
    }).filter(r => r !== null);
}

export function parseLastSync(raw: unknown): Date | null {
    if(typeof raw === 'string') {
        const parsed = new Date(raw);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
}