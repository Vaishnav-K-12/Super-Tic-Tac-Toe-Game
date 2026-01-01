import { genkit, type Genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

let ai: Genkit;

function getGenkit() {
    if (ai) {
        return ai;
    }
    ai = genkit({
        plugins: [
            googleAI({
                apiVersion: 'v1beta',
            }),
        ],
    });
    return ai;
}

export { getGenkit };
