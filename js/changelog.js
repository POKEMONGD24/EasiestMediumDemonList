
const rawChangelog = `

`;

function parseChangelog(text) {
    return text
        .split(/\r?\n/)
        .map((line, index) => {
            const match = line.trim().match(
                /^(\d{2})\/(\d{2})\/(\d{4})\s+(.+)$/
            );

            if (!match) return null;

            const [, day, month, year, message] = match;

            const timestamp = Date.UTC(
                Number(year),
                Number(month) - 1,
                Number(day)
            );

            const dateCheck = new Date(timestamp);

            if (
                dateCheck.getUTCDate() !== Number(day) ||
                dateCheck.getUTCMonth() !== Number(month) - 1 ||
                dateCheck.getUTCFullYear() !== Number(year)
            ) return null;

            return {
                id: index,
                date: `${day}/${month}/${year}`,
                isoDate: `${year}-${month}-${day}`,
                message: message.trim(),
                timestamp,
                order: index
            };
        })
        .filter(Boolean)
        .sort((a, b) =>
            b.timestamp - a.timestamp ||
            a.order - b.order
        );
}

export const changelogEntries = parseChangelog(rawChangelog);
