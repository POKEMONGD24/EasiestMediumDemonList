const scale = 3;

export function score(rank, percent, minPercent) {
    if (rank > 150 && rank <= 295) {
        return 5.0;
       }
    if (rank > 295 && rank <= 296) {
        return 10.0;
       }
    if (rank > 296 && rank <= 433) {
        return 2.0;
       }
    if (percent < 100) {
        return 0
       }

    let score = ((-7.3731*Math.pow(rank-1, 0.5)) + 100) * ((percent - (minPercent - 1)) / (100 - (minPercent - 1)));
    score = Math.max(0, score);

    if (percent != 100) {
        return round(score - score / 3);
    }

    return Math.max(round(score), 0);
}

export function round(num) {
    if (!('' + num).includes('e')) {
        return +(Math.round(num + 'e+' + scale) + 'e-' + scale);
    } else {
        var arr = ('' + num).split('e');
        var sig = '';
        if (+arr[1] + scale > 0) {
            sig = '+';
        }
        return +(
            Math.round(+arr[0] + 'e' + sig + (+arr[1] + scale)) +
            'e-' +
            scale
        );
    }
}
