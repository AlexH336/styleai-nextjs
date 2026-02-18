
export function cosineSimilarity(productsVec: number[], userVec: number[]): number {
    let dotProduct = 0;
    productsVec.forEach((valA, index) => {
        dotProduct += valA * userVec[index];
    });
    const magnitudeA = calcMagnitude(productsVec);
    const magnitudeB = calcMagnitude(userVec);
    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }
    return dotProduct / (magnitudeA * magnitudeB);
}

function calcMagnitude(vec: number[]): number {
    let sum = 0;
    vec.forEach(value => {
        sum += value * value;
    });
    return Math.sqrt(sum);
}