
const rawChangelog = `
28/12/2024 Gingerbread House was placed at #5, above Nocturne and below a level i suppose

22/12/2024 Boxing Boxes and Ghost Ship were swapped, with Ghost Ship above at #42 and Boxing Boxes below at #43
22/12/2024 THUNDRA was raised from #40 to #35, above nyoom and below Macula ii
22/12/2024 nyoom was lowered from #31 to #35, above Violettas and below Macula ii
22/12/2024 Violettas was lowered from #19 to #36, above mmrr and below Macula ii
22/12/2024 Tren 22 was placed at #13, above Minidisco and below Cybermoon
22/12/2024 Winterlude (Vicolor) was lowered from #2 to #7, above Apokalypsa and below lukewarm sea on sun
22/12/2024 STELLAR CORRIDOR was placed at #1, above Winterlude (Vicolor)

18/12/2024 B was raised from #47 to #45, above A Pretty Easy Demon and below Clutterfunk v2 (Snambs)
18/12/2024 Koi no Uta was lowered from #20 to #43, above Clutterfunk v2 (Snambs) and below Ghost Ship
18/12/2024 DOLBIT NORMALNO was lowered from #8 to #25, above HEMI and below Star Dash
18/12/2024 Cybermoon was lowered from #6 to #12, above Minidisco and below SMILE ON MY FACE
18/12/2024 OwnSelfduggedGrave was placed at #3, above a level i suppose and below Western Movie

16/12/2024 Arcade Smash was removed due to demotion

14/12/2024 MAGISTRO was removed due to demotion

13/12/2024 SkyBase was removed due to demotion
13/12/2024 Meteorite 2024 was removed due to demotion
13/12/2024 Dream Odyssey was removed due to demotion
13/12/2024 Meteorite 2024 was raised from #3 to #1, above Winterlude (Vicolor)

05/12/2024 Sea Hunter was removed due to demotion

28/11/2024 Electric Algal Bloom was placed at #52, below B
28/11/2024 Metamorphosis was placed at #50, above B and below A Pretty Easy Demon
28/11/2024 a level i suppose was placed at #5, above Nocturne and below Meteorite 2024
28/11/2024 SMILE ON MY FACE was raised from #19 to #13, above Minidisco and below Shuriken
28/11/2024 Claim Our Throne was lowered from #25 to #32, above Spacetime Error and below mission CSI
28/11/2024 Macula ii and mmrr were swapped, with Macula ii above at #39 and mmrr below at #40
28/11/2024 Shorts and MAGISTRO were swapped, with MAGISTRO above at #37 and Shorts below at #38
28/11/2024 Iodine was lowered from #33 to #36, above Shorts and below Breakout
28/11/2024 Star Dash and HEMI were swapped, with Star Dash above at #29 and HEMI below at #30
28/11/2024 SkyBase and Clustery have been swapped, with Skybase above at #15 and Clustery below at #16
28/11/2024 Still Life was removed due to being deemed NLW
28/11/2024 WANNACRY was moved off the list due to being deemed NLW
28/11/2024 Solar Circles was moved off the list due to being deemed NLW

26/11/2024 SkyBase was placed at #16, below Clustery and above Arcade Smash
26/11/2024 WANNACRY was placed at #50, above Solar Circles and below B
26/11/2024 A Pretty Easy Demon was lowered from #46 to #48, above B and below Clutterfunk v2 (Snambs)
26/11/2024 SMILE ON MY FACE was raised from #41 to #18, above Neozenith and below New Again
26/11/2024 New Again was raised from #32 to #17, above Neozenith and below Arcade Smash
26/11/2024 AntiTech Revolution and Invisible Light were swapped, with Invisible Light above at #24 and Antitech Revolution below at #25
26/11/2024 Iodine was lowered from #22 to #30, above Spacetime Error and below mission CSI
26/11/2024 ei vai loz was lowered from #16 to #19, above sterrenpoes and below Violettas
26/11/2024 Shorts was lowered from #11 to #35, above MAGISTRO and below Breakout
26/11/2024 lukewarm sea on sun was raised from #11 to #8, above Apokalypsa and below Dream Odyssey
26/11/2024 Dream Odyssey was raised from #9 to #7, above Apokalypsa and below Cybermoon
26/11/2024 Cybermoon was raised from #8 to #6, above Apokalypsa and below Nocturne

25/11/2024 Red Haze was moved off the list due to being deemed NLW

24/11/2024 Electrodynamix v2 disappeared

22/11/2024 flea were moved off the list due to being deemed NLW
22/11/2024 Asadal was moved off the list due to being deemed NLW

21/11/2024 SkyBase has been removed off the list
21/11/2024 red dart was moved off the list due to being deemed NLW
21/11/2024 till Doomsday was moved off the list due to being deemed NLW

18/11/2024 Circus Dash was moved off the list due to being deemed NLW
18/11/2024 SkyBase was placed at #16, above Clustery and below Megadisco
18/11/2024 Minidisco was placed at #14, above Megadisco and below Shuriken
18/11/2024 MAGISTRO was placed at #36, above Asadal and below Breakout
18/11/2024 Neozenith was placed at #17, above Violettas and below Arcade Smash

17/11/2024 Sea Hunter was placed at #1 above Winterlude

25/10/2024 first recoverable list to our knowledge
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
